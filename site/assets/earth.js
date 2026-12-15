// An orthographic globe. The two angles control the camera, never the Sun.
const radians = Math.PI / 180;
const idleSpeed = 2 * Math.PI / 240000; // One orbit in four minutes, in radians/ms
const clamp = (n, limit) => Math.max(-limit, Math.min(n, limit));

// Approximate solar coordinates from https://aa.usno.navy.mil/faq/sun_approx
function sunlight(time) {
  const days = time / 86400000;
  const d = days - 10957.5; // Days since J2000 noon
  const g = radians * (357.529 + 0.98560028 * d);
  const q = radians * (280.459 + 0.98564736 * d);
  const L = q + radians * (1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g));
  const e = radians * (23.439 - 0.00000036 * d);
  const lat = Math.asin(Math.sin(e) * Math.sin(L));
  const lon = Math.PI * (1 - 2 * (days % 1)) + Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) - q;
  return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
}

const vertex = `#version 300 es
out vec2 point;
void main() {
  // One triangle covers the viewport.
  point = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(point, 0.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 point;
uniform vec2 center;
uniform vec3 sun;
uniform sampler2D dayMap, nightMap, clouds;
out vec4 color;

void main() {
  vec2 p = point / 0.91;
  float r = length(p);
  float z = sqrt(max(0.0, 1.0 - dot(p, p)));
  vec2 c = cos(center), s = sin(center);
  float depth = z * c.y - p.y * s.y;
  vec3 normal = normalize(vec3(p.x * c.x + depth * s.x,
                               p.y * c.y + z * s.y,
                               depth * c.x - p.x * s.x));
  float light = dot(normal, sun);
  float day = smoothstep(-0.13, 0.13, light);
  vec2 uv = vec2(0.5 + atan(normal.x, normal.z) / 6.2831853,
                 0.5 - asin(clamp(normal.y, -1.0, 1.0)) / 3.14159265);
  // Keep mip levels continuous across the international date line.
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  dx.x -= round(dx.x);
  dy.x -= round(dy.x);
  vec3 land = textureGrad(dayMap, uv, dx, dy).rgb;
  vec3 night = textureGrad(nightMap, uv, dx, dy).rgb;
  float cloud = textureGrad(clouds, uv, dx, dy).r;
  float sea = smoothstep(0.02, 0.15, land.b - land.r);
  land = land * vec3(1.15, 1.2, 1.18) + sea * vec3(0.0, 0.095, 0.19);
  vec3 lit = mix(land, vec3(1.0), cloud * 0.92) * (0.3 + 0.83 * sqrt(max(light, 0.0)));
  vec3 dark = night * vec3(0.69, 0.84, 1.05) + vec3(0.012, 0.025, 0.058);
  dark += vec3(1.0, 0.61, 0.18) * smoothstep(0.075, 0.60, night.r);
  dark += cloud * vec3(0.04, 0.065, 0.095);

  float rim = pow(1.0 - z, 3.0);
  vec3 air = vec3(0.20, 0.61, 1.0) * (0.19 + 0.81 * smoothstep(-0.42, 0.42, light));
  vec3 surface = mix(dark, lit, day) + air * (rim + 0.11 * day);
  float edge = fwidth(r);
  float halo = exp(-max(0.0, r - 1.0) * 66.0);
  color = mix(vec4(surface, 1.0), vec4(air, halo), smoothstep(1.0 - edge, 1.0 + edge, r));
}`;

async function renderer(canvas) {
  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: false });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  await Promise.all(["dayMap", "nightMap", "clouds"].map(async (name, unit) => {
    const image = new Image();
    image.src = canvas.dataset[name];
    await image.decode();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
  }));
  const center = gl.getUniformLocation(program, "center");
  const sun = gl.getUniformLocation(program, "sun");
  return (lon, lat) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(center, lon, lat);
    gl.uniform3fv(sun, sunlight(Date.now()));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

async function mountEarth(figure) {
  const canvas = figure.querySelector("canvas");
  const toggle = figure.querySelector(".earth-rotation");
  const zoom = figure.querySelector(".earth-zoom");
  const zoomOut = figure.querySelector(".zoom-out");
  const zoomIn = figure.querySelector(".zoom-in");
  const zoomReset = figure.querySelector(".zoom-reset");
  const draw = await renderer(canvas);
  if (!draw) return;

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let rotating = !motion.matches;
  let lon = 106 * radians, lat = 26 * radians;
  let drag = null, velocity = 0;
  let visible = false, frame = 0, lastDraw = 0;

  function paint() {
    if (!visible || document.hidden) return;
    draw(lon, lat);
  }

  function tick(now) {
    const dt = Math.min(64, now - lastDraw);
    if (dt >= 32 || velocity) {
      lastDraw = now;
      lon += dt * (velocity || idleSpeed);
      velocity *= Math.exp(-dt / 300);
      if (Math.abs(velocity) < 0.00004) velocity = 0;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    toggle.toggleAttribute("data-rotating", rotating);
    toggle.setAttribute("aria-label", rotating ? "Pause rotation" : "Start rotation");
    toggle.title = toggle.getAttribute("aria-label");
    if (!visible || document.hidden) return;
    paint();
    if (rotating && !drag) {
      lastDraw = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function setRotation(enabled) {
    rotating = enabled;
    velocity = 0;
    sync();
  }
  toggle.addEventListener("click", () => setRotation(!rotating));
  motion.addEventListener("change", () => setRotation(!motion.matches));

  // Scale the displayed globe without reallocating the WebGL buffer on every input.
  function updateZoom() {
    const value = zoom.valueAsNumber;
    const fraction = (value - zoom.min) / (zoom.max - zoom.min);
    figure.style.setProperty("--earth-scale", value / 100);
    zoom.style.setProperty("--fill", `${fraction * 100}%`);
    zoom.setAttribute("aria-valuetext", `${value}%`);
    zoomReset.textContent = `${value}%`;
    zoomOut.disabled = fraction === 0;
    zoomIn.disabled = fraction === 1;
  }
  zoom.addEventListener("input", updateZoom);
  zoomOut.addEventListener("click", () => { zoom.stepDown(10); updateZoom(); });
  zoomIn.addEventListener("click", () => { zoom.stepUp(10); updateZoom(); });
  zoomReset.addEventListener("click", () => { zoom.value = zoom.defaultValue; updateZoom(); });
  updateZoom();

  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    canvas.setPointerCapture(event.pointerId);
    drag = event;
    velocity = 0;
    sync();
  });
  canvas.addEventListener("pointermove", event => {
    if (event.pointerId !== drag?.pointerId) return;
    const scale = Math.PI / canvas.getBoundingClientRect().width;
    const dx = (drag.clientX - event.clientX) * scale;
    lon += dx;
    lat = clamp(lat + (event.clientY - drag.clientY) * scale, Math.PI / 2);
    velocity = clamp(dx / Math.max(8, event.timeStamp - drag.timeStamp), 0.004);
    drag = event;
    paint();
  });
  function endDrag(event) {
    if (event.pointerId !== drag?.pointerId) return;
    if (event.type !== "pointerup" || !rotating || motion.matches || event.timeStamp - drag.timeStamp > 80) velocity = 0;
    drag = null;
    sync();
  }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("lostpointercapture", endDrag);
  canvas.addEventListener("keydown", event => {
    const step = 10 * radians;
    switch (event.key) {
      case "ArrowRight": lon -= step; break;
      case "ArrowLeft": lon += step; break;
      case "ArrowDown": lat = clamp(lat + step, Math.PI / 2); break;
      case "ArrowUp": lat = clamp(lat - step, Math.PI / 2); break;
      case " ": setRotation(!rotating); break;
      default: return;
    }
    event.preventDefault();
    velocity = 0;
    paint();
  });

  new ResizeObserver(() => {
    const size = Math.min(1280, Math.round(canvas.clientWidth * devicePixelRatio));
    if (!size || size === canvas.width) return;
    canvas.width = canvas.height = size;
    paint();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(figure);
  document.addEventListener("visibilitychange", sync);
  // The terminator still changes while the camera is stationary.
  setInterval(() => { if (!rotating) paint(); }, 60000);
  canvas.addEventListener("webglcontextlost", () => {
    setRotation(false);
    figure.removeAttribute("data-ready");
  });
  figure.setAttribute("data-ready", "");
}

mountEarth(document.querySelector(".earth")).catch(error => {
  console.warn("Showing the static Earth instead.", error);
});

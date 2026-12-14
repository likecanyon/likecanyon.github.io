// Navigation and publication links work as plain links without JavaScript.
const menu = document.querySelector("#menu");
const nav = document.querySelector("#nav");
menu.hidden = false;

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
}

menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});

const papers = document.querySelector("#papers");
if (papers) {
  const homeLink = nav.querySelector('[href="/"]');
  const papersLink = nav.querySelector('[href="/#papers"]');
  const markSection = () => {
    const readingPapers = papers.getBoundingClientRect().top <= window.innerHeight / 3;
    const active = readingPapers ? papersLink : homeLink;
    if (active.hasAttribute("aria-current")) return;
    nav.querySelector("[aria-current]")?.removeAttribute("aria-current");
    active.setAttribute("aria-current", "location");
  };
  markSection();
  window.addEventListener("scroll", markSection, { passive: true });
}

function openPreview(link) {
  const dialog = document.createElement("dialog");
  const header = document.createElement("header");
  const close = document.createElement("button");
  close.setAttribute("aria-label", "Close");
  close.textContent = "×";
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => dialog.remove());
  header.append(close);
  dialog.append(header);
  const original = document.createElement("a");
  original.href = link.href;
  header.prepend(original);

  if (link.hasAttribute("data-zoom")) {
    const image = new Image();
    image.alt = link.querySelector("img").alt;
    image.src = link.href;
    dialog.setAttribute("aria-label", "Enlarged figure");
    original.textContent = "Full-size image ↗";
    original.target = "_blank";
    original.rel = "noopener";
    dialog.append(image);
  } else {
    dialog.setAttribute("aria-label", "BibTeX citation");
    original.textContent = "Download BibTeX";
    original.download = "cite.bib";
    const pre = document.createElement("pre");
    pre.textContent = "Loading citation…";
    dialog.append(pre);
    loadCitation(link.href, dialog, pre);
  }
  document.body.append(dialog);
  dialog.showModal();
}

async function loadCitation(url, dialog, pre) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw Error(response.status);
    pre.textContent = await response.text();
  } catch {
    pre.textContent = "Preview unavailable. Use the BibTeX download above.";
    return;
  }
  const actions = document.createElement("div");
  actions.className = "actions";
  const copy = document.createElement("button");
  copy.textContent = "Copy BibTeX";
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pre.textContent);
      copy.textContent = "Copied";
    } catch {
      window.getSelection().selectAllChildren(pre);
      copy.textContent = "Selected for manual copying";
    }
  });
  actions.append(copy);
  dialog.append(actions);
}

if (window.HTMLDialogElement) {
  for (const link of document.querySelectorAll("a[data-zoom], a[data-cite]")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openPreview(link);
    });
  }
}

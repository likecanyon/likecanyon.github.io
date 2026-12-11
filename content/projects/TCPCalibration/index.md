---
title: Robot TCP Calibration via Posture-Sequence Optimization
# Publication date of this project page, not a project start or completion date.
date: 2026-12-11
slug: tcp-calibration
summary: Posture-sequence particle swarm optimization for robot TCP calibration, reducing the experimental calibration error norm by 38.66% compared with random sampling.
tags:
  - TCP Calibration
  - Robot Kinematics
  - Optimization
  - MATLAB
links:
  - type: site
    url: https://doi.org/10.1109/JSEN.2023.3344725
image:
  caption: The robot arm and end tool in the TCP calibration experiment.
---

Developed a posture-sequence particle swarm optimization method that jointly optimizes the condition number, minimum eigenvalue, and distance between successive postures. Experiments reduced the calibration error norm by 38.66% compared with random sampling.

<!--more-->

## Technical work

- Formulated posture-sequence selection as a multi-objective optimization problem.
- Used particle swarm optimization to balance the condition number, minimum eigenvalue, and posture-switching distance.
- Evaluated the resulting robot TCP calibration experimentally against random posture sampling.

## Technologies

TCP calibration, multi-objective optimization, robot kinematics, particle swarm optimization, and MATLAB.

## Publication

[Tool Center Point Calibration via Posture-Sequence Particle Swarm Optimization](https://doi.org/10.1109/JSEN.2023.3344725). IEEE Sensors Journal, 2024.

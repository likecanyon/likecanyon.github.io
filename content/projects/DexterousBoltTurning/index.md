---
title: Dexterous Bolt-Turning Skill Learning
# Publication date of this project page, not a project start or completion date.
date: 2026-12-11
slug: dexterous-bolt-turning
summary: Learning bolt-turning skills with an anthropomorphic dexterous hand, a thumb-target range curriculum, and a real-hardware LEAP Hand baseline.
tags:
  - Reinforcement Learning
  - Dexterous Manipulation
  - Sim-to-Real
  - LEAP Hand
image:
  caption: An anthropomorphic dexterous hand in the simulated bolt-turning task.
---

Built a bolt-turning task for an anthropomorphic dexterous hand, investigated a thumb-target range curriculum, and deployed a baseline LEAP Hand policy on real hardware.

<!--more-->

## Technical work

- Built the simulated dexterous bolt-turning task and designed rewards for learning the manipulation skill.
- Investigated a curriculum over the thumb-target range.
- Deployed a baseline LEAP Hand policy on the real robot as part of the Sim-to-Real work.

![LEAP Hand baseline policy operating on the real bolt-turning setup](real-hardware.png)

## Technologies

Reinforcement learning, dexterous manipulation, reward design, Sim-to-Real, Python, and ROS/ROS2.

## Demonstrations

### Simulated dexterous bolt turning

{{< video src="bolt-turning-simulation.mp4" controls="true" >}}

An anthropomorphic dexterous hand performing the bolt-turning task in simulation.

### LEAP Hand on real hardware

![LEAP Hand turning the bolt on the real experimental setup](leap-hand-bolt-turning.gif)

The baseline LEAP Hand policy operating on real hardware.

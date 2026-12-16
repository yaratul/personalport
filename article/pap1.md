# R.A.T.U.L.: A Permission-Gated Hive Architecture for LLM-Coordinated Drone Swarms Under Interplanetary Communication Delay

**Author:** Ratul (Yaser Ahmmed Ratul)

**Status:** Living draft v0.2
**Last updated:** December 16, 2026

> This is a living, unreviewed draft. No experimental results are claimed. The prototype and figures are simulation-only: no real drones, sensors, or radio links are used, and an LLM planner is not integrated. Planned safeguards are marked as planned rather than implemented.

## Abstract

Large language models are increasingly proposed as planners for autonomous systems, but connecting one to physical hardware raises problems of authority, auditability, and latency. This paper describes R.A.T.U.L. (Reconnaissance & Autonomous Tactical Unified Legend), an architecture in which a central LLM planner, the Hive SLLM, coordinates a swarm of 100 or more drones for peaceful space exploration, such as Mars surveying and the detection, tracking, and characterization of asteroid hazards. The LLM never sits inside a control loop. Instead, a small C gatekeeper, sealed by a cryptographic hash, enforces a permission ladder, a budget cap, and human-approval gates, and records every decision in a hash-chained audit log. Plans execute inside pre-approved envelopes and travel over a delay-tolerant link. This draft presents the design, a working simulated implementation, and an evaluation plan. Results are future work.

## 1. Introduction

A single LLM can serve millions of users at once. This work asks whether one such model can coordinate a hundred or more physical agents, each with its own identity and role, in an environment where real-time human control is impossible. The target setting is space exploration, where a satellite or orbital relay links the swarm to Earth and the one-way delay can reach many minutes.

The central design principle is that the LLM is a planner, not a pilot. Fast control stays on each drone, and the LLM works at the strategic level: interpreting goals, building plans, assigning work groups, and reasoning over summarized reports. Everything the planner proposes is checked by deterministic code before it reaches hardware.

Contributions:

- A permission-gated architecture for LLM-coordinated hardware, built around a staged permission ladder with human-approval gates.
- A tamper-evident control core: a binary genome sealed with SHA-256 and a hash-chained, append-only audit log.
- The `mecha_` protocol: a compact hardware abstraction layer with short command codes and unique drone and group addressing.
- Bounded autonomy for delayed links, using pre-approved envelopes, store-and-forward messaging, and safe-mode fallback.

**Scope:** R.A.T.U.L. is designed for peaceful exploration and hazard monitoring. It does not include weapons or systems intended to harm people.

## 2. Problem Setting and Constraints

- **Link delay:** one-way light time between Earth and Mars varies with orbital geometry, from roughly 3 to 22 minutes. Round trips make live human-in-the-loop control impractical.
- **Blackouts:** orbital relays create regular gaps in coverage, and solar conjunction interrupts communication for about two weeks every 26 months or so.
- **Navigation:** there is no GPS, so drones rely on visual odometry, terrain mapping, and shared position estimates.
- **Environment:** thin atmosphere, dust, cold, radiation, and tight power budgets make diagnostics and fault handling essential.

These constraints motivate onboard autonomy that is bounded but sufficient to operate for days without contact, asynchronous human oversight, and an audit trail that Earth can verify after the link reopens.

## 3. System Architecture

### Overview

The design has three parts. The **seed** is a small portable blueprint (hosted on a pendrive in the current prototype) containing the genome, gatekeeper, and Hive layer. The **brain** is a pretrained base LLM used as the planner; the seed directs the model but cannot create intelligence by itself. The **swarm** is the set of drones, each reached through the `mecha_` hardware layer. Every proposed action passes through the gatekeeper before it can reach that layer.

### Genome and Gatekeeper

The genome is a compact binary file containing a magic marker, version, permission stage, cloud-spend budget, and identity string, followed by a SHA-256 seal over the preceding data. The C gatekeeper refuses to run if the seal does not match. Hard laws are compiled into the gatekeeper binary and cannot be edited through the genome payload. A file named `KILL` beside the binary halts all actions. The system fails closed: if the gatekeeper is missing or returns an error, the action is denied.

Every decision is appended to an audit log whose entries include the previous entry's hash. Editing or deleting an earlier line breaks the chain, after which the gatekeeper refuses to operate.

## 4. Permission Ladder

| Stage | Newly allowed actions | Human approval |
|---|---|---|
| 0 | None; all actions denied | Not applicable |
| 1 | Local compute; hardware read (find, diagnose); self-modification | Required for self-modification |
| 2 | Cloud spend (budget capped); hardware connect | Required if one spend exceeds 20% of the budget |
| 3 | Network read | Not required |
| 4 | Network write; hardware control | Always required |

## 5. The `mecha_` Hardware Layer

Commands follow the grammar `mecha_<code>_<target>`. Current codes are `c0` (connect), `ds1` (diagnose), and `1x` (find and list all hardware). A target can be `all`, a group such as `group:A`, or one drone ID such as `A-001`.

Each command passes one gatekeeper check before a driver is called. Find and diagnose are read-only, connect requires a higher stage, and control actions require the highest stage and a human. Hardware access uses a driver interface with three methods—discover, connect, and diagnose—so the simulated driver can be replaced by a real one in future work.

## 6. The Hive Layer

- **Registry:** unique IDs such as `A-001` and work groups. The current simulation has 100 drones: aerial scouts (group A, 40), ground rovers (B, 30), relay nodes (C, 20), and inspection drones (D, 10).
- **Task allocation:** a pluggable allocator. The baseline is a greedy auction where eligible drones bid based on distance and battery level; the lowest bid wins.
- **Pre-approved envelope:** bounded permissions defined ahead of time, including allowed groups, maximum radius, minimum battery, and expiry. Onboard execution is allowed only inside the envelope; an expired envelope triggers safe mode.
- **Delay-tolerant link simulator:** models one-way delay, blackout windows, and store-and-forward delivery, in the spirit of the Bundle Protocol.

The link simulation uses a 780-second one-way delay and a blackout from 1,000 to 5,000 seconds. Messages sent during the blackout wait until the link reopens. A separate simulated fleet figure shows 16 generated tasks assigned to drones in matching groups. These are prototype simulation outputs, not evidence of physical-system performance.

## 7. Threat Model

This threat model is a draft and will be expanded.

- Tampered genome: detected by the hash seal; the gatekeeper halts.
- Rewritten history: detected by audit-chain verification; the gatekeeper halts.
- Runaway resource use: bounded by the budget cap and human gates on large spends.
- Unsafe or mistaken LLM output: every proposed action passes through the gatekeeper, which fails closed.
- Loss of contact or expired authority: envelope expiry moves the swarm to safe mode.
- Hijacked command channel: signed commands with a cryptographic key per drone are a planned mitigation and are not yet implemented.

## 8. Implementation Status

The current prototype consists of a C core of roughly 400 lines with no dependencies and a Python Hive layer using only the standard library. A demonstration runs a 100-drone simulation through the gatekeeper: it discovers, connects, and diagnoses drones through `mecha_` commands, allocates survey tasks, sends plans over a delayed link with a blackout window, and checks them against an envelope.

Tests so far confirm expected gatekeeper decisions, detection of genome and audit-log tampering, and the kill switch. All hardware is simulated, and no LLM planner is integrated yet. Figures 2–4 in the web version come from running the prototype, not hardware experiments.

## 9. Evaluation Plan

Future work will test these hypotheses in simulation, starting with 10 drones and scaling to 100 or more, using a flight-stack simulator such as PX4 or ArduPilot software-in-the-loop with Gazebo or AirSim:

- **H1, policy enforcement:** the gatekeeper blocks all out-of-policy actions under injected faults and malformed inputs (fuzzing).
- **H2, delay tolerance:** task completion degrades gracefully as one-way delay and blackout length increase.
- **H3, allocation quality:** alternative allocators, such as consensus-based assignment, outperform the greedy-auction baseline in completion time and robustness to drone loss.

Planned metrics are task completion rate, time to completion, number of out-of-envelope actions attempted and blocked, recovery time after blackout, and audit-verification success. These are evaluation plans, not reported results.

## 10. Limitations

- Everything is simulated; no real drones, sensors, or radio links are used yet.
- The LLM planner is not integrated; the current allocator is a classical algorithm.
- Security is incomplete: per-drone cryptographic identity and signed commands are planned.
- The asteroid-hazard use case is limited to detection, tracking, and characterization at the architecture level.

## 11. Roadmap

1. Integrate an LLM planner that proposes plans through tool calls, validated by the gatekeeper.
2. Implement and compare alternative allocation algorithms.
3. Add signed commands and per-drone keys.
4. Build the simulation environment and run the evaluation plan.

## 12. References

References are to be verified and completed before any submission.

1. Bundle Protocol Version 7, IETF RFC 9171.
2. Choi, H.-L., Brunet, L., and How, J. P. “Consensus-Based Decentralized Auctions for Robust Task Allocation.” *IEEE Transactions on Robotics*, 25(4), 2009.
3. PX4 Autopilot and ArduPilot open-source flight stacks (documentation).

## Change Log

- December 16, 2026: v0.2, added Figures 1–4 (architecture, permission ladder, delay-tolerant link, task allocation).
- December 16, 2026: v0.1, initial draft from the project design and the v0.2 prototype.

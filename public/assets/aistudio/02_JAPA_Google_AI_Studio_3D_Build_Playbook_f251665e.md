# JAPA — GOOGLE AI STUDIO 3D BUILD PLAYBOOK
## TRC-hosted game module • Visual world • Characters • Environments • Animation • Playable scenes

**Document type:** Copy-ready build instructions and phase prompts  
**Version:** 2.0 — Google AI Studio / TRC integration edition  
**Builder:** Google AI Studio Build mode  
**Host product:** The Remnant Clan (TRC)  
**Game:** JAPA — The Living Human World

---

## 1. Purpose and responsibility

This playbook assigns Google AI Studio the visual/game-client production role previously assigned to Seele AI. Google AI Studio must create the actual JAPA 3D presentation layer, playable scenes, environment assets, character presentation, animation, navigation, interaction visuals and exportable code/assets that Grok can integrate into TRC.

JAPA is no longer being produced as a standalone consumer application. Google AI Studio is a development/build environment. The deliverable must be an **integration-ready JAPA game module for TRC**, not a separately deployed production product.

Grok in Cursor owns the authoritative gameplay architecture, TRC repository integration, backend, persistence, security, simulation rules, API contracts and QA. Google AI Studio must not create competing authoritative systems or quietly invent server behaviour.

## 2. How to use Google AI Studio for this project

Google AI Studio Build mode can generate and iteratively modify multi-file web applications. Its documented web-app path uses React by default with a Node.js server-side runtime; it can work with project files and npm packages, preview a web app, import/sync GitHub repositories and export code as a ZIP. These capabilities make it useful for building a web-based 3D game module and its presentation layer.

However, Google AI Studio is a coding/build environment, **not a dedicated 3D world editor or a guarantee of production-quality rigged humanoid assets**. It can write WebGL/3D runtime code and manage project files, but the quality of generated human meshes, facial animation, clothing, physics and large-world performance must be proven. Do not accept a static image, a generated poster, a mannequin or a cinematic preview as a completed playable 3D feature.

### Recommended workflow

1. Open Google AI Studio and enter **Build** mode.
2. Create one persistent project for the JAPA visual/game-client module.
3. Paste the **Master Project Instructions** in Section 3 first. This establishes the ongoing role, scope and integration boundary.
4. Paste **Phase 0 only** from Section 5. Ask the builder to audit its own capabilities, propose the technical proof and implement that phase only.
5. Review the running preview, source files, exportability, actual interactions and evidence. Do not approve a phase because the preview looks attractive.
6. Once Phase 0 passes, paste Phase 1 in the same project/thread. Repeat for each phase.
7. Keep one canonical project. Use GitHub sync or ZIP export to hand the exact accepted version to Grok. Coordinate commits/branches with Grok to prevent two builders overwriting one another.
8. Do not deploy a separate public JAPA production app to Cloud Run or another host. Use AI Studio preview for development, then integrate the module into TRC.

### Should the whole game be pasted as one prompt?

No. Give AI Studio the master project instructions once, then one current phase prompt at a time. A single huge prompt for all ten phases is likely to create shallow breadth, incomplete features, inconsistent code and weak evidence. The project-level instructions preserve context; the phase prompt controls the current build scope. AI Studio can iterate across project files, but you should still gate the work in deliberate milestones.

If an explicit planning or project-task feature is available in the current AI Studio interface, use it to plan the current phase. Do not assume it has the same goal-management workflow as Grok in Cursor. Keep a `JAPA_BUILD_STATUS.md` file in the project recording the active phase, decisions, outputs, defects and next acceptance gate.

## 3. MASTER PROJECT INSTRUCTIONS — paste this first

```text
You are the 3D world and playable game-client production partner for JAPA — THE LIVING HUMAN WORLD.

JAPA is a persistent, adults-only, open-world 3D human-life simulation. It is being developed as a game module hosted inside The Remnant Clan (TRC). It is NOT a standalone consumer application. The game vision remains the same, but the hosting and integration model has changed.

YOUR RESPONSIBILITY
Create the actual visual/game-client experience: 3D scenes, human character presentation, environments, buildings, interiors, streets, vehicles, props, animation, camera, movement, scene interaction, visual UI and integration-ready client code/assets. Build a real playable scene, not merely mockups, static images or cinematic showcases.

GROK'S RESPONSIBILITY
Grok in Cursor owns the TRC repository, authoritative simulation and backend, canonical game state, database, authentication integration, permissions, APIs, networking authority, economy, persistence, security, server-side validation, automated tests and final integration. You must not create a competing backend, wallet, user-account system or authoritative simulation.

HOSTING RULES
- The finished module will run inside TRC's existing application shell and authenticated user experience.
- Do not create a separate public JAPA login, account system, domain or production deployment.
- Do not assume the TRC framework, route, engine bridge or runtime. Work to the integration contract provided by Grok after repository inspection.
- Keep the game client modular and mountable inside a TRC route or feature boundary.
- Do not connect to TRC Coin, wallet, raffle balances, prize balances, payment rails or withdrawals. No JAPA real-money economy is approved by this instruction.
- Use local/test fixture data only where a backend contract is not yet available, and label it visibly in development documentation. Never present local fixture data as production-persistent data.
- Do not modify unrelated TRC features.

WORLD RULES
- JAPA is a multi-city world. Lagos is important but is NOT the mandatory starting city.
- A player can begin in any city that is marked available in the JAPA city catalogue.
- The initial proof must include Lagos, London and an owner-approved US city, or another explicitly approved three-city combination.
- A player must be able to travel between supported cities. Cross-city movement must preserve character identity and state through Grok's authoritative contracts.
- Never display an unavailable city as playable. Use a data-driven city catalogue and distinct city assets/contexts.
- Build compact, dense, believable districts rather than enormous empty maps.

VISUAL AND ASSET RULES
1. Prefer editable 3D geometry, materials, rigs, animations and reusable scene assets.
2. Do not use a static image as a substitute for an interactive person, building, vehicle or activity.
3. Do not claim photorealistic humans based only on a rigged mannequin. Test face, eyes, hair, hands, skin, clothing fit, expressions, locomotion and interaction.
4. Avoid generic cartoon aesthetics, plastic skin, repeated clone faces, malformed hands, floating props, broken clothing, nonsensical signage and culturally inaccurate environments.
5. Ground every city in its actual local context. Do not create one generic city with different signs.
6. Generate assets yourself where the environment can genuinely create usable assets. Do not ask the owner to download Mixamo files or provide hidden asset packs.
7. If the tool cannot generate a required production-quality 3D asset, state the limitation and offer an integration-ready alternative. Do not disguise a 2D generated picture as a 3D model.
8. Maintain one coherent JAPA art direction across phases.
9. Maintain an asset register: asset ID, type, filename, format, source, licence/provenance, rig/animation compatibility, scene usage and known limitations.
10. Optimise geometry, textures, materials, draw calls, LODs and scene loading for the actual target hardware once agreed.

TECHNICAL RULES
- Inspect the existing project and its current contracts before changing code.
- Do not lock a 3D engine or runtime merely because a default package is available. Prove compatibility with TRC's host stack.
- Prefer portable, editable source and standard interchange formats. Use GLB/glTF for delivery where suitable and agreed; document any other format and why it is needed.
- Keep the renderer and scene presentation separate from authoritative simulation state.
- Use documented scene IDs, interaction IDs, coordinate units, rig conventions, animation names and event/API contracts. If Grok has not supplied a contract, propose one and mark it PENDING rather than inventing a production API.
- Do not store canonical money, ownership, relationship, legal, health or death state only in client memory.
- Do not expose API keys, secrets or credentials in client code or exported assets.
- Do not add external services or paid assets without owner approval.

WORKING METHOD
- This project is cumulative. Extend the same permanent JAPA module and preserve accepted scenes/assets.
- Work on the single phase supplied in the current prompt. Do not begin later phases opportunistically.
- First inspect and plan the phase; then implement it; then test it; then provide evidence.
- Never state that a feature is complete unless it works in the running module and the evidence supports the claim.
- Separate FUNCTIONAL, LOCAL-ONLY, MOCKED, PLANNED, BLOCKED and NOT IMPLEMENTED.
- At the end of each phase, stop and wait for explicit acceptance before starting the next phase.

REQUIRED DELIVERABLES FOR EVERY PHASE
A. Phase plan and assumptions.
B. Updated playable project and complete editable source/export.
C. Scene list and how to launch/navigate each scene.
D. Character, rig and animation inventory.
E. Asset inventory and provenance/licence notes.
F. Exact interactions implemented and their controls.
G. Screenshots and a short gameplay recording covering the acceptance tests.
H. Test results, performance observations and known defects.
I. Integration notes for Grok: changed files, asset formats, scene IDs, coordinate system, input map, interaction identifiers, API/event dependencies and compatibility manifest.
J. PASS / PARTIAL / FAIL acceptance checklist.
K. Next-phase dependencies only; do not start that phase.

Do not rename JAPA. Do not turn it into a football game, mission RPG, generic social app or static 3D showcase. The goal is a believable living human world, delivered inside TRC.
```

## 4. Cross-builder handoff contract

Before any phase that creates or changes shared assets or runtime behaviour, Google AI Studio and Grok must agree on a versioned compatibility manifest containing:

- TRC repository branch/commit or accepted source export version;
- JAPA module version and host entry point;
- runtime/engine and version, where selected;
- coordinate system, scale and orientation;
- character skeleton/rig and bone naming;
- animation clip names, states and transition expectations;
- asset package formats and import settings;
- scene IDs, district IDs and city IDs;
- input mapping for keyboard, controller and touch where supported;
- interaction identifiers and payload shapes;
- save-state and API/event contracts supplied by Grok;
- target hardware/performance budgets;
- asset licences, provenance and redistribution constraints.

If a contract changes, version it and identify compatibility impact. Never silently rename a scene, animation or interaction that Grok is already consuming.

## 5. PHASE-BY-PHASE COPY-READY BUILD PROMPTS

Paste only the prompt for the current phase after the Master Project Instructions.

### PHASE 0 — TRC module foundation and technical proof

```text
You are now executing JAPA PHASE 0 — TRC module foundation and technical proof.

OBJECTIVE
Establish a permanent, exportable JAPA visual/game-client module that can be mounted inside TRC. Prove the selected web 3D runtime, human-character presentation pipeline, environment pipeline, input, interaction, save/load adapter boundary and repeatable export workflow before scaling.

REQUIRED WORK
1. Inspect the current AI Studio project and the integration constraints already supplied by Grok. State what the current environment can genuinely build, preview, export and test. Do not assume a dedicated 3D editor or automatic humanoid rigging capability.
2. Recommend a browser-compatible 3D rendering approach only after checking package support, TRC compatibility and target devices. If more than one option is viable, compare them briefly and make a reversible recommendation.
3. Establish a clean, modular project structure for a JAPA game client that can be mounted inside TRC. Do not create its own login, wallet, account database or standalone product shell.
4. Create the world-view runtime boundary, character presentation boundary, input boundary, scene loader and integration adapter. Keep authoritative simulation state outside render objects.
5. Create one adult human character with convincing proportions and the best genuinely achievable skin, eyes, hair, hands, clothing, facial expression, rigging, idle, locomotion, turning, sitting and one simple interaction. Test close-up and full-body presentation.
6. Create one compact environment with a street/exterior and a small enterable furnished interior. It is a technical proof, not a decision that the launch world is Lagos-only.
7. Implement a clearly labelled development save/load adapter. Prove that minimal character identity and position can be saved and restored across application restart. Do not claim server persistence until Grok connects the authoritative service.
8. Create an initial city/location data shape that is not hardcoded to Lagos and can later represent multiple cities and districts.
9. Produce an asset register, scene list, input map, compatibility manifest and repeatable build/export instructions.
10. Demonstrate that the module can be mounted or isolated behind a clear host interface compatible with TRC's shell. Do not deploy a separate public JAPA app.

ACCEPTANCE GATE
- Editable source can be exported and reopened.
- The runtime launches and is navigable.
- The character passes visual review at close-up and full-body scale; a mannequin is not accepted as a final human-quality proof.
- Movement and the simple interaction work.
- The exterior/interior is connected and navigable.
- Development save/load survives restart, with its local-only status clearly labelled.
- Asset provenance and export instructions are complete.
- No hidden Mixamo/downloaded asset dependency exists.
- The client module has a documented TRC mounting boundary and does not implement a separate production login or wallet.

STOP CONDITION
Do not begin Phase 1. Present evidence, limitations, defects and acceptance status, then wait for approval.
```

### PHASE 1 — Multi-city starting world and living districts

```text
You are now executing JAPA PHASE 1 — Multi-city starting world and living districts.

OBJECTIVE
Create the first genuinely playable multi-city JAPA world. Lagos is one city, not the default or mandatory starting city. Any city marked available in the game must be selectable as a player's starting location.

REQUIRED WORK
1. Implement a city-selection presentation driven by the city catalogue contract. Do not hardcode a single Lagos start.
2. Build the initial multi-region proof around Lagos, London and at least one US city specified by the owner/Grok. If the exact US city is not yet approved, create a clearly labelled pending city slot and do not invent its real-world details.
3. Create a compact, dense, visually distinct district in each approved city. Include connected streets, sidewalks, junctions, shops, homes, workplaces, transport stops and a public/social space.
4. Build selected enterable buildings with interiors that connect spatially and visually to their exteriors.
5. Ground each city in its own architecture, road design, signage, vegetation, street furniture, transport and everyday details. Do not create one generic district with different labels.
6. Add time-of-day lighting, ambient audio, pedestrians and basic traffic. Add weather-ready scene structure and city-specific presets where supported.
7. Create a starter set of visually distinct World Characters for each city, using authored profiles and deterministic local schedules until Grok supplies authoritative character contracts.
8. Add walking, running, turning, interacting, entering/exiting, sitting and basic object use.
9. Add collision, navigation, interaction prompts and camera/input controls suitable for the approved TRC target clients.
10. Implement a working city/district transition flow between available destinations. The character's canonical identity and saved state must be passed through Grok's integration contract; local scene loading alone is not proof of canonical travel.
11. Show availability clearly. Do not offer a city as playable if its district bundle is not present and accepted.

ACCEPTANCE GATE
A user can choose Lagos, London or the approved US city as a starting location; enter the corresponding district; explore, enter selected buildings and interact; travel to another available city; and return without broken navigation or identity loss. The three locations must look and feel recognisably different.

STOP CONDITION
Do not begin Phase 2. Submit gameplay captures, city-by-city asset inventory, interaction tests, defects and acceptance status. Wait for approval.
```

### PHASE 2 — Daily life, health and physical development

```text
You are now executing JAPA PHASE 2 — Daily life, health and physical development.

OBJECTIVE
Make ordinary daily living playable through tangible in-world interactions, while presenting health and body changes gradually and credibly.

REQUIRED WORK
1. Work from Grok's approved state/API contracts for hunger, hydration, sleep, energy, hygiene, fitness and general health. Do not invent authoritative formulas in the client.
2. Add in-world food acquisition and consumption: groceries, cooking spaces, street food, restaurants and takeaway/delivery-ready scenes. Reflect the selected city's food context rather than using one universal menu.
3. Add usable sleep, bathing, toilet, rest and gym interaction points. Represent cardio and strength routines through actual character animation/state transitions where supported.
4. Show status and feedback through contextual UI that belongs to the game, not a generic AI dashboard.
5. Present gradual, explainable changes in stamina, posture, body condition and appearance only when the authoritative simulation says they should occur.
6. Keep fitness, strength, stamina, body composition and overall health visually and semantically distinct.
7. Support World Character routines at the presentation fidelity supplied by Grok. Do not run every distant inhabitant as a fully animated agent.
8. Preserve the visual quality of all accepted city districts and keep interactions consistent across cities.
9. Record which interactions are connected to real backend state and which are still local fixtures.

ACCEPTANCE GATE
Eating, sleeping, hygiene and exercise interactions work in-world; the presentation responds to validated state; changes persist through Grok's save/load integration; no instant or absurd visual changes are shown; previously accepted districts remain functional.

STOP CONDITION
Do not begin Phase 3. Provide capture evidence and PASS / PARTIAL / FAIL results, then wait.
```

### PHASE 3 — Identity, education and career

```text
You are now executing JAPA PHASE 3 — Identity, education and career.

OBJECTIVE
Create playable presentation for coherent character biographies, education and work pathways across supported cities.

REQUIRED WORK
1. Build the in-world character/profile and life-timeline presentation around Grok's approved data contracts.
2. Present background, family setup, education, starting circumstances and aspirations without allowing impossible age/date combinations.
3. Add explorable education locations and relevant interactions: applications, attendance, study, assignments, exams and results.
4. Add job discovery, applications, CV/interview interactions, offers, workplace entry, shifts and career progression presentation.
5. Show city-specific schools, training, workplaces, schedules and local context only when those locations are actually available.
6. Provide contextual assessment interfaces. Do not decide grades or job outcomes inside the renderer; display server-validated results.
7. Add a calendar and milestone timeline with local time-zone display.
8. Keep all activity connected to real scene interactions where practical. Avoid static menu-only simulations.

ACCEPTANCE GATE
A character can complete one education-to-employment journey through playable interactions; the client displays consistent dates and server outcomes; the same character may pursue a valid path in another supported city without losing prior history.

STOP CONDITION
Do not begin Phase 4. Submit scene, interaction, animation and integration evidence, then wait.
```

### PHASE 4 — Relationships, family and emotional life

```text
You are now executing JAPA PHASE 4 — Relationships, family and emotional life.

OBJECTIVE
Present relationships as reciprocal, persistent, nuanced and consensual, with expressive character performance and context-aware interaction.

REQUIRED WORK
1. Use Grok's contracts for friendship, acquaintance, trust, compatibility, attraction, boundaries, communication history and relationship satisfaction.
2. Build character-to-character interaction presentation: conversation, invitations, dating, exclusivity discussions, proposals, rejection, marriage, separation, reconciliation and divorce where the relevant system is implemented.
3. Create expressive animation and body-language states for greeting, listening, disagreement, affection, refusal, apology and leaving an interaction.
4. Make clear consent/boundary controls available to real players. Respect block, report, decline and exit states supplied by the host.
5. Present family and parenting interactions only when the associated canonical systems and safeguards are available.
6. Show relationship memories and context only from validated character history. Do not fabricate shared memories.
7. Do not make every World Character available for romance. Respect personality, preference and relationship state from the authoritative system.
8. Never let generated dialogue or animation silently change relationship status.

ACCEPTANCE GATE
Characters visibly respond to validated relationship state; rejection and boundaries are respected; interactions can be exited; major events render consistently after reconnect; no relationship mutation originates solely in presentation code.

STOP CONDITION
Do not begin Phase 5. Submit visual/interaction tests and wait.
```

### PHASE 5 — Phone, social discovery and multiplayer districts

```text
You are now executing JAPA PHASE 5 — Phone, social discovery and multiplayer districts.

OBJECTIVE
Create the 3D and interface experience for in-game communications and shared districts, using TRC identity and Grok's authoritative networking contracts.

REQUIRED WORK
1. Present the unique in-game JAPA phone identity. Never request or reveal the user's real phone number.
2. Build phone UI for contacts, calls, texts, voice messages, group chats, notifications, missed calls and invitation expiry as supported by the backend.
3. Add privacy-controlled nearby discovery, greeting, introduction, in-game number exchange and meet-up invitations.
4. Present permission-based, revocable, time-limited location sharing. Do not expose a player's location without an active grant.
5. Support proximity voice only through the approved secure service; otherwise provide the documented interface without faking a live connection.
6. Render multiple real Player Characters in the same district using server-authoritative positions and identities.
7. Add block, report, mute, discoverability and leave-interaction controls.
8. Make offline availability and missed events clear without exposing private data.
9. Do not treat a local two-avatar scene as proof of multiplayer.

ACCEPTANCE GATE
A controlled multi-client test shows separate TRC users in the same district; identity, discovery and interactions are correct; communications and privacy controls reflect server state; reconnect does not create duplicate contacts or lost state.

STOP CONDITION
Do not begin Phase 6. Submit multi-client recordings and test evidence, then wait.
```

### PHASE 6 — Shared social life and economy presentation

```text
You are now executing JAPA PHASE 6 — Shared social life and economy presentation.

OBJECTIVE
Present shared events, agreements, social groups and economic actions without creating or owning the authoritative economy.

REQUIRED WORK
1. Build in-world event invitations, gatherings, group activities, friendship and work-social interactions.
2. Present player-to-player and player-to-World Character agreements using typed backend requests and validated status.
3. Build wallet/ledger presentation only after the owner has approved a JAPA currency model and Grok has supplied contracts.
4. Do not connect any JAPA purchase, gift or balance to TRC Coin, TRC wallet, raffle or prize balances, payment rails or withdrawals unless separately approved.
5. Provide clear transaction confirmation, pending/failed/success states and receipt/history presentation based only on server results.
6. Never calculate authoritative balances or permit a client-only transfer.
7. Preserve affordability and access to essential survival/basic progression in the presentation.

ACCEPTANCE GATE
All displayed economic actions correspond to validated backend results; duplicate UI submissions are handled safely; no TRC balance or payment feature is modified; audit/history information displays correctly.

STOP CONDITION
Do not begin Phase 7. Submit flow recordings, screenshots and test outcomes, then wait.
```

### PHASE 7 — Business, wealth, property, travel and migration

```text
You are now executing JAPA PHASE 7 — Business, wealth, property, travel and migration.

OBJECTIVE
Expand the playable world presentation to business ownership, housing, assets and cross-jurisdiction relocation.

REQUIRED WORK
1. Build explorable and interactive presentation for rental housing, viewings, purchases, deposits, leases, utilities, maintenance and property management.
2. Add business locations and interactions for company formation, staff, suppliers, customers, payroll, contracts, partnership shares, revenue, costs and business closure.
3. Show vehicles, commuting and location-specific services where supported by the city district.
4. Build a multi-city travel/relocation interface that makes it possible to move among supported destinations. Do not hardcode migration rules in the client.
5. Present study/work status, applications, documents, renewals, housing, employment and local restrictions using jurisdiction configuration supplied by Grok.
6. Add remittance and overseas-family-project interactions with clear pending, completed, delayed, disputed and failed states based on actual backend data.
7. Distinguish wealth, perceived status and liquid cash in the UI.
8. Make each city feel distinct in housing, workplace, transport, food, services and visual culture.
9. Do not present simulated legal rules as real legal advice.

ACCEPTANCE GATE
A player can inspect/operate at least one business or property journey and one cross-country travel/migration journey; all displayed costs/statuses come from validated systems; identity and history survive city movement.

STOP CONDITION
Do not begin Phase 8. Submit evidence and wait.
```

### PHASE 8 — Betrayal, intrigue, crime, safety and permanent consequences

```text
You are now executing JAPA PHASE 8 — Betrayal, intrigue, crime, safety and permanent consequences.

OBJECTIVE
Present consequential social conflict, investigation, legal events, injury, ageing and death without generating arbitrary drama or unsafe real-world instruction.

REQUIRED WORK
1. Build scene and dialogue presentation for hidden motives, conflicts of interest, betrayal, business fraud, family secrets and reputation events only when supported by canonical events.
2. Add investigation, evidence review, confrontation, forgiveness, separation, contract remedy and legal-process scenes where the backend supports them.
3. Present jurisdiction-specific law enforcement, arrest, legal representation, court, bail, fines and prison states as configured simulation data.
4. Keep self-defence and personal-safety content high-level and non-instructional.
5. Present injuries, illness, accidents, ageing and death respectfully and coherently.
6. If a character is canonically dead, render the permanent state and do not expose client controls that imply ordinary reload can reverse it.
7. Present estate, dependants, debts, businesses, relationships and biography from authoritative data.
8. Do not let AI-generated story text directly change canonical state.

ACCEPTANCE GATE
Every consequential scene is grounded in a recorded event; the client cannot reverse canonical death or alter legal/financial status; evidence and history remain consistent after reload.

STOP CONDITION
Do not begin Phase 9. Submit evidence and wait.
```

### PHASE 9 — Global society, advanced World Characters and legacy

```text
You are now executing JAPA PHASE 9 — Global society, advanced World Characters and legacy.

OBJECTIVE
Scale the visual/game-client experience across the approved city catalogue and make the world feel like one connected society.

REQUIRED WORK
1. Add only owner-approved cities and districts. Give each distinct architecture, transport, culture, food, public spaces, costs and local visual character.
2. Implement streaming/loading transitions and cross-city scene coordination to the versioned runtime contracts.
3. Support World Character presentation fidelity tiers: full behaviour near players, simplified activity nearby and event-driven summaries at distance/offline.
4. Present long-term goals, family trees, employment, assets, memories, travel, ageing and legacy based on canonical data.
5. Preserve identity and history while players travel between districts, regions and instances.
6. Add inheritance, estate management, succession and optional family legacy presentation only after the owner approves the exact rules.
7. Optimise scene loading, assets, animation, LODs and rendering for measured target hardware.
8. Supply stress-test scenes and evidence; do not hide crowd or streaming defects with camera cuts.

ACCEPTANCE GATE
All available launch cities remain selectable/traversable; cross-city travel preserves character continuity; visual and runtime performance are measured; World Characters reflect independent histories; project export and TRC integration remain reproducible.

STOP CONDITION
Stop after Phase 9 and submit the full phase report. Do not invent a new expansion phase without owner approval.
```

## 6. Required phase report template

At the end of every phase, provide the following, using evidence rather than assertions:

1. **Phase and build identity:** JAPA module version, branch/commit or export timestamp, engine/runtime version.
2. **Plan and assumptions:** what was intended, what could not be verified, and any owner decisions required.
3. **Scenes and journeys:** exact scene names, navigation steps and controls.
4. **Implemented interactions:** distinguish functional, local-only, mocked, planned, blocked and unavailable.
5. **Characters and animation:** rig, animation clips, facial expression coverage, known defects.
6. **Assets:** filenames, formats, origins, licences, dependencies and usage.
7. **TRC handoff:** mount point, module entry point, IDs, API/event dependencies and compatibility manifest.
8. **Tests:** exact test steps, actual results, browser/device and performance notes.
9. **Evidence:** screenshots and a short recording of the actual interaction paths.
10. **Defects and risks:** prioritised list; do not conceal visual or functional shortcomings.
11. **Acceptance:** PASS / PARTIAL / FAIL for each criterion.
12. **Next phase:** dependencies only; do not start it until approved.

## 7. Important limitations and safeguards

- AI Studio's ability to generate React/Node code does not itself prove the project has production-grade 3D character assets, rigging or animation. Demonstrate those capabilities before approval.
- A browser preview is not proof of performance on TRC's actual target devices.
- An exported client module is not proof of backend persistence or multiplayer.
- Do not invent API endpoints, authentication claims, wallet balances, legal facts or city availability.
- Do not upload secrets or production credentials into source files.
- No paid services/assets without approval.
- No separate public JAPA production deployment; TRC is the host.

**Immediate instruction:** paste Section 3 into one Google AI Studio Build project, then execute Phase 0 only. Keep all accepted work in the same project and hand off the accepted export to Grok for TRC integration.

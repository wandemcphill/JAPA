# JAPA — THE LIVING HUMAN WORLD
## Master Product Specification for the TRC-Hosted Game

**Document type:** Product vision, system scope and phased production contract  
**Version:** 2.0 — TRC integration edition  
**Status:** Working production specification; not a claim that any feature is already implemented  
**Host platform:** The Remnant Clan (TRC)  
**Game name:** JAPA — do not rename

---

## 1. Purpose of this document

This is the single product reference for JAPA. It defines the experience, the world, the people who inhabit it, the life-simulation systems, the multi-city launch direction, the TRC hosting boundary and the cumulative development roadmap.

JAPA was originally framed as a standalone game. The delivery model has now changed: **JAPA will be built as an embedded game experience inside TRC**. TRC is the host platform and the place through which users access JAPA. JAPA must not become a separately branded, independently deployed consumer application with its own disconnected login, wallet or user-account system.

The game itself remains the same in ambition and identity. The change is in how it is delivered, hosted, authenticated and integrated. Build a coherent JAPA module that lives inside the existing TRC product, reuses suitable TRC infrastructure after inspection, and keeps JAPA gameplay state properly separated from unrelated TRC systems.

This specification is intended to be read by Google AI Studio, Grok in Cursor and any later development partner. Their responsibilities are separated in the companion playbooks.

## 2. The product in one sentence

**JAPA is a persistent, adults-only, open-world 3D human-life simulation in which real players and independent World Characters live interconnected lives across a growing network of cities and countries.**

JAPA is not a sequence of fixed missions. A player creates a human character and lives through education, work, relationships, family, migration, wealth, hardship, business, ageing and ultimately death. The world should feel like entering a living society, not selecting activities from a menu.

Players should be able to walk through streets, enter buildings, meet people, talk, work, eat, exercise, study, date, marry, raise a family, run businesses, travel between supported cities, relocate, make friends, betray people, experience loss and build lives that differ meaningfully from one another.

The world is not built around a single hero. People have their own identities, schedules, obligations, ambitions, finances, relationships, memories and agency.

## 3. Important product-direction changes

### 3.1 JAPA is hosted inside TRC

- JAPA is accessed from the existing TRC experience and remains within TRC navigation, account/session context and product shell.
- The exact route, mounting method, runtime and integration architecture must be discovered from the TRC repository. Do not invent a route or assume a framework before inspecting the codebase.
- JAPA may have a dedicated game runtime or rendering surface, but it must be presented as a TRC-hosted module, not as a separate public application.
- Do not create a second public login, independent user identity system, separate consumer domain or separate production deployment unless the owner explicitly approves a technical exception.
- Reuse TRC authentication and stable account identity where appropriate. Map a TRC account to JAPA player identity through an explicit, secure adapter. A TRC account identity is not the same thing as a JAPA character biography.
- Keep JAPA characters, histories, relationships, inventory, locations and simulation records in a clearly namespaced JAPA domain. Do not mix game state into unrelated TRC product tables or services without a documented reason.
- Reuse existing TRC services only after reviewing their contracts, authorization model, reliability and suitability. Do not duplicate authentication, notifications, moderation or other infrastructure when an appropriate service already exists.
- Do not change, destabilise or bypass existing TRC games, wallet, raffle, Chase, Danfo, account, payment or other product functionality as a side effect of JAPA work.

### 3.2 Multi-city launch: players do not have to start in Lagos

The original Lagos-first starting restriction is removed. **A player may begin in any city that is available in the live JAPA city catalogue.** Lagos is an important location, but it is not the mandatory starting point and must not be treated as the only launch city.

The launch experience must be designed around a multi-city world. The initial city catalogue should include Nigerian and international locations. London, Nigeria and the United States are explicit cross-region examples in the intended experience. The exact city list—such as which Nigerian cities, which London districts and which US cities are available—must be configurable and confirmed by the owner before production lock.

Rules:

- Every city marked **available** in the game must be selectable as a starting location, subject to the approved character-creation and world rules.
- A player in London must be able to travel to a supported US city or a supported Nigerian city, and a player in Nigeria must be able to travel to supported international destinations.
- City travel and relocation must preserve the same canonical character identity, biography, possessions, relationships, financial records and life history.
- Travel must move the character between real supported city/district instances. Do not fake cross-city travel by merely changing a label or displaying a destination image.
- The travel experience can be staged: basic working travel between available cities belongs in the early world slice; deeper visas, work/study permissions, local law, tax and migration consequences are expanded in Phase 7.
- Do not display unavailable cities as playable destinations. The city catalogue must expose availability, region, district coverage, supported systems and release status.
- Cities must be meaningfully distinct in geography, architecture, transport, services, language context, prices, social norms and jurisdictional configuration. Do not create one generic city and change its name.

The first multi-city proof should include Lagos, London and at least one owner-approved US city, or another explicitly approved three-location combination that proves Nigeria-to-UK-to-US-style movement. This is a proof scope, not a permanent restriction on future cities.

### 3.3 Builder responsibilities

- **Google AI Studio:** creates the visual/game-client module, 3D scenes, character presentation, environments, animation, interactions and exportable presentation-layer code/assets. It must work to documented integration contracts and must not invent authoritative backend state.
- **Grok in Cursor:** owns repository engineering, TRC integration, authoritative gameplay systems, server-side rules, persistence, permissions, APIs, security, networking contracts, migrations, tests and final integration.
- **TRC:** remains the host product. JAPA is one of its game experiences.

The responsibilities are complementary. Neither builder may create a competing implementation of the same subsystem without an agreed reason.

## 4. What JAPA is — and is not

**JAPA is:**
- A persistent human-life simulation with open-ended paths.
- A multi-city society containing platform-controlled World Characters and real Player Characters.
- A connected world of relationships, careers, money, health, family, law and social life.
- A visually convincing 3D world with believable people, movement and environments.
- A game in which inhabitants have independent lives.
- A game module hosted inside TRC.

**JAPA is not:**
- A conventional mission-based RPG with a fixed story.
- An empty city populated only when real users log in.
- A collection of unrelated mini-games or disconnected feature demos.
- A generic cartoon world or static dashboard presented as a 3D game.
- A world where every character exists only to serve the player.
- A second standalone product with a separate account and unapproved economy.

## 5. Core design principles

1. **One interconnected simulation.** Health, relationships, money, work, family, appearance, location and reputation influence one another.
2. **Player agency with uncertainty.** Decisions are meaningful; outcomes are not always obvious or guaranteed.
3. **Persistent consequences.** Significant events are recorded and can resurface later.
4. **Independent society.** World Characters have goals, families, schedules, finances and histories, including while the player is offline.
5. **Simulation is authoritative; AI is the storyteller.** Deterministic, validated systems own money, property, marriage, legal status, contracts, health state and death. Generative AI may produce dialogue and narrative framing but may not invent canonical facts or execute transactions.
6. **Visual quality is a product requirement.** Human appearance, facial expression, hands, clothing, animation, interiors, streets, transport and lighting must be inspected rather than assumed.
7. **Multi-city coherence.** Moving between supported cities must preserve identity and history while adapting the world to local context.
8. **TRC integration without platform contamination.** Use TRC as the host and reuse suitable services, but do not couple JAPA gameplay rules to TRC features unnecessarily.
9. **Incremental delivery.** Every phase extends one permanent, editable JAPA module. Do not create disposable demonstrations that cannot be integrated.
10. **Responsible emotional design.** Companionship must not exploit vulnerability or claim to cure depression or replace human relationships or professional care.

## 6. The people who inhabit JAPA

### 6.1 World Characters

World Characters are platform-controlled inhabitants. They are not merely quest-giving NPCs. They need identities, appearances, personalities, memories, schedules, jobs, finances, family histories, relationships, ambitions, fears and independent decision-making.

They may succeed, struggle, marry, have children, move between supported cities, change careers, commit wrongdoing, help others, betray people, age and die. Their lives should continue at an appropriate simulation fidelity when players are offline.

### 6.2 Player Characters

Player Characters are controlled by real TRC users. They inhabit the same world as World Characters, use the same public spaces and can meet, communicate, date, marry, form families, work together, own businesses, compete and become rivals. Their identity and life state must persist across sessions and cities.

A TRC user account and a JAPA Player Character must be linked through a secure, explicit mapping. Do not assume every TRC profile field should be exposed in the game. Collect and expose only what JAPA needs.

### 6.3 Coexistence

The world must not feel divided into a player zone and an NPC zone. Both populations should look and behave as inhabitants of the same society. The interface may provide appropriate identity and privacy indicators, but the simulation remains coherent.

## 7. Character creation and lifetime

- Create adult male and female characters with meaningful appearance customisation, body characteristics, hairstyles, clothing, voice and presentation.
- Let the player choose a starting city from the current available-city catalogue. Starting location must not be hardcoded to Lagos.
- Define age, birthplace, family structure, birth order, parents, siblings, family circumstances, education and starting resources.
- Keep biography internally consistent: age, school years, university dates, graduation, NYSC where applicable, work experience and travel/migration history must make sense.
- Capture aspirations and preferences: career, business, family, parenthood, lifestyle, travel, migration and personal ambitions.
- Allow aspirations to change naturally as circumstances change.
- Support a complete life cycle. Initial playable character creation may start with adults; childhood and child-life scope must follow age-rating and safeguarding decisions.
- Support ageing, retirement and death. Death is permanent in canonical state once Phase 8 is accepted.

## 8. The Life Decision Engine

Significant life events should repeatedly present contextual decisions throughout a character's life, not only at character creation. Decision opportunities may emerge across relationships, work, business, education, money, health, family, crime, travel, migration, social encounters and everyday responsibilities.

Decisions may have immediate, short-term, long-term or dormant consequences. A questionable business deal may increase money today, appear to have no immediate effect, lead to dismissal, damage a company or resurface years later through an audit, whistleblower or former associate.

Do not reveal an objectively correct choice. The player should make decisions with incomplete information, competing interests and realistic uncertainty. Ordinary movement and routine interactions should remain direct gameplay rather than being turned into constant decision screens.

Each consequential decision should record actor, date/time, location, participants, selected option, financial effects, immediate state changes and future trigger conditions.

## 9. Core life systems

**Relationships and romance:** Friendship, dating, exclusivity, proposals, rejection, marriage, breakups, reconciliation, affairs, jealousy, trust and compatibility.

**Marriage and family law:** Prenuptial agreements, marital assets, divorce, legal costs, maintenance, custody and jurisdiction-specific outcomes.

**Children and parenthood:** Pregnancy, childbirth, adoption where designed, parenting, schooling, childcare, child support, family disagreements and adult children.

**Health and physical development:** Hunger, hydration, nutrition, sleep, illness, injury, fitness, body composition, ageing and visible physical changes.

**Food and restaurants:** Groceries, cooking, takeaway, delivery, restaurants, cuisine, portion size, price and nutritional variation by city.

**Fashion and social perception:** Clothing, grooming, hairstyle, footwear, accessories, condition, occasion appropriateness and social presentation.

**Property and lifestyle:** Renting, buying, mortgages where applicable, utilities, maintenance, vehicles, luxury goods, debt and ownership.

**Careers and education:** School, university, exams, skills, interviews, employment, promotion, dismissal, retraining and career changes.

**Business and economy:** Company creation, ownership, employees, partnerships, contracts, revenue, costs, fraud, disputes, failure and sale.

**City travel and migration:** City discovery, travel, relocation, study/work status, applications, housing, employment, renewals, restrictions and country-specific rules.

**Crime, safety and law:** Risk, investigations, legal processes, self-defence training at a high level, arrest, court proceedings, imprisonment, injury and permanent death.

**Emotional life:** Loneliness, trust, attachment, grief, stress, confidence, companionship, conflict, resilience and social support.

**Death and legacy:** Natural death, illness, accidents, inheritance, estate, family memory and optional future generational play.

## 10. Emotional companionship and social wellbeing

JAPA should allow characters to become friends, trusted confidants and romantic partners. Players may call or message people, share concerns, receive advice, celebrate achievements, apologise, disagree and reconnect. Characters should remember important shared events and respond consistently with personality and relationship history.

The system must not deliberately exploit emotional vulnerability. It must not claim to cure depression, replace human relationships or substitute for professional care. Include boundaries, consent, blocking, reporting, interaction exit and appropriate privacy settings.

## 11. In-game phone and social discovery

- Every character may have a unique in-game JAPA phone identity. Never expose a real user's telephone number.
- Support contacts, calls, texts, voice messages, group chats, notifications, missed calls and invitation expiry as phases permit.
- Nearby Player Characters may be discoverable through open-world encounters, subject to privacy settings.
- Players may greet, wave, introduce themselves, exchange in-game contact details or invite someone to meet.
- Proximity voice must account for distance and environment and must use a secure, reviewed service if implemented.
- Location sharing is permission-based, revocable and optionally time-limited.
- Offline interactions may support missed calls, messages, invitations and availability indicators.
- A player must be able to decline contact, block another player, leave an interaction and control discoverability.

## 12. Multi-city world and travel model

JAPA is one persistent society distributed across supported city and district instances—not a set of isolated city games. Each city is an authored world location with a catalogue record, jurisdiction, region, districts, environment package, service availability, local economy parameters and release status.

A player may choose any available city at character creation. Later, they may travel or relocate to another available city. A move must preserve canonical identity and all relevant history. World Characters may also move, work, form relationships and establish lives across supported locations as simulation fidelity increases.

The city catalogue must be data-driven. Do not hardcode the city list into multiple screens or APIs. Each city record should include at least:

- stable city and country identifiers;
- display name, region and jurisdiction;
- launch/availability state;
- supported districts and travel links;
- asset/environment bundle references;
- local time zone and calendar configuration;
- language/context metadata where relevant;
- configurable costs, salaries, services and legal parameters;
- content version and provenance for material local facts.

Starting in London, a supported US city or Nigeria must be a valid choice when that city is marked available. Travel should work between available destinations. Phase 7 deepens the system with visa/work/study status, local law and relocation obligations. Those systems must not be used as an excuse to make the early multi-city travel flow a fake menu.

## 13. Multiplayer society

JAPA should evolve toward a shared persistent world in which real users and World Characters coexist. Players may become friends, date, marry, have children, work together, establish businesses, invest, employ others, compete, betray partners and become rivals.

Use geographically organised districts and coordinated instances; do not attempt to place every player in one unlimited server. Players in the same district should meet, and friends/groups should be able to remain together where the networking design supports it. Moving between instances or cities must not alter canonical identity, assets, relationships or life history.

Contracts, money, ownership, character identity and family state must be server-authoritative. A local two-avatar preview is not proof of multiplayer.

## 14. TRC hosting and integration contract

1. TRC is the host application and product shell. JAPA must appear within TRC's navigation and authenticated experience.
2. Inspect the actual TRC repository before selecting the route, framework integration, runtime, bridge, database patterns or deployment method.
3. Reuse existing TRC login/session identity through a secure adapter. Do not create a second login flow.
4. Keep the JAPA game client modular and mountable from a TRC route or feature boundary. Do not require users to leave TRC to play.
5. Keep canonical JAPA simulation and data in an isolated JAPA domain with stable IDs, server-side validation and documented APIs/events.
6. Reuse the existing TRC data platform, queue, storage, notifications, moderation or deployment infrastructure only after verifying suitability and avoiding duplicate services.
7. **Do not automatically use TRC Coin, TRC wallet balances, raffle balances, prize balances, payment rails or withdrawal features as JAPA money.** JAPA's in-world economy remains a separately designed simulation until the owner explicitly approves any integration.
8. Do not change existing TRC wallet, raffle, Chase, Danfo, games, accounts, payment or monetisation rules as a side effect of JAPA.
9. Do not deploy a separate public JAPA product or Cloud Run app as the production destination. Development previews and export workspaces are allowed; production access must be through TRC.
10. Keep a documented compatibility manifest between the AI Studio presentation module and Grok's TRC integration.

## 15. Cross-phase technical architecture requirements

### 15.1 Separate presentation from simulation

The 3D client presents the world. The authoritative simulation layer owns canonical facts: identity, age, money, inventory, employment, relationships, marriage, property, contracts, health state, location, death and life history. A client must not award itself money, change ownership, reverse death or fabricate a relationship.

### 15.2 Persistent data and event history

Use stable identifiers for players, characters, World Characters, contacts, businesses, properties, city locations and relationships. Record important changes as auditable events, including actor, timestamp, prior state, new state and reason. Support save/load, backups, schema migrations and recovery testing. Keep a canonical character biography assembled from validated events.

Protect personal data and minimise retention of voice and message content. Define consent, moderation, retention and deletion policies.

### 15.3 AI dialogue and narrative

Generative AI may create dialogue, contextual responses and narrative variations. It must be grounded in structured character profiles, memories, relationship state and authoritative world facts. It must not independently create transactions, alter legal status, change inventory or declare a character dead. Proposed state changes must pass explicit game-rule validation.

### 15.4 Simulation scale

Use simulation tiers. Characters near the player may use full animation and interaction. Nearby district characters may use simplified schedules and state updates. Distant or offline characters should use event-driven updates and scheduled summaries. Do not run every person as a full 3D agent or continuous language-model process.

### 15.5 Performance and platform decisions

Target platform(s), minimum hardware, frame-rate targets, graphics settings, network regions and concurrency targets must be agreed after inspecting TRC's actual supported clients and the Phase 0 technical proof. Do not assume a high-end desktop build automatically runs on mobile. If mobile and desktop are both targets, design scalable assets and rendering tiers from the beginning.

## 16. Incremental production roadmap

All phases are cumulative and extend one permanent TRC-hosted JAPA module. The master roadmap is shared by both builders, but each builder receives only the current phase-specific prompt for execution. Do not ask either AI to generate the whole game in one pass.

### PHASE 0 — TRC integration foundation and technical proof

**Purpose:** establish the permanent JAPA module inside TRC and prove the rendering, character, environment, persistence and handoff pipeline before scaling.

**Requirements:**
1. Inspect the TRC repository, current branch, app shell, routes, authentication/session model, data layer, game integrations, build/deploy process and target clients.
2. Identify the safest module boundary for JAPA and document how it is mounted inside TRC. Reuse existing game-runtime patterns only when they are suitable.
3. Establish one permanent JAPA source/project structure, asset catalogue, scene organisation, configuration and repeatable export/import workflow.
4. Compare viable browser-based 3D approaches against TRC's actual stack. Do not lock an engine or framework without a recorded technical proof.
5. Produce one adult human character with credible proportions, skin, eyes, hair, hands, facial expression, rigging, idle, locomotion, turning, sitting and a simple interaction. Test close-up and full-body views.
6. Produce one compact, enterable test environment with an exterior and furnished interior. The environment is a technical proof, not a Lagos-only product decision.
7. Implement a minimal character identity linked to the authenticated TRC user through an explicit adapter, plus save/load proof that survives restart.
8. Define JAPA data/API/event contracts, asset formats, coordinate units, rig/animation naming, input mapping and performance budgets.
9. Create a repeatable test scene and visual acceptance checklist.

**Acceptance gate:** the module runs inside TRC's actual development shell; TRC authentication is reused without exposing secrets; an editable export opens independently; the character looks and moves credibly; the environment is navigable; interaction works; state survives restart; no essential feature depends on a hidden paid/downloaded asset; unrelated TRC features remain intact.

### PHASE 1 — Multi-city starting world and first living districts

**Purpose:** turn the technical proof into a small but coherent multi-city world. Lagos is one location, not the mandatory starting location.

**Requirements:**
1. Establish a data-driven city catalogue and availability state.
2. Seed the first multi-region proof with Lagos, London and at least one owner-approved US city, or another approved three-city combination that proves cross-region travel.
3. Ensure every city marked available can be selected as a character's starting city.
4. Build one compact, dense, culturally grounded district in each initial launch city. Each should include connected streets, sidewalks, junctions, shops, homes, workplaces, transport stops and public/social spaces at an achievable scale.
5. Make selected buildings enterable, with interiors that connect spatially and visually to the exterior.
6. Add day/night lighting, ambient sound, basic traffic and pedestrian movement; weather may be staged by city.
7. Create a starter population of World Characters with distinct appearances, age bands, occupations, routines and simple social purpose.
8. Add walking, running, turning, interacting, entering/exiting, sitting and basic object use.
9. Add navigation, collision, interaction prompts and camera/input controls for the approved TRC client targets.
10. Implement working travel between available cities/districts while preserving character identity, location history and state. The travel screen must not merely change a city label.
11. Persist player identity, selected starting city, position, appearance and basic progress.

**Acceptance gate:** a new user can choose any available launch city, enter its playable district, explore and interact, travel to other available launch cities, leave TRC and return with identity and progress preserved. City environments are recognisably distinct and not one generic map with different labels.

### PHASE 2 — Daily life, health and physical development

**Purpose:** make ordinary daily living playable and connect routines to character condition over time.

**Requirements:**
1. Implement hunger, hydration, sleep, energy, hygiene, fitness and general health as separate but interacting state variables.
2. Add food acquisition and consumption through groceries, cooking, street food, restaurants and takeaway/delivery-ready interfaces. Use location-appropriate food options in each supported city.
3. Add sleep, bathing, toilet, rest, gym attendance, cardio and strength routines.
4. Model sustained habits and gradual effects. One missed meal must not cause instant death; dehydration, chronic poor sleep, nutrition and illness act over appropriate time horizons.
5. Distinguish body composition from fitness and health. Avoid deterministic stereotypes about cuisine, body size or ethnicity.
6. Show visible but gradual changes to stamina, posture, body condition and appearance where technically supported.
7. Ensure World Characters also follow schedules and health routines at appropriate simulation fidelity.
8. Persist state and log consequential changes.

**Acceptance gate:** routine actions work in the world; changes are explainable, gradual and tested; local food and service context reflects the character's city; effects and time advancement survive save/load.

### PHASE 3 — Identity, education and career

**Purpose:** give characters coherent biographies and credible education/employment pathways in their chosen location.

**Requirements:**
1. Expand character backgrounds, family setup, education, starting circumstances and aspirations.
2. Enforce biography consistency: age, school years, university, graduation, NYSC where applicable, work experience and travel/migration history must agree.
3. Build education pathways, applications, attendance, exams, grades and skill development.
4. Build job discovery, applications, CV/interview interactions, assessments, offers, employment contracts, salary, working hours, performance, promotion, dismissal and career changes.
5. Add multiple career families and business/self-employment as a valid alternative.
6. Make assessments depend on preparation, difficulty, correctness and consistency—not speed alone.
7. Let aspirations evolve as life circumstances change.
8. Add a calendar and timeline for milestones, with local time-zone awareness.
9. Keep institutions, salary ranges, requirements and costs data-driven by city/jurisdiction; do not assume one country's education/work rules apply globally.

**Acceptance gate:** a character can follow at least one complete education-to-employment path; timelines are coherent; job outcomes affect finances and schedule; World Characters pursue independent careers.

### PHASE 4 — Relationships, family and emotional life

**Purpose:** create relationships that are persistent, nuanced, consensual and capable of changing over time.

**Requirements:**
1. Implement friendship, acquaintance, trust, compatibility, attraction, boundaries, communication history and relationship satisfaction as distinct concepts.
2. Add conversations, invitations, dating, exclusivity negotiations, proposals, rejection, marriage, separation, reconciliation and divorce.
3. Support differing preferences around commitment and parenthood. Preferences may change and create conflict without forcing a single outcome.
4. Add pregnancy, childbirth and parenting only to the extent the current phase can support safely and coherently; children must be persistent characters, not props.
5. Support prenup discussions and jurisdiction-specific legal configuration. Do not hardcode universal asset-division rules.
6. Model affairs, jealousy, trust loss, secrets, forgiveness and betrayal as possibilities, not automatic moral punishments.
7. Add persistent memories of important shared events and personality-consistent responses.
8. Include consent, privacy, block/report and interaction exit controls for real players.

**Acceptance gate:** relationship state persists; both parties have agency; rejected advances remain rejected; interactions respect boundaries; major changes are auditable and never occur solely because AI generated dialogue.

### PHASE 5 — Phone, social discovery and first multiplayer districts

**Purpose:** connect characters through in-game communication and prove real players can share supported districts.

**Requirements:**
1. Give each character a unique in-game JAPA phone identity; never expose real phone numbers.
2. Add contacts, calls, texts, voice messages, group chats, notifications, missed calls and invitation expiry.
3. Add privacy-controlled nearby-player discovery, greetings, introductions, number exchange and meet-up invitations.
4. Add permission-based, revocable and optionally time-limited location sharing.
5. Add proximity voice only if supported by a secure, tested networking stack; otherwise document a staged integration.
6. Establish server-authoritative player identity, position, session and interaction permissions.
7. Prove multiple real players can share the same district, including a controlled cross-city travel/reconnect test where practical.
8. Add block, report, mute, leave-interaction and discoverability controls.
9. Prevent offline users from being subjected to unwanted irreversible relationship or asset changes.

**Acceptance gate:** multiple separate TRC accounts can enter the same district, see and interact with one another, exchange in-game contact details, send a message and retain contact/state after reconnecting. Identity, privacy and permissions remain correct.

### PHASE 6 — Shared social life and economy

**Purpose:** allow players and World Characters to form durable social and economic connections.

**Requirements:**
1. Add invitations, events, group activities, friendships, work relationships and social reputation.
2. Add player-to-player and player-to-World Character agreements for permitted activities.
3. Introduce a server-authoritative JAPA wallet/ledger only after the owner approves the currency model. Do not invent coin names, exchange rates, real-money conversion or withdrawals.
4. Do not silently connect JAPA money to TRC Coin, TRC wallet, raffle/prize balance or TRC payment flows. Any such relationship requires a separate approved product and security design.
5. Support gifts, purchases and transfers with validation, idempotency, audit history and anti-abuse limits.
6. Add shared activities and social spaces that do not require all participants to be online simultaneously.
7. Add moderation, reporting, rate limits, fraud signals and dispute records.
8. Keep essential survival and basic progression accessible; do not make food, shelter or basic safety coercively pay-to-win.

**Acceptance gate:** every economic mutation has a durable ledger record; duplicate requests cannot double-spend; permissions are enforced server-side; JAPA economy is isolated from TRC money unless separately approved; state survives reconnects and instance changes.

### PHASE 7 — Business, wealth, property, travel and migration

**Purpose:** extend the simulation into ownership, enterprise and relocation across supported jurisdictions.

**Requirements:**
1. Add rental housing, purchases, deposits, leases, utilities, maintenance, taxes, mortgages where applicable, arrears and lawful eviction/legal process.
2. Add businesses, staff, payroll, suppliers, customers, contracts, partnership shares, profit/loss, disputes, sale and closure.
3. Add realistic income/expense categories and local economic data configuration. All prices and legal rules must be jurisdiction-configurable and reviewable.
4. Expand travel into full migration/relocation journeys: eligibility, study/work status, applications, travel, housing, employment, renewals, restrictions and country-specific rules.
5. Preserve the ability to move between supported cities; represent legal status and consequences through configurable simulation rules rather than arbitrary hardcoded blocks.
6. Add diaspora responsibilities and remittances, including evidence, delays, mismanagement, fraud, contractor disputes and investigation options.
7. Build city/country profiles for costs, salaries, transport, tax, rent, laws, language and opportunities. Do not fabricate legal advice; treat game rules as simulation data.
8. Add language learning and translation support as optional progression.
9. Keep wealth, perceived status and liquidity distinct.

**Acceptance gate:** at least one end-to-end business/property path and one cross-country migration path work with coherent finances, records and consequences. Jurisdiction rules are data-driven, versioned and not falsely universal.

### PHASE 8 — Betrayal, intrigue, crime, safety and permanent consequences

**Purpose:** introduce uncertainty, conflict and serious consequences without reducing the world to simplistic morality or random punishment.

**Requirements:**
1. Add hidden motives, conflicts of interest, workplace politics, partner betrayal, business fraud, family secrets, blackmail and reputation events.
2. Generate events from actual relationships, history, evidence, finances and world context. Do not generate arbitrary drama disconnected from state.
3. Add investigation, confrontation, forgiveness, separation, contract remedies and legal pathways.
4. Add jurisdiction-specific law enforcement, arrest, legal representation, court, bail, fines, prison and criminal-record effects as configurable simulation systems.
5. Add personal safety and lawful self-defence training at a high level; do not add real-world weapon instruction.
6. Implement injury, illness, accidents, natural ageing and permanent death.
7. Death ends that character's active life permanently. Preserve biography, estate, debts, businesses, children, relationships and world history. Ordinary reload must not reverse canonical death.
8. Add an auditable event and decision history.

**Acceptance gate:** consequences derive from recorded events and validated rules; permanent death cannot be undone through ordinary client reload; estate and dependent systems resolve consistently; no AI-generated story directly changes canonical state.

### PHASE 9 — Global society, advanced World Characters and legacy

**Purpose:** scale JAPA into a persistent multi-city society with independent inhabitants and long-lived histories.

**Requirements:**
1. Expand the approved city/country roster with distinct architecture, transport, culture, food, costs and laws.
2. Implement city/district streaming, travel, instance coordination and cross-city persistence.
3. Upgrade World Character simulation using fidelity tiers: full behaviour near players, simplified schedules nearby, event-driven simulation at distance/offline.
4. Give World Characters long-term goals, family trees, employment histories, assets, memories, migration and ageing.
5. Ensure the world evolves when players are offline without simulating every distant character at full 3D/AI cost.
6. Add legacy, estate and successor/new-life mechanics only after the owner approves the exact design. Preserve the original character's permanent history.
7. Add capacity, security, abuse, performance and economic-integrity testing at realistic scale.
8. Produce a long-term content and operations plan for JAPA as a TRC-hosted game.

**Acceptance gate:** cross-city travel preserves canonical identity and history; simulation remains performant under tested population loads; World Characters demonstrate independent trajectories; the game remains coherent across cities, sessions and TRC deployments.

## 17. Shared acceptance standards

- A phase is not complete merely because a scene renders, a build compiles or an AI tool reports success.
- Demonstrate real interactions in the running TRC-hosted module.
- Verify state after restart/reconnect wherever persistence is claimed.
- Separate implemented, tested, visually accepted, production-ready, local-only, mocked, planned and unavailable functionality.
- No unapproved currency design, exchange rates, withdrawal promises, real phone-number exposure or unrestricted location sharing.
- No AI-generated dialogue may directly mutate canonical state.
- No irreversible relationship, financial, legal or death outcome may be imposed on an offline player outside the agreed consent and server rules.
- Preserve project continuity, source files, asset provenance, tests, compatibility manifests and reproducible exports.
- Keep an explicit defect list. Do not hide visual shortcomings behind screenshots or cinematic camera angles.
- Test at the actual agreed target hardware and inside TRC's real host shell.

## 18. Required deliverables at the end of every phase

1. Playable build or integrated feature running inside the TRC development environment.
2. Complete editable source/project changes and a reproducible export.
3. Asset inventory, provenance, licensing and usage constraints.
4. Scene/runtime inventory and navigation instructions.
5. Feature report: implemented, incomplete, mocked, local-only, blocked and not started.
6. Test report with exact commands, acceptance results, regression results and reproducible defects.
7. Architecture notes, API/data/event contracts and integration points.
8. Screenshots and short gameplay capture covering actual acceptance tests.
9. Performance observations, supported hardware and known limitations.
10. Changed-file list, migration list, branch/commit details and rollback notes.
11. A next-phase plan identifying dependencies and risks, without silently starting that phase.

## 19. Explicit non-goals for the first playable pilot

- Do not build every city in the world at once. Build a small, meaningful, owner-approved multi-city roster.
- Do not simulate thousands of World Characters at full fidelity in the first release.
- Do not implement every life system before the character, city, movement and persistence foundations work.
- Do not use superficial UI prototypes as evidence that an underlying simulation works.
- Do not create a standalone JAPA production app or a second TRC account system.
- Do not couple JAPA's economy to TRC Coin or payment systems without explicit approval.
- Do not prioritise monetisation or premium currency before core gameplay and integrity are proven.
- Do not force every user to begin in Lagos.

## 20. Owner decisions that remain open

The following must be confirmed rather than guessed:

- Exact initial city roster and district boundaries, beyond the multi-city principle and cross-region proof requirement.
- First target clients, minimum hardware and performance targets, based on TRC's actual user base and runtime.
- Final 3D engine/rendering approach after Phase 0 technical proof.
- Networking architecture, initial concurrency target and regional deployment.
- World time scale and offline simulation cadence.
- Currency, premium economy, monetisation and any relationship to TRC Coin or TRC wallet.
- Jurisdiction data sources and update process for law/economic parameters.
- Child-life scope, age rating and safeguarding requirements.
- Voice chat provider, moderation model and retention policy.
- Legacy/new-life mechanics after permanent death.
- Whether one TRC account can own multiple JAPA characters and how character slots work.

## 21. Immediate instruction

Begin with Phase 0 only. Inspect TRC and the selected build environment, establish the JAPA module boundary, prove one character and one navigable environment, prove authenticated TRC-hosted entry and persistent save/load, and document the multi-city data model. Do not attempt to generate the whole game immediately. Do not deploy a separate public JAPA app. After Phase 0, provide editable source, evidence, tests and unresolved decisions. Proceed to Phase 1 only after the Phase 0 acceptance gate is reviewed and approved.

---

**Closing statement**

JAPA is a living human world hosted inside TRC. Its defining feature is not the number of buildings, missions or activities. It is the depth and continuity of the lives taking place across its supported cities. People should be able to meet, remember, love, work, travel, struggle, succeed, fail, betray, forgive, age and die. Build the first release as a compact but genuinely connected multi-city society, and make every later phase extend the same permanent TRC-hosted game.

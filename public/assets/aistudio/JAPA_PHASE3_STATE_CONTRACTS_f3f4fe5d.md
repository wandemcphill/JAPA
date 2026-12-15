# JAPA Phase 3 — Authoritative State Contracts

**Status:** READY FOR STUDIO  
**Schema:** `japa.phase3.identity.v1`  
**Source of truth (TypeScript):** `src/lib/japa/phase3/`  
**Audience:** Google AI Studio (Phase 3 build) + TRC host  
**Isolation:** No TRC Coin, wallet, raffle, salary payout, or payment fields — ever.

Studio must **not** invent education progress formulas, catalogue IDs, skill gates, or career outcomes. Implement presentation + optimistic prediction only; reconcile to TRC results.

Adult-only: `biography.ageYears` must be ≥ `PHASE3_MIN_ADULT_AGE` (18).

---

## 1. Identity domains

| Domain | Meaning |
| --- | --- |
| Biography | Name, age, languages, Ara appearance, short bio |
| Education | School/course enrollment, progress, exams, credentials |
| Employment | Job seek / employed / shifts, soft `careerStanding` |
| Skills | Eight soft skills 0–100 (not currency) |
| Timeline | Append-only life events for UI history |

**Skill IDs:** `communication`, `numeracy`, `digital`, `operations`, `creative`, `leadership`, `civic`, `trade`  
See `DEFAULT_CAREER_SKILLS` in `types.ts`.

---

## 2. Authoritative state object

```ts
IdentityState {
  schema: 'japa.phase3.identity.v1'
  revision: number
  characterId: string
  cityId: 'lagos' | 'london' | 'atlanta' | 'tokyo'
  biography: BiographyProfile
  education: EducationProgress
  employment: EmploymentProgress
  skills: CareerSkillMap
  timeline: TimelineEvent[]
  lastTickAtIso: string
}
```

Persist inside character `saveBlob.phase3Identity` (alongside `phase2Vitals` / `studioSave`).

---

## 3. Actions (client → TRC)

`Phase3ActionRequest` (`applyAction.ts` reference implementer):

| `actionType` | Required fields | Notes |
| --- | --- | --- |
| `tick` | — | Clock / no-op bump |
| `update_biography` | `biographyPatch` | Rejects underage |
| `enroll_course` | `courseId` | One active enrollment |
| `study_session` | optional `durationSeconds` | Advances `courseProgress` + skills |
| `sit_exam` | `examId` | Needs progress + skill gates → credential |
| `apply_job` | `jobId` | Queues application |
| `accept_job` | `jobId` | Sets employed |
| `resign_job` | — | Clears role |
| `work_shift` | optional `durationSeconds` | Standing + skills; 60s cooldown |

Every request includes `schema`, `idempotencyKey`, `expectedRevision`, `clientAtIso`, `cityId`, `districtId`, `characterId`.

**Reject codes:** `revision_conflict` | `invalid_request` | `unauthorized` | `underage` | `unknown_school` | `unknown_course` | `unknown_exam` | `unknown_job` | `wrong_city` | `not_enrolled` | `already_enrolled` | `exam_locked` | `already_employed` | `not_employed` | `requirements_unmet` | `cooldown` | `idempotency_replay`

---

## 4. Catalogues

| Kind | Module | Cities |
| --- | --- | --- |
| Schools | `PHASE3_SCHOOLS` | global + Lagos / London / Atlanta |
| Courses | `PHASE3_COURSES` | same |
| Exams | `PHASE3_EXAMS` | same |
| Credentials | `PHASE3_CREDENTIALS` | same |
| Jobs | `PHASE3_JOBS` | same |

Helpers: `listSchoolsForCity`, `listCoursesForCity`, `listExamsForCity`, `listJobsForCity`, `getSchool`, `getCourse`, `getExam`, `getJob`, `getCredential`.

Jobs expose soft outcomes only (`shiftStandingGain`, `shiftSkillGains`, optional `suggestedVitalCosts` for Phase 2 UX). **No pay fields.**

Studio may skin icons/meshes; **IDs are frozen** unless TRC revises this contract.

---

## 5. Host port

```ts
interface JapaPhase3HostPort {
  loadIdentityState(): Promise<IdentityState>
  applyPhase3Action(req: Phase3ActionRequest): Promise<Phase3ActionResult>
  listSchoolsCatalogue(cityId): SchoolDef[]
  listCoursesCatalogue(cityId): CourseDef[]
  listExamsCatalogue(cityId): ExamDef[]
  listJobsCatalogue(cityId): JobDef[]
}
```

Defined in `hostAdapter.ts` with `PHASE3_INTERACTION_IDS` and `LocalPredictivePhase3HostPort`.

---

## 6. Interaction → action mapping (Studio)

| Interaction | Action |
| --- | --- |
| `…:school_board:enroll` | `enroll_course` + city/global course pick |
| `…:school_desk:study` / `office_training:study` | `study_session` |
| `…:exam_hall:sit` | `sit_exam` |
| `…:office_desk:work` | `work_shift` (when employed) or job browse |
| `…:cafe_counter:shift` | `work_shift` |
| `…:street_dispatch:shift` | `work_shift` |
| `…:studio_desk:work` | `work_shift` |
| HUD biography | `update_biography` |
| HUD career browse | `apply_job` / `accept_job` / `resign_job` |

---

## 7. Planned TRC HTTP surface

| Method | Path | Body / result |
| --- | --- | --- |
| `GET` | `/api/japa/identity` | → `IdentityState` |
| `POST` | `/api/japa/identity/action` | `Phase3ActionRequest` → `Phase3ActionResult` |

Until routes ship, Studio may use **local predictive** `applyPhase3ActionLocal` / `LocalPredictivePhase3HostPort`.

---

## 8. HUD requirements

Expose `Phase3HudIdentitySlice`: preferred name, education stage/status, employment status, job title, career standing, course progress, revision. Timeline panel from `state.timeline`. Soft toast on credential / hire / shift.

---

## 9. Non-goals for Phase 3

- Money, salary, tuition fees, wallet  
- Family / relationships (Phase 4)  
- Multiplayer shared workplaces (Phase 5+)  
- Property / business ownership (Phase 7)  
- Crime / ageing / death (Phase 8)  

---

## 10. Verification

```bash
npx vitest run src/lib/japa/phase3/phase3.test.ts
```

Studio acceptance: import types from this contract (or copy `src/lib/japa/phase3/*`), bind interactions, show identity HUD, call host port — **no alternate formulas**.

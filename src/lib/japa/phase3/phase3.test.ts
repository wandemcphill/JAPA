import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyPhase3ActionLocal,
  createInitialIdentityState,
  listCoursesForCity,
  listExamsForCity,
  listJobsForCity,
  listSchoolsForCity,
  PHASE3_COURSES,
  PHASE3_IDENTITY_SCHEMA,
  PHASE3_JOBS,
  PHASE3_MIN_ADULT_AGE,
  Phase3ActionRequest,
} from './index';

function makeReq(
  overrides: Partial<Phase3ActionRequest> & Pick<Phase3ActionRequest, 'actionType' | 'expectedRevision'>,
): Phase3ActionRequest {
  return {
    schema: PHASE3_IDENTITY_SCHEMA,
    idempotencyKey: `key_${overrides.actionType}_${overrides.expectedRevision}_${Math.random()}`,
    clientAtIso: '2026-12-15T12:00:00.000Z',
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_test_01',
    ...overrides,
  };
}

test('Phase 3 biography update enforces adult-only age >= 18 and appends timeline', () => {
  const s0 = createInitialIdentityState('char_test_01', 'Adaeze', 'lagos');

  const underage = applyPhase3ActionLocal(
    s0,
    makeReq({
      actionType: 'update_biography',
      expectedRevision: 1,
      biographyPatch: { ageYears: PHASE3_MIN_ADULT_AGE - 1 },
    }),
  );
  assert.equal(underage.ok, false);
  assert.equal(underage.rejectCode, 'underage');
  assert.equal(underage.state.revision, 1);

  const valid = applyPhase3ActionLocal(
    s0,
    makeReq({
      actionType: 'update_biography',
      expectedRevision: 1,
      biographyPatch: {
        preferredName: 'Adaeze Balogun',
        ageYears: 29,
        languages: ['English', 'Yoruba'],
        shortBio: 'Building logistics operations on Victoria Island.',
      },
    }),
  );
  assert.equal(valid.ok, true);
  assert.equal(valid.state.revision, 2);
  assert.equal(valid.state.biography.preferredName, 'Adaeze Balogun');
  assert.equal(valid.state.biography.ageYears, 29);
  assert.equal(valid.state.timeline.length, s0.timeline.length + 1);
});

test('Phase 3 education lifecycle: enroll -> study -> locked exam -> complete -> earn credential', () => {
  let state = createInitialIdentityState('char_test_01', 'Adaeze', 'lagos');

  // City scoping blocks London course in Lagos
  const wrongCity = applyPhase3ActionLocal(
    state,
    makeReq({
      actionType: 'enroll_course',
      expectedRevision: state.revision,
      courseId: 'course.london.shoreditch_creative',
    }),
  );
  assert.equal(wrongCity.ok, false);
  assert.equal(wrongCity.rejectCode, 'wrong_city');

  // Enroll in Lagos Commerce & Logistics course
  const enroll = applyPhase3ActionLocal(
    state,
    makeReq({
      actionType: 'enroll_course',
      expectedRevision: state.revision,
      courseId: 'course.lagos.vi_commerce_ops',
    }),
  );
  assert.equal(enroll.ok, true);
  state = enroll.state;
  assert.equal(state.education.stage, 'enrolled');

  // Sitting exam early is rejected (exam_locked)
  const earlyExam = applyPhase3ActionLocal(
    state,
    makeReq({
      actionType: 'sit_exam',
      expectedRevision: state.revision,
      examId: 'exam.lagos.vi_commerce_ops',
    }),
  );
  assert.equal(earlyExam.ok, false);
  assert.equal(earlyExam.rejectCode, 'exam_locked');

  // Three study sessions bring progress to 100% and raise trade & operations skills above exam gates
  for (let i = 0; i < 3; i++) {
    const study = applyPhase3ActionLocal(
      state,
      makeReq({
        actionType: 'study_session',
        expectedRevision: state.revision,
      }),
    );
    assert.equal(study.ok, true);
    state = study.state;
  }
  assert.equal(state.education.courseProgress, 100);
  assert.equal(state.education.stage, 'exam_ready');

  // Sit exam -> earns cred.lagos.commerce_ops
  const passed = applyPhase3ActionLocal(
    state,
    makeReq({
      actionType: 'sit_exam',
      expectedRevision: state.revision,
      examId: 'exam.lagos.vi_commerce_ops',
    }),
  );
  assert.equal(passed.ok, true);
  state = passed.state;
  assert.equal(state.education.stage, 'credentialed');
  assert.ok(state.education.earnedCredentialIds.includes('cred.lagos.commerce_ops'));
  assert.equal(state.education.activeCourseId, null);
});

test('Phase 3 career lifecycle: apply -> accept -> work_shift + 60s cooldown -> resign & revision/idempotency', () => {
  let state = createInitialIdentityState('char_test_01', 'Adaeze', 'lagos');

  // Credential-gated role rejected without Lagos Commerce credential
  const blocked = applyPhase3ActionLocal(
    state,
    makeReq({
      actionType: 'apply_job',
      expectedRevision: state.revision,
      jobId: 'job.lagos.vi_ops_analyst',
    }),
  );
  assert.equal(blocked.ok, false);
  assert.equal(blocked.rejectCode, 'requirements_unmet');

  // Apply and accept Kola & Clay Shift Lead (no credential required)
  const applyKey = 'fixed_apply_key_001';
  const applied = applyPhase3ActionLocal(
    state,
    makeReq({
      idempotencyKey: applyKey,
      actionType: 'apply_job',
      expectedRevision: state.revision,
      jobId: 'job.lagos.kola_roaster',
    }),
  );
  assert.equal(applied.ok, true);
  state = applied.state;

  // Idempotency replay rejected cleanly
  const replay = applyPhase3ActionLocal(
    state,
    makeReq({
      idempotencyKey: applyKey,
      actionType: 'apply_job',
      expectedRevision: state.revision,
      jobId: 'job.lagos.kola_roaster',
    }),
  );
  assert.equal(replay.ok, false);
  assert.equal(replay.rejectCode, 'idempotency_replay');

  // Stale revision rejected with revision_conflict
  const stale = applyPhase3ActionLocal(
    state,
    makeReq({
      actionType: 'accept_job',
      expectedRevision: 1,
      jobId: 'job.lagos.kola_roaster',
    }),
  );
  assert.equal(stale.ok, false);
  assert.equal(stale.rejectCode, 'revision_conflict');

  // Accept offer
  const accepted = applyPhase3ActionLocal(
    state,
    makeReq({
      actionType: 'accept_job',
      expectedRevision: state.revision,
      jobId: 'job.lagos.kola_roaster',
    }),
  );
  assert.equal(accepted.ok, true);
  state = accepted.state;
  assert.equal(state.employment.status, 'employed');
  assert.equal(state.employment.activeJobId, 'job.lagos.kola_roaster');

  // Complete first shift
  const shift1 = applyPhase3ActionLocal(
    state,
    makeReq({
      actionType: 'work_shift',
      expectedRevision: state.revision,
      clientAtIso: '2026-12-15T12:10:00.000Z',
    }),
  );
  assert.equal(shift1.ok, true);
  state = shift1.state;
  assert.equal(state.employment.shiftsCompleted, 1);
  assert.equal(state.employment.careerStanding, 26);

  // Immediate second shift rejected by 60s cooldown
  const tooSoon = applyPhase3ActionLocal(
    state,
    makeReq({
      actionType: 'work_shift',
      expectedRevision: state.revision,
      clientAtIso: '2026-12-15T12:10:30.000Z',
    }),
  );
  assert.equal(tooSoon.ok, false);
  assert.equal(tooSoon.rejectCode, 'cooldown');

  // Shift after 65s succeeds
  const shift2 = applyPhase3ActionLocal(
    state,
    makeReq({
      actionType: 'work_shift',
      expectedRevision: state.revision,
      clientAtIso: '2026-12-15T12:11:05.000Z',
    }),
  );
  assert.equal(shift2.ok, true);
  state = shift2.state;
  assert.equal(state.employment.shiftsCompleted, 2);

  // Resign clears role cleanly
  const resigned = applyPhase3ActionLocal(
    state,
    makeReq({
      actionType: 'resign_job',
      expectedRevision: state.revision,
      clientAtIso: '2026-12-15T12:15:00.000Z',
    }),
  );
  assert.equal(resigned.ok, true);
  assert.equal(resigned.state.employment.status, 'unemployed');
  assert.equal(resigned.state.employment.activeJobId, null);
});

test('Phase 3 catalogues expose Lagos, London, and Atlanta tracks with zero currency/pay fields', () => {
  for (const city of ['lagos', 'london', 'atlanta'] as const) {
    assert.ok(listSchoolsForCity(city).length >= 2);
    assert.ok(listCoursesForCity(city).length >= 2);
    assert.ok(listExamsForCity(city).length >= 2);
    assert.ok(listJobsForCity(city).length >= 4);
  }
  const serialized = JSON.stringify({ PHASE3_COURSES, PHASE3_JOBS });
  assert.equal(/\b(salary|wage|tuition|price|fee|coin|wallet|payout)\b/i.test(serialized), false);
});

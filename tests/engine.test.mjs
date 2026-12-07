import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { countryDossiers } from '../data/countries.js';
import { candidates, DEMO_TODAY, opportunities, scriptBefore, scriptRecovery, steps } from '../investor/data.js';
import { assessPathway, rankOpportunities, prepTasks, aggregateMobility, metricGroups, nextStage, stageDate } from '../investor/engine.js';

const [alex, maya, daniel] = candidates;
const job = opportunities.find(opp => opp.id === 'rhine');
const dossier = countryDossiers.DE;

test('destinations filter first, while open and show all include every dossier market', () => {
  const codes = (roles) => [...new Set(roles.map(opp => opp.country))].sort();
  assert.deepEqual(codes(rankOpportunities(maya, opportunities)), [...maya.destinations].sort());
  assert.deepEqual(codes(rankOpportunities(alex, opportunities)), Object.keys(countryDossiers).sort());
  assert.deepEqual(codes(rankOpportunities(maya, opportunities, { showAll: true })), Object.keys(countryDossiers).sort());
  assert.ok(rankOpportunities(alex, opportunities, { country: 'GB', type: 'Internship', sponsorClass: 'confirmed' })
    .every(opp => opp.country === 'GB' && opp.type === 'Internship' && opp.sponsorClass === 'confirmed'));
});

test('ranks by tier, sponsorship, barrier count, then deadline', () => {
  const make = (id, fields) => ({ ...job, id, ...fields });
  const early = '2027-01-02';
  const roles = [
    make('stretch', { title: 'Unrelated role', skills: ['Cooking'], deadline: early }),
    make('historical', { sponsorClass: 'historical', deadline: early }),
    make('unknown', { sponsorClass: 'unknown', deadline: early }),
    make('unavailable', { sponsorClass: 'unavailable', deadline: early }),
    make('below-floor', { comp: { ...job.comp, amount: 1 }, deadline: early }),
    make('later', { deadline: '2027-01-18' }),
    make('earlier', { deadline: early }),
    make('no-deadline', { deadline: null }),
  ];
  const ranked = rankOpportunities(maya, roles);
  assert.deepEqual(ranked.map(opp => opp.id), ['earlier', 'later', 'no-deadline', 'below-floor', 'historical', 'unknown', 'unavailable', 'stretch']);
  assert.match(ranked[0].fit.explanation, /Python, SQL, dashboards/);
});

test('pathway precedence covers all statuses and unavailable sponsorship', () => {
  const eligible = assessPathway({ ...maya, authorizedCountries: ['DE'] }, job, dossier);
  assert.equal(eligible.status, 'Appears eligible');
  const additional = assessPathway(maya, { ...job, comp: { currency: 'EUR', amount: 4500, period: 'month' } }, dossier);
  assert.equal(additional.status, 'Additional information required');
  assert.ok(additional.checks.some(check => check.result === 'PASS' && check.text.startsWith('Compensation')));
  const unavailable = { ...job, sponsorClass: 'unavailable' };
  const barrier = assessPathway(maya, unavailable, dossier);
  assert.equal(barrier.status, 'Potential eligibility barrier');
  assert.ok(barrier.barriers.some(text => text.includes('excludes needed sponsorship')));
  assert.equal(assessPathway({ ...maya, authorizedCountries: ['DE'] }, unavailable, dossier).status, 'Appears eligible');
  const review = assessPathway({ ...daniel, start: '2027-04-01' }, unavailable, dossier);
  assert.equal(review.status, 'Professional review required');
  assert.ok(review.checks.some(check => check.text.includes('Time-sensitive')));
});

test('assessments carry a notice, sources and no visa odds', () => {
  for (const profile of candidates) {
    for (const opp of opportunities) {
      const assessment = assessPathway(profile, opp, countryDossiers[opp.country]);
      const { officialSources, ...visible } = assessment;
      assert.doesNotMatch(JSON.stringify(visible), /%/);
      assert.match(assessment.notice, /Rule-based check on demo data/);
      assert.ok(officialSources.length);
    }
  }
});

test('prep tasks use the actual fictional expiry and deterministic dates', () => {
  const profile = { ...daniel, expiry: '2027-03-10' };
  const tasks = JSON.stringify(prepTasks(profile, job, assessPathway(profile, job, dossier), DEMO_TODAY, '2026-12-16'));
  assert.match(tasks, /expires 2027-03-10/);
  assert.doesNotMatch(tasks, /2027-03-15/);
  assert.match(tasks, /2026-12-10/);
  assert.match(tasks, /2026-12-23/);
  assert.equal(nextStage('Saved'), 'Applied');
  assert.equal(nextStage('Hired'), 'Hired');
  assert.equal(stageDate('Applied'), '2026-12-14');
});

test('mobility counts only consented employer-confirmed aggregate records', () => {
  const records = [
    { employerConfirmed: false, introduced: false, consent: true },
    { employerConfirmed: true, introduced: true, consent: false },
    { employerConfirmed: true, introduced: false, consent: true },
  ];
  assert.deepEqual(aggregateMobility(records), {
    candidateReported: 1, employerConfirmed: 2, attributable: 1, counted: 1,
  });
  assert.equal(aggregateMobility(records.map(record => ({ ...record, consent: false }))).counted, 0);
});

test('production metric values require both source and timestamp', () => {
  const input = JSON.parse(readFileSync(new URL('../data/prod-metrics.json', import.meta.url), 'utf8'));
  const group = (id) => input.groups.find(g => g.id === id).metrics;
  for (const metric of group('supply')) {
    assert.ok(metric.value !== null && metric.verifiedAt && metric.source, `${metric.id} needs a value, timestamp and source`);
    assert.equal(metric.source, 'VAYA production D1, read-only query');
  }
  for (const id of ['demand', 'marketplace', 'commercial']) {
    assert.ok(group(id).every(metric => metric.value === null), `${id} must stay empty until verified`);
  }
  const [unverified, verified] = structuredClone(group('demand'));
  unverified.value = 99;
  verified.value = 0;
  verified.verifiedAt = '2026-12-01';
  verified.source = 'Verified export';
  const [first, second] = metricGroups({ schemaVersion: 1, groups: [{ id: 'demand', metrics: [unverified, verified] }] })[0].metrics;
  assert.equal(first.value, 'Not yet verified');
  assert.equal(second.value, 0);
  assert.equal(metricGroups({ schemaVersion: 2 }), null);
});

test('presenter script and in-app click path agree', () => {
  const markdown = readFileSync(new URL('../DEMO_SCRIPT.md', import.meta.url), 'utf8');
  for (const text of [scriptBefore, scriptRecovery, ...steps.flatMap(step => step.slice(2))]) {
    assert.ok(markdown.includes(text), text);
  }
});

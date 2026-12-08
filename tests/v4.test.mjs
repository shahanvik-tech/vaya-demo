import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { countries } from '../data/countries.js';
import { demandTrends, sponsorshipFacts, visaRoutes, uaeGolden } from '../data/insights.js';
import { buildCalendar, countryStats, humanizeRole, prepTimeline, spotlightCountries } from '../data/live.js';

const data = JSON.parse(readFileSync(new URL('../data/live-jobs.json', import.meta.url), 'utf8'));
const https = url => assert.equal(new URL(url).protocol, 'https:');
const date = value => assert.equal(new Date(value).toISOString().slice(0, 10), value);

test('Insights and document checklists have HTTPS sources and review dates', () => {
  for (const item of [...demandTrends, ...sponsorshipFacts, ...visaRoutes]) {
    https(item.source);
    date(item.checked || item.asOf);
    if (item.extra || item.extraSource) https(item.extra || item.extraSource);
  }
  for (const route of visaRoutes) {
    https(route.appointment.portal);
    assert.ok(route.documents.length);
    for (const doc of route.documents) {
      assert.ok(doc.item);
      assert.equal(typeof doc.required, 'boolean');
      https(doc.source || route.source);
      date(doc.checked || route.checked);
    }
  }
  date(uaeGolden.checked);
  uaeGolden.sources.forEach(({url}) => https(url));
});

test('The public job snapshot has no private keys and all application links use HTTPS', () => {
  const privateKey = /email|phone|user|profile|account|token|secret|password|description/i;
  function checkKeys(value) {
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      assert.doesNotMatch(key, privateKey);
      checkKeys(child);
    }
  }
  checkKeys(data);
  data.jobs.forEach(({applyUrl}) => https(applyUrl));
});

test('Country and role totals account for all 409 jobs', () => {
  const stats = countryStats(data);
  assert.equal(stats.length, 17);
  assert.equal(data.jobs.length, 409);
  assert.equal(stats.reduce((total, row) => total + row.count, 0), 409);
  for (const row of stats) assert.equal(row.roles.reduce((total, [, count]) => total + count, 0), row.count);
  assert.equal(stats.find(({code}) => code === 'DE').count, 28);
  assert.equal(humanizeRole('software_engineering'), 'Software engineering');
  assert.equal(humanizeRole('data_ai'), 'Data and AI');
});

test('Spotlight combines live-only and guide-only destinations without duplicates', () => {
  const spotlight = spotlightCountries(countries, countryStats(data));
  const byCode = new Map(spotlight.map(entry => [entry.code, entry]));
  assert.equal(spotlight.length, 18);
  assert.equal(byCode.size, spotlight.length);
  for (const code of ['AE', 'DE', 'GB']) assert.equal(byCode.get(code)?.guide, true);
  assert.equal(byCode.get('CA').count, 54);
  assert.equal(byCode.get('CA').guide, undefined);
  assert.equal(byCode.get('HK').guide, true);
});

test('Appointment timeline works across month and year boundaries', () => {
  const steps = prepTimeline('2027-01-10', 30);
  assert.deepEqual(steps.map(({date}) => date), ['2026-12-11', '2026-12-27', '2027-01-03', '2027-01-08', '2027-01-10']);
  assert.deepEqual(prepTimeline('2027-02-29', 30), []);
});

test('Calendar has a unique, timestamped all-day VEVENT per prep step and CRLF line endings', () => {
  const steps = prepTimeline('2027-01-10', 30);
  const calendar = buildCalendar(steps, 'ae-golden-graduate', new Date('2026-12-07T18:00:00Z'));
  assert.ok(calendar.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(calendar.endsWith('END:VCALENDAR\r\n'));
  assert.doesNotMatch(calendar.replaceAll('\r\n', ''), /[\r\n]/);
  const events = calendar.match(/BEGIN:VEVENT\r\n[\s\S]*?END:VEVENT\r\n/g);
  assert.equal(events.length, steps.length);
  assert.equal(new Set(events.map(event => event.match(/UID:(.+)\r\n/)[1])).size, steps.length);
  events.forEach((event, i) => {
    assert.ok(event.includes('DTSTAMP:20261207T180000Z\r\n'));
    assert.ok(event.includes(`DTSTART;VALUE=DATE:${steps[i].date.replaceAll('-', '')}\r\n`));
    assert.ok(event.includes(`SUMMARY:${steps[i].title}\r\n`));
  });
});

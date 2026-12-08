let snapshotPromise;

export function loadLiveJobs() {
  return snapshotPromise ??= fetch('./data/live-jobs.json').then(response => {
    if (!response.ok) throw new Error('Live postings could not be loaded.');
    return response.json();
  }).catch(error => {
    snapshotPromise = undefined;
    throw error;
  });
}

export function humanizeRole(role) {
  const label = role.replace(/_/g, ' ').replace(/\bai\b/g, 'AI');
  return role === 'data_ai' ? 'Data and AI' : label.charAt(0).toUpperCase() + label.slice(1);
}

export function countryStats({countries, jobs}) {
  const stats = Object.entries(countries).map(([code, name]) => ({
    code, name, count: 0, roles: new Map(),
  }));
  const byCode = new Map(stats.map(row => [row.code, row]));
  for (const {country, roleType} of jobs) {
    const row = byCode.get(country);
    row.count++;
    row.roles.set(roleType, (row.roles.get(roleType) || 0) + 1);
  }
  return stats.map(row => ({
    ...row, roles: [...row.roles].sort(([a, n], [b, m]) => m - n || a.localeCompare(b)),
  })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function spotlightCountries(dossiers, stats) {
  const destinations = new Map(stats.map(({code, name, count}) => [code, {code, name, count}]));
  for (const {code, name} of dossiers) {
    destinations.set(code, {code, name, count: destinations.get(code)?.count, guide: true});
  }
  return [...destinations.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export const recentJobs = jobs => [...jobs].sort((a, b) => Date.parse(b.postedAt) - Date.parse(a.postedAt));

export function prepTimeline(date, prepDays) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
  const target = new Date(date + 'T00:00:00Z');
  if (!Number.isFinite(+target) || target.toISOString().slice(0, 10) !== date) return [];
  return [
    [prepDays, 'Start gathering documents'],
    [14, 'Finish any translations and attestations'],
    [7, 'Book or confirm your slot on the official portal'],
    [2, 'Print and pack your documents'],
    [0, 'Target appointment date'],
  ].sort(([a], [b]) => b - a).map(([days, title]) => {
    const step = new Date(target);
    step.setUTCDate(step.getUTCDate() - days);
    return {date: step.toISOString().slice(0, 10), title};
  });
}

export function buildCalendar(steps, routeId, now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const dateValue = date => date.replace(/-/g, '');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//VAYA//Appointment prep//EN', 'CALSCALE:GREGORIAN',
    ...steps.flatMap(({date, title}, i) => [
      'BEGIN:VEVENT', `UID:${routeId}-${dateValue(steps.at(-1).date)}-${i}@vaya`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${dateValue(date)}`,
      `SUMMARY:${title.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[,;]/g, '\\$&')}`,
      'END:VEVENT',
    ]),
    'END:VCALENDAR', '',
  ].join('\r\n');
}

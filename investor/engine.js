import { countryDossiers, EU, ROUTES, WHM } from '../data/countries.js';
import { DEMO_TODAY, stages } from './data.js';

export const notice = 'Rule-based check on demo data. Not a government decision and not legal advice.';
const degreeLevel = { none: 0, vocational: 1, bachelor: 2, master: 3, phd: 4 };
const sponsorOrder = { confirmed: 0, historical: 1, unknown: 2, unavailable: 3 };
const euDestinations = ['DE', 'ES', 'PL'];
const normalized = (text) => text.trim().toLowerCase();
const meetsDegree = (profile, minimum) => degreeLevel[profile.degree] >= degreeLevel[minimum];

export function authorizedIn(profile, country) {
  return profile.citizenship === country || profile.authorizedCountries?.includes(country) ||
    (euDestinations.includes(country) && EU.includes(profile.citizenship));
}

function professionalFit(profile, opp) {
  const skills = opp.skills.filter(skill => profile.skills.some(known => normalized(known) === normalized(skill)));
  const roleMatch = profile.roles.some(role => normalized(role) === normalized(opp.title));
  const degreeMatch = meetsDegree(profile, opp.minDegree);
  const typeMatch = profile.type === opp.type;
  const destinationMatch = profile.anywhere || profile.destinations.includes(opp.country);
  const score = Number(roleMatch) + Number(skills.length > 0) + Number(degreeMatch) + Number(typeMatch) + Number(destinationMatch);
  const tierIndex = score === 5 ? 0 : score >= 4 ? 1 : score >= 2 ? 2 : 3;
  const explanation = `Matched skills: ${skills.join(', ') || 'none listed'}. ${roleMatch ? 'The role matches your list' : 'The role is outside your list'}, ${degreeMatch ? 'your degree level meets the posting minimum' : 'check the posting degree minimum'}, ${typeMatch ? 'the job type matches' : 'the job type differs'}, and ${destinationMatch ? 'the destination fits your preferences' : 'the destination is outside your preferences'}.`;
  return { tier: ['Strong', 'Good', 'Partial', 'Stretch'][tierIndex], tierIndex, explanation, skills };
}

export function assessPathway(profile, opp, dossier) {
  const checks = [];
  const barriers = [];
  const missing = [];
  const check = (result, text) => {
    checks.push({ result, text });
    if (result === 'BARRIER') barriers.push(text);
    if (result === 'CHECK') missing.push(text);
  };
  const authorized = authorizedIn(profile, opp.country);
  const pathwayName = authorized ? 'Existing right to work' : dossier.route;
  const officialSources = [...(dossier.sources ?? [])];
  if (dossier.floor?.source && !officialSources.some(source => source.url === dossier.floor.source)) {
    officialSources.push({ label: 'Salary floor source', url: dossier.floor.source });
  }
  if (authorized && euDestinations.includes(opp.country) && EU.includes(profile.citizenship)) {
    officialSources.push({ label: 'EU work permits and free movement', url: 'https://europa.eu/youreurope/citizens/work/work-abroad/work-permits/index_en.htm' });
  }
  check(meetsDegree(profile, opp.minDegree) ? 'PASS' : 'BARRIER', `Posting degree minimum: ${opp.minDegree}.`);
  if (authorized) {
    check('PASS', 'Existing destination work authorization. A sponsored pathway is unnecessary for this check.');
  } else {
    const { floor } = dossier;
    const { comp } = opp;
    const periods = { month: 12, year: 1 };
    if (opp.type === 'Internship') {
      check('CHECK', 'Internship route rules not captured in demo data');
    } else if (floor && comp && floor.currency === comp.currency && periods[floor.period] && periods[comp.period]) {
      const pass = comp.amount * periods[comp.period] >= floor.amount * periods[floor.period];
      check(pass ? 'PASS' : 'BARRIER', pass ? 'Compensation meets the listed floor. Confirm the applicable occupation and route rules.' : 'Compensation is below the listed floor.');
    } else {
      check('CHECK', 'Salary not comparable, additional information required');
    }
    const route = ROUTES.find(item => item.country === opp.country && item.name === dossier.route);
    const routeDegree = dossier.routeDegree ?? (route?.needsDegree ? 'bachelor' : null);
    if (opp.type !== 'Internship' && routeDegree) {
      check(meetsDegree(profile, routeDegree) ? 'PASS' : 'BARRIER', `Check the ${routeDegree} degree requirement and any equivalents with the official source.`);
    }
    if (opp.sponsorClass === 'unavailable') check('BARRIER', 'The sample posting excludes needed sponsorship.');
    else if (opp.sponsorClass === 'confirmed') check('PASS', 'The sample posting states sponsorship is offered.');
    else check('CHECK', 'Confirm sponsorship for this role with the employer.');
    check('NOTE', 'Nationality-specific conditions are not fully encoded in this demo. Confirm them on the official source.');
    const workingHoliday = WHM[opp.country];
    if (Object.hasOwn(workingHoliday?.ages ?? {}, profile.citizenship)) {
      check('CHECK', 'A nationality-specific working holiday route may be worth checking separately. Confirm age and other criteria with the official source.');
      officialSources.push({ label: 'Working holiday or youth mobility criteria', url: workingHoliday.url });
    }
  }
  if (profile.expiry && profile.start && profile.expiry < profile.start) {
    check('REVIEW', `Time-sensitive: current work authorization expires ${profile.expiry}, before the earliest start on ${profile.start}.`);
  } else if (profile.expiry && profile.start && !authorized && Date.parse(profile.expiry) - Date.parse(profile.start) < 120 * 86400000) {
    check('REVIEW', `Time-sensitive: current work authorization expires ${profile.expiry}, less than 120 days after the earliest start on ${profile.start}. Processing time for a new route may not fit, so ask a qualified professional.`);
  }
  if (dossier.complex || opp.complex) check('REVIEW', 'Confirm the flagged route conditions with a qualified professional.');
  const status = checks.some(item => item.result === 'REVIEW') ? 'Professional review required'
    : barriers.length ? 'Potential eligibility barrier'
    : missing.length ? 'Additional information required' : 'Appears eligible';
  return { status, checks, barriers, missing, pathwayName, officialSources, notice };
}

export function rankOpportunities(profile, opps, prefs = {}) {
  return opps.filter(opp =>
    (prefs.showAll || profile.anywhere || profile.destinations.includes(opp.country)) &&
    (!prefs.type || prefs.type === opp.type) &&
    (!prefs.country || prefs.country === opp.country) &&
    (!prefs.sponsorClass || prefs.sponsorClass === opp.sponsorClass)
  ).map(opp => ({
    ...opp, fit: professionalFit(profile, opp),
    assessment: assessPathway(profile, opp, countryDossiers[opp.pathwayKey ?? opp.country] ?? {}),
  })).sort((a, b) =>
    a.fit.tierIndex - b.fit.tierIndex ||
    sponsorOrder[a.sponsorClass] - sponsorOrder[b.sponsorClass] ||
    a.assessment.barriers.length - b.assessment.barriers.length ||
    (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999')
  );
}

export function addDays(date, days) {
  const result = new Date(date + 'T00:00:00Z');
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export function prepTasks(profile, opp, assessment, today = DEMO_TODAY, appliedOn = '') {
  const matches = professionalFit(profile, opp).skills;
  const prepDate = (days) => opp.deadline && opp.deadline < addDays(today, days) ? opp.deadline : addDays(today, days);
  return [
    ['Resume customization suggestions', [
      `Lead with ${matches.join(', ') || 'your most relevant experience'} and reorder bullets for this posting.`,
      'Mirror posting keywords you can back up. Never add skills you do not have.',
    ]],
    ['Draft screening answers', [
      `Education: I ${profile.graduationStatus === 'Expected' ? 'expect to graduate' : 'graduated'} in ${profile.graduation}. My program: ${profile.education}.`,
      `Skills: I can bring ${matches.join(', ') || profile.skills.join(', ') || 'relevant experience'} to the ${opp.title} role.`,
      `Work authorization: ${profile.authorization}${profile.expiry ? `, expires ${profile.expiry}` : ''}. ${authorizedIn(profile, opp.country) ? 'I have work authorization in the destination.' : 'I need work authorization in the destination and should confirm sponsorship for this role.'}`,
      `Start date: My earliest start is ${profile.start}. My relocation window is ${profile.timeline}.`,
    ]],
    ['Document requirements', ['Check passport validity.', 'Gather your degree certificate and transcript.', 'Prepare a CV in local format.', 'Keep the employer offer letter once available.', 'Confirm exact documents on the official source.']],
    ['Deadlines', [opp.deadline ? `Application deadline: ${opp.deadline}.` : 'No application deadline listed.', `Review your resume by ${prepDate(2)}.`, `Review screening answers by ${prepDate(4)}.`]],
    ['Follow-up reminders', [appliedOn ? `Follow up on ${addDays(appliedOn, 7)}, seven days after applying.` : 'Follow up seven days after applying.']],
    ['Immigration next steps', [...assessment.barriers, ...assessment.missing, ...assessment.checks.filter(item => item.result === 'REVIEW').map(item => item.text), 'Confirm the route and timing with the official sources.']],
  ];
}

export const nextStage = (stage) => stages[Math.min(Math.max(0, stages.indexOf(stage) + 1), stages.length - 1)];
export const stageDate = (stage) => addDays(DEMO_TODAY, Math.max(0, stages.indexOf(stage)) * 3);

export function aggregateMobility(records) {
  return {
    candidateReported: records.filter(record => !record.employerConfirmed).length,
    employerConfirmed: records.filter(record => record.employerConfirmed).length,
    attributable: records.filter(record => record.employerConfirmed && record.introduced).length,
    counted: records.filter(record => record.employerConfirmed && record.consent).length,
  };
}

export function metricGroups(payload) {
  if (payload?.schemaVersion !== 1 || !Array.isArray(payload.groups) ||
      !payload.groups.every(group => Array.isArray(group?.metrics))) return null;
  return payload.groups.map(group => ({
    ...group,
    metrics: group.metrics.map(metric => ({
      ...metric,
      value: metric.value != null && metric.verifiedAt && metric.source ? metric.value : 'Not yet verified',
      verifiedAt: metric.verifiedAt || 'No verification timestamp',
      source: metric.source || 'No source yet',
    })),
  }));
}

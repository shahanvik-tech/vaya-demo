import { countries, countryDossiers, DEGREES, NATIONALITIES } from '../data/countries.js';
import { clean, official, codeTag, salary } from '../views.js';
import { candidates, employer, sponsorship, stages, steps, scriptBefore, scriptRecovery } from './data.js';
import { authorizedIn, notice, prepTasks, aggregateMobility } from './engine.js';

export const href = (route = '') => '#/investor' + (route ? '/' + route : '');
const tag = (text) => `<span class="tag">${clean(text)}</span>`;
export const simTag = () => tag('Simulated in demo, roadmap in production');
const link = (route, label, primary = false) => `<a class="button${primary ? ' primary' : ''}" href="${href(route)}">${clean(label)}</a>`;
const action = (name, label, id = '', primary = false) => `<button type="button" class="button${primary ? ' primary' : ''}" data-action="${name}" data-id="${id}">${clean(label)}</button>`;
const panel = (title, content, extra = '') => `<section class="frame inv-panel ${extra}"><h2>${clean(title)}</h2>${content}</section>`;
const flight = `<svg class="flight" viewBox="0 0 600 58" aria-hidden="true"><path class="flight-path" d="M15 44 Q300 -25 585 44"/><circle cx="15" cy="44" r="3"/><circle cx="585" cy="44" r="3"/><path class="plane" d="M-9 1 -2 1 -5 -7 -2 -7 3 1 9 1 12 3 9 5 3 5 -2 12 -5 12 -2 5 -7 5 -11 8 -13 8 -11 3 -13 -1 -11 -1 Z"/></svg>`;
const list = (items, empty = '') => items.length ? `<ul>${items.map(item => `<li>${clean(item)}</li>`).join('')}</ul>` : `<p>${clean(empty)}</p>`;
const checked = (value) => value ? ' checked' : '';
const checkbox = (kind, label, value, id = '') => `<label class="inv-check"><input type="checkbox" data-change="${kind}" data-id="${id}"${checked(value)}> <span>${clean(label)}</span></label>`;
const field = (label, name, type, value, extra = '') => `<label>${clean(label)}<input name="${name}" type="${type}" value="${clean(value)}" ${extra}></label>`;
const select = (label, name, choices, value) => `<label>${clean(label)}<select name="${name}">${choices.map(([key, text]) => `<option value="${clean(key)}"${key === value ? ' selected' : ''}>${clean(text)}</option>`).join('')}</select></label>`;
const countryName = (code) => countryDossiers[code]?.name ?? code;
const sources = (assessment) => `<ul>${assessment.officialSources.map(source => `<li>${official(source.url, source.label)}</li>`).join('')}</ul>`;
const compensation = (opp) => opp.comp ? salary(opp.comp) : 'Compensation not listed';
const minimum = (key) => DEGREES.find(([value]) => value === key)?.[1] ?? key;
const fiction = (opp) => `${clean(opp.employer)} ${tag('Fictional employer')}`;

export function shell(route, state, content, feedStep) {
  const current = route === 'feed' ? feedStep : steps.findIndex(([, path]) => path === route) + 1;
  const title = route === 'script' ? 'Demo script' : route === 'metrics' ? 'Production metrics'
    : current === 1 ? 'Investor demo' : steps[current - 1]?.[0] ?? 'Investor demo';
  const subs = ['Pick a fictional candidate and check the facts we use.', 'One profile, many countries. Ranked, never locked in.', 'Same role, different routes. Rule-based, not a government decision.', 'Keep the roles worth a second look.', 'Draft tasks for your review. Nothing is sent.', 'Eight stages, from first look to hired.', 'An employer finds a candidate only after consent.', 'One verified hire, counted once, without names.'];
  const sub = route === 'script' ? 'The exact click path for the live demo.' : route === 'metrics' ? 'Kept apart from the demo. Supply figures come from a read-only production query. Demand and commercial are not yet verified.' : subs[current - 1] ?? subs[0];
  return `<div class="paper-sections app-page investor"><section class="section">
    <header class="board page-board"><div class="board-top"><span>VAYA / Investor demo</span><span>Fictional data</span></div>
    <svg class="stamp" viewBox="0 0 146 74" aria-hidden="true"><rect x="2" y="2" width="142" height="70" rx="9"/><rect x="7" y="7" width="132" height="60" rx="6"/><text x="73" y="35">VAYA · DEMO</text><text x="73" y="54">2026</text></svg>
    <h1>${title}</h1><p>${sub}</p>${simTag()}</header>
    <nav class="inv-stepper" aria-label="Investor demo steps" tabindex="0">
      ${steps.map(([label, path], index) => `<a href="${href(path)}${index === 3 ? '?step=4' : ''}"${current === index + 1 ? ' aria-current="step"' : ''}><strong>${index + 1}</strong> ${label}${state.done.includes(index + 1) ? ' <span aria-label="completed">✓</span>' : ''}</a>`).join('')}
    </nav>
    <div class="inv-actions inv-tools">${link('script', 'Demo script')}${link('metrics', 'Production metrics')}${action('reset', 'Reset demo')}</div>
    <p class="inv-status" role="status" aria-atomic="true"></p>
    <div class="inv-content">${content}</div>${flight}</section></div>`;
}

export function profileView(state, profile, metrics) {
  return `<p>No account, no payments, no real candidate data in this demo. Resume upload and accounts are production roadmap.</p>
    <div class="inv-grid">${candidates.map(candidate => panel(candidate.name, `
      ${tag('Fictional candidate')}<p>${candidate.headline}</p><p>${clean(candidate.education)}</p>
      <p>${clean(candidate.timeline)}${candidate.expiry ? ` · Authorization expires ${candidate.expiry}` : ''}</p>
      <button type="button" class="button" data-action="candidate" data-id="${candidate.id}" aria-pressed="${profile.id === candidate.id}">Pick ${candidate.name}</button>`)).join('')}</div>
    ${panel('Edit the fictional profile', `<p>We ask for these details to match roles and flag checks worth making. Use fictional details only.</p>
      <form data-form="profile">
        <div class="inv-grid">
          ${select('Citizenship', 'citizenship', NATIONALITIES, profile.citizenship)}
          ${field('Current residence', 'residence', 'text', profile.residence, 'required maxlength="100"')}
          ${field('Existing work authorization', 'authorization', 'text', profile.authorization, 'required maxlength="120"')}
          ${field('Work authorization expiry (if any)', 'expiry', 'date', profile.expiry)}
          ${select('Work authorization country', 'authorizedCountry', [['', 'None stated'], ['US', 'United States'], ...countries.map(({ code, name }) => [code, name])], profile.authorizedCountries[0] ?? '')}
          ${field('Education', 'education', 'text', profile.education, 'required maxlength="120"')}
          ${select('Degree level', 'degree', DEGREES, profile.degree)}
          ${select('Graduation status', 'graduationStatus', optionsFrom(['Expected', 'Graduated']), profile.graduationStatus)}
          ${field('Graduation date', 'graduation', 'month', profile.graduation, 'required')}
          ${select('Job type', 'type', optionsFrom(['Internship', 'Full-time']), profile.type)}
          ${field('Relocation timeline', 'timeline', 'text', profile.timeline, 'required maxlength="100"')}
          ${field('Earliest start date', 'start', 'date', profile.start, 'required')}
        </div>
        <div class="inv-grid inv-grid-two">${['skills', 'roles'].map(key => `
          <div><div class="inv-actions">${profile[key].map(value => tag(value)).join('')}</div>
          ${field(key === 'skills' ? 'Skills (comma separated)' : 'Desired roles (comma separated)', key, 'text', profile[key].join(', '), 'maxlength="240"')}</div>`).join('')}</div>
        <fieldset><legend>Destinations</legend><div class="inv-actions">
          <label class="inv-check"><input name="anywhere" type="checkbox"${checked(profile.anywhere)}> Open to anywhere</label>
          ${countries.map(({ code, name }) => `<label class="inv-check inv-chip"><input name="destinations" type="checkbox" value="${code}"${checked(profile.destinations.includes(code))}> ${clean(name)}</label>`).join('')}
        </div></fieldset>
        <p>Resume upload: roadmap in production. Never stored in this demo.</p>
        <div class="inv-actions"><button type="button" class="button" disabled>Upload resume</button><button class="button primary" type="submit">Find my opportunities</button></div>
      </form>`)}
      ${metricsView(metrics, true)}`;
}

const optionsFrom = (items) => items.map(value => [value, value]);
function sponsorEvidence(opp) {
  return `${tag(sponsorship[opp.sponsorClass][0])}<p>${clean(opp.sponsorEvidence)}</p>
    ${opp.evidenceDate ? `<p>Sample evidence date ${opp.evidenceDate}. Last checked in demo ${opp.lastVerified}.</p>` : ''}`;
}

function pathway(opp) {
  const assessment = opp.assessment;
  const dossier = countryDossiers[opp.country];
  return `<div class="inv-pathway">${simTag()}
    <p><strong>${clean(assessment.pathwayName)}</strong> <span class="tag inv-assessment" data-status="${clean(assessment.status)}">${clean(assessment.status)}</span></p>
    <p>${clean(notice)}</p><p>Listed salary floor · ${dossier.floor ? clean(salary(dossier.floor)) : 'Check official criteria'}</p>
    ${dossier.floor ? `<p>${clean(dossier.floor.label)}</p>` : ''}
    <ul class="inv-checks">${assessment.checks.map(item => `<li>${tag(item.result)} ${clean(item.text)}</li>`).join('')}</ul>
    <p>Guide reviewed ${clean(dossier.reviewedOn)}.</p>${sources(assessment)}</div>`;
}

function nextAction(assessment) {
  if (assessment.status === 'Professional review required') return 'Review the flagged timing or route conditions with a qualified professional.';
  if (assessment.barriers.length) return 'Check the listed barriers before preparing an application.';
  if (assessment.missing.length) return 'Confirm missing details, then save the role to start preparing.';
  return 'Review the official sources, then save the role to start preparing.';
}

function feedCard(opp, state) {
  return `<article class="frame inv-panel" id="inv-role-${opp.id}">
    <h3>${clean(opp.title)}</h3><p>${fiction(opp)}</p><p>${clean(opp.city)} ${codeTag(opp.country)} · ${clean(opp.type)}</p>
    <p>${clean(compensation(opp))} · ${opp.deadline ? `Apply by ${opp.deadline}` : 'No deadline listed'}</p>
    <h4>Professional fit · ${opp.fit.tier}</h4><p>${clean(opp.fit.explanation)}</p>
    <h4>Sponsorship evidence</h4>${sponsorEvidence(opp)}
    <h4>Immigration · ${clean(opp.assessment.status)}</h4><p>Pathway to check · ${clean(opp.assessment.pathwayName)}</p>
    ${list(opp.assessment.barriers, 'No barrier flagged by these demo checks.')}
    <p>${notice} <a href="#/countries/${opp.country}">Country guide and official sources</a></p><p>${nextAction(opp.assessment)}</p>
    <div class="inv-actions">${state.saved.includes(opp.id) ? tag('Saved to your tracker') : action('save', 'Save', opp.id, true)}
      ${action('dismiss', 'Dismiss', opp.id)}${checkbox('compare', 'Compare', state.compare.includes(opp.id), opp.id)}</div>
    <details data-detail="${opp.id}"><summary>Open details</summary>${pathway(opp)}</details>
  </article>`;
}

export function feedView(state, ranked) {
  const active = ranked.filter(opp => !state.dismissed.includes(opp.id));
  const dismissed = ranked.filter(opp => state.dismissed.includes(opp.id));
  return `${simTag()}
    <form class="frame inv-panel inv-grid" data-form="filters">
      ${select('Type', 'type', [['', 'All types'], ...optionsFrom(['Internship', 'Full-time'])], state.filters.type)}
      ${select('Country', 'country', [['', 'All countries'], ...countries.map(d => [d.code, d.name])], state.filters.country)}
      ${select('Sponsorship class', 'sponsorClass', [['', 'All evidence'], ...Object.entries(sponsorship).map(([key, [label]]) => [key, label])], state.filters.sponsorClass)}
      ${checkbox('showAll', 'Show all countries', state.filters.showAll)}
      <p>${state.filters.showAll ? 'Showing all countries' : 'My destinations (or all countries when open to anywhere)'}</p>
    </form>
    <details class="frame inv-panel" data-detail="ranking"><summary>Why this rank</summary>
      <ol><li>Apply your destination and feed filters.</li><li>Order by professional fit tier.</li><li>Prefer confirmed, historical, unknown, then unavailable sponsorship.</li><li>Prefer fewer flagged barriers within each group.</li><li>Show earlier deadlines first. Roles without a deadline go last within a tie.</li></ol>
    </details>
    ${panel('Sponsorship evidence', `<p>Confirmed means the sample posting offers it. Historical means fictional past hires. Unavailable means the posting excludes it. Unknown means evidence is missing.</p>
      <p>Historical evidence is not a guarantee the employer will sponsor this role.</p>`)}
    ${active.length ? `<h2 class="section-title">Top matches</h2><div class="carousel inv-top" tabindex="0" role="region" aria-label="Top matches">${active.slice(0, 3).map(opp => `
      <article class="route-card frame inv-panel"><h3>${clean(opp.title)}</h3><p>${fiction(opp)}</p><p>${clean(opp.city)} · ${opp.fit.tier} fit</p>${action('jump', 'View role', opp.id)}</article>`).join('')}</div>` : ''}
    <div class="inv-actions">${link('compare', 'Compare pathways', true)} ${tag(`${state.compare.length} selected`)}
      ${action('show-dismissed', state.showDismissed ? 'Hide dismissed' : `Show dismissed (${dismissed.length})`)}</div>
    ${state.showDismissed ? `<div class="inv-grid">${dismissed.map(opp => `<div class="frame inv-panel"><p>${clean(opp.title)} · ${fiction(opp)}</p>${action('undo', 'Undo', opp.id)}</div>`).join('')}</div>` : ''}
    <h2 class="section-title">Ranked opportunities</h2>
    <div class="inv-grid inv-grid-two">${active.map(opp => feedCard(opp, state)).join('') || '<p>No roles match these filters.</p>'}</div>
    <p>In production, saves and dismissals would teach the ranking. Here they only change this session.</p>`;
}

export function compareView(state, profile, roles) {
  return `<div class="inv-actions">${link('feed', 'Back to ranked feed')}</div>
    ${state.compare.length ? '' : '<p>No roles selected for comparison. We show saved roles first, then fill from the ranked feed.</p>'}
    <div class="inv-grid">${roles.map(opp => `<article class="frame inv-panel">
      <h2>${clean(opp.title)}</h2><p>${fiction(opp)}</p><p>${clean(countryName(opp.country))} ${codeTag(opp.country)}</p>
      <p>Posted compensation · ${clean(compensation(opp))}</p>${sponsorEvidence(opp)}${pathway(opp)}
      <h3>Barriers</h3>${list(opp.assessment.barriers, 'None flagged by these demo checks.')}
      <h3>Missing information</h3>${list(opp.assessment.missing, 'None flagged by these demo checks.')}
      <p>Earliest start · ${clean(profile.start)}. Current authorization expiry · ${clean(profile.expiry || 'None stated')}. Confirm processing times with official sources.</p>
      <p><strong>Take.</strong> ${nextAction(opp.assessment)}</p>
      <div class="inv-actions">${state.saved.includes(opp.id) ? tag('Saved') : action('save', 'Save this role', opp.id)}
      ${action('pick', 'Pick this one', opp.id, true)}</div>
    </article>`).join('') || '<p>Choose a role in the feed to compare it here.</p>'}</div>`;
}

export function prepView(state, profile, opp) {
  if (!opp) return `<p>Save a role to generate your preparation tasks.</p>${link('feed', 'Find a role', true)}`;
  const progress = state.progress[opp.id];
  return `${simTag()}<h2 class="section-title">${clean(opp.title)}</h2><p>${fiction(opp)}</p>
    <div class="inv-grid inv-grid-two">${prepTasks(profile, opp, opp.assessment, undefined, progress?.appliedOn).map(([group, tasks], groupIndex) =>
      panel(group, `${groupIndex === 1 ? '<p>Draft for your review. VAYA never submits for you.</p>' : ''}
      <div class="inv-tasks">${tasks.map((item, index) => {
        const id = `${opp.id}:${groupIndex}:${index}`;
        return checkbox('task', item, state.tasks.includes(id), id);
      }).join('')}</div>${[2, 5].includes(groupIndex) ? sources(opp.assessment) : ''}`)).join('')}</div>
    ${panel('Candidate review gate', `<p>Nothing is transmitted to an employer until you review and approve.</p>
      ${state.approved.includes(opp.id) ? '<p>Approved for sending (simulated, nothing was sent)</p>' : action('approve', 'Approve', opp.id, true)}
      <p>In the live product, the browser extension keeps submit under your control and caps autofill at 25 per day.</p>`)}
    ${link('tracker', 'Open tracker', true)}`;
}

export function trackerView(state, roles, focus) {
  return `${simTag()}
    <p>A stage move or self-report is candidate-reported only. A simulated employer confirmation is required for a verified hire.</p>
    <div class="inv-actions">${focus ? action('advance', 'Fast-forward this candidate (simulated)', focus.id, true) : link('feed', 'Save a role to fast-forward', true)}
      ${checkbox('consent', 'I consent to share this outcome in anonymized, aggregated form', state.consent)}</div>
    <div class="kanban inv-kanban" tabindex="0" aria-label="Eight-stage tracker">${stages.map(stage => {
      const items = roles.filter(opp => (state.progress[opp.id]?.stage ?? 'Discovered') === stage);
      return `<section class="lane" data-stage="${stage}"><h2>${stage} <span>${items.length}</span></h2>
        ${items.map(opp => `<article class="frame tracker-card" draggable="true" data-drag="${opp.id}">
          ${codeTag(opp.country)}<h3>${clean(opp.title)}</h3><p>${fiction(opp)}</p>
          ${state.progress[opp.id] ? `<p>Simulated outcome · ${state.progress[opp.id].date}</p>` : ''}
          ${stage === 'Work authorization' ? `<h4>Immigration next steps</h4><p>${notice}</p>
            ${list([...opp.assessment.barriers, ...opp.assessment.missing, ...opp.assessment.checks.filter(item => item.result === 'REVIEW').map(item => item.text)], 'Confirm the route with official sources.')}${sources(opp.assessment)}` : ''}
          ${stage === 'Hired' ? tag(state.hire?.opportunityId === opp.id ? 'Employer-confirmed, simulated' : 'Candidate-reported, simulated') : ''}
          <label>Move ${clean(opp.title)}<select data-change="stage" data-id="${opp.id}">${stages.map(name => `<option${stage === name ? ' selected' : ''}>${name}</option>`).join('')}</select></label>
          <div class="tracker-actions">${stage !== 'Discovered' ? action('previous', 'Move back', opp.id) : ''}${stage !== 'Hired' ? action('advance', 'Move forward', opp.id) : ''}</div>
        </article>`).join('') || '<p class="empty-lane">No roles here.</p>'}</section>`;
    }).join('')}</div>`;
}

export function employerView(state, profile, vacancy) {
  const shared = state.intro === 'shared';
  const pipeline = state.pipeline;
  return `${panel('Candidate settings (simulated)', `${simTag()}
    ${checkbox('discoverable', 'Discoverable to employers', state.discoverable)}
    <p>Opt in to show an anonymous profile. You choose whether to share your fictional name and contact when an employer requests an introduction.</p>
    ${state.discoverable && state.intro === 'requested' ? `<p>Share my name and contact with ${clean(vacancy.employer)}?</p><div class="inv-actions">${action('share', 'Share', '', true)}${action('decline', 'Decline')}</div>` : ''}
    ${state.intro === 'declined' ? '<p>Introduction declined.</p>' : ''}`)}
    ${panel(vacancy.employer, `${tag('Fictional employer')} ${tag('Verification: simulated')}
    <h3>${clean(vacancy.title)}</h3><p>Hiring location · ${clean(vacancy.city)}, ${clean(countryName(vacancy.country))}</p>
    <p>Sponsorship for this role · ${sponsorship[vacancy.sponsorClass][0]} (sample)</p><p>${clean(employer.relocation)}</p>
    <p>Qualifications · ${clean(minimum(vacancy.minDegree))}. Skills sought · ${clean(vacancy.skills.join(', '))}.</p>
    <h3>Pipeline (simulated)</h3><ol class="inv-line">${['Invited', 'Interview', 'Offer', 'Hired'].map((stage, index) => `<li${pipeline === index + 1 ? ' aria-current="step"' : ''}>${stage}${pipeline > index ? ' ✓' : ''}</li>`).join('')}</ol>`)}
    ${panel('Opted-in candidates', state.discoverable ? `
      <h3>${shared ? clean(profile.name) : 'Candidate A-0412'} ${tag('Fictional')}</h3>
      ${shared ? `<p>${clean(profile.id)}.sample@example.invalid</p>` : ''}
      <p>Skills · ${clean(profile.skills.join(', '))}</p><p>Education level · ${clean(minimum(profile.degree))}</p>
      <p>Destination interest · ${clean(profile.anywhere ? 'Open to anywhere' : profile.destinations.map(countryName).join(', '))}</p>
      <p>Mobility needs · ${authorizedIn(profile, vacancy.country) ? 'Authorized' : 'Needs sponsorship'}</p>
      <p>Professional fit · ${vacancy.fit.tier}. ${clean(vacancy.fit.explanation)}</p>
      <div class="inv-actions">${shared ? [
        pipeline === 0 ? action('invite', 'Invite to interview', '', true) : '',
        pipeline === 1 ? action('interview', 'Record interview (simulated)') : '',
        pipeline === 2 ? action('offer', 'Record offer (simulated)') : '',
        pipeline > 0 && pipeline < 4 ? action('hire', 'Confirm hire (simulated)', '', true) : '',
        pipeline === 4 ? tag('Simulated hire confirmed') : '',
      ].join('') : state.intro === 'requested' ? '<p>Waiting for candidate consent.</p>' : action('intro', 'Request introduction', '', true)}</div>
      ` : '<p>No opted-in candidates. Use Candidate settings to try the consent flow.</p>')}
    <p>VAYA only counts a placement as attributable when the employer confirms the hire and VAYA introduced the candidate through this consent flow. Clicks, redirects and self-reports are not billable.</p>
    <p>Pricing is a hypothesis in the roadmap, billing is off in this demo.</p>`;
}

export function intelligenceView(state, vacancy, metrics) {
  const records = Object.entries(state.progress).filter(([id, value]) => value.stage === 'Hired' && state.hire?.opportunityId !== id)
    .map(() => ({ employerConfirmed: false }));
  if (state.hire) records.push({ employerConfirmed: true, introduced: state.hire.introduced, consent: state.consent });
  const totals = aggregateMobility(records);
  const days = state.hire ? Math.round((Date.parse(state.hire.hiredOn) - Date.parse(state.hire.discoveredOn)) / 86400000) : 0;
  return `${panel('Mobility intelligence (simulated, aggregated)', `${simTag()}
    <div class="inv-grid inv-evidence">
      <section><h3>Candidate-reported</h3><p>Simulated records · ${totals.candidateReported}</p></section>
      <section><h3>Employer-confirmed</h3><p>Simulated records · ${totals.employerConfirmed}</p><p>Attributable simulated placements · ${totals.attributable}</p></section>
      <section><h3>Independently verified</h3><p>Roadmap, not simulated yet</p></section>
    </div>
    ${state.hire ? `<h3>Simulated verified placement record</h3><dl class="inv-record">
      <div><dt>Destination</dt><dd>${clean(countryName(vacancy.country))}</dd></div>
      <div><dt>Occupation track</dt><dd>${clean(vacancy.track)}</dd></div>
      <div><dt>Sponsorship at discovery</dt><dd>${sponsorship[vacancy.sponsorClass][0]}</dd></div>
      <div><dt>Pathway used (simulated)</dt><dd>${clean(state.hire.pathwayName)}</dd></div>
      <div><dt>Discovery to hire</dt><dd>${days} simulated days</dd></div>
      <div><dt>Consented to aggregation</dt><dd>${state.consent ? 'Yes' : 'No'}</dd></div>
    </dl><p>${clean(vacancy.employer)}: ${sponsorship[vacancy.sponsorClass][0]} plus 1 simulated verified outcome</p>`
      : `<p>No simulated hire has been confirmed yet.</p>${action('prefill', 'Load a pre-filled simulated hire', '', true)}`}
    ${checkbox('consent', 'I consent to share this outcome in anonymized, aggregated form', state.consent)}
    <p><strong>Simulated records in the aggregate · ${totals.counted}</strong></p>
    <p>In production, aggregated cells are only shown when enough records exist to protect privacy, roadmap.</p>
    <h3>Data lineage</h3><ol class="inv-line inv-lineage">${['Candidate-reported', 'Employer-confirmed', 'Independently verified (roadmap)', 'Consent flag', 'Anonymization', 'Aggregate', 'University and enterprise insights (roadmap)'].map(item => `<li>${item}</li>`).join('')}</ol>
    <p>Employer-confirmed records can reach the aggregate in this demo once the candidate consents. No identifiable candidate data is sold.</p>`)}
    ${metricsView(metrics)}`;
}

export function metricsView(metrics, compact = false) {
  const body = metrics === undefined ? '<p>Loading production metrics.</p>' : metrics === null ? '<p>Could not load metrics file</p>'
    : `<div class="inv-grid inv-grid-two">${metrics.map(group => `<section><h3>${clean(group.label)}</h3>
      <dl>${group.metrics.map(metric => `<div class="inv-metric"><dt>${clean(metric.label)}</dt>
        <dd>${clean(metric.definition)}</dd><dd><strong>${clean(typeof metric.value === 'object' ? JSON.stringify(metric.value) : metric.value)}</strong> · ${clean(metric.verifiedAt)} · ${clean(metric.source)}</dd>
      </div>`).join('')}</dl></section>`).join('')}</div>`;
  return panel('Production metrics', `<p>Production metrics are separate from this demo. Fictional demo activity is never included.</p>
    ${compact ? `<p>${metrics === null ? 'Could not load metrics file' : metrics === undefined ? 'Loading production metrics.' : 'Open the metrics page for definitions, values, and verification sources.'}</p>
      ${metrics ? `<ul>${metrics.map(group => `<li>${clean(group.label)} · ${group.metrics.every(metric => metric.value === 'Not yet verified') ? 'Not yet verified' : 'See verification details'}</li>`).join('')}</ul>` : ''}${link('metrics', 'View production metrics')}` : body}`, 'inv-metrics');
}

export function scriptView() {
  return `${panel('Before you start', `<p>${clean(scriptBefore)}</p>`)}
    <ol class="inv-script">${steps.map(([label, route, click, result, talk]) => `<li>${panel(label,
      `<p>${clean(click)}</p><p><strong>On screen.</strong> ${clean(result)}</p>
      <p><strong>Talking point.</strong> ${clean(talk)}</p>${link(label === 'Save a role' ? 'feed?step=4' : route, 'Open ' + label.toLowerCase())}` )}</li>`).join('')}</ol>
    ${panel('If something goes wrong', `<p>${clean(scriptRecovery)}</p>`)}`;
}

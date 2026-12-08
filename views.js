import { countries, countryDossiers, NATIONALITIES, DEGREES, LAST_CHECKED, EU, WHM } from './data/countries.js';
import { jobs, tracks } from './data/jobs.js';
import { steps, faq } from './data/copy.js';

export const notice = 'General info, not legal advice.';
export const clean = (value) => String(value ?? '').replace(/[–—]/g, ' to ').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
export const official = (url, label = 'Official source', buttonStyle = false) =>
  `<a class="official${buttonStyle ? ' button' : ''}" href="${clean(url)}" target="_blank" rel="noopener noreferrer">${clean(label)} <span aria-hidden="true">↗</span></a>`;
export const codeTag = (code) => `<span class="tag">${code}</span>`;
export const salary = (floor) => floor ? `${floor.currency} ${floor.amount.toLocaleString('en-US')} / ${floor.period}` : 'Check official criteria';
export const options = (items) => items.map(([value, label]) => `<option value="${clean(value)}">${clean(label)}</option>`).join('');
export const countryOptions = options(countries.map(({code, name}) => [code, name]));
const button = (href, label, primary = false) => `<a class="button${primary ? ' primary' : ''}" href="${href}">${label}</a>`;

const arrow = (right) => `<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="${right ? 'M4 12h15m-6-6 6 6-6 6' : 'M20 12H5m6-6-6 6 6 6'}"/></svg>`;
const stamp = `<svg class="stamp" viewBox="0 0 146 74" aria-hidden="true"><rect x="2" y="2" width="142" height="70" rx="9"/><rect x="7" y="7" width="132" height="60" rx="6"/><text x="73" y="35">VAYA · ENTRY</text><text x="73" y="54">2026</text></svg>`;
const flight = `<svg class="flight" viewBox="0 0 600 58" aria-hidden="true"><path class="flight-path" d="M15 44 Q300 -25 585 44"/><circle cx="15" cy="44" r="3"/><circle cx="585" cy="44" r="3"/><path class="plane" d="M-9 1 -2 1 -5 -7 -2 -7 3 1 9 1 12 3 9 5 3 5 -2 12 -5 12 -2 5 -7 5 -11 8 -13 8 -11 3 -13 -1 -11 -1 Z"/></svg>`;

const zones = {
  GB: 'Europe/London', DE: 'Europe/Berlin', ES: 'Europe/Madrid', PL: 'Europe/Warsaw',
  SG: 'Asia/Singapore', CN: 'Asia/Shanghai', IN: 'Asia/Kolkata', HK: 'Asia/Hong_Kong',
  JP: 'Asia/Tokyo', AE: 'Asia/Dubai', AU: 'Australia/Sydney', MX: 'America/Mexico_City',
};
const cityCodes = {
  London: 'LHR', Manchester: 'MAN', Berlin: 'BER', Munich: 'MUC', Madrid: 'MAD',
  Barcelona: 'BCN', Warsaw: 'WAW', 'Kraków': 'KRK', Singapore: 'SIN', Shanghai: 'PVG',
  Shenzhen: 'SZX', Bengaluru: 'BLR', Mumbai: 'BOM', 'Hong Kong': 'HKG', Tokyo: 'HND',
  Osaka: 'KIX', Dubai: 'DXB', 'Abu Dhabi': 'AUH', Sydney: 'SYD', Melbourne: 'MEL',
  'Mexico City': 'MEX', Guadalajara: 'GDL', Monterrey: 'MTY',
};
const clock = (d) => `<time data-zone="${zones[d.code]}"></time>`;
export const worldClock = () => ['GB', 'DE', 'SG', 'JP', 'AE', 'MX'].map(code => {
  const d = countryDossiers[code];
  return `<span>${d.cities[0]} ${clock(d)}</span>`;
}).join('');

function previewFloor(d) {
  if (d.floor) return salary(d.floor);
  return d.code === 'HK' ? 'Check official criteria' : 'No fixed salary floor';
}

export function countryCard(d) {
  return `<article class="route-card country-card frame">
    <a class="card-link" href="#/countries/${d.code}">${codeTag(d.code)}<h3>${clean(d.name)}</h3>
      <p class="card-route">${clean(d.route)}</p><p class="card-cities">${clean(d.cities.join(' · '))}</p>
      <span class="card-bottom"><span>${previewFloor(d)}</span><span>Guide ↗</span></span>
    </a>
    <div class="card-preview"><p class="preview-head">${clean(d.code)} · ${clean(d.name)}</p><p><strong>${clean(d.route)}</strong></p><p><strong>Alternate</strong> · ${clean(d.alternate)}</p>
      <p><strong>First check</strong> · ${clean(d.gates[0])}</p>
      <p class="coordinates">${clean(d.coordinates)}</p><p>${notice} ${official(d.floor?.source || d.sources[0].url)}</p>
    </div>
  </article>`;
}

export function jobCard(j) {
  const d = countryDossiers[j.country];
  return `<article class="route-card job-card frame">
    <a class="card-link compact-ticket" href="#/jobs/${j.id}">
      <div class="compact-ticket-body">${codeTag(j.track)}<h3>${clean(j.title)}</h3>
        <p>${clean(j.company)}<br>${clean(j.city)}</p>
        ${j.sponsorship ? '<p class="tag sponsorship">Sponsorship stated</p>' : ''}
      </div><span class="compact-stub"><small>Boarding pass</small><strong>${j.country}</strong><span aria-hidden="true">↗</span></span>
    </a>
    <div class="card-preview"><p class="preview-head">${clean(j.title)}</p><p><strong>${clean(d.route)}</strong></p><p>${previewFloor(d)}</p>
      <p>${clean(d.cities.join(' · '))}</p><p>${notice} ${official(d.floor?.source || d.sources[0].url)}</p>
    </div>
  </article>`;
}

export function row(id, kicker, title, description, cards) {
  return `<section class="section reveal" id="${id}" aria-labelledby="${id}-title">
    <div class="section-head"><div>${kicker ? `<p class="kicker">${kicker}</p>` : ''}<h2 class="section-title" id="${id}-title">${title}</h2><p>${description}</p></div>
      <div class="row-controls"><button type="button" class="button" data-slide="-1" aria-label="Scroll ${title.toLowerCase()} left" aria-controls="${id}-row">${arrow(false)}</button>
      <button type="button" class="button" data-slide="1" aria-label="Scroll ${title.toLowerCase()} right" aria-controls="${id}-row">${arrow(true)}</button></div>
    </div>
    <div class="carousel" id="${id}-row" tabindex="0" aria-label="${title} carousel">${cards}</div>
  </section>`;
}

export function home() {
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="board">
      <div class="board-top"><span>VAYA / Departures</span><span>Live jobs in 17 countries</span></div>
      <div class="board-message">
        <h1 id="hero-title">Your first job abroad, visa route included.</h1>
        <p class="hero-note">Explore live jobs in 17 countries and use sourced visa guides to see what a move could take before you apply.</p>
        <div class="hero-actions">
          <a class="button primary" href="#/match"><small>Find a visa route</small>Check my options <span aria-hidden="true">↗</span></a>
          <a class="button" href="#/jobs"><small>Explore open roles</small>Browse jobs <span aria-hidden="true">↗</span></a>
        </div>
        <p class="home-planning"><a href="#/support">Immigration support →</a> <a href="#/trends">Where talent is in demand →</a></p>
      </div>
      <div class="departures" aria-hidden="true">
        <div class="departure-head">${['Time', 'To', 'City', 'Route', 'Status'].map(label => `<span>${label}</span>`).join('')}</div>
        ${Array.from({length: 3}, () => `<div class="departure-row">${'<span class="flaps"></span>'.repeat(5)}</div>`).join('')}
      </div>
      <div class="board-bottom"><span>Early career · Global routes</span><a href="#/countries">See destinations ↓</a></div>
    </div>
  </section>
  <div class="boarding-strip">
    <span class="boarding-label">Now boarding</span>
    <div class="boarding-window" aria-hidden="true"><div class="boarding-track">
      <span>${['GB', 'DE', 'SG', 'JP', 'AE', 'MX'].map(code => {
        const d = countryDossiers[code];
        return `${clean(d.cities[0])} · ${clean(d.route)}`;
      }).join(' &nbsp; / &nbsp; ')}</span>
    </div></div>
  </div>
  <div class="paper-sections home-sections">
    <div id="live-content" class="home-live"></div>
    ${row('countries', '01 / Destinations', 'Countries we cover', 'Start with the main work route in each destination. ' + notice, countries.map(countryCard).join(''))}
    ${flight}
    <section class="section reveal" id="how"><p class="kicker section-kicker">02 / The process</p><h2 class="section-title">How it works</h2>
      <p class="section-note">Here’s how the live VAYA product works.</p>
      <ol class="steps-grid">${steps.map(([title, detail]) => `<li class="frame"><h3>${clean(title)}</h3><p>${clean(detail)}</p></li>`).join('')}</ol>
    </section>
    <section class="section reveal" id="match"><p class="kicker section-kicker">03 / Route check</p><h2 class="section-title">Where can I actually go?</h2>${matcher()}</section>
    ${flight}
    ${row('roles', '04 / Departures', 'Demo roles you can explore', 'Illustrative roles that show how VAYA works.', jobs.slice(0, 12).map(jobCard).join(''))}
    <section class="section reveal" id="faq"><p class="kicker section-kicker">05 / Before you go</p><h2 class="section-title">FAQ</h2><div class="frame faq"><p>About the live VAYA product</p>
      ${faq.map(([q, a], i) => `<details><summary>${clean(q)}</summary><p>${clean(a)}${i === 0 ? ' <a href="#/countries">Find official sources in the country guides.</a>' : ''}</p></details>`).join('')}
    </div></section>
  </div>`;
}

export function page(title, description, body, boardTop, decoration = '') {
  return `<div class="paper-sections app-page"><section class="section">
    ${boardTop ? `<header class="board page-board">
      <div class="board-top"><span>${boardTop[0]}</span><span>${boardTop[1]}</span></div>${decoration}
      <h1>${title}</h1><p>${description}</p>
    </header>` : `<div class="page-heading"><h1>${title}</h1><p>${description}</p></div>`}
    ${body}
  </section></div>`;
}

export function matcher() {
  const regions = new Intl.DisplayNames(['en'], {type: 'region'});
  const labels = new Map([...NATIONALITIES, ...countries.map(d => [d.code, d.name])]);
  const codes = new Set([...labels.keys(), ...EU, ...Object.values(WHM).flatMap(scheme => Object.keys(scheme.ages))]);
  const nations = [...codes].filter(code => code !== 'OT').map(code => [code, labels.get(code) || regions.of(code)]);
  nations.sort((a, b) => a[1].localeCompare(b[1]));
  nations.push(['OT', 'Other']);
  return `<form class="frame matcher" id="matcher">
    <p>Compare routes by passport and education. ${notice}</p>
    <div class="match-fields">
      <label>Passport<select name="passport" required><option value="">Choose a passport</option>${options(nations)}</select></label>
      <fieldset><legend>Education</legend><div class="education-fields"><label>Degree level<select name="degree" required><option value="">Choose a level</option>${options(DEGREES)}</select></label>
        <label>Graduation year<input name="year" type="number" min="1900" max="${new Date().getFullYear()}" placeholder="Optional" inputmode="numeric"></label></div></fieldset>
    </div>
    <button class="button primary" type="submit">See my routes</button>
    <p class="meta">Matcher rules reviewed <time datetime="${LAST_CHECKED}">${LAST_CHECKED}</time>.</p>
  </form><div id="match-results" class="match-results" tabindex="-1"></div>`;
}

export const matchPage = () => page('Check my options', 'Find visa routes worth checking for your first job abroad.', matcher());
export const countriesPage = () => page('Countries we cover', notice + ' Open a country guide to check the route and its official sources.',
  `<div id="live-content"></div><div class="card-grid">${countries.map(countryCard).join('')}</div>`);

export function floors(d) {
  if (!d.floor) return `<p>Check the official guidance for salary and other criteria.</p>${official(d.sources[0].url)}`;
  return [d.floor, d.alternateFloor].filter(Boolean).map((floor) => `<div class="floor">
    <strong>${salary(floor)}</strong><p>${clean(floor.label)}</p>
    ${floor.conditional ? `<p>${clean(floor.conditional)}</p>` : ''}${official(floor.source, 'Official salary guidance')}
  </div>`).join('');
}

function sources(d) {
  return `<ul class="sources">${d.sources.map(({url, label}) => `<li>${official(url, label)}</li>`).join('')}</ul>`;
}

export function guide(d, extra = '') {
  return page(clean(d.name), `${clean(d.cities.join(' · '))} · ${notice}`, `
    ${extra}
    <div class="guide-grid">
      <article class="frame info-panel"><h2>${clean(d.route)}</h2><p>${clean(d.summary)}</p>
        <p><strong>Alternate route</strong><br>${clean(d.alternate)}</p>
        <h3>What to check</h3><ul class="checklist">${d.gates.map(gate => `<li>${clean(gate)}</li>`).join('')}</ul>
      </article>
      <article class="frame info-panel"><h2>Salary floor</h2>${floors(d)}</article>
      <article class="frame info-panel"><h2>Application steps</h2>
        <ol class="timeline">${d.steps.map((step) => `<li><strong>${clean(step.title)}</strong><p>${clean(step.detail)}</p></li>`).join('')}</ol>
      </article>
      <article class="frame info-panel"><h2>Official sources</h2>${sources(d)}
        <p class="meta">Reviewed <time datetime="${d.reviewedOn}">${d.reviewedOn}</time> · ${notice}</p>
        ${button('#/jobs?country=' + d.code, 'Browse jobs →', true)}
      </article>
    </div><div id="live-content"></div>`, [`VAYA / ${d.code} · ${clean(d.coordinates)}`, `${clean(d.cities[0])} · ${clock(d)}`], stamp);
}

export function jobsPage() {
  return page('Job board', 'Search public employer postings by destination and role.', `
    <section class="v4-block"><h2>Live postings</h2><div id="live-content"></div></section>
    <section class="v4-block demo-listings"><h2>Demo listings</h2>
      <p>Illustrative companies that show how the board and tracker work. Real openings are in Live postings above.</p>
      <form class="frame filters" id="job-filters" role="search" aria-label="Filter demo listings">
        <label>Search<input type="search" name="query" placeholder="Role, employer or city"></label>
        <label>Country<select name="country"><option value="">All countries</option>${countryOptions}</select></label>
        <label>Role track<select name="track"><option value="">All tracks</option>${options(tracks.map(t => [t, t]))}</select></label>
        <label class="check"><input type="checkbox" name="sponsorship"> Sponsorship stated</label>
        <label class="check"><input type="checkbox" name="entry"> Entry-level</label>
        <button class="button" type="reset">Clear filters</button>
      </form>
      <p id="job-count" class="results-count" role="status"></p>
      <div class="table-frame frame"><table class="job-table"><thead><tr><th scope="col">Role / employer</th><th scope="col">Location</th><th scope="col">Track</th><th scope="col">Sponsorship</th></tr></thead><tbody id="job-results"></tbody></table></div>
    </section>`);
}

export function jobDetail(j) {
  const d = countryDossiers[j.country];
  return `<div class="paper-sections app-page"><section class="section">
    <a class="back-link" href="#/jobs?country=${j.country}">← Back to jobs in ${clean(d.name)}</a>
    <article class="ticket frame">
      <div class="ticket-body"><div class="ticket-label"><span class="kicker">VAYA / Boarding pass</span></div>
        <h1>${clean(j.title)}</h1><p>${clean(j.company)} · ${clean(j.city)}, ${clean(d.name)}</p>
        <div class="ticket-tags">${codeTag(j.track)}${codeTag(j.entry ? 'Entry-level' : 'Experienced')}${j.sponsorship ? codeTag('Sponsorship stated') : ''}</div>
        <p>${clean(j.description)}</p>
      </div>
      <div class="ticket-stub"><span>From · You</span><span>To</span><strong>${cityCodes[j.city]}</strong>
        <span>${clean(d.route)}</span><span class="tag">Gate · Visa check</span></div>
    </article>
    <article class="info-panel frame visa-panel"><h2>${clean(d.route)}</h2><p class="meta">${notice}</p>
      <p>${clean(d.summary)}</p>${floors(d)}${sources(d)}
      <div class="ticket-actions">
        <button class="button primary" id="save-job" type="button" data-job="${j.id}">Add to tracker</button>
        ${button('#/assistant?route=' + j.country, 'Ask VAYA about this route')}
        ${button('#/countries/' + j.country, 'Read the country guide →')}
      </div>
      <p id="save-status" role="status"></p>
    </article>
  </section></div>`;
}

export const prompts = [
  "Can I work in Germany after my master's?",
  'What salary do I need for a UK Skilled Worker visa?',
  'Which countries are easiest for a US new grad?',
];

export function assistantView() {
  return page('Ask VAYA', 'Ask about a work route and get links to official guidance.', `
    <div class="frame chat">
      <div class="chat-header"><span class="tag">Demo mode: scripted answers, no live AI</span></div>
      <div class="chat-log" id="chat-log" role="log" aria-label="Conversation" aria-live="polite" tabindex="0">
        <div class="message"><strong>VAYA</strong><p>Ask about a work route, salary floor, or country in the demo. ${notice}</p></div>
      </div>
      <div class="suggestions" aria-label="Suggested questions">${prompts.map((prompt, index) => `<button class="button prompt" type="button" data-prompt="${index}">${clean(prompt)}</button>`).join('')}</div>
      <form id="chat-form"><label for="question">Your question</label><div class="chat-input"><input id="question" name="question" required maxlength="350" placeholder="Ask about Germany, the UK, or another destination"><button type="submit" class="button primary">Send</button></div></form>
    </div>`, ['VAYA / Assistant', 'Work routes']);
}

export const stages = ['Saved', 'Applied', 'Interview', 'Offer'];
export const trackerView = () => page('Application tracker', 'Move roles between stages. Your board is saved in this browser.', '<p id="tracker-status" class="visually-hidden" role="status"></p><div class="kanban" id="kanban"></div>', ['VAYA / Tracker', 'Saved on this device']);
export const missing = () => page('Page not found', 'Choose a destination to continue.', button('#/', 'Return home', true));

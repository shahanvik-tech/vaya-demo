import { clean, official, options, notice, page, row } from './views.js';
import { countries } from './data/countries.js';
import { demandTrends, sponsorshipFacts, visaRoutes, uaeGolden, INSIGHTS_CHECKED } from './data/insights.js';
import { buildCalendar, humanizeRole, prepTimeline, recentJobs, spotlightCountries } from './data/live.js';

const dateFormat = new Intl.DateTimeFormat('en-US', {month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'});
const postedFormat = new Intl.DateTimeFormat('en-US', {month: 'short', day: 'numeric', timeZone: 'UTC'});
const dateLabel = date => `<time datetime="${clean(date)}">${clean(dateFormat.format(new Date(date)))}</time>`;
const checked = date => `<span class="meta">Checked ${dateLabel(date)}</span>`;
const countryHref = code => `#/jobs?country=${encodeURIComponent(code)}`;
const snapshotNote = data => `<p class="meta">${clean(data.snapshotNote)}</p>`;
const listingCount = count => `${count} live ${count === 1 ? 'job' : 'jobs'}`;

function liveCard(job) {
  return `<article class="route-card frame live-card">
    <span class="tag">${clean(humanizeRole(job.roleType))}</span>
    <h3>${clean(job.title)}</h3>
    <p>${clean(job.company)}<br>${clean(job.location)}</p>
    <p class="meta">Posted <time datetime="${clean(job.postedAt)}">${clean(postedFormat.format(new Date(job.postedAt)))}</time></p>
    <p class="meta">Sponsorship: unknown, ask the recruiter</p>
    ${official(job.applyUrl, 'Apply on employer site')}
  </article>`;
}

export function homeLive(data) {
  return row('live-now', '', 'Live postings now', '<a href="#/jobs">Browse the job board →</a>',
    recentJobs(data.jobs).slice(0, 10).map(liveCard).join(''));
}

export function countriesLive(stats) {
  return `<section class="v4-block"><h2>Live jobs by country</h2><ul class="country-links">
    ${stats.map(({code, name, count}) => `<li><a href="${countryHref(code)}">${clean(name)} <span>${count}</span></a></li>`).join('')}
  </ul></section>`;
}

export function guideLive(d, data, stats) {
  const count = stats.find(row => row.code === d.code)?.count || 0;
  return `<section class="v4-block"><h2>Live postings in ${clean(d.name)}</h2>
    ${count ? `<p><a href="${countryHref(d.code)}">See all ${count} in ${clean(d.name)} →</a></p>
      <div class="live-grid">${recentJobs(data.jobs.filter(job => job.country === d.code)).slice(0, 8).map(liveCard).join('')}</div>`
    : '<p>No live postings for this destination in the current snapshot.</p>'}
  </section>`;
}

export function setupLiveBoard(container, data, stats, params) {
  const roleTypes = [...new Set(data.jobs.map(job => job.roleType))].map(role => [role, humanizeRole(role)])
    .sort((a, b) => a[1].localeCompare(b[1]));
  container.innerHTML = `${snapshotNote(data)}
    <form class="frame filters live-filters" role="search" aria-label="Filter live postings">
      <label>Search<input type="search" name="query" placeholder="Title or employer"></label>
      <label>Country<select name="country"><option value="">All countries (${data.jobs.length})</option>
        ${options(stats.map(({code, name, count}) => [code, `${name} (${count})`]))}</select></label>
      <label>Role type<select name="role"><option value="">All role types</option>${options(roleTypes)}</select></label>
      <button class="button" type="reset">Clear filters</button>
    </form>
    <p class="results-count" role="status"></p>
    <div class="live-grid"></div>
    <button class="button show-more" type="button" hidden>Show more</button>`;
  const form = container.querySelector('form');
  const status = container.querySelector('[role="status"]');
  const grid = container.querySelector('.live-grid');
  const more = container.querySelector('.show-more');
  const ordered = recentJobs(data.jobs);
  let filtered, shown;
  if (stats.some(({code}) => code === params.get('country'))) form.elements.country.value = params.get('country');

  function showPage(moveFocus = false) {
    const next = filtered.slice(shown, shown + 24);
    const first = grid.children.length;
    grid.insertAdjacentHTML('beforeend', next.map(liveCard).join(''));
    shown += next.length;
    more.hidden = shown >= filtered.length;
    status.textContent = filtered.length ? `Showing ${shown} of ${filtered.length} live postings.` : 'No live postings match. Try changing a filter.';
    if (moveFocus) grid.children[first]?.querySelector('a').focus();
  }

  function filter() {
    const {country, role, query} = form.elements;
    const term = query.value.trim().toLowerCase();
    filtered = ordered.filter(job => (!country.value || job.country === country.value) &&
      (!role.value || job.roleType === role.value) &&
      [job.title, job.company].some(value => value.toLowerCase().includes(term)));
    shown = 0;
    grid.replaceChildren();
    showPage();
  }

  form.addEventListener('input', filter);
  form.addEventListener('reset', () => queueMicrotask(filter));
  form.addEventListener('submit', event => event.preventDefault());
  more.addEventListener('click', () => showPage(true));
  filter();
}

function list(values) {
  return `<ul class="checklist">${values.map(value => `<li>${clean(value)}</li>`).join('')}</ul>`;
}

export function goldenContent(dedicated = false) {
  const {title, duration, criteria, uaeGrads, benefits, notVerified, sources} = uaeGolden;
  return `<section class="v4-block frame info-panel golden-panel" ${dedicated ? 'aria-label="Golden Visa requirements"' : 'aria-labelledby="golden-title"'}>
    ${dedicated ? '' : `<h2 id="golden-title">${clean(title)}</h2>`}
    <p><strong>${clean(duration)}</strong></p>
    <h3>Criteria</h3>${list(criteria)}
    <p>${clean(uaeGrads)}</p>
    <h3>Benefits</h3>${list(benefits)}
    <h3>What VAYA has not verified</h3>${list(notVerified)}
    <h3>Official sources</h3>
    <ul class="sources">${sources.map(({url, label}) => `<li>${official(url, label)} · ${checked(uaeGolden.checked)}</li>`).join('')}</ul>
    <p>${dedicated
      ? '<a class="button primary" href="#/support?route=ae-golden-graduate">Prepare my documents</a>'
      : '<a href="#/visa/uae-golden">Open the UAE Golden Visa guide →</a>'}</p>
  </section>`;
}

export const goldenPage = () => page(clean(uaeGolden.title), notice, goldenContent(true));

export function trendsPage() {
  const fields = [...new Set(demandTrends.map(({field}) => field))].sort();
  return page('Where talent is in demand', notice, `
    <section class="v4-block"><h2>Occupations in demand</h2>
      <label class="trend-filter">Field<select id="trend-field"><option value="">All fields</option>${options(fields.map(field => [field, field]))}</select></label>
      <div class="trend-list">${demandTrends.map(item => `<article data-field="${clean(item.field)}">
        <h3>${clean(item.field)} · ${clean(item.countryName)}</h3><p>${clean(item.claim)}</p>
        <p><strong>Route</strong> · ${clean(item.route)}</p>
        <p>${official(item.source, item.sourceLabel)}${item.extra ? ` · ${official(item.extra, item.extraLabel)}` : ''} · ${checked(item.checked || INSIGHTS_CHECKED)}</p>
      </article>`).join('')}</div>
    </section>
    <section class="v4-block"><h2>From VAYA's live data</h2><div id="live-content"></div></section>
    <section class="v4-block"><h2>Visa sponsorship trends</h2>
      <p id="sponsorship-count"></p>
      <p>Evidence is still being gathered. VAYA only labels sponsorship when the posting or an official record says so.</p>
      <div class="live-grid">${sponsorshipFacts.map(item => `<article class="frame info-panel">
        <h3>${clean(item.stat)}</h3><p>${clean(item.label)}</p>${item.note ? `<p>${clean(item.note)}</p>` : ''}
        <p>${official(item.source, item.sourceLabel)} · <span class="meta">As of ${dateLabel(item.asOf)}</span></p>
      </article>`).join('')}</div>
    </section>`);
}

export function trendsLive(container, data, stats) {
  const total = data.jobs.length;
  const unknown = data.jobs.filter(job => job.sponsorship === 'unknown').length;
  container.closest('.section').querySelector('#sponsorship-count').textContent =
    `${unknown} of ${total} live postings have unknown sponsorship.`;
  return `${snapshotNote(data)}
    <div class="trend-data">
      <section><h3>Jobs by country</h3><ul class="country-bars">
        ${stats.map(({code, name, count}) => `<li><a href="${countryHref(code)}">${clean(name)}</a><strong>${count}</strong>
          <meter value="${count}" max="${stats[0].count}" aria-hidden="true"></meter></li>`).join('')}
      </ul></section>
      <section><h3>Top role types by country</h3><dl class="country-roles">
        ${stats.map(({name, roles}) => `<div><dt>${clean(name)}</dt><dd>
          ${roles.slice(0, 3).map(([role, count]) => `${clean(humanizeRole(role))} ${count}`).join(' · ')}
        </dd></div>`).join('')}
      </dl></section>
    </div>`;
}

const supportCountries = [...new Map(visaRoutes.map(route => [route.country, route.countryName]))]
  .sort((a, b) => a[1].localeCompare(b[1]));

function checklist(route) {
  return `<section class="v4-block frame info-panel">
    <h2>3. Your document checklist</h2>
    <p>${clean(route.note)}</p>
    <p>${official(route.source, route.sourceLabel)}${route.extraSource ? ` · ${official(route.extraSource, route.extraLabel)}` : ''} · ${checked(route.checked)}</p>
    ${[[true, 'Required'], [false, 'If it applies']].map(([required, title]) => `
      <fieldset class="document-list"><legend>${title}</legend>
        ${route.documents.map((doc, i) => doc.required === required ? `
          <label class="check"><input type="checkbox" data-document="${i}"> <span>${clean(doc.item)}</span></label>` : '').join('')}
      </fieldset>`).join('')}
    <p class="meta" id="checklist-status" role="status"></p>
  </section>`;
}

export function supportPage(params) {
  const route = visaRoutes.find(item => item.id === params.get('route'));
  const country = route?.country || supportCountries.find(([code]) => code === params.get('country'))?.[0];
  const routes = visaRoutes.filter(item => item.country === country);
  return page('Immigration support', notice, `
    <div class="frame info-panel support-choices">
      <label>1. Pick a destination country<select id="support-country"><option value="">Choose a country</option>
        ${options(supportCountries)}</select></label>
      <label>2. Pick a visa route<select id="support-route"${country ? '' : ' disabled'}><option value="">Choose a route</option>
        ${options(routes.map(item => [item.id, item.name]))}</select></label>
    </div>
    ${route ? `${checklist(route)}
      <section class="v4-block frame info-panel appointment">
        <h2>4. VAYA prepares your appointment</h2>
        <p>${clean(route.appointment.how)}</p>
        <p>${official(route.appointment.portal, route.appointment.portalLabel, true)}</p>
        <p><strong>Automated booking: coming soon.</strong> Today VAYA prepares everything and links you to the official portal; you book the slot yourself.</p>
        <label>Target appointment date<input type="date" id="appointment-date"></label>
        <div id="prep-plan" hidden>
          <h3>Suggested prep plan by VAYA, not an official processing time</h3>
          <ol class="timeline"></ol>
          <button class="button primary" type="button" id="download-calendar">Download calendar file (.ics)</button>
        </div>
      </section>` : ''}`);
}

export function setupSupport(main, params) {
  const destination = main.querySelector('#support-country');
  const picker = main.querySelector('#support-route');
  const route = visaRoutes.find(item => item.id === params.get('route'));
  destination.value = route?.country || [...destination.options].find(option => option.value === params.get('country'))?.value || '';
  picker.value = route?.id || '';
  destination.addEventListener('change', () => {
    location.hash = destination.value ? `#/support?country=${encodeURIComponent(destination.value)}` : '#/support';
  });
  picker.addEventListener('change', () => {
    location.hash = picker.value ? `#/support?route=${encodeURIComponent(picker.value)}` : `#/support?country=${encodeURIComponent(destination.value)}`;
  });
  if (!route) return;

  const key = `vaya-checklist-v1:${route.id}`;
  const boxes = [...main.querySelectorAll('[data-document]')];
  const status = main.querySelector('#checklist-status');
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    boxes.forEach(box => { box.checked = Array.isArray(saved) && saved.includes(box.dataset.document); });
  } catch {
    status.textContent = 'This browser could not read your saved checklist.';
  }
  boxes.forEach(box => box.addEventListener('change', () => {
    try {
      localStorage.setItem(key, JSON.stringify(boxes.filter(item => item.checked).map(item => item.dataset.document)));
      status.textContent = 'Checklist saved on this device.';
    } catch {
      status.textContent = 'This browser could not save your checklist.';
    }
  }));

  const date = main.querySelector('#appointment-date');
  const plan = main.querySelector('#prep-plan');
  let timeline = [];
  date.addEventListener('input', () => {
    timeline = prepTimeline(date.value, route.appointment.prepDays);
    plan.hidden = !timeline.length;
    plan.querySelector('ol').innerHTML = timeline.map(step => `<li><strong>${dateLabel(step.date)}</strong><p>${clean(step.title)}</p></li>`).join('');
  });
  main.querySelector('#download-calendar').addEventListener('click', () => {
    const file = new Blob([buildCalendar(timeline, route.id)], {type: 'text/calendar;charset=utf-8'});
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vaya-appointment-prep.ics';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

let spotlightSeen = false;
const spotlightKey = 'vaya-spotlight-v1';

export function showSpotlight(stats) {
  if (location.hash.startsWith('#/investor') || spotlightSeen || document.querySelector('.intro')) return;
  try {
    if (sessionStorage.getItem(spotlightKey)) return;
  } catch {
    // Still show it once during this page visit if session storage is blocked.
  }
  spotlightSeen = true;
  try { sessionStorage.setItem(spotlightKey, '1'); } catch {}

  const previous = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.className = 'spotlight';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'spotlight-title');
  dialog.innerHTML = `<div class="spotlight-content">
    <header class="spotlight-heading"><h2 id="spotlight-title">Where can VAYA take you?</h2>
      <button class="button" type="button" autofocus>Close</button></header>
    <div class="spotlight-featured">
      <a href="#/visa/uae-golden">UAE Golden Visa for top-100 graduates</a>
      <a href="#/trends">Where talent is in demand</a>
    </div>
    <ul class="spotlight-grid">${spotlightCountries(countries, stats).map(({code, name, count, guide}) => `
      <li><a href="${guide ? `#/countries/${encodeURIComponent(code)}` : countryHref(code)}"><strong>${clean(name)}</strong>
        <span>${[count !== undefined ? listingCount(count) : '', guide ? 'Visa guide' : ''].filter(Boolean).join(' · ')}</span></a></li>`).join('')}
    </ul>
  </div>`;

  const close = () => dialog.close();
  const closeButton = dialog.querySelector('button');
  closeButton.addEventListener('click', close);
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('a')) close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const links = dialog.querySelectorAll('a');
    const last = links[links.length - 1];
    if (event.shiftKey && document.activeElement === closeButton) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      closeButton.focus();
    }
  });
  window.addEventListener('hashchange', close);
  dialog.addEventListener('close', () => {
    dialog.remove();
    window.removeEventListener('hashchange', close);
    if (!dialog.contains(document.activeElement) && document.activeElement !== document.body) return;
    const target = previous !== document.body && previous.isConnected ? previous : document.querySelector('main');
    target.focus({preventScroll: true});
  }, {once: true});
  document.body.append(dialog);
  dialog.showModal();
  return true;
}

import { renderInvestor, setupInvestor } from './investor/ui.js';
import { countries, countryDossiers, ROUTES, WHM, EU } from './data/countries.js';
import { jobs } from './data/jobs.js';
import {
  notice, clean, official, codeTag, salary, home, matchPage, countriesPage, guide,
  jobsPage, jobDetail, assistantView, prompts, stages, trackerView, missing, worldClock,
} from './views.js';
import { countryStats, loadLiveJobs } from './data/live.js';
import {
  homeLive, countriesLive, guideLive, setupLiveBoard, goldenContent, goldenPage,
  trendsPage, trendsLive, supportPage, setupSupport, showSpotlight,
} from './live-views.js';
import { reduced, playIntro, activateMotion, activateClocks } from './motion.js';

const main = document.querySelector('main');
const nav = document.querySelector('#site-nav');
const menu = document.querySelector('.menu-toggle');
const mobile = matchMedia('(max-width: 840px)');
const footerClock = document.querySelector('.footer-clock');
footerClock.innerHTML = worldClock();
activateClocks(footerClock);

const trackerKey = 'vaya-tracker-v1';
const findJob = (id) => jobs.find(job => job.id === id);

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.hidden = mobile.matches && !open;
}

function syncMenu() {
  const focusedToggle = document.activeElement === menu;
  menu.hidden = !mobile.matches;
  setMenu(mobile.matches && nav.contains(document.activeElement));
  if (!mobile.matches && focusedToggle) nav.querySelector('a').focus();
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
  setMenu(false);
  menu.focus();
});
document.addEventListener('pointerdown', (event) => {
  if (!event.target.closest('.site-header')) setMenu(false);
});
mobile.addEventListener('change', syncMenu);
syncMenu();

function readTracker() {
  try {
    const raw = localStorage.getItem(trackerKey);
    if (raw !== null) {
      const data = JSON.parse(raw);
      if (data && !Array.isArray(data) && typeof data === 'object') {
        return Object.fromEntries(Object.entries(data).filter(([id, stage]) =>
          findJob(id) && Number.isInteger(stage) && stages[stage]));
      }
    }
  } catch {
    // The board still works in memory if storage is restricted.
  }
  return {'1': 0, '2': 1, '3': 2};
}

let tracker = readTracker();
function saveTracker() {
  try {
    localStorage.setItem(trackerKey, JSON.stringify(tracker));
    return true;
  } catch {
    return false;
  }
}

function renderTracker(focusId, message) {
  const board = document.getElementById('kanban');
  board.innerHTML = stages.map((stage, index) => {
    const cards = jobs.filter(job => tracker[job.id] === index);
    return `<section class="lane" data-stage="${index}" aria-labelledby="stage-${index}">
      <h2 id="stage-${index}">${stage}<span>${cards.length}</span></h2>
      ${cards.map(job => `<article class="frame tracker-card" draggable="true" data-card="${job.id}">
        ${codeTag(job.country)}
        <h3><a href="#/jobs/${job.id}">${clean(job.title)}</a></h3><p>${clean(job.company)}</p>
        <div class="tracker-actions">${index > 0 ? moveButton(job, index - 1, '←', stages[index - 1]) : ''}
        ${index < stages.length - 1 ? moveButton(job, index + 1, '→', stages[index + 1]) : ''}</div>
      </article>`).join('') || `<p class="empty-lane">${stage === 'Offer' ? 'Nothing here yet. Offers like company.' : 'Nothing here yet.'}</p>`}
    </section>`;
  }).join('');
  if (focusId) board.querySelector(`[data-card="${focusId}"] h3 a`)?.focus({ preventScroll: true });
  if (message) document.getElementById('tracker-status').textContent = message;
}

function moveButton(job, index, direction, stage) {
  return `<button class="button" type="button" data-move="${index}" aria-label="Move ${clean(job.title)} to ${stage}">${direction} ${stage}</button>`;
}

function moveJob(id, stage, focus) {
  if (!Object.hasOwn(tracker, id) || !stages[stage] || tracker[id] === stage) return;
  tracker[id] = stage;
  const persisted = saveTracker();
  renderTracker(focus ? id : null, `${findJob(id).title} moved to ${stages[stage]}.${persisted ? '' : ' Browser storage is unavailable.'}`);
}

function setupTracker() {
  const board = document.getElementById('kanban');
  renderTracker();
  board.addEventListener('click', event => {
    const move = event.target.closest('[data-move]');
    if (move) moveJob(move.closest('[data-card]').dataset.card, Number(move.dataset.move), true);
  });
  let dragged;
  board.addEventListener('dragstart', event => {
    const card = event.target.closest('[data-card]');
    if (!card) return;
    dragged = card.dataset.card;
    event.dataTransfer.setData('text/plain', dragged);
    event.dataTransfer.effectAllowed = 'move';
  });
  board.addEventListener('dragover', event => {
    const lane = event.target.closest('[data-stage]');
    if (!lane || !dragged) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    board.querySelector('.drop-target')?.classList.remove('drop-target');
    lane.classList.add('drop-target');
  });
  board.addEventListener('dragleave', event => {
    const lane = event.target.closest('[data-stage]');
    if (!lane?.contains(event.relatedTarget)) lane?.classList.remove('drop-target');
  });
  board.addEventListener('drop', event => {
    const lane = event.target.closest('[data-stage]');
    if (!lane || !dragged) return;
    event.preventDefault();
    lane.classList.remove('drop-target');
    moveJob(dragged, Number(lane.dataset.stage), false);
    dragged = undefined;
  });
  board.addEventListener('dragend', () => {
    dragged = undefined;
    board.querySelector('.drop-target')?.classList.remove('drop-target');
  });
}

function setupSave(job) {
  const save = document.getElementById('save-job');
  const status = document.getElementById('save-status');
  const update = (text) => {
    save.disabled = true;
    save.textContent = 'In your tracker';
    status.textContent = text + ' ';
    const link = document.createElement('a');
    link.href = '#/tracker';
    link.textContent = 'Open tracker →';
    status.append(link);
  };
  if (Object.hasOwn(tracker, job.id)) update(`Currently in ${stages[tracker[job.id]]}.`);
  save.addEventListener('click', () => {
    tracker[job.id] = 0;
    update(saveTracker() ? 'Added to Saved.' : 'Added for this visit. Browser storage is unavailable.');
    status.querySelector('a').focus();
  });
}

function setupJobs(params) {
  const form = document.getElementById('job-filters');
  const results = document.getElementById('job-results');
  if (countryDossiers[params.get('country')]?.code) form.elements.country.value = params.get('country');
  function filter() {
    const values = new FormData(form);
    const query = values.get('query').trim().toLowerCase();
    const filtered = jobs.filter(j =>
      (!values.get('country') || j.country === values.get('country')) &&
      (!values.get('track') || j.track === values.get('track')) &&
      (!values.has('sponsorship') || j.sponsorship) &&
      (!values.has('entry') || j.entry) &&
      `${j.title} ${j.company} ${j.city} ${countryDossiers[j.country].name} ${j.track}`.toLowerCase().includes(query));
    document.getElementById('job-count').textContent = `${filtered.length} ${filtered.length === 1 ? 'listing' : 'listings'}`;
    results.innerHTML = filtered.map(j => `<tr>
      <th scope="row"><a href="#/jobs/${j.id}">${clean(j.title)}</a><span>${clean(j.company)}${j.entry ? ' · Entry-level' : ''}</span></th>
      <td>${codeTag(j.country)} ${clean(j.city)}</td><td>${clean(j.track)}</td><td>${j.sponsorship ? 'Stated' : 'Unspecified'}</td>
    </tr>`).join('') || '<tr><td colspan="4">No roles match. Clear or change a filter.</td></tr>';
  }
  form.addEventListener('input', filter);
  form.addEventListener('reset', () => queueMicrotask(filter));
  form.addEventListener('submit', event => event.preventDefault());
  filter();
}

const degreeLevels = ['none', 'vocational', 'bachelor', 'master', 'phd'];

function routeMatches(d, passport, degree, year) {
  const level = degreeLevels.indexOf(degree);
  const years = year ? new Date().getFullYear() - year : null;
  if (d.code === passport) return [{ name: 'Passport matches destination', detail: 'Start with the local job board.', source: d.sources[0].url }];
  if (['DE', 'ES', 'PL'].includes(d.code) && EU.includes(passport)) {
    return [{ name: 'Free movement', detail: 'Check work rights and any residence registration rules.', source: 'https://europa.eu/youreurope/citizens/work/work-abroad/work-permits/index_en.htm' }];
  }
  const matches = [];
  const add = (route, detail, source) => matches.push({name: route.name, detail, source: source || route.source});
  for (const route of ROUTES.filter(r => r.country === d.code)) {
    switch (route.type) {
      case 'offer':
        add(route, `Job offer needed. ${route.needsDegree && level < 2 ? 'Check degree or equivalent experience requirements. ' : ''}${route.note || 'Check the employer, role and route-specific criteria.'}`);
        break;
      case 'whm': {
        const scheme = WHM[d.code];
        if (scheme.ages[passport]) {
          let source = scheme.url;
          if (d.code === 'GB' && passport === 'IN') source = scheme.src;
          if (d.code === 'AU') source = 'https://immi.homeaffairs.gov.au/what-we-do/whm-program';
          add(scheme, `Check age and passport rules${scheme.ballot?.includes(passport) ? ', plus ballot or quota rules' : ''}.`, source);
        }
        break;
      }
      case 'hpi':
      case 'jfind':
      case 'ttps':
        if (level >= 2 && (route.type === 'ttps' || years === null || years <= 5)) {
          add(route, `Check the eligible university and exact award date. ${route.note || ''}`);
        }
        break;
      case 'localDegree':
        if (level > 0) add(route, `Check whether your degree qualifies. ${route.note || 'Requires eligible study in the destination country.'}`);
        break;
      case 'points':
        if (route.calc === 'chancen' && level < 1) break;
        add(route, `Check points and supporting criteria. ${route.note || ''}`);
        break;
    }
  }
  if (!matches.length) add({name: d.route, source: d.sources[0].url}, d.summary);
  return matches;
}

function setupMatcher() {
  const form = document.getElementById('matcher');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const results = document.getElementById('match-results');
    results.innerHTML = `<h2>Your routes to check</h2><p>${notice} These routes are a starting point. Check the full requirements before relying on a match.</p>
      <div class="match-grid">${countries.map(d => {
        const routes = routeMatches(d, data.get('passport'), data.get('degree'), Number(data.get('year')));
        return `<article class="frame info-panel"><h3>${codeTag(d.code)} <a href="#/countries/${d.code}">${clean(d.name)}</a></h3>
          <ul>${routes.map(route => `<li><strong>${clean(route.name)}</strong><p>${clean(route.detail)}</p>${official(route.source)}</li>`).join('')}</ul></article>`;
      }).join('')}</div>`;
    results.focus();
  });
}

function assistantAnswer(question) {
  const text = question.toLowerCase();
  if (/\b(us|usa|u\.s|american)\b/.test(text) && /easiest|new grad|which countries/.test(text)) {
    const de = countryDossiers.DE;
    const gb = countryDossiers.GB;
    const au = countryDossiers.AU;
    return {
      text: `Start with your passport and degree in the matcher. For Germany, compare ${de.route} and ${de.alternate}. In the UK, look at ${gb.alternate} if your university is on the eligible list. For Australia, check Working Holiday passport and age rules. Your offer, degree and other circumstances determine which route fits.`,
      links: [de.sources[0], gb.sources[1], au.sources.find(item => item.label.includes('462'))],
      guide: ['#/match', 'Open the matcher'],
    };
  }
  const aliases = {GB: /\b(uk|britain|london|skilled worker)\b/i, DE: /\b(german|berlin|munich)\b/i, AE: /\b(uae|dubai|abu dhabi)\b/i};
  const d = countries.find(country => text.includes(country.name.toLowerCase()) || aliases[country.code]?.test(text));
  if (!d || !/visa|work|route|salary|earn|pay|sponsor|degree|master|grad|permit|pass|move|apply|eligib|blue card|steps|threshold/i.test(text)) {
    return {text: 'I don’t have a scripted answer for that. Try asking about a country’s work visa or salary floor, or choose one of the suggested questions.', links: []};
  }
  const floor = d.floor;
  const alt = d.alternateFloor;
  let answer = `${d.name}: ${d.route}. ${d.summary}`;
  if (floor) answer += ` ${salary(floor)}. ${floor.label}.`;
  if (alt && /salary|earn|pay|grad|master/.test(text)) {
    answer += ` ${salary(alt)} may apply. ${alt.label}. ${alt.conditional || ''}`;
  }
  answer += ` Another route to check is ${d.alternate}.`;
  const links = new Map(d.sources.map(item => [item.url, item]));
  if (floor) links.set(floor.source, {url: floor.source, label: 'Official salary guidance'});
  if (alt && /salary|earn|pay|grad|master/.test(text) && alt.source !== floor?.source) {
    links.set(alt.source, {url: alt.source, label: 'Official alternate salary guidance'});
  }
  return {text: answer, links: [...links.values()], guide: ['#/countries/' + d.code, 'Read the country guide']};
}

function setupAssistant(params) {
  const log = document.getElementById('chat-log');
  const form = document.getElementById('chat-form');
  let typing;
  function ask(question) {
    if (!question) return;
    typing?.finish();
    log.insertAdjacentHTML('beforeend', `<div class="message user-message"><strong>You</strong><p>${clean(question)}</p></div>`);
    const answer = assistantAnswer(question);
    const response = document.createElement('div');
    response.className = 'message';
    const complete = () => {
      response.innerHTML = `<strong>VAYA</strong><p>${clean(answer.text)} ${notice}</p>
        ${answer.links.length ? `<ul class="sources">${answer.links.map(item => `<li>${official(item.url, item.label)}</li>`).join('')}</ul>` : ''}
        ${answer.guide ? `<a href="${answer.guide[0]}">${answer.guide[1]} →</a>` : ''}`;
      log.scrollTop = log.scrollHeight;
    };
    log.append(response);
    if (reduced.matches) {
      complete();
      return;
    }
    const words = answer.text.replace(/[–—]/g, ' to ').split(/\s+/);
    response.innerHTML = `<strong>VAYA</strong><span class="visually-hidden">Preparing a reply.</span>
      <span class="typing-dots" aria-hidden="true"><i></i><i></i><i></i></span>`;
    log.scrollTop = log.scrollHeight;

    let timer;
    typing = {
      cancel() { clearTimeout(timer); },
      finish() {
        this.cancel();
        typing = null;
        complete();
      },
    };
    function typeAnswer() {
      if (reduced.matches) return typing.finish();
      const preview = document.createElement('p');
      preview.setAttribute('aria-hidden', 'true');
      response.querySelector('.typing-dots').replaceWith(preview);
      let index = 0;
      function nextWord() {
        if (reduced.matches || index === words.length) return typing.finish();
        preview.append((index ? ' ' : '') + words[index]);
        index += 1;
        log.scrollTop = log.scrollHeight;
        timer = setTimeout(nextWord, 29);
      }
      nextWord();
    }
    timer = setTimeout(typeAnswer, 520);
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    ask(form.elements.question.value.trim());
    form.reset();
  });
  document.querySelectorAll('[data-prompt]').forEach(button => button.addEventListener('click', () => ask(prompts[Number(button.dataset.prompt)])));
  const country = countries.find(d => d.code === params.get('route'));
  if (country) ask(`What work visa route should I check for ${country.name}?`);
  return () => typing?.cancel();
}

function setupRows(container) {
  const scroll = (row, sign) => row.scrollBy({
    left: (row.firstElementChild.offsetWidth + parseFloat(getComputedStyle(row).columnGap)) * sign,
    behavior: reduced.matches ? 'instant' : 'smooth',
  });
  container.querySelectorAll('[data-slide]').forEach(control => {
    const row = document.getElementById(control.getAttribute('aria-controls'));
    control.addEventListener('click', () => {
      const sign = Number(control.dataset.slide);
      if (sign > 0 && row.scrollLeft + row.clientWidth >= row.scrollWidth - 3) {
        row.scrollTo({left: 0, behavior: reduced.matches ? 'instant' : 'smooth'});
      } else if (sign < 0 && row.scrollLeft <= 3) {
        row.scrollTo({left: row.scrollWidth, behavior: reduced.matches ? 'instant' : 'smooth'});
      } else {
        scroll(row, sign);
      }
    });
  });
  container.querySelectorAll('.carousel').forEach(row => row.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home' || event.key === 'End') {
      row.scrollTo({left: event.key === 'Home' ? 0 : row.scrollWidth});
    } else {
      const sign = event.key === 'ArrowRight' ? 1 : -1;
      const cards = [...row.children];
      const selected = cards.indexOf(event.target.closest('.route-card'));
      if (selected < 0) scroll(row, sign);
      else cards[selected + sign]?.querySelector('a').focus();
    }
  }));
}

let lastRoute;
let stopMotion = () => {};
let stopAssistant = () => {};
function render(focus = true) {
  const hash = location.hash || '#/';
  if (!hash.startsWith('#/') && hash !== '#') return;
  if (hash === lastRoute) return;
  const [path, query] = hash.slice(2).split('?');
  const [section, id] = path.split('/');
  const params = new URLSearchParams(query);
  const country = Object.hasOwn(countryDossiers, id) ? countryDossiers[id] : null;
  const job = id ? findJob(id) : null;
  const initial = lastRoute === undefined;
  const supportSelection = section === 'support' && ['support-country', 'support-route'].includes(document.activeElement.id)
    ? document.activeElement.id : null;
  lastRoute = hash;

  stopMotion();
  stopAssistant();
  stopAssistant = () => {};
  let markup;
  if (!section) markup = home();
  else if (section === 'countries') markup = id ? country ? guide(country, id === 'AE' ? goldenContent() : '') : missing() : countriesPage();
  else if (section === 'jobs') markup = id ? job ? jobDetail(job) : missing() : jobsPage();
  else if (section === 'assistant') markup = assistantView();
  else if (section === 'tracker') markup = trackerView();
  else if (section === 'match') markup = matchPage();
  else if (section === 'trends') markup = trendsPage();
  else if (section === 'visa' && id === 'uae-golden') markup = goldenPage();
  else if (section === 'support') markup = supportPage(params);
  else if (section === 'investor') markup = renderInvestor(id, params.get('step'));
  else markup = missing();

  main.innerHTML = markup;
  const heading = main.querySelector('h1');
  document.title = section ? `${heading.textContent} | VAYA` : 'VAYA | Your first job abroad';
  nav.querySelectorAll('a').forEach(link => {
    if (link.hash === '#/' + section) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  setMenu(false);
  if (!initial && !supportSelection) window.scrollTo(0, 0);
  if (focus && !initial) {
    heading.tabIndex = -1;
    (supportSelection ? document.getElementById(supportSelection) : heading).focus({preventScroll: true});
  }
  if (main.querySelector('#matcher')) setupMatcher();
  if (main.querySelector('#job-filters')) setupJobs(params);
  if (main.querySelector('#kanban')) setupTracker();
  if (main.querySelector('#chat-form')) stopAssistant = setupAssistant(params);
  if (main.querySelector('#save-job')) setupSave(job);
  if (section === 'support') setupSupport(main, params);
  if (section === 'trends') {
    const field = main.querySelector('#trend-field');
    field.addEventListener('change', () => {
      main.querySelectorAll('[data-field]').forEach(item => {
        item.hidden = Boolean(field.value && field.value !== item.dataset.field);
      });
    });
  }
  if (section === 'investor') setupInvestor(main, id);
  else setupRows(main);
  stopMotion = activateMotion(main);

  const live = main.querySelector('#live-content');
  if (live) {
    live.innerHTML = '<p class="meta live-loading" role="status">Loading the live postings snapshot…</p>';
    loadLiveJobs().then(data => {
      if (!live.isConnected) return;
      const stats = countryStats(data);
      if (!section) live.innerHTML = homeLive(data);
      else if (section === 'countries') live.innerHTML = country ? guideLive(country, data, stats) : countriesLive(stats);
      else if (section === 'jobs') setupLiveBoard(live, data, stats, params);
      else if (section === 'trends') live.innerHTML = trendsLive(live, data, stats);
      setupRows(live);
    }).catch(() => {
      if (live.isConnected) live.innerHTML = '<p class="meta live-loading" role="status">Live postings are unavailable. Reload this page to try again.</p>';
    });
  }
}

document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
document.querySelector('.site-header').addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link && link.hash === (location.hash || '#/') && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    setMenu(false);
    window.scrollTo(0, 0);
    main.focus({preventScroll: true});
  }
});
function maybeSpotlight(allowIntro = false) {
  if (location.hash.startsWith('#/investor')) return;
  loadLiveJobs().then(data => showSpotlight(countryStats(data)), () => showSpotlight([])).then(shown => {
    if (allowIntro && !shown && !location.hash.startsWith('#/investor')) playIntro();
  });
}

window.addEventListener('hashchange', () => {
  render();
  maybeSpotlight();
});
render(false);
maybeSpotlight(true);

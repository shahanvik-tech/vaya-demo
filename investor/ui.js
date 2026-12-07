import { candidates, opportunities, employer, stages, simulatedHire } from './data.js';
import { rankOpportunities, nextStage, stageDate, metricGroups } from './engine.js';
import {
  href, shell, profileView, feedView, compareView, prepView, trackerView,
  employerView, intelligenceView, metricsView, scriptView,
} from './views.js';

const key = 'vaya-investor-v1';
const validRoutes = new Set(['', 'feed', 'compare', 'prep', 'tracker', 'employer', 'intelligence', 'script', 'metrics']);
const fresh = (profile = candidates[0]) => ({
  profile, saved: [], focus: '', compare: [], dismissed: [], showDismissed: false,
  filters: { type: '', country: '', sponsorClass: '', showAll: false },
  progress: {}, tasks: [], approved: [], consent: false, discoverable: false,
  intro: '', pipeline: 0, hire: null, done: [],
});

function load() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (candidates.some(candidate => candidate.id === saved?.profile?.id)) return { ...fresh(), ...saved };
  } catch {
    // The demo can still run in memory when storage is unavailable.
  }
  return fresh();
}
let state = load();
let metrics;
let request;
let nextMessage = '';
let resetFocus = false;

function persist() {
  try {
    sessionStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Keep the current session usable when storage is blocked.
  }
}

function complete(step) {
  if (!state.done.includes(step)) state.done.push(step);
}

const findRole = (roles, id) => roles.find(opp => opp.id === id);
function model() {
  const { profile } = state;
  const all = rankOpportunities(profile, opportunities, { showAll: true });
  const ranked = rankOpportunities(profile, opportunities);
  const focus = findRole(all, state.focus);
  const vacancy = focus ?? findRole(all, employer.vacancyId);
  const available = ranked.filter(opp => !state.dismissed.includes(opp.id));
  const comparison = state.compare.length ? state.compare : [...new Set([...state.saved, ...available.map(opp => opp.id)])].slice(0, 3);
  const discovered = available.filter(opp => !state.saved.includes(opp.id)).slice(0, 3);
  const tracked = new Set([...Object.keys(state.progress), ...state.saved, ...discovered.map(opp => opp.id)]);
  return { profile, all, vacancy, focus, comparison, tracked };
}

function body(route) {
  const { profile, all, vacancy, focus, comparison, tracked } = model();
  switch (route) {
    case '': return profileView(state, profile, metrics);
    case 'feed': {
      const ranked = rankOpportunities(profile, opportunities, state.filters);
      return feedView(state, ranked);
    }
    case 'compare': return compareView(state, profile, comparison.map(id => findRole(all, id)).filter(Boolean));
    case 'prep': return prepView(state, profile, focus);
    case 'tracker': return trackerView(state, all.filter(opp => tracked.has(opp.id)), focus);
    case 'employer': return employerView(state, profile, vacancy);
    case 'intelligence': return intelligenceView(state, vacancy, metrics);
    case 'metrics': return metricsView(metrics);
    case 'script': return scriptView();
    default: return `<p>Investor demo page not found.</p><a class="button" href="${href()}">Open investor demo</a>`;
  }
}

export function renderInvestor(route = '', step = '') {
  if (route === 'feed') complete(2);
  if (route === 'compare') complete(3);
  if (route === 'intelligence' && state.hire) complete(8);
  persist();
  return shell(validRoutes.has(route) ? route : 'unknown', state, body(route), step === '4' ? 4 : 2);
}

function move(id, stage) {
  const progress = state.progress[id];
  const date = stageDate(stage);
  state.progress[id] = {
    stage, date,
    appliedOn: progress?.appliedOn || (stages.indexOf(stage) >= stages.indexOf('Applied') ? stageDate('Applied') : ''),
  };
  complete(6);
  return `Moved to ${stage}. Simulated outcome dated ${date}.`;
}

function save(id) {
  if (!state.saved.includes(id)) {
    state.saved.push(id);
    state.progress[id] ??= { stage: 'Saved', date: stageDate('Saved'), appliedOn: '' };
    if (state.progress[id].stage === 'Discovered') state.progress[id].stage = 'Saved';
  }
  state.focus ||= id;
  complete(4);
}

function setMembership(list, id, included) {
  return included ? [...new Set([...list, id])] : list.filter(value => value !== id);
}

function confirmHire(introduced) {
  const { vacancy } = model();
  move(vacancy.id, 'Hired');
  state.progress[vacancy.id].date = simulatedHire.hiredOn;
  state.hire = {
    ...simulatedHire, introduced,
    opportunityId: vacancy.id,
    pathwayName: `${vacancy.assessment.pathwayName} (simulated, not a decision)`,
  };
  if (introduced) {
    state.pipeline = 4;
    complete(7);
  }
}

function loadMetrics() {
  request ??= fetch('./data/prod-metrics.json')
    .then(response => response.ok ? response.json() : null)
    .then(metricGroups)
    .catch(() => null)
    .then(result => { metrics = result; });
  return request;
}

export function setupInvestor(root, route = '') {
  const view = root.querySelector('.investor');
  const content = view.querySelector('.inv-content');
  const status = view.querySelector('.inv-status');
  const stepper = view.querySelector('.inv-stepper');
  const activeStep = stepper.querySelector('[aria-current="step"]');
  if (activeStep) stepper.scrollLeft = activeStep.offsetLeft - stepper.offsetLeft - 8;
  if (nextMessage) {
    status.textContent = nextMessage;
    nextMessage = '';
  }
  if (resetFocus) {
    resetFocus = false;
    const heading = view.querySelector('h1');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  function repaint(message = '') {
    const focused = document.activeElement;
    const sameControl = (element) => ['action', 'change', 'id'].every(key => element.dataset[key] === focused?.dataset[key]) &&
      element.name === focused.name && element.tagName === focused.tagName;
    const openDetails = new Set([...content.querySelectorAll('details[open]')].map(item => item.dataset.detail));
    const kanban = content.querySelector('.inv-kanban');
    const laneScroll = kanban?.scrollLeft ?? 0;

    persist();
    content.innerHTML = body(route);
    for (const details of content.querySelectorAll('details')) details.open = openDetails.has(details.dataset.detail);
    if (kanban) content.querySelector('.inv-kanban').scrollLeft = laneScroll;

    for (const [index, step] of [...stepper.children].entries()) {
      const tick = step.querySelector('span');
      if (state.done.includes(index + 1) && !tick) step.insertAdjacentHTML('beforeend', ' <span aria-label="completed">✓</span>');
      if (!state.done.includes(index + 1)) tick?.remove();
    }

    if (focused && !focused.isConnected) {
      const replacement = [...content.querySelectorAll('button, input, select, summary')].find(sameControl);
      const card = focused.dataset.id ? content.querySelector(`#inv-role-${CSS.escape(focused.dataset.id)}`) : null;
      const prompt = focused.dataset.action === 'intro' ? content.querySelector('[data-action=share]') : null;
      if (prompt) prompt.focus();
      const fallback = prompt ?? card?.querySelector('button, input, summary') ?? status;
      if (fallback === status) status.tabIndex = -1;
      (replacement ?? fallback).focus({ preventScroll: true });
    }
    status.textContent = message;
  }

  function navigation(target, message = '') {
    nextMessage = message;
    persist();
    location.hash = href(target);
  }

  view.addEventListener('keydown', event => {
    const carousel = event.target.closest('.inv-top');
    if (!carousel || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const controls = [...carousel.querySelectorAll('button')];
    const index = controls.indexOf(event.target);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? controls.length - 1
      : index + (event.key === 'ArrowLeft' ? -1 : 1);
    controls[Math.max(0, Math.min(next, controls.length - 1))]?.focus();
  });

  view.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const { action, id } = button.dataset;
    let message = '';
    switch (action) {
      case 'reset':
        state = fresh();
        try { sessionStorage.removeItem(key); } catch {}
        if (route) {
          resetFocus = true;
          navigation('', 'Demo reset.');
        } else repaint('Demo reset.');
        return;
      case 'candidate': {
        const selected = candidates.find(candidate => candidate.id === id);
        if (!selected) return;
        if (state.profile.id !== id) state = fresh(selected);
        message = `${selected.name} selected.`;
        break;
      }
      case 'jump': {
        const role = content.querySelector(`#inv-role-${CSS.escape(id)}`);
        if (role) {
          role.tabIndex = -1;
          role.focus();
          role.scrollIntoView({ block: 'start' });
        }
        return;
      }
      case 'save':
        save(id);
        message = 'Saved to your tracker';
        break;
      case 'pick':
        save(id);
        state.focus = id;
        navigation('prep', 'Saved to your tracker');
        return;
      case 'dismiss':
        state.dismissed = setMembership(state.dismissed, id, true);
        message = 'Role dismissed. You can undo this from Show dismissed.';
        break;
      case 'undo':
        state.dismissed = setMembership(state.dismissed, id, false);
        message = 'Role restored.';
        break;
      case 'show-dismissed':
        state.showDismissed = !state.showDismissed;
        break;
      case 'approve':
        state.approved = setMembership(state.approved, id, true);
        complete(5);
        message = 'Approved for sending (simulated, nothing was sent)';
        break;
      case 'previous':
      case 'advance': {
        const stage = state.progress[id]?.stage ?? 'Discovered';
        const target = action === 'advance' ? nextStage(stage) : stages[Math.max(0, stages.indexOf(stage) - 1)];
        message = target === stage ? 'This role is already at the final stage.' : move(id, target);
        break;
      }
      case 'intro':
        if (state.discoverable) state.intro = 'requested';
        message = 'Introduction requested. Review the prompt in Candidate settings.';
        break;
      case 'share':
      case 'decline':
        if (state.discoverable && state.intro === 'requested') state.intro = action === 'share' ? 'shared' : 'declined';
        message = action === 'share' ? `Fictional contact shared with ${model().vacancy.employer}.` : 'Introduction declined.';
        break;
      case 'invite':
      case 'interview':
      case 'offer':
        if (state.discoverable && state.intro === 'shared') state.pipeline = ['invite', 'interview', 'offer'].indexOf(action) + 1;
        message = 'Simulated pipeline updated.';
        break;
      case 'hire':
        if (state.discoverable && state.intro === 'shared' && state.pipeline > 0) {
          confirmHire(true);
          message = `Simulated hire confirmed by ${model().vacancy.employer}.`;
        }
        break;
      case 'prefill':
        if (!state.hire) confirmHire(false);
        complete(8);
        message = 'Pre-filled simulated hire loaded. Choose whether to include it in the aggregate.';
        break;
      default: return;
    }
    repaint(message);
  });

  view.addEventListener('change', event => {
    const input = event.target;
    const { change, id } = input.dataset;
    let message = '';
    if (input.form?.dataset.form === 'filters' && input.name) {
      state.filters[input.name] = input.value;
    } else if (change === 'compare') {
      if (input.checked && state.compare.length >= 3 && !state.compare.includes(id)) {
        input.checked = false;
        status.textContent = 'You can compare up to three roles. Uncheck one to add another.';
        return;
      }
      state.compare = setMembership(state.compare, id, input.checked);
    } else if (change === 'showAll') state.filters.showAll = input.checked;
    else if (change === 'task') state.tasks = setMembership(state.tasks, id, input.checked);
    else if (change === 'stage') message = move(id, input.value);
    else if (change === 'consent') {
      state.consent = input.checked;
      message = state.consent ? 'Outcome aggregation consent on.' : 'Outcome aggregation consent off.';
    } else if (change === 'discoverable') {
      state.discoverable = input.checked;
      if (!input.checked) {
        state.intro = '';
        if (!state.hire) state.pipeline = 0;
      }
    } else return;
    repaint(message);
  });

  view.addEventListener('submit', event => {
    event.preventDefault();
    if (event.target.dataset.form !== 'profile') return;
    const values = new FormData(event.target);
    const profile = { ...state.profile };
    for (const field of ['citizenship', 'residence', 'authorization', 'expiry', 'education', 'degree',
      'graduationStatus', 'graduation', 'type', 'timeline', 'start']) profile[field] = values.get(field).trim();
    for (const field of ['skills', 'roles']) profile[field] = values.get(field).split(',').map(value => value.trim()).filter(Boolean);
    const country = values.get('authorizedCountry');
    profile.authorizedCountries = country ? [country] : [];
    profile.destinations = values.getAll('destinations');
    profile.anywhere = values.has('anywhere');
    if (!profile.anywhere && !profile.destinations.length) {
      status.textContent = 'Choose a destination or select Open to anywhere.';
      event.target.elements.anywhere.focus();
      return;
    }
    if (JSON.stringify(state.profile) !== JSON.stringify(profile)) {
      state.tasks = [];
      state.approved = [];
    }
    state.profile = profile;
    state.filters = fresh().filters;
    complete(1);
    navigation('feed');
  });

  if (route === 'tracker') {
    let dragged = '';
    view.addEventListener('dragstart', event => {
      dragged = event.target.closest('[data-drag]')?.dataset.drag ?? '';
      if (dragged) {
        event.dataTransfer.setData('text/plain', dragged);
        event.dataTransfer.effectAllowed = 'move';
      }
    });
    view.addEventListener('dragover', event => {
      if (dragged && event.target.closest('[data-stage]')) event.preventDefault();
    });
    view.addEventListener('dragend', () => { dragged = ''; });
    view.addEventListener('drop', event => {
      const lane = event.target.closest('[data-stage]');
      if (!lane || !dragged) return;
      event.preventDefault();
      const message = move(dragged, lane.dataset.stage);
      dragged = '';
      repaint(message);
    });
  }

  if (['', 'intelligence', 'metrics'].includes(route) && metrics === undefined) {
    loadMetrics().then(() => {
      if (!view.isConnected) return;
      const section = content.querySelector('.inv-metrics');
      if (section) section.outerHTML = metricsView(metrics, route === '');
    });
  }
}

export const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function playIntro() {
  if (reduced.matches) return;
  const force = new URLSearchParams(location.search).get('intro') === '1';
  try {
    if (!force && sessionStorage.getItem('vaya-intro')) return;
    sessionStorage.setItem('vaya-intro', '1');
  } catch {
    if (!force) return;
  }

  const intro = document.createElement('div');
  intro.className = 'intro';
  intro.innerHTML = `<div class="intro-word" aria-hidden="true"><span>VAYA</span>
    ${Array.from({length: 40}, (_, index) => {
      const center = (index + .5) / 40;
      return `<i style="--left:${index * 2.5}%;--right:${(39 - index) * 2.5}%;--center:${center * 100}%;--drift:${(center - .5) * 39}vw;--lift:${(index % 7 - 3) * 2.6}vh;--delay:${index * 5}ms">VAYA</i>`;
    }).join('')}</div><button class="button intro-skip" type="button">Skip intro</button>`;
  const background = [...document.body.children];
  const previous = document.activeElement;
  function close() {
    intro.remove();
    background.forEach(node => { node.inert = false; });
    if (previous !== document.body && previous.isConnected) previous.focus({preventScroll: true});
    else document.querySelector('main').focus({preventScroll: true});
    window.removeEventListener('keydown', skipWithKey, true);
    reduced.removeEventListener('change', close);
    clearTimeout(timer);
  }
  function skipWithKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || ['Alt', 'Shift', 'Control', 'Meta'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    close();
  }
  background.forEach(node => { node.inert = true; });
  intro.addEventListener('click', close);
  window.addEventListener('keydown', skipWithKey, true);
  reduced.addEventListener('change', close);
  document.body.append(intro);
  intro.querySelector('button').focus({preventScroll: true});
  const timer = setTimeout(close, 2000);
}

const departures = [
  ['09:15', 'LHR', 'LONDON', 'SKILLED WORKER', 'BOARDING'],
  ['10:40', 'BER', 'BERLIN', 'EU BLUE CARD', 'ON TIME'],
  ['11:25', 'SIN', 'SINGAPORE', 'EMPLOYMENT PASS', 'CHECK VISA'],
  ['12:10', 'HND', 'TOKYO', 'J-FIND', 'BOARDING'],
  ['13:45', 'DXB', 'DUBAI', 'EMPLOYER PERMIT', 'ON TIME'],
  ['15:20', 'MEX', 'MEXICO CITY', 'TEMPORARY RESIDENT', 'CHECK VISA'],
];

export function activateClocks(container) {
  const clockNodes = [...container.querySelectorAll('[data-zone]')].map(node => [
    node, new Intl.DateTimeFormat('en-GB', {timeZone: node.dataset.zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}),
  ]);
  if (!clockNodes.length) return () => {};
  function update() {
    const now = new Date();
    clockNodes.forEach(([node, format]) => {
      node.textContent = format.format(now);
      node.dateTime = now.toISOString();
    });
  }
  update();
  const timer = setInterval(update, 1000);
  return () => clearInterval(timer);
}

export function activateMotion(main) {
  const stopClocks = activateClocks(main);
  const rows = [...main.querySelectorAll('.departure-row')].map(row => [...row.children]);
  let index = 0;
  function flip() {
    rows.forEach((columns, row) => {
      const departure = departures[(index + row) % departures.length];
      columns.forEach((node, column) => {
        const value = departure[column];
        node.replaceChildren(...[...value].map((letter, offset) => {
          const cell = document.createElement('span');
          cell.textContent = letter;
          cell.style.animationDelay = `${(row * 3 + column * 2 + offset) * 17}ms`;
          return cell;
        }));
      });
    });
    index = (index + rows.length) % departures.length;
  }
  let flipTimer;
  if (rows.length) {
    flip();
    flipTimer = setInterval(() => { if (!document.hidden && !reduced.matches) flip(); }, 4000);
  }

  const elements = [...main.querySelectorAll('.reveal')].filter(node => node.getBoundingClientRect().top > innerHeight);
  let observer;
  if (!reduced.matches && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -40px', threshold: 0 });
    elements.forEach(node => {
      node.classList.add('reveal-pending');
      observer.observe(node);
    });
  }
  const flights = [...main.querySelectorAll('.flight')].map(svg => {
    const path = svg.querySelector('.flight-path');
    return {svg, path, length: path.getTotalLength(), plane: svg.querySelector('.plane')};
  });
  let frame = 0;
  function alignPlanes() {
    frame = 0;
    if (reduced.matches) return;
    for (const flight of flights) {
      const rect = flight.svg.getBoundingClientRect();
      const position = Math.max(0, Math.min(1, (innerHeight - rect.top) / (innerHeight + rect.height)));
      const distance = position * flight.length;
      const point = flight.path.getPointAtLength(distance);
      const next = flight.path.getPointAtLength(Math.min(flight.length, distance + 1));
      const degrees = Math.atan2(next.y - point.y, next.x - point.x) * 180 / Math.PI;
      flight.plane.style.transform = `translate(${point.x}px, ${point.y}px) rotate(${degrees}deg)`;
    }
  }
  function schedule() {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(alignPlanes);
  }
  if (flights.length) {
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', schedule);
    schedule();
  }
  return () => {
    stopClocks();
    clearInterval(flipTimer);
    observer?.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
  };
}

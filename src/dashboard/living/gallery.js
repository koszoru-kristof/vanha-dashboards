import { e1004, pixels, E1004 } from '../device.js';
import { PRINT_PRESETS } from './presets.js';
import { facts, num } from '../posters/common.js';
import { PLACES } from '../../places.js';
import { COLLECTIONS, EXPORTABLE } from './index.js';
import { panelPng } from './export.js';
import { lightSwitches } from './windows.js';
import { printContext, previewMinute } from './data.js';
import './gallery.css';

const icons = {
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  down: 'M5 9l7 7 7-7',
  frame: 'M3 2h18v20H3z M7 6h10v12H7z',
  paper: 'M5 2h14v20H5z',
  zoom: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M10 7v6M7 10h6',
  fit: 'M9 3H3v6M15 3h6v6M3 15v6h6M21 15v6h-6',
  link: 'M10 14l4-4M7.5 10.5l-2 2a4.25 4.25 0 0 0 6 6l2-2M10.5 7.5l2-2a4.25 4.25 0 0 1 6 6l-2 2',
  open: 'M10 5H4v15h15v-6M13 3h8v8M21 3L10 14',
  earlier: 'M12 21V3M5 10l7-7 7 7',
  later: 'M12 3v18M5 14l7 7 7-7',
  save: 'M12 3v12M6 9l6 6 6-6M3 16v5h18v-5',
};
const icon = name => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;

export function gallery(context, place, showcase) {
  const q = new URLSearchParams(location.search);
  const selected = COLLECTIONS.map(c => c.prints.findIndex(d => d.id === q.get('print')));
  let collection = Math.max(0, selected.findIndex(i => i >= 0));
  let prints = COLLECTIONS[collection].prints;
  let index = Math.max(0, selected[collection]);
  let view = q.get('view') === 'bare' ? 'bare' : 'device';
  let lights = /^[01]{8}$/.test(q.get('lights')) ? q.get('lights') : null;
  let zoomed = q.get('size') === 'px';
  let minute = previewMinute(q.get('minute'));
  const options = Object.fromEntries(Object.entries(PRINT_PRESETS).map(([k,v]) => [k,v.name]));
  if (!showcase) options.live = 'Live data';
  const el = document.createElement('div');
  el.className = 'gallery';
  el.innerHTML = `
    <aside class="gallery-side">
      <header>
        <h2>Living prints</h2>
        <p>${E1004.name} &nbsp;·&nbsp; 13.3″ Spectra 6</p>
        <div class="gallery-collections" role="group" aria-label="Print collection">
          ${COLLECTIONS.map(c => `<button type="button">${c.name}</button>`).join('')}
        </div>
        <p class="gallery-selected" aria-live="polite"><strong></strong><span></span></p>
      </header>
      <div class="gallery-picks" role="group" aria-label="Choose a print"></div>
      <section class="gallery-data">
        <div class="source-heading">
          <label for="gallery-source">${showcase ? 'Simulated day' : 'Data source'}</label>
          <span>↑ ↓ to cycle</span>
        </div>
        <div class="source-controls">
          <div class="gallery-select">
            <select id="gallery-source">${Object.entries(options).map(([id,name]) =>
              `<option value="${id}">${name}</option>`).join('')}</select>${icon('down')}
          </div>
          <button type="button" aria-label="Previous data source" aria-keyshortcuts="ArrowUp">${icon('earlier')}</button>
          <button type="button" aria-label="Next data source" aria-keyshortcuts="ArrowDown">${icon('later')}</button>
        </div>
        <div class="gallery-select" hidden>
          <select aria-label="Live location" id="gallery-place">${PLACES.map(p =>
            `<option value="${p.id}">${p.name}, ${p.city}</option>`).join('')}</select>${icon('down')}
        </div>
        <p class="gallery-time" aria-live="polite" aria-atomic="true"></p>
        <div class="day-preview">
          <input type="range" min="0" max="1439" aria-label="Preview time of day" id="day-clock">
          <button type="button" title="Return to the preset time">Reset time</button>
        </div>
      </section>
      <section class="gallery-about"><h3></h3><p></p>
        <a class="gallery-credit" target="_blank" rel="noopener"></a>
        <button class="gallery-reset" hidden>Reset simulated lights</button>
      </section>
    </aside>
    <main class="gallery-wall">
      <div class="gallery-stage"><div class="gallery-zoom"></div></div>
      <button class="prev" aria-label="Previous print" aria-keyshortcuts="ArrowLeft">${icon('left')}</button>
      <button class="next" aria-label="Next print" aria-keyshortcuts="ArrowRight">${icon('right')}</button>
      <div class="gallery-tools">
        <button data-view="device">${icon('frame')}Framed</button>
        <button data-view="bare">${icon('paper')}Print only</button>
        <button class="magnify"></button>
        <button class="save-print" title="Save six-colour PNG · 1200 × 1600" aria-label="Save six-colour PNG for E1004">${icon('save')}</button>
        <button class="share-print" title="Copy link to this print" aria-label="Copy link to this print">${icon('link')}</button>
        <span class="share-status" role="status"></span>
        <a target="_blank" rel="noopener" title="Open standalone print" aria-label="Open standalone print">${icon('open')}</a>
      </div>
    </main>`;
  const find = selector => el.querySelector(selector);
  const picksBox = find('.gallery-picks');
  const collections = [...el.querySelectorAll('.gallery-collections button')];
  let picks;
  function showCollection() {
    collections.forEach((b, i) => b.setAttribute('aria-pressed', i === collection));
    picksBox.classList.toggle('compact', prints.length <= 9);
    picks = prints.map((d, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = d.name + ' · ' + d.subject;
      button.setAttribute('aria-label', button.title);
      button.innerHTML = '<span class="mini" aria-hidden="true"></span>';
      button.onclick = () => select(i);
      return button;
    });
    picksBox.replaceChildren(...picks);
  }
  const source = find('#gallery-source'), locationSelect = find('#gallery-place');
  const clock = find('#day-clock'), resetClock = find('.day-preview button');
  const stage = find('.gallery-stage'), zoom = find('.gallery-zoom');
  const save = find('.save-print');
  save.onclick = async () => {
    const stamp = source.value !== 'live' && minute != null ? '-' + clock.getAttribute('aria-valuetext').replace(':','') : '';
    const name = `${prints[index].id}-${source.value}${stamp}-e1004.png`;
    save.disabled = true;
    try {
      const file = await panelPng(zoom.querySelector('.panel'));
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch (error) {
      console.error(error);
      window.alert('Could not save this print. Please try again.');
    } finally {
      save.disabled = false;
    }
  };
  source.value = Object.hasOwn(options, q.get('data')) ? q.get('data') : 'summer';
  locationSelect.value = place.id;
  const previousSource = find('[aria-keyshortcuts="ArrowUp"]');
  const nextSource = find('[aria-keyshortcuts="ArrowDown"]');
  const sourceIndex = step => (source.selectedIndex + step + source.length) % source.length;
  const lightPatterns = new Map([[source.value, lights]]);

  function layout() {
    const node = zoom.firstElementChild;
    if (!node || !stage.clientWidth) return;
    const inset = stage.clientWidth < 650 ? 96 : 170;
    const fit = Math.min((stage.clientWidth - inset) / node.offsetWidth, (stage.clientHeight - 22) / node.offsetHeight);
    zoom.style.zoom = zoomed ? (view === 'device' ? 2.5 : 1) : Math.max(.05, fit);
  }
  new ResizeObserver(layout).observe(stage);

  // Only rebuild the large SVGs when a value they use changes. This also
  // keeps keyboard focus and the current zoom intact between feed polls.
  const thumbnails = [];
  // A fresh measurement is needed for each thumbnail after the first
  // font load, even if the preset stayed the same.
  document.fonts.ready.then(() => { thumbnails.length = 0; });
  function switchLight(pattern, focus) {
    lights = pattern;
    lightPatterns.set(source.value, lights);
    update(false);
    if (focus != null) zoom.querySelectorAll('.light-switch')[focus].focus({ preventScroll: true });
  }
  find('.gallery-reset').onclick = () => switchLight(null, null);
  function redraw(force, preview = false) {
    if (document.body.dataset.tab !== 'living') return;
    const live = source.value === 'live';
    const d = prints[index];
    const ctx = printContext(source.value, context(), lights, null, minute);
    const readings = {
      cat: [ctx.device('climate.living')?.temperature, ctx.device('light.living')?.on],
      bath: [ctx.device('climate.bathroom')?.temperature, ctx.device('climate.bathroom')?.humidity],
      field: ctx.kp,
      atlas: ctx.kp,
      lanterns: ctx.kp,
      bloom: ctx.rooms.slice(0, 3).map(r => [ctx.temp(r.id), ctx.hum(r.id)]),
      windows: ctx.devices.filter(d => ['contact', 'light', 'blind'].includes(d.kind)).map(d => ctx.device(d.id)),
      train: [ctx.departures, Math.ceil((ctx.departures?.[0]?.time - ctx.nowMs) / 60000)],
      fox: ctx.kp,
      wind: [ctx.direction, ctx.forecast.at(ctx.nowMs)?.wind],
      feed: live && [ctx.now, ctx.weather.latest, ctx.forecast.rows[0], ctx.prices.fetchedAt],
    };
    readings.openair = readings.aika = readings.hiljaa = readings.wind;
    const keys = prints.map(print => JSON.stringify([source.value, minute, readings.feed, readings[print.id]]));
    const refresh = force || keys[index] !== thumbnails[index];
    if (!refresh && keys.every((key, i) => key === thumbnails[i])) return;
    picks.forEach((b, i) => {
      b.setAttribute('aria-pressed', i === index);
      if (!preview && keys[i] !== thumbnails[i]) {
        b.querySelector('.mini').replaceChildren(prints[i].render(ctx));
        thumbnails[i] = keys[i];
      }
    });
    if (!refresh) return;
    const f = facts(ctx);
    const poster = d.render(ctx);
    save.hidden = !EXPORTABLE.has(d);
    if (d.id === 'windows') lightSwitches(poster, ctx, switchLight);
    zoom.replaceChildren(view === 'bare' ? pixels(poster) : e1004(poster));
    stage.classList.toggle('zoomed', zoomed);
    layout();

    find('.gallery-selected strong').textContent = d.name;
    find('.gallery-selected span').textContent = String(index + 1).padStart(2, '0') + ' / ' + String(prints.length).padStart(2, '0');
    find('.prev').title = '← ' + prints.at(index - 1).name;
    find('.next').title = prints[(index + 1) % prints.length].name + ' →';
    find('.gallery-reset').hidden = d.id !== 'windows' || !lights;
    const details = [f.place, f.dayMonth, f.time];
    if (d.id === 'train') {
      details[0] = 'Leppävaara';
      if (live && !ctx.departures) details.push('Timetable unavailable');
    }
    if (['fox', 'field'].includes(d.id)) {
      details[0] = 'Planetary Kp';
      if (ctx.kp == null) details.push('Kp unavailable');
    }
    if (live && !f.fc.rows.length && ['archipelago', 'wind', 'library', 'moth', 'keeper', 'cat', 'whale', 'lanterns', 'islet', 'atlas', 'loom', 'kuru', 'openair', 'valo', 'aika', 'pilvi', 'hiljaa'].includes(d.id)) details.push('Forecast unavailable');
    if (['atlas','lanterns'].includes(d.id) && ctx.kp == null) details.push('Kp unavailable');
    if (['current', 'flock', 'atlas', 'loom'].includes(d.id)) {
      if (f.price == null) details.push('Prices unavailable');
      if (ctx.prices.source === 'synthetic') details.push('Simulated prices');
    }
    const time = find('.gallery-time');
    time.textContent = details.join('  ·  ');
    time.setAttribute('aria-label', options[source.value] + ', ' + time.textContent);
    previousSource.title = '↑ ' + source.options[sourceIndex(-1)].text;
    nextSource.title = '↓ ' + source.options[sourceIndex(1)].text;
    locationSelect.parentElement.hidden = !live;
    clock.parentElement.hidden = live;
    clock.value = f.hour * 60 + f.d.getMinutes();
    clock.setAttribute('aria-valuetext', f.time);
    resetClock.disabled = minute == null;
    let about = d.blurb;
    if (d.id === 'bloom') about += ' Simulated humidity is ' + ctx.rooms.slice(0, 3).map(r => num(ctx.hum(r.id), 0) + '%').join(' / ') + '.';
    find('.gallery-about h3').textContent = d.subject;
    find('.gallery-about p').textContent = about;
    const credit = find('.gallery-credit');
    credit.hidden = !live || !d.credit;
    if (!credit.hidden) {
      credit.textContent = d.credit.name + ' ↗';
      credit.href = d.credit.href;
    }
    el.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
    const mag = find('.magnify');
    mag.innerHTML = icon(zoomed ? 'fit' : 'zoom');
    mag.title = zoomed ? 'Fit to window' : 'View at 1:1';
    mag.setAttribute('aria-label', mag.title);
    const url = new URL(location.href);
    url.hash = '';
    url.search = new URLSearchParams({ only: d.id, scenario: source.value, place: place.id });
    if (['windows', 'cat'].includes(d.id) && lights) url.searchParams.set('lights', lights);
    if (q.has('at')) url.searchParams.set('at', q.get('at'));
    if (!live && minute != null) url.searchParams.set('minute', minute);
    if (view === 'bare') url.searchParams.set('exact', '');
    find('.gallery-tools a').href = url;
  }

  function galleryUrl() {
    const url = new URL(location.href);
    const params = { print: prints[index].id, data: source.value, view, size: zoomed ? 'px' : 'fit' };
    for (const [k,v] of Object.entries(params)) url.searchParams.set(k, v);
    if (lights) url.searchParams.set('lights', lights);
    else url.searchParams.delete('lights');
    if (source.value !== 'live' && minute != null) url.searchParams.set('minute', minute);
    else url.searchParams.delete('minute');
    return url;
  }

  let clearStatus;
  find('.share-print').onclick = async () => {
    const url = galleryUrl();
    url.hash = 'living';
    url.searchParams.set('place', place.id);
    const status = find('.share-status');
    try {
      await navigator.clipboard.writeText(url.href);
      status.textContent = 'Link copied';
      clearTimeout(clearStatus);
      clearStatus = setTimeout(() => { status.textContent = ''; }, 2000);
    } catch {
      window.prompt('Copy this link to share the print', url.href);
    }
  };

  function update(center = true) {
    history.replaceState(null, '', galleryUrl());
    redraw(true);
    if (center) {
      stage.scrollTo((stage.scrollWidth - stage.clientWidth) / 2, (stage.scrollHeight - stage.clientHeight) / 2);
      // The controls sit below the print on narrow screens.
      if (stage.getBoundingClientRect().top < 0) window.scrollTo(0, 0);
    }
  }

  function revealSelection() {
    if (el.closest('[hidden]')) return;
    const side = find('.gallery-side');
    if (picksBox.scrollWidth > picksBox.clientWidth) {
      const current = picks[index];
      picksBox.scrollLeft = current.offsetLeft - (picksBox.clientWidth - current.offsetWidth) / 2;
    } else if (side.scrollHeight > side.clientHeight) {
      picks[index].scrollIntoView({ block: 'nearest' });
    }
  }
  function select(i) {
    index = (i + prints.length) % prints.length;
    update();
    revealSelection();
  }
  collections.forEach((button, i) => button.onclick = () => {
    if (i === collection) return;
    selected[collection] = index;
    collection = i;
    prints = COLLECTIONS[i].prints;
    thumbnails.length = 0;
    showCollection();
    select(Math.max(0, selected[i]));
  });
  showCollection();
  new ResizeObserver(revealSelection).observe(picksBox);
  find('.prev').onclick = () => select(index - 1);
  find('.next').onclick = () => select(index + 1);
  find('.magnify').onclick = () => { zoomed = !zoomed; update(); };
  el.querySelectorAll('[data-view]').forEach(b => b.onclick = () => { view = b.dataset.view; update(); });
  function changeSource(step) {
    if (step) source.selectedIndex = sourceIndex(step);
    lights = lightPatterns.get(source.value) ?? null;
    // Keep the same point in view for comparisons at 1:1.
    update(false);
    if (stage.getBoundingClientRect().top < 0) window.scrollTo(0, 0);
  }
  source.onchange = () => changeSource(0);
  // Redraw just the plate while dragging. Commit thumbnails and link on release.
  clock.oninput = () => { minute = clock.valueAsNumber; redraw(true, true); };
  clock.onchange = () => update(false);
  resetClock.onclick = () => { minute = null; update(false); };
  previousSource.onclick = () => changeSource(-1);
  nextSource.onclick = () => changeSource(1);

  // On touchscreens leave vertical scrolling and 1:1 panning to the browser.
  let touch;
  stage.addEventListener('touchstart', e => {
    touch = !zoomed && e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(48, 1.5 * Math.abs(dy))) select(index + (dx < 0 ? 1 : -1));
  });
  locationSelect.onchange = () => {
    const url = new URL(location.href);
    url.searchParams.set('place', locationSelect.value);
    location.href = url;
  };
  document.addEventListener('keydown', e => {
    if (document.body.dataset.tab !== 'living' || e.defaultPrevented || e.target.closest?.('input,select,textarea,[contenteditable]') || e.altKey || e.metaKey || e.ctrlKey) return;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') changeSource(step);
    else select(index + step);
  });
  return { el, redraw };
}

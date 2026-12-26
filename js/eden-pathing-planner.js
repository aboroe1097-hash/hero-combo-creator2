// Route Planner — the tool itself. You type or paste game coordinates, the list is
// the route, and the map shows what it looks like. The map picture is not complete
// or exactly to scale, so a tap on it never adds or moves a point unless "Edit on
// the map" is switched on. js/eden-pathing.js passes in the data, the copy and the
// storage (see `env`); the pure route logic is in eden-pathing-model.js.
import {
  PATHING_MAX_PLANS,
  PATHING_MAX_ROUTES,
  PATHING_MAX_STOPS,
  buildRouteLegs,
  createPlan,
  createRoute,
  createStop,
  createTerrainRouter,
  encodePlanShare,
  insertStop,
  joinStops,
  newPlanId,
  nextRouteColor,
  normalizeLibrary,
  normalizePlan,
  readPoints,
  removeStop,
  shortestOrder,
  suggestGate,
} from './eden-pathing-model.js';

const MIN = 0.16;
const MAX = 5;
const GROUND = {
  dark: ['#0a0d12', '#232a22', '#3a4436'],
  light: ['#dfe5ea', '#d8d6c2', '#aeb09a'],
};
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON = {
  undo: icon('M9 7 4 12l5 5M4 12h10a4 4 0 0 1 0 8h-2'),
  redo: icon('m15 7 5 5-5 5M20 12H10a4 4 0 0 0 0 8h2'),
  plus: icon('M12 5v14M5 12h14'),
  minus: icon('M5 12h14'),
  fit: icon('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'),
  x: icon('M6 6l12 12M18 6 6 18'),
  pen: icon('M4 20l1-4L16 5l3 3L8 19zM14 7l3 3'),
  walls: icon('M3 19 9 7l4 7 3-4 5 9z'),
  grip: icon('M5 9h14M5 15h14'),
};

export function createPlanner(root, env) {
  const { structures, types, colors, findRoute, isImpassable, mountains } = env;
  const copy = env.text;
  const num = env.number;
  // Counts of tiles and pathers read right at one as well as at many.
  const tilesText = (n) => copy(n === 1 ? 'pathingTile' : 'pathingTiles', { n: num(n) });
  const pathersText = (n) =>
    copy(n === 1 ? 'pathingPatherShort' : 'pathingPathersShort', { n: num(n) });
  const gates = structures.filter((s) => types[s.type]?.category === 'gate');
  const placeAt = new Map(structures.map((s) => [`${s.x}:${s.y}`, s]));
  const router = createTerrainRouter({ findRoute, isImpassable, cacheSize: 900 });
  let lib = normalizeLibrary(env.load());
  let view = { s: 0.4, x: 0, y: 0 };
  let size = { w: 0, h: 0 };
  let walls = true;
  let mapEdit = false;
  let caret = null; // where new points go: null is the end, else an index
  let selected = -1; // point picked on the map or in the list
  let card = null; // a place picked on the map
  let hover = null;
  let grab = null; // the point being dragged on the map
  let live = null; // the route as it would be, while typing or dragging
  let ghosts = []; // points typed but not added yet
  let lastTiles = null; // length before the latest change
  let undo = [];
  let redo = [];
  let base = null;
  let baseKey = '';
  let fitted = false;

  const plan = () => lib.plans[lib.activeId];
  const route = () => plan().routes[plan().active];
  const placeName = env.label;
  const teamName = (r, i) => r.name || copy('pathingDefaultRoute', { n: i + 1 });
  // Teams keep their name when another one goes, so "Team 3" never turns into "Team 2".
  const keepNames = (p) =>
    p.routes.forEach((r, i) => {
      r.name = teamName(r, i);
    });
  const freeName = (p) => {
    let n = 1;
    while (p.routes.some((r, i) => teamName(r, i) === copy('pathingDefaultRoute', { n }))) n += 1;
    return copy('pathingDefaultRoute', { n });
  };
  const planName = (id) =>
    lib.plans[id].name || copy('pathingDefaultPlan', { n: Object.keys(lib.plans).indexOf(id) + 1 });
  const colorOf = (r) => (colors[r.color] || colors[0]).color;
  const at2 = (s) => `${s.x}:${s.y}`;
  // A coordinate that is exactly a gate or town takes its name.
  const makeStop = (x, y) => {
    const s = createStop(x, y);
    const place = placeAt.get(at2(s));
    return place ? createStop(place.x, place.y, 'structure', place.type) : s;
  };
  const stopName = (s) => (s.kind === 'structure' ? `${placeName(s.type)} (${at2(s)})` : at2(s));
  const used = (r) => r.stops.filter((s) => !s.off);
  // A, 1, 2 … B. A point that is left out has no letter.
  function badges(stops) {
    const count = stops.filter((s) => !s.off).length;
    let n = -1;
    return stops.map((s) => {
      if (s.off) return '';
      n += 1;
      return n === 0 ? 'A' : n === count - 1 ? 'B' : String(n);
    });
  }

  // ---- Routes -------------------------------------------------------------
  const memo = new Map();
  function solve(r) {
    const stops = used(r);
    const key = stops.map(at2).join('|');
    if (memo.has(key)) return memo.get(key);
    const out = buildRouteLegs(stops, router);
    if (stops.length < 2) out.tiles = 0;
    memo.set(key, out);
    if (memo.size > 80) memo.delete(memo.keys().next().value);
    return out;
  }

  // ---- Changes and undo ---------------------------------------------------
  const store = () => env.save(lib);
  function change(edit) {
    const before = JSON.stringify(plan());
    const was = solve(route()).tiles;
    const team = plan().active;
    edit(plan());
    $('.rp-say').hidden = true;
    if (JSON.stringify(plan()) === before) {
      render();
      return false;
    }
    lastTiles = team === plan().active ? was : null;
    undo.push(before);
    if (undo.length > 80) undo.shift();
    redo = [];
    store();
    render();
    return true;
  }
  const setStops = (stops) =>
    change((p) => {
      p.routes[p.active] = { ...p.routes[p.active], stops };
    });
  function step(from, to, word) {
    if (!from.length) return;
    const was = solve(route()).tiles;
    to.push(JSON.stringify(plan()));
    lib.plans[lib.activeId] = normalizePlan(JSON.parse(from.pop()));
    lastTiles = was;
    selected = -1;
    caret = null;
    store();
    render();
    keepInView();
    say(word);
  }
  const doUndo = () => step(undo, redo, copy('pathingUndone'));
  const doRedo = () => step(redo, undo, copy('pathingRedone'));
  const undoAction = { label: copy('pathingUndo'), run: doUndo };

  function addPoints(list) {
    const stops = route().stops;
    const room = PATHING_MAX_STOPS - stops.length;
    if (room <= 0) return say(copy('pathingFull', { n: PATHING_MAX_STOPS }));
    const i = caret ?? stops.length;
    // The same point twice in a row adds nothing to a route.
    const single = list.filter((s, n) => at2(s) !== at2(n ? list[n - 1] : stops[i - 1] || {}));
    if (single.length && stops[i] && at2(single.at(-1)) === at2(stops[i])) single.pop();
    const repeats = list.length - single.length;
    if (!single.length) return say(copy('pathingRepeat', { n: stopName(list[0]) }));
    const fresh = single.slice(0, room);
    const next = [...stops.slice(0, i), ...fresh, ...stops.slice(i)];
    if (caret != null) caret += fresh.length;
    selected = i + fresh.length - 1;
    setStops(next);
    keepInView();
    const words = [
      fresh.length === 1
        ? copy('pathingAdded', { name: stopName(fresh[0]) })
        : copy('pathingAddedN', { n: fresh.length }),
    ];
    if (repeats) words.push(copy('pathingRepeat', { n: repeats }));
    if (single.length > fresh.length)
      words.push(
        copy('pathingLeftOut', { n: single.length - fresh.length, max: PATHING_MAX_STOPS })
      );
    say(words.join('. '), [undoAction]);
    root.querySelector(`[data-row="${selected}"]`)?.scrollIntoView({ block: 'nearest' });
  }
  function dropStop(i) {
    const name = stopName(route().stops[i]);
    selected = -1;
    if (caret != null && caret > i) caret -= 1;
    setStops(removeStop(route(), i).stops);
    say(copy('pathingRemoved', { name }), [undoAction]);
  }
  function relocate(from, to) {
    const stops = [...route().stops];
    const [s] = stops.splice(from, 1);
    stops.splice(to, 0, s);
    selected = to;
    caret = null;
    setStops(stops);
  }
  function setCaret(i) {
    caret = i;
    renderEntry();
    root
      .querySelectorAll('[data-gap]')
      .forEach((g) => g.classList.toggle('is-on', Number(g.dataset.gap) === caret));
    entry.focus();
  }

  // ---- Page ---------------------------------------------------------------
  const btn = (act, name, svg, extra = '') =>
    `<button type="button" class="rp-tool" data-act="${act}" aria-label="${esc(name)}" title="${esc(name)}" ${extra}>${svg}</button>`;
  root.classList.add('rp');
  root.innerHTML = `
    <div class="rp-top">
      <div class="rp-teams" role="group" aria-label="${esc(copy('vtsTeams'))}"></div>
      <button type="button" class="rp-team is-add" data-act="add-team" aria-label="${esc(copy('pathingAddTeam'))}">${ICON.plus}<span><b>${esc(copy('pathingAddTeam'))}</b></span></button>
      <div class="rp-out"><button type="button" class="rp-btn" data-act="share">${esc(copy('pathingShare'))}</button><button type="button" class="rp-btn" data-act="export">${esc(copy('pathingExport'))}</button></div>
    </div>
    <div class="rp-body">
      <div class="rp-work">
      <form class="rp-entry" autocomplete="off">
        <label for="rpEntry">${esc(copy('pathingEntry'))}</label><span class="rp-where"></span>
        <div class="rp-hist" role="group" aria-label="${esc(copy('pathingUndo'))}">${btn('undo', copy('pathingUndo'), ICON.undo)}${btn('redo', copy('pathingRedo'), ICON.redo)}</div>
        <div class="rp-box"><textarea id="rpEntry" dir="auto" rows="1" inputmode="decimal" enterkeyhint="enter" spellcheck="false" autocapitalize="off" autocorrect="off" placeholder="229:334" aria-describedby="rpEntryHelp"></textarea><button type="button" class="rp-kind" data-act="colon" aria-label=":">:</button><button type="button" class="rp-kind" data-act="kind" aria-label="${esc(copy('pathingLetters'))}">Aa</button><button type="submit" class="rp-btn is-main">${esc(copy('pathingAdd'))}</button></div>
        <p id="rpEntryHelp">${esc(copy('pathingEntryHelp'))}</p>
        <ul class="rp-results" hidden></ul>
      </form>
      <div class="rp-map">
        <canvas tabindex="0" aria-label="${esc(copy('pathingMapLabel'))}"></canvas>
        <p class="rp-total"></p>
        <div class="rp-zoom" role="group" aria-label="${esc(copy('zoomControls'))}">${btn('in', copy('pathingZoomIn'), ICON.plus)}${btn('out', copy('pathingZoomOut'), ICON.minus)}${btn('fit', copy('pathingFit'), ICON.fit)}${btn('walls', copy('pathingImpassable'), ICON.walls, 'aria-pressed="true"')}</div>
        <div class="rp-menu" role="group" hidden></div>
        <div class="rp-foot"><span></span><label><input type="checkbox" id="rpMapEdit" role="switch">${esc(copy('pathingMapEdit'))}</label></div>
      </div>
      </div>
      <div class="rp-list"><div class="rp-more"></div></div>
      <div class="rp-say" hidden></div>
    </div>
    <div class="rp-pop" hidden></div>
    <p class="rp-sr" role="status" aria-live="polite"></p>`;
  const $ = (q) => root.querySelector(q);
  const canvas = $('canvas');
  const ctx = canvas.getContext('2d');
  const menu = $('.rp-menu');
  const pop = $('.rp-pop');
  const entry = $('#rpEntry');
  const results = $('.rp-results');

  let sayTimer = 0;
  function say(message, actions = []) {
    const box = $('.rp-say');
    box.innerHTML = `<span>${esc(message)}</span>${actions.map((a, i) => `<button type="button" data-say="${i}">${esc(a.label)}</button>`).join('')}`;
    box.hidden = false;
    box.onclick = (e) => {
      const i = e.target.closest('[data-say]')?.dataset.say;
      if (i == null) return;
      box.hidden = true;
      actions[i].run();
    };
    $('.rp-sr').textContent = message;
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => {
      box.hidden = true;
    }, 4500);
  }

  const amounts = (sol) => `${tilesText(sol.tiles)} · ${pathersText(sol.pathers)}`;
  const signed = (d) => `${d > 0 ? '+' : '−'}${num(Math.abs(d))}`;

  function renderTeams() {
    const p = plan();
    $('.rp-teams').innerHTML = p.routes
      .map((r, i) => {
        const on = i === p.active;
        const total = used(r).length > 1 ? amounts(solve(r)) : '';
        return `<button type="button" class="rp-team" data-team="${i}" aria-pressed="${on}" style="--team:${colorOf(r)}" ${on ? `aria-label="${esc(copy('pathingEditTeam', { name: teamName(r, i) }))}"` : ''}><i></i><span><b>${esc(teamName(r, i))}</b><small>${esc(total)}</small></span>${on ? ICON.pen : ''}</button>`;
      })
      .join('');
    $('[data-act="add-team"]').disabled = p.routes.length >= PATHING_MAX_ROUTES;
  }

  // The total sits on the map. While something is typed or dragged it shows the result at once.
  function renderTotals() {
    const r = live || route();
    const sol = solve(r);
    const was = live ? solve(route()).tiles : lastTiles;
    const d = sol.tiles - was;
    const box = $('.rp-total');
    box.hidden = !sol.tiles;
    box.classList.toggle('is-live', Boolean(live));
    box.style.setProperty('--team', colorOf(r));
    box.innerHTML = `<b>${esc(tilesText(sol.tiles))}</b>${was && d ? `<em dir="ltr" class="${d < 0 ? 'is-less' : ''}">${signed(d)}</em>` : ''}<small>${esc(pathersText(sol.pathers))}</small><small>${esc(copy('pathingPathers', { count: num(sol.pathers), each: num(sol.tilesPerPather) }))}</small>`;
    if (!live || live.stops.length === route().stops.length) {
      let leg = -1;
      root.querySelectorAll('.rp-stops [data-row]').forEach((li, i) => {
        const s = r.stops[i];
        if (!s || s.off) return;
        leg += 1;
        const out = li.previousElementSibling?.querySelector('span');
        if (out && leg) out.textContent = tilesText(sol.legs[leg - 1].newTiles);
      });
      const small = $('.rp-team[aria-pressed="true"] small');
      if (small) small.textContent = sol.tiles ? amounts(sol) : '';
    }
  }

  function renderEntry() {
    const r = route();
    const names = badges(r.stops);
    const i = caret;
    if (i != null && i >= r.stops.length) caret = null;
    const text = !r.stops.length
      ? copy('pathingAtStart')
      : caret == null
        ? copy('pathingAtEnd')
        : caret === 0
          ? copy('pathingBefore')
          : copy('pathingBetween', {
              a: names[caret - 1] || at2(r.stops[caret - 1]),
              b: names[caret] || at2(r.stops[caret]),
            });
    $('.rp-where').innerHTML =
      `${esc(text)}${caret != null ? `<button type="button" data-act="caret-end">${esc(copy('pathingBackToEnd'))}</button>` : ''}`;
    $('.rp-entry').style.setProperty('--team', colorOf(r));
    // Once a route is under way, a phone needs neither the help nor "goes to the end".
    $('.rp-where').classList.toggle('is-quiet', caret == null && r.stops.length > 0);
    const help = $('#rpEntryHelp');
    help.classList.toggle(
      'is-quiet',
      help.textContent === copy('pathingEntryHelp') && r.stops.length > 0
    );
  }

  function renderList() {
    const r = route();
    const sol = solve(r);
    const names = badges(r.stops);
    const opened = $('.rp-plans')?.open;
    const held = document.activeElement?.dataset?.key;
    const n = r.stops.length;
    const others = plan()
      .routes.map((o, i) => ({ o, i }))
      .filter(({ o, i }) => i !== plan().active && o.stops.length);
    const gap = (i) =>
      `<li class="rp-gap${caret === i ? ' is-on' : ''}" data-gap="${i}"><span></span><button type="button" data-caret="${i}" aria-label="${esc(copy('pathingAddHere'))}: ${esc(copy('pathingBetween', { a: names[i - 1] || stopName(r.stops[i - 1]), b: names[i] || stopName(r.stops[i]) }))}">${ICON.plus}${esc(copy('pathingAddHere'))}</button></li>`;
    $('.rp-more').innerHTML = `
      ${
        n
          ? `<ol class="rp-stops" style="--team:${colorOf(r)}">${r.stops
              .map(
                (
                  s,
                  i
                ) => `${i ? gap(i) : `<li class="rp-gap is-first${caret === 0 ? ' is-on' : ''}" data-gap="0"><button type="button" data-caret="0">${ICON.plus}${esc(copy('pathingBeforeStart'))}</button></li>`}
        <li data-row="${i}" class="${s.off ? 'is-off' : names[i] === 'A' || names[i] === 'B' ? 'is-end' : ''}${selected === i ? ' is-on' : ''}">
          <button type="button" class="rp-grip" data-grip="${i}" data-key="grip${i}" aria-label="${esc(copy('pathingMove', { name: stopName(s) }))}">${ICON.grip}</button><i>${names[i]}</i>
          <input class="rp-xy" dir="ltr" data-xy="${i}" data-key="xy${i}" value="${at2(s)}" inputmode="decimal" enterkeyhint="done" autocomplete="off" aria-label="${esc(copy('pathingCoordOf', { name: names[i] || stopName(s) }))}">
          <span>${esc(s.off ? copy('pathingSkipped') : s.kind === 'structure' ? placeName(s.type) : '')}</span>
          <button type="button" class="rp-use" data-skip="${i}" data-key="skip${i}" role="switch" aria-checked="${!s.off}" aria-label="${esc(copy('pathingInUse', { name: at2(s) }))}" title="${esc(copy(s.off ? 'pathingSkipOn' : 'pathingSkipOff'))}"><u></u></button>
          <button type="button" class="rp-x" data-remove="${i}" data-key="x${i}" aria-label="${esc(copy('pathingRemove'))} ${esc(stopName(s))}" title="${esc(copy('pathingRemove'))}">${ICON.x}</button></li>`
              )
              .join('')}</ol>`
          : `<p class="rp-note">${esc(copy('pathingNoPoints'))}</p>`
      }
      ${sol.blocked ? `<p class="rp-note is-warn">${esc(copy('pathingBlocked'))}</p>` : ''}${sol.overlapTiles > n ? `<p class="rp-note">${esc(copy('pathingRepeatTiles', { tiles: num(sol.overlapTiles) }))}</p>` : ''}
      <div class="rp-row"><button type="button" class="rp-btn" data-act="shortest" ${used(r).length < 4 ? 'disabled' : ''}>${esc(copy('pathingShortest'))}</button><button type="button" class="rp-btn" data-act="gate" ${used(r).length < 2 ? 'disabled' : ''}>${esc(copy('pathingGateOnWay'))}</button><button type="button" class="rp-btn" data-act="reverse" ${n < 2 ? 'disabled' : ''}>${esc(copy('pathingReverse'))}</button><button type="button" class="rp-btn" data-act="clear" ${n ? '' : 'disabled'}>${esc(copy('pathingClear'))}</button></div>
      ${others.length ? `<div class="rp-row rp-join"><span>${esc(copy('pathingMergeInto', { name: teamName(r, plan().active) }))}</span>${others.map(({ o, i }) => `<button type="button" class="rp-btn" data-join="${i}" style="--team:${colorOf(o)}"><i></i>${esc(teamName(o, i))}</button>`).join('')}</div>` : ''}
      <div class="rp-row rp-out2"><button type="button" class="rp-btn" data-act="share">${esc(copy('pathingShare'))}</button><button type="button" class="rp-btn" data-act="export">${esc(copy('pathingExport'))}</button></div>
      <details class="rp-plans" ${opened ? 'open' : ''}><summary>${esc(copy('pathingSavedPlans'))}<small>${esc(planName(lib.activeId))}</small></summary>
        <div class="rp-row">${Object.keys(lib.plans)
          .map(
            (id) =>
              `<button type="button" class="rp-btn" data-plan="${id}" aria-pressed="${id === lib.activeId}">${esc(planName(id))}</button>`
          )
          .join('')}</div>
        <label class="rp-field"><span>${esc(copy('pathingPlanName'))}</span><input id="rpPlanName" maxlength="48" value="${esc(plan().name)}" placeholder="${esc(planName(lib.activeId))}"></label>
        <div class="rp-row"><button type="button" class="rp-btn" data-act="new-plan" ${Object.keys(lib.plans).length >= PATHING_MAX_PLANS ? 'disabled' : ''}>${esc(copy('pathingNewPlan'))}</button><button type="button" class="rp-btn is-bad" data-act="delete-plan">${esc(copy('pathingDeletePlan'))}</button></div>
        ${env.canSave() ? '' : `<p class="rp-note is-warn">${esc(copy('pathingStorageOff'))}</p>`}
      </details>`;
    if (held) root.querySelector(`[data-key="${held}"]`)?.focus({ preventScroll: true });
  }

  function renderFoot() {
    $('.rp-foot span').textContent = copy(mapEdit ? 'pathingMapEditOn' : 'pathingMapNote');
    $('.rp-map').classList.toggle('is-edit', mapEdit);
  }

  function renderMenu() {
    const s = card || route().stops[selected];
    menu.hidden = !s || Boolean(live) || (!card && !menuOpen);
    if (menu.hidden) return;
    menu.innerHTML = `<p><b>${esc(s.type ? placeName(s.type) : at2(s))}</b>${s.type ? `<small>${at2(s)}</small>` : ''}</p><div>${
      card
        ? `<button type="button" data-pt="place">${esc(copy('pathingAdd'))}</button>`
        : `<button type="button" data-pt="after">${esc(copy('pathingAddHere'))}</button><button type="button" data-pt="skip">${esc(copy(s.off ? 'pathingSkipOn' : 'pathingSkipOff'))}</button><button type="button" class="is-bad" data-pt="remove">${esc(copy('pathingRemove'))}</button>`
    }</div>`;
  }
  let menuOpen = false;

  function render() {
    if (selected >= route().stops.length) selected = -1;
    if (caret != null && caret >= route().stops.length) caret = null;
    renderTeams();
    renderEntry();
    renderList();
    renderTotals();
    renderMenu();
    renderFoot();
    $('[data-act="undo"]').disabled = !undo.length;
    $('[data-act="redo"]').disabled = !redo.length;
    draw();
  }

  function openTeam(chip) {
    const p = plan();
    const r = route();
    pop.innerHTML = `<label class="rp-field"><span>${esc(copy('pathingTeamName'))}</span><input id="rpTeamName" maxlength="48" value="${esc(r.name)}" placeholder="${esc(teamName(r, p.active))}"></label>
      <div class="rp-colours" role="group" aria-label="${esc(copy('pathingRouteColor'))}">${colors.map((c, i) => `<button type="button" data-colour="${i}" aria-pressed="${r.color === i}" aria-label="${esc(env.colorLabel(c.id))}" title="${esc(env.colorLabel(c.id))}" style="--team:${c.color}"></button>`).join('')}</div>
      <div class="rp-row"><button type="button" class="rp-btn" data-act="copy-team" ${p.routes.length >= PATHING_MAX_ROUTES ? 'disabled' : ''}>${esc(copy('pathingCopyTeam'))}</button><button type="button" class="rp-btn is-bad" data-act="delete-team" ${p.routes.length < 2 ? 'disabled' : ''}>${esc(copy('pathingDeleteTeam'))}</button></div>`;
    pop.hidden = false;
    const a = chip.getBoundingClientRect();
    const b = root.getBoundingClientRect();
    pop.style.left = `${Math.max(8, Math.min(b.width - pop.offsetWidth - 8, a.left - b.left))}px`;
    pop.style.top = `${a.bottom - b.top + 6}px`;
  }

  // ---- Typing and pasting points -------------------------------------------
  let found = [];
  let picked = 0;
  let reading = { points: [], bad: [] };
  function readEntry() {
    const text = entry.value;
    reading = readPoints(text);
    found = [];
    const words = text
      .toLowerCase()
      .replace(/\blevel\s*/g, 'lv')
      .replace(/\blv\s+/g, 'lv')
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => (/^\d$/.test(w) ? `lv${w}` : w));
    if (!reading.points.length && /[^\d\s:.,;/]/.test(text)) {
      const mid = used(route()).at(-1);
      const c = mid || { x: 800, y: 800 };
      found = structures
        .filter((s) => {
          const hay =
            `${placeName(s.type)} ${types[s.type].label} ${types[s.type].short} ${env.sector(s.sector)} ${s.sector} ${s.x}:${s.y}`.toLowerCase();
          return words.every((w) => hay.includes(w));
        })
        .sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))
        .slice(0, 30);
    }
    picked = 0;
    entry.style.height = 'auto';
    entry.style.height = `${Math.min(150, entry.scrollHeight + 2)}px`;
    showEntry();
  }
  function showEntry() {
    const text = entry.value.trim();
    const { points, bad } = reading;
    const many = points.length > 1;
    const help = $('#rpEntryHelp');
    $('.rp-entry [type="submit"]').textContent = many
      ? copy('pathingAddN', { n: points.length })
      : copy('pathingAdd');
    const place = points.length === 1 && placeAt.get(at2(points[0]));
    const parts = [
      many ? copy('pathingFound', { n: points.length }) : place ? placeName(place.type) : '',
    ];
    if (bad.length && (points.length || /\n/.test(text) || bad.some((b) => /^\d+:\d+$/.test(b))))
      parts.push(
        copy('pathingNotUsed', { list: bad.slice(0, 3).join(', ') }),
        bad.some((b) => /^\d+:\d+$/.test(b)) ? copy('pathingRange') : ''
      );
    if (reading.guess) parts[0] = copy('pathingGuess', { coords: at2(points[0]) });
    else if (/^\d+[\s:.,;]*$/.test(text)) parts[0] = copy('pathingHalf');
    help.textContent =
      parts.filter(Boolean).join('. ') || (text && !points.length ? '' : copy('pathingEntryHelp'));
    renderEntry();
    help.classList.toggle('is-warn', Boolean(bad.length && parts[1]));
    const naming = !points.length && /[^\d\s:.,;/]/.test(text) && !/\n/.test(text);
    results.hidden = !naming;
    results.innerHTML = found.length
      ? found
          .map(
            (s, i) =>
              `<li><button type="button" data-found="${i}" class="${i === picked ? 'is-on' : ''}"><i class="${types[s.type].category === 'gate' ? 'is-gate' : ''}" style="background:${types[s.type].color}"></i><b>${esc(placeName(s.type))}</b><small>${s.x}:${s.y}</small></button></li>`
          )
          .join('')
      : `<li class="rp-note">${esc(copy('pathingNothingFound'))}</li>`;
    const list = naming && found[picked] ? [found[picked]] : points;
    ghosts = list.map((s) => makeStop(s.x, s.y)).slice(0, PATHING_MAX_STOPS - route().stops.length);
    if (ghosts.length) {
      const i = caret ?? route().stops.length;
      const stops = route().stops;
      live = { ...route(), stops: [...stops.slice(0, i), ...ghosts, ...stops.slice(i)] };
      keepInView();
    } else if (live && !grab) live = null;
    renderTotals();
    draw();
  }
  function clearEntry() {
    entry.value = '';
    live = null;
    readEntry();
  }
  function submitEntry() {
    const list = found[picked] && !reading.points.length ? [found[picked]] : reading.points;
    const { bad } = reading;
    if (!list.length) {
      if (entry.value.trim())
        say(
          bad.some((b) => /^\d+:\d+$/.test(b))
            ? copy('pathingRange')
            : /^\d+[\s:.,;]*$/.test(entry.value.trim())
              ? copy('pathingHalf')
              : copy('pathingNothingFound')
        );
      entry.focus();
      return;
    }
    clearEntry();
    addPoints(list.map((s) => makeStop(s.x, s.y)));
    entry.focus({ preventScroll: true });
  }
  entry.addEventListener('input', (e) => {
    if (/:[\s.,;:]+/.test(entry.value) && entry.selectionStart === entry.value.length)
      entry.value = entry.value.replace(/:[\s.,;:]+/g, ':');
    // Three digits from 200 up can only be a whole number here, so the colon comes by itself.
    const line = entry.value.split('\n').at(-1).split(/\s/).at(-1);
    if (
      e.inputType === 'insertText' &&
      entry.selectionStart === entry.value.length &&
      /^[2-9]\d\d$/.test(line) &&
      !/\d\s+\d+$/.test(entry.value)
    )
      entry.value += ':';
    readEntry();
  });
  entry.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      submitEntry();
    } else if (found.length && /^Arrow(Up|Down)$/.test(e.key)) {
      e.preventDefault();
      picked = (picked + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length;
      showEntry();
      results.querySelector('.is-on')?.scrollIntoView({ block: 'nearest' });
    }
  });
  $('.rp-entry').addEventListener('submit', (e) => {
    e.preventDefault();
    submitEntry();
  });
  // The keyboard stays up when the button is pressed.
  $('.rp-entry').addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') && document.activeElement === entry) e.preventDefault();
  });

  // A coordinate in the list: the route follows while it is changed.
  const oneOf = (text) => {
    const r = readPoints(text);
    return r.points.length === 1 && !r.bad.length ? r.points[0] : null;
  };
  root.addEventListener('input', (e) => {
    const i = e.target.dataset?.xy;
    if (i == null) return;
    const p = oneOf(e.target.value);
    e.target.setAttribute('aria-invalid', String(!p));
    const stops = [...route().stops];
    if (p) stops[i] = { ...makeStop(p.x, p.y), ...(stops[i].off ? { off: true } : {}) };
    live = p ? { ...route(), stops } : null;
    if (live) keepInView();
    renderTotals();
    draw();
  });
  function commitXy(el) {
    const i = Number(el.dataset.xy);
    const old = route().stops[i];
    if (!old || el.value === at2(old)) {
      live = null;
      el.removeAttribute('aria-invalid');
      return;
    }
    const p = oneOf(el.value);
    live = null;
    if (!p) {
      say(copy('pathingBadEdit', { coords: at2(old) }));
      render();
      return;
    }
    const stops = [...route().stops];
    stops[i] = { ...makeStop(p.x, p.y), ...(old.off ? { off: true } : {}) };
    selected = i;
    setStops(stops);
    keepInView();
  }
  root.addEventListener('focusin', (e) => {
    const i = e.target.dataset?.xy;
    if (i == null) return;
    selected = Number(i);
    menuOpen = false;
    root
      .querySelectorAll('[data-row]')
      .forEach((li) => li.classList.toggle('is-on', li.dataset.row === i));
    renderMenu();
    draw();
  });
  // Up and down change the number the cursor is in, by 1 or with Shift by 10.
  function nudge(el, by) {
    const m = el.value.match(/^(\d+):(\d+)$/);
    if (!m) return;
    const second = el.selectionStart > m[1].length;
    const v = [Number(m[1]), Number(m[2])];
    v[second ? 1 : 0] = Math.max(0, Math.min(1600, v[second ? 1 : 0] + by));
    el.value = v.join(':');
    const c = second ? el.value.length : String(v[0]).length;
    el.setSelectionRange(c, c);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // ---- Map ----------------------------------------------------------------
  const proj = (x, y) => ({
    x: (x - y) * 0.5 * view.s + view.x,
    y: (x + y) * 0.25 * view.s + view.y,
  });
  function unproj(px, py) {
    const u = (px - view.x) / (0.5 * view.s);
    const v = (py - view.y) / (0.25 * view.s);
    return { x: (u + v) / 2, y: (v - u) / 2 };
  }
  const isLight = () => env.isLight();
  const inMap = (w) => w.x >= 0 && w.y >= 0 && w.x <= 1600 && w.y <= 1600;

  let raf = 0;
  function draw() {
    if (!raf)
      raf = requestAnimationFrame(() => {
        raf = 0;
        paint();
      });
  }

  let glide = 0;
  let goal = null; // where a running move will end
  function stopGlide() {
    cancelAnimationFrame(glide);
    glide = 0;
    goal = null;
  }
  function moveTo(next, ms = 260) {
    stopGlide();
    if (reduce() || !ms) {
      view = next;
      draw();
      return;
    }
    goal = next;
    const a = { ...view };
    const start = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - start) / ms);
      const e = 1 - (1 - k) ** 3;
      view = { s: a.s * (next.s / a.s) ** e, x: 0, y: 0 };
      // Keep the middle of the map on a straight path while the scale changes.
      const c0 = { x: (size.w / 2 - a.x) / a.s, y: (size.h / 2 - a.y) / a.s };
      const c1 = { x: (size.w / 2 - next.x) / next.s, y: (size.h / 2 - next.y) / next.s };
      view.x = size.w / 2 - (c0.x + (c1.x - c0.x) * e) * view.s;
      view.y = size.h / 2 - (c0.y + (c1.y - c0.y) * e) * view.s;
      draw();
      if (k < 1) glide = requestAnimationFrame(tick);
      else goal = null;
    };
    glide = requestAnimationFrame(tick);
  }
  function zoomed(factor, px, py, from = view) {
    const s = Math.max(MIN, Math.min(MAX, from.s * factor));
    const k = s / from.s;
    return { s, x: px - (px - from.x) * k, y: py - (py - from.y) * k };
  }
  function fitView(ms = 260) {
    const shown = plan().routes.map((r, i) => (i === plan().active && live ? live : r));
    const pts = shown.flatMap((r) => [...r.stops, ...solve(r).legs.flatMap((l) => l.path)]);
    fitTo(pts.length ? pts : structures, pts.length ? 1.9 : 1, ms);
  }
  // After a change the active route is brought into view, unless all of it already shows.
  function keepInView() {
    const r = live || route();
    const pts = [...r.stops, ...solve(r).legs.flatMap((l) => l.path)];
    if (!pts.length || !size.w) return;
    const seen = goal || view;
    const out = pts.some((p) => {
      const x = (p.x - p.y) * 0.5 * seen.s + seen.x;
      const y = (p.x + p.y) * 0.25 * seen.s + seen.y;
      return x < 24 || y < 40 || x > size.w - 24 || y > size.h - (size.w < 640 ? 40 : 72);
    });
    if (out) fitTo(pts, 1.9);
  }
  function fitTo(world, most, ms = 260) {
    let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const p of world) {
      const u = (p.x - p.y) * 0.5;
      const v = (p.x + p.y) * 0.25;
      x0 = Math.min(x0, u);
      x1 = Math.max(x1, u);
      y0 = Math.min(y0, v);
      y1 = Math.max(y1, v);
    }
    const narrow = size.w < 640;
    const pad = { x: narrow ? 40 : 80, top: narrow ? 54 : 70, bottom: narrow ? 46 : 84 };
    const s = Math.max(
      MIN,
      Math.min(
        most,
        (size.w - pad.x * 2) / Math.max(40, x1 - x0),
        (size.h - pad.top - pad.bottom) / Math.max(40, y1 - y0)
      )
    );
    moveTo(
      {
        s,
        x: size.w / 2 - ((x0 + x1) / 2) * s,
        y: pad.top + (size.h - pad.top - pad.bottom) / 2 - ((y0 + y1) / 2) * s,
      },
      ms
    );
  }
  function trace(g, pts) {
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  }
  // Same tiles, rounder corners: the line is bent through the middle of each step.
  function traceSoft(g, pts) {
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i += 1)
      g.quadraticCurveTo(
        pts[i].x,
        pts[i].y,
        (pts[i].x + pts[i + 1].x) / 2,
        (pts[i].y + pts[i + 1].y) / 2
      );
    g.lineTo(pts.at(-1).x, pts.at(-1).y);
  }

  function paintGround(g, p, s, w, h) {
    const [back, land, edge] = GROUND[isLight() ? 'light' : 'dark'];
    g.fillStyle = back;
    g.fillRect(0, 0, w, h);
    trace(g, [p(0, 0), p(1600, 0), p(1600, 1600), p(0, 1600)]);
    g.closePath();
    g.fillStyle = land;
    g.fill();
    g.strokeStyle = edge;
    g.lineWidth = 1;
    g.beginPath();
    for (let v = 0; v <= 1600; v += 200) {
      for (const [a, b] of [
        [p(v, 0), p(v, 1600)],
        [p(0, v), p(1600, v)],
      ]) {
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
      }
    }
    g.stroke();
    const img = env.floor();
    const numbers = () => {
      g.font = '600 11px Inter, system-ui, sans-serif';
      g.textBaseline = 'middle';
      g.fillStyle = isLight() ? '#5a6472' : '#8f9bab';
      for (let v = 200; v < 1600; v += 200) {
        const a = p(v, 0);
        const b = p(0, v);
        g.textAlign = 'left';
        g.fillText(`x ${v}`, a.x + 5, a.y - 7);
        g.textAlign = 'right';
        g.fillText(`y ${v}`, b.x - 5, b.y - 7);
      }
    };
    numbers();
    if (img) {
      const c = p(800, 800);
      g.globalAlpha = 0.94;
      g.drawImage(img, c.x - 800 * s, c.y - 500 * s, 1600 * s, 1000 * s);
      g.globalAlpha = 1;
    }
    if (walls) {
      for (const m of mountains) {
        trace(
          g,
          m.polygon.map((q) => p(q.x, q.y))
        );
        g.closePath();
        g.fillStyle = 'rgba(110, 20, 26, 0.34)';
        g.fill();
        g.setLineDash([6, 5]);
        g.strokeStyle = 'rgba(255, 196, 190, 0.7)';
        g.lineWidth = 1.25;
        g.stroke();
        g.setLineDash([]);
      }
    }
    // Places grow with the zoom: far out only gates and capitals stand out.
    const near = Math.max(0, Math.min(1, (s - 0.35) / 1.1));
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const it of structures) {
      const q = p(it.x, it.y);
      if (q.x < -30 || q.y < -30 || q.x > w + 30 || q.y > h + 30) continue;
      const kind = types[it.type].category;
      const big = kind === 'capital' || kind === 'temple';
      const r =
        (big ? 4 : kind === 'gate' ? 3.2 : kind === 'town' ? 1.7 : 2.6) + near * (big ? 9 : 7);
      g.beginPath();
      if (kind === 'gate') {
        g.moveTo(q.x, q.y - r * 1.2);
        g.lineTo(q.x + r * 1.2, q.y);
        g.lineTo(q.x, q.y + r * 1.2);
        g.lineTo(q.x - r * 1.2, q.y);
        g.closePath();
      } else g.arc(q.x, q.y, r, 0, 7);
      g.globalAlpha = kind === 'town' ? 0.55 + near * 0.4 : 0.95;
      g.fillStyle = types[it.type].color;
      g.fill();
      g.lineWidth = 1;
      g.strokeStyle = 'rgba(8, 12, 20, 0.85)';
      g.stroke();
      g.globalAlpha = 1;
      if (r > 7) {
        g.fillStyle = '#08111c';
        g.font = `800 ${Math.round(r * 1.05)}px Inter, system-ui, sans-serif`;
        g.fillText(types[it.type].short.replace(/\D/g, '') || '★', q.x, q.y + 0.5);
      }
    }
  }

  const legPoints = (leg, p) => leg.path.map((q) => p(q.x, q.y));
  function along(pts, part) {
    let total = 0;
    for (let i = 1; i < pts.length; i += 1)
      total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    let left = total * part;
    for (let i = 1; i < pts.length; i += 1) {
      const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      if (left <= d && d) {
        const k = left / d;
        return {
          x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k,
          y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k,
          total,
          angle: Math.atan2(pts[i].y - pts[i - 1].y, pts[i].x - pts[i - 1].x),
        };
      }
      left -= d;
    }
    return { ...pts.at(-1), total, angle: 0 };
  }
  function pill(
    g,
    text,
    x,
    y,
    {
      bg = 'rgba(8, 12, 20, 0.88)',
      ink = '#fff',
      font = '700 12px Inter, system-ui, sans-serif',
      h = 20,
    } = {}
  ) {
    g.font = font;
    const w = g.measureText(text).width + 14;
    g.beginPath();
    g.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
    g.fillStyle = bg;
    g.fill();
    g.fillStyle = ink;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, x, y + 0.5);
  }

  function paintRoute(g, p, r, { active = true, handles = false, k = 1, labels = active } = {}) {
    const sol = solve(r);
    const color = colorOf(r);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const leg of sol.legs) {
      const pts = legPoints(leg, p);
      if (pts.length < 2) continue;
      for (const [w, c] of [
        [(active ? 9 : 6) * k, 'rgba(6, 10, 18, 0.82)'],
        [(active ? 5 : 3) * k, color],
      ]) {
        traceSoft(g, pts);
        g.setLineDash(leg.blocked ? [10 * k, 9 * k] : []);
        g.strokeStyle = c;
        g.lineWidth = w;
        g.stroke();
      }
      g.setLineDash([]);
      const { total } = along(pts, 0);
      if (active) {
        const n = Math.floor(total / (120 * k));
        for (let i = 0; i < n; i += 1) {
          const part = (i + 0.5) / n;
          if (handles && Math.abs(part - 0.5) * total < 26) continue;
          const q = along(pts, part);
          g.save();
          g.translate(q.x, q.y);
          g.rotate(q.angle);
          g.beginPath();
          g.moveTo(-2.5 * k, -3.5 * k);
          g.lineTo(2 * k, 0);
          g.lineTo(-2.5 * k, 3.5 * k);
          g.strokeStyle = '#fff';
          g.lineWidth = 2 * k;
          g.stroke();
          g.restore();
        }
      }
      if (labels && total > 78 * k) {
        const q = along(pts, 0.5);
        if (handles) {
          g.beginPath();
          g.arc(q.x, q.y, 9, 0, 7);
          g.fillStyle = '#fff';
          g.fill();
          g.lineWidth = 2;
          g.strokeStyle = color;
          g.stroke();
          g.beginPath();
          g.moveTo(q.x - 4, q.y);
          g.lineTo(q.x + 4, q.y);
          g.moveTo(q.x, q.y - 4);
          g.lineTo(q.x, q.y + 4);
          g.strokeStyle = '#0b1220';
          g.stroke();
        }
        pill(g, num(leg.newTiles), q.x, q.y - (handles ? 22 : 17) * k, {
          font: `700 ${12 * k}px Inter, system-ui, sans-serif`,
          h: 20 * k,
        });
      }
    }
    const names = badges(r.stops);
    const count = used(r).length;
    // Waypoints first, so the start and the end are never covered.
    const order = r.stops
      .map((_, i) => i)
      .sort((a, b) => /[AB]/.test(names[a]) - /[AB]/.test(names[b]));
    for (const i of order) {
      const q = p(r.stops[i].x, r.stops[i].y);
      if (r.stops[i].off) {
        if (!active) continue;
        g.beginPath();
        g.arc(q.x, q.y, 7 * k, 0, 7);
        g.fillStyle = 'rgba(8, 12, 20, 0.75)';
        g.fill();
        g.setLineDash([3, 3]);
        g.strokeStyle = '#fff';
        g.lineWidth = 1.5;
        g.stroke();
        g.setLineDash([]);
        continue;
      }
      const end = /[AB]/.test(names[i]) && (count > 1 || i === 0 || names[i] === 'A');
      const fresh = live && !grab && ghosts.includes(r.stops[i]);
      const rad = (active ? (end ? 13 : 11) : 7) * k;
      if (active && i === selected) {
        g.beginPath();
        g.arc(q.x, q.y, rad + 6, 0, 7);
        g.fillStyle = 'rgba(255,255,255,0.35)';
        g.fill();
      }
      g.beginPath();
      g.arc(q.x, q.y, rad, 0, 7);
      g.fillStyle = end ? color : '#fff';
      g.fill();
      g.lineWidth = 3 * (active ? k : k * 0.7);
      g.strokeStyle = end ? '#fff' : color;
      g.stroke();
      if (active) {
        g.fillStyle = end ? '#fff' : '#0b1220';
        g.font = `800 ${(end ? 13 : 12) * k}px Inter, system-ui, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(names[i], q.x, q.y + 0.5);
      }
      if (fresh) {
        g.beginPath();
        g.arc(q.x, q.y, rad + 5, 0, 7);
        g.setLineDash([4, 4]);
        g.strokeStyle = '#fff';
        g.lineWidth = 2;
        g.stroke();
        g.setLineDash([]);
      }
    }
  }

  function paint() {
    if (!size.w || !size.h) return;
    const dpr = canvas.width / size.w;
    const key = [
      view.s,
      view.x,
      view.y,
      canvas.width,
      canvas.height,
      walls,
      isLight(),
      Boolean(env.floor()),
    ].join();
    if (key !== baseKey) {
      base ||= document.createElement('canvas');
      if (base.width !== canvas.width || base.height !== canvas.height) {
        base.width = canvas.width;
        base.height = canvas.height;
      }
      const g = base.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintGround(g, proj, view.s, size.w, size.h);
      baseKey = key;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(base, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const p = plan();
    p.routes.forEach((r, i) => {
      if (i !== p.active && r.stops.length) paintRoute(ctx, proj, r, { active: false });
    });
    const r = live || route();
    if (r.stops.length) paintRoute(ctx, proj, r, { handles: mapEdit && !live });
    if (hover?.kind === 'line' && !live) {
      ctx.beginPath();
      ctx.arc(hover.x, hover.y, 7, 0, 7);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = colorOf(r);
      ctx.stroke();
    }
    const spot = grab?.snap || card || (hover?.kind === 'place' && hover.place);
    if (spot) {
      const q = proj(spot.x, spot.y);
      ctx.beginPath();
      ctx.arc(q.x, q.y, grab ? 20 : 12, 0, 7);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#fff';
      ctx.stroke();
      if (!grab && !card)
        pill(
          ctx,
          `${placeName(spot.type)}  ${spot.x}:${spot.y}`,
          Math.max(80, Math.min(size.w - 80, q.x)),
          Math.max(16, q.y - 28),
          { h: 26, font: '700 13px Inter, system-ui, sans-serif' }
        );
    }
    if (live && grab) paintGrab(dpr);
    if (!menu.hidden) placeMenu();
  }

  // While a point is held: what it is on, the new total, and how much that changed.
  function paintGrab(dpr) {
    const s = live.stops[grab.index];
    const q = proj(s.x, s.y);
    const sol = solve(live);
    const diff = sol.tiles - grab.before;
    const lines = [stopName(s)];
    if (live.stops.length > 1)
      lines.push(
        `${amounts(sol)}${grab.before ? `  (${diff ? `${diff > 0 ? '+' : '−'}${num(Math.abs(diff))}` : copy('pathingSameLength')})` : ''}`
      );
    let y = q.y - 58;
    if (grab.touch) {
      // The finger hides the spot, so show it enlarged beside the finger.
      const rad = 54;
      const up = q.y > 190;
      const cx = Math.max(rad + 6, Math.min(size.w - rad - 6, q.x));
      const cy = up ? q.y - 104 : q.y + 104;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, 7);
      ctx.clip();
      const cut = rad / 1.7;
      ctx.drawImage(
        canvas,
        (q.x - cut) * dpr,
        (q.y - cut) * dpr,
        cut * 2 * dpr,
        cut * 2 * dpr,
        cx - rad,
        cy - rad,
        rad * 2,
        rad * 2
      );
      ctx.restore();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, 7);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#fff';
      ctx.stroke();
      y = up ? cy - rad - 30 : cy + rad + 30;
    } else if (y < 34) y = q.y + 58;
    ctx.font = '700 14px Inter, system-ui, sans-serif';
    const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 24;
    const h = lines.length * 20 + 10;
    const x = Math.max(6, Math.min(size.w - w - 6, q.x - w / 2));
    ctx.beginPath();
    ctx.roundRect(x, y - h / 2, w, h, 10);
    ctx.fillStyle = 'rgba(8, 12, 20, 0.93)';
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    lines.forEach((l, i) => {
      ctx.fillStyle = i ? '#fff' : '#b9c6d6';
      ctx.font = `${i ? 800 : 600} 14px Inter, system-ui, sans-serif`;
      ctx.fillText(l, x + 12, y - h / 2 + 15 + i * 20);
    });
  }

  function placeMenu() {
    const s = card || route().stops[selected];
    if (!s) return;
    const q = proj(s.x, s.y);
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    const above = q.y - 24 - h > 6;
    menu.style.transform = `translate(${Math.round(Math.max(6, Math.min(size.w - w - 6, q.x - w / 2)))}px, ${Math.round(above ? q.y - 24 - h : Math.min(size.h - h - 6, q.y + 24))}px)`;
  }

  // ---- What is under the pointer -------------------------------------------
  function nearest(px, py, radius) {
    let best = null;
    let least = radius;
    for (const s of structures) {
      const q = proj(s.x, s.y);
      const d = Math.hypot(q.x - px, q.y - py);
      if (d < least) {
        least = d;
        best = s;
      }
    }
    return best;
  }
  const snapSize = (touch) => Math.max(6, Math.min(16, 15 * view.s)) + (touch ? 5 : 0);
  function onLine(r, px, py, radius) {
    let hit = null;
    let least = radius;
    solve(r).legs.forEach((leg, li) => {
      const pts = legPoints(leg, proj);
      for (let i = 1; i < pts.length; i += 1) {
        const a = pts[i - 1];
        const dx = pts[i].x - a.x;
        const dy = pts[i].y - a.y;
        const k = Math.max(
          0,
          Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1))
        );
        const d = Math.hypot(px - a.x - dx * k, py - a.y - dy * k);
        if (d < least) {
          least = d;
          hit = { leg: li, x: a.x + dx * k, y: a.y + dy * k };
        }
      }
    });
    return hit;
  }
  function at(px, py, touch) {
    const r = route();
    let hit = null;
    let least = touch ? 26 : 17;
    r.stops.forEach((s, i) => {
      const q = proj(s.x, s.y);
      const d = Math.hypot(q.x - px, q.y - py);
      if (d <= least) {
        least = d;
        hit = { kind: 'stop', index: i };
      }
    });
    if (hit) return hit;
    if (mapEdit)
      for (const [li, leg] of solve(r).legs.entries()) {
        const pts = legPoints(leg, proj);
        const q = pts.length > 1 && along(pts, 0.5);
        if (q && q.total > 78 && Math.hypot(q.x - px, q.y - py) < (touch ? 22 : 12))
          return { kind: 'line', leg: li, x: q.x, y: q.y, handle: true };
      }
    const line = mapEdit && onLine(r, px, py, touch ? 11 : 8);
    if (line) return { kind: 'line', ...line };
    const p = plan();
    const place = nearest(px, py, snapSize(touch));
    if (place) return { kind: 'place', place };
    for (let i = 0; i < p.routes.length; i += 1)
      if (i !== p.active && p.routes[i].stops.length && onLine(p.routes[i], px, py, touch ? 14 : 8))
        return { kind: 'team', index: i };
    return null;
  }

  // ---- Pointer --------------------------------------------------------------
  const pointers = new Map();
  let press = null; // where and on what the pointer went down
  let pinch = null;
  let edgeTimer = 0;
  const local = (e) => {
    const b = canvas.getBoundingClientRect();
    return { x: e.clientX - b.left, y: e.clientY - b.top };
  };

  function startGrab(index, stops, touch, before) {
    selected = -1;
    menuOpen = false;
    menu.hidden = true;
    grab = { index, touch, before, snap: null };
    live = { ...route(), stops };
    $('.rp-say').hidden = true;
    canvas.style.cursor = 'grabbing';
    edge();
  }
  function dragTo(px, py) {
    const snap = nearest(px, py, snapSize(grab.touch));
    const w = unproj(px, py);
    grab.snap = snap;
    const stops = [...live.stops];
    stops[grab.index] = {
      ...(snap ? makeStop(snap.x, snap.y) : makeStop(w.x, w.y)),
      ...(stops[grab.index].off ? { off: true } : {}),
    };
    live = { ...live, stops };
    renderTotals();
    draw();
  }
  // Near the border the map slides along, so a point can go further than the screen.
  function edge() {
    cancelAnimationFrame(edgeTimer);
    const tick = () => {
      if (!grab) return;
      const q = press?.now;
      if (q) {
        const push = (v, max) => (v < 40 ? (40 - v) / 5 : v > max - 40 ? (max - 40 - v) / 5 : 0);
        const dx = Math.max(-9, Math.min(9, push(q.x, size.w)));
        const dy = Math.max(-9, Math.min(9, push(q.y, size.h)));
        if (dx || dy) {
          view = { ...view, x: view.x + dx, y: view.y + dy };
          dragTo(q.x, q.y);
        }
      }
      edgeTimer = requestAnimationFrame(tick);
    };
    edgeTimer = requestAnimationFrame(tick);
  }
  function endGrab(keep) {
    const stops = live.stops;
    const added = stops.length > route().stops.length;
    const name = stopName(stops[grab.index]);
    grab = null;
    live = null;
    canvas.style.cursor = '';
    if (keep) {
      setStops(stops);
      if (added) say(copy('pathingAdded', { name }), [undoAction]);
    } else render();
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    stopGlide();
    pop.hidden = true;
    canvas.setPointerCapture?.(e.pointerId);
    const q = local(e);
    pointers.set(e.pointerId, q);
    const touch = e.pointerType !== 'mouse';
    if (pointers.size === 1)
      press = {
        ...q,
        now: q,
        touch,
        view: { ...view },
        hit: at(q.x, q.y, touch),
        moved: false,
        trail: [],
      };
    else if (pointers.size === 2) {
      if (grab) endGrab(false);
      const [a, b] = [...pointers.values()];
      pinch = {
        d: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        view: { ...view },
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2,
      };
      if (press) press.moved = true;
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    const q = local(e);
    if (!pointers.has(e.pointerId)) {
      if (e.pointerType !== 'mouse') return;
      const next = at(q.x, q.y, false);
      if (JSON.stringify(next) !== JSON.stringify(hover)) {
        hover = next;
        canvas.style.cursor = !next
          ? mapEdit
            ? 'crosshair'
            : 'grab'
          : next.kind === 'stop'
            ? mapEdit
              ? 'grab'
              : 'pointer'
            : next.kind === 'line'
              ? 'copy'
              : 'pointer';
        draw();
      }
      return;
    }
    pointers.set(e.pointerId, q);
    if (pinch && pointers.size > 1) {
      const [a, b] = [...pointers.values()];
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const z = zoomed(Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, pinch.x, pinch.y, pinch.view);
      view = { s: z.s, x: z.x + mx - pinch.x, y: z.y + my - pinch.y };
      draw();
      return;
    }
    if (!press) return;
    press.now = q;
    if (!press.moved) {
      if (Math.hypot(q.x - press.x, q.y - press.y) < (press.touch ? 8 : 4)) return;
      press.moved = true;
      const { hit, touch } = press;
      const r = route();
      const before = r.stops.length > 1 ? solve(r).tiles : 0;
      if (mapEdit && hit?.kind === 'stop') startGrab(hit.index, [...r.stops], touch, before);
      // On a phone only the + pulls a point out of the line, so a swipe still moves the map.
      else if (
        mapEdit &&
        hit?.kind === 'line' &&
        (hit.handle || !touch) &&
        r.stops.length < PATHING_MAX_STOPS
      ) {
        const w = unproj(hit.x, hit.y);
        const i = rowAfter(hit.leg);
        startGrab(i, insertStop(r, i, createStop(w.x, w.y)).stops, touch, before);
      } else {
        hover = null;
        canvas.style.cursor = 'grabbing';
      }
    }
    if (grab) return dragTo(q.x, q.y);
    view = { ...press.view, x: press.view.x + q.x - press.x, y: press.view.y + q.y - press.y };
    press.trail.push({ ...q, t: performance.now() });
    if (press.trail.length > 6) press.trail.shift();
    draw();
  });
  function lift(e) {
    if (!pointers.delete(e.pointerId)) return;
    if (pinch) {
      if (pointers.size < 2) pinch = null;
      // The finger that stays goes on moving the map from here.
      const [rest] = pointers.values();
      if (rest)
        press = {
          ...rest,
          now: rest,
          touch: true,
          view: { ...view },
          hit: null,
          moved: true,
          trail: [],
        };
      else press = null;
      return;
    }
    if (!press || pointers.size) return;
    const was = press;
    press = null;
    if (grab) return endGrab(e.type === 'pointerup');
    canvas.style.cursor = '';
    if (e.type !== 'pointerup') return;
    if (was.moved) return slide(was.trail);
    tap(local(e), was.hit);
  }
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('pointerleave', () => {
    if (hover) {
      hover = null;
      draw();
    }
  });

  function slide(trail) {
    const a = trail[0];
    const b = trail.at(-1);
    if (!a || reduce() || performance.now() - b.t > 60 || b.t === a.t) return;
    let vx = ((b.x - a.x) / (b.t - a.t)) * 16;
    let vy = ((b.y - a.y) / (b.t - a.t)) * 16;
    const tick = () => {
      vx *= 0.93;
      vy *= 0.93;
      if (Math.hypot(vx, vy) < 0.3) return;
      view = { ...view, x: view.x + vx, y: view.y + vy };
      draw();
      glide = requestAnimationFrame(tick);
    };
    glide = requestAnimationFrame(tick);
  }

  // The list row a new point takes when it goes into leg `li`.
  function rowAfter(li) {
    const r = route();
    return r.stops.indexOf(used(r)[li + 1]);
  }
  function tap(q, hit) {
    if (hit?.kind === 'stop') {
      menuOpen = !(menuOpen && selected === hit.index);
      selected = hit.index;
      card = null;
      render();
      root.querySelector(`[data-row="${selected}"]`)?.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (card || menuOpen) {
      card = null;
      menuOpen = false;
      renderMenu();
      draw();
      if (hit?.kind !== 'place') return;
    }
    if (hit?.kind === 'team') return pickTeam(hit.index);
    if (hit?.kind === 'place' && !mapEdit) {
      card = hit.place;
      menuOpen = false;
      renderMenu();
      draw();
      return;
    }
    if (hit?.kind === 'place') return addPoints([makeStop(hit.place.x, hit.place.y)]);
    // Open ground does nothing: only "Edit on the map" turns taps into points.
    if (!mapEdit) return;
    const w = hit?.kind === 'line' ? unproj(hit.x, hit.y) : unproj(q.x, q.y);
    if (hit?.kind === 'line') {
      caret = rowAfter(hit.leg);
      addPoints([makeStop(w.x, w.y)]);
      caret = null;
      render();
      return;
    }
    if (inMap(w)) addPoints([makeStop(w.x, w.y)]);
  }

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      stopGlide();
      const q = local(e);
      const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 300 : 1);
      view = zoomed(
        Math.exp(-Math.max(-160, Math.min(160, d)) * (e.ctrlKey ? 0.01 : 0.0022)),
        q.x,
        q.y
      );
      draw();
    },
    { passive: false }
  );

  root.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if (e.key === 'Escape') {
      if (grab) {
        press = null;
        pointers.clear();
        endGrab(false);
      }
      if (e.target === entry && entry.value) clearEntry();
      else if (e.target.dataset?.xy != null) {
        e.target.value = at2(route().stops[e.target.dataset.xy]);
        live = null;
        e.target.removeAttribute('aria-invalid');
        renderTotals();
      } else if (caret != null) {
        caret = null;
        render();
      }
      pop.hidden = true;
      card = null;
      menuOpen = false;
      renderMenu();
      draw();
      return;
    }
    if (e.target.dataset?.xy != null) {
      if (/^Arrow(Up|Down)$/.test(e.key)) {
        e.preventDefault();
        nudge(e.target, (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1));
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        commitXy(e.target);
      }
    }
    if (typing) return;
    if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key)) {
      e.preventDefault();
      if (e.key.toLowerCase() === 'y' || e.shiftKey) doRedo();
      else doUndo();
      return;
    }
    const grip = e.target.closest?.('[data-grip]');
    if (grip && /^Arrow(Up|Down)$/.test(e.key)) {
      e.preventDefault();
      const i = Number(grip.dataset.grip);
      const j = i + (e.key === 'ArrowUp' ? -1 : 1);
      if (j < 0 || j >= route().stops.length) return;
      relocate(i, j);
      root.querySelector(`[data-grip="${j}"]`)?.focus();
      return;
    }
    if (menuOpen && selected >= 0 && /^(Delete|Backspace)$/.test(e.key)) {
      e.preventDefault();
      dropStop(selected);
      return;
    }
    if (e.target !== canvas) return;
    const by = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[
      e.key
    ];
    if (by) {
      e.preventDefault();
      moveTo({ ...view, x: view.x + by[0] * 80, y: view.y + by[1] * 80 }, 120);
    } else if (e.key === '+' || e.key === '=') moveTo(zoomed(1.4, size.w / 2, size.h / 2), 160);
    else if (e.key === '-') moveTo(zoomed(1 / 1.4, size.w / 2, size.h / 2), 160);
    else if (e.key === '0') fitView();
  });

  // ---- Buttons --------------------------------------------------------------
  function pickTeam(i) {
    const p = plan();
    p.active = i;
    selected = -1;
    caret = null;
    card = null;
    lastTiles = null;
    menuOpen = false;
    clearEntry();
    store();
    render();
    root
      .querySelector(`[data-team="${i}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function openPlan(id) {
    lib.activeId = id;
    undo = [];
    redo = [];
    selected = -1;
    caret = null;
    lastTiles = null;
    menuOpen = false;
    store();
    render();
    fitView();
  }
  const skipStop = (i) => {
    const stops = route().stops.map((s, n) => {
      if (n !== i) return s;
      const { off, ...rest } = s;
      return off ? rest : { ...rest, off: true };
    });
    menuOpen = false;
    setStops(stops);
  };

  root.addEventListener('click', (e) => {
    const el = e.target.closest('button');
    if (!pop.hidden && !e.target.closest('.rp-pop') && !e.target.closest('.rp-team'))
      pop.hidden = true;
    if (!el || !root.contains(el)) return;
    const d = el.dataset;
    if (d.team != null) {
      if (Number(d.team) !== plan().active) {
        pop.hidden = true;
        pickTeam(Number(d.team));
      } else if (pop.hidden) openTeam(el);
      else pop.hidden = true;
    } else if (d.caret != null) setCaret(caret === Number(d.caret) ? null : Number(d.caret));
    else if (d.remove != null) dropStop(Number(d.remove));
    else if (d.skip != null) skipStop(Number(d.skip));
    else if (d.found != null) {
      picked = Number(d.found);
      submitEntry();
    } else if (d.join != null) joinTeam(Number(d.join));
    else if (d.plan) openPlan(d.plan);
    else if (d.pt === 'place') {
      const s = card;
      card = null;
      addPoints([makeStop(s.x, s.y)]);
    } else if (d.pt === 'after') {
      menuOpen = false;
      renderMenu();
      setCaret(selected + 1 >= route().stops.length ? null : selected + 1);
    } else if (d.pt === 'skip') skipStop(selected);
    else if (d.pt === 'remove') dropStop(selected);
    else if (d.colour) {
      change((p) => {
        p.routes[p.active].color = Number(d.colour);
      });
      openTeam(root.querySelector('.rp-team[aria-pressed="true"]'));
    } else if (d.act) acts[d.act]?.(el);
  });
  root.addEventListener('change', (e) => {
    if (e.target.dataset?.xy != null) commitXy(e.target);
    if (e.target.id === 'rpTeamName')
      change((p) => {
        p.routes[p.active].name = e.target.value.trim() || p.routes[p.active].name;
      });
    if (e.target.id === 'rpPlanName')
      change((p) => {
        p.name = e.target.value.trim();
      });
    if (e.target.id === 'rpMapEdit') {
      mapEdit = e.target.checked;
      card = null;
      hover = null;
      renderMenu();
      renderFoot();
      draw();
      if (mapEdit) say(copy('pathingMapEditOn'));
    }
  });
  function joinTeam(i) {
    const p = plan();
    const other = p.routes[i];
    const name = teamName(other, i);
    if (route().stops.length + other.stops.length > PATHING_MAX_STOPS)
      return say(copy('pathingFull', { n: PATHING_MAX_STOPS }));
    const { stops: joined, first, turned } = joinStops(route().stops, other.stops);
    change((q) => {
      keepNames(q);
      q.routes[q.active] = { ...q.routes[q.active], stops: joined };
      q.routes.splice(i, 1);
      if (i < q.active) q.active -= 1;
    });
    caret = null;
    selected = -1;
    render();
    fitView();
    say(
      [
        copy(first ? 'pathingMergedStart' : 'pathingMergedEnd', { name }),
        turned ? copy('pathingMergedTurned') : '',
      ]
        .filter(Boolean)
        .join('. '),
      [undoAction]
    );
  }
  const acts = {
    undo: doUndo,
    redo: doRedo,
    colon: () => {
      entry.setRangeText(':', entry.selectionStart, entry.selectionEnd, 'end');
      entry.focus();
      readEntry();
    },
    kind: (el) => {
      const words = entry.inputMode === 'decimal';
      entry.inputMode = words ? 'text' : 'decimal';
      el.textContent = words ? '12' : 'Aa';
      el.setAttribute('aria-label', copy(words ? 'pathingDigits' : 'pathingLetters'));
      entry.blur();
      entry.focus();
    },
    'caret-end': () => setCaret(null),
    in: () => moveTo(zoomed(1.5, size.w / 2, size.h / 2), 180),
    out: () => moveTo(zoomed(1 / 1.5, size.w / 2, size.h / 2), 180),
    fit: () => fitView(),
    walls: (el) => {
      walls = !walls;
      el.setAttribute('aria-pressed', String(walls));
      draw();
    },
    'add-team': () => {
      change((p) => {
        keepNames(p);
        p.routes.push(createRoute(freeName(p), nextRouteColor(p.routes)));
        p.active = p.routes.length - 1;
      });
      selected = -1;
      caret = null;
      render();
      root
        .querySelector('.rp-team[aria-pressed="true"]')
        ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      entry.focus();
    },
    'copy-team': () => {
      change((p) => {
        const r = p.routes[p.active];
        p.routes.push({
          ...structuredClone(r),
          name: copy('pathingCopyName', { name: teamName(r, p.active) }).slice(0, 48),
          color: nextRouteColor(p.routes),
        });
        p.active = p.routes.length - 1;
      });
      pop.hidden = true;
      say(copy('pathingCopied'), [undoAction]);
    },
    'delete-team': () => {
      const name = teamName(route(), plan().active);
      change((p) => {
        keepNames(p);
        p.routes.splice(p.active, 1);
        p.active = Math.max(0, p.active - 1);
      });
      pop.hidden = true;
      caret = null;
      say(copy('pathingTeamDeleted', { name }), [undoAction]);
    },
    shortest: () => {
      const r = route();
      const on = used(r);
      const was = solve(r).tiles;
      const sorted = shortestOrder(on, (a, b) => buildRouteLegs([a, b], router).tiles);
      // Points that are left out keep their row.
      let n = -1;
      const stops = r.stops.map((s) => (s.off ? s : sorted[(n += 1)]));
      const now = solve({ stops }).tiles;
      if (now >= was) return say(copy('pathingAlreadyShortest'));
      setStops(stops);
      say(copy('pathingShorter', { n: num(was - now) }), [undoAction]);
    },
    gate: () => {
      const r = route();
      const on = used(r);
      const best = suggestGate(on, gates);
      if (!best) return say(copy('pathingNoGate'));
      if (r.stops.length >= PATHING_MAX_STOPS)
        return say(copy('pathingFull', { n: PATHING_MAX_STOPS }));
      const i = r.stops.indexOf(on[best.index]);
      const gate = makeStop(best.gate.x, best.gate.y);
      selected = i;
      setStops(insertStop(r, i, gate).stops);
      say(copy('pathingGateAdded', { name: stopName(gate) }), [undoAction]);
    },
    reverse: () => {
      caret = null;
      setStops([...route().stops].reverse());
      say(copy('pathingReversed'), [undoAction]);
    },
    clear: () => {
      const name = teamName(route(), plan().active);
      caret = null;
      setStops([]);
      say(copy('pathingCleared', { name }), [undoAction]);
      entry.focus();
    },
    'new-plan': () => {
      const id = newPlanId(lib);
      lib.plans[id] = createPlan();
      openPlan(id);
      entry.focus();
    },
    'delete-plan': (el) => {
      if (!el.dataset.sure) {
        el.dataset.sure = '1';
        el.textContent = copy('pathingSure');
        return;
      }
      delete lib.plans[lib.activeId];
      lib = normalizeLibrary(lib);
      openPlan(lib.activeId);
    },
    share: async () => {
      const url = env.shareUrl(encodePlanShare(plan()));
      try {
        await navigator.clipboard.writeText(url);
        say(copy('pathingShareCopied'));
      } catch {
        env.showLink(url);
      }
    },
    export: (el) => void env.exportPlan(el),
  };

  // Drag a row by its grip to change the order.
  root.addEventListener('pointerdown', (e) => {
    const grip = e.target.closest('[data-grip]');
    if (!grip) return;
    e.preventDefault();
    grip.focus();
    const from = Number(grip.dataset.grip);
    const row = grip.closest('li');
    const rows = [...row.parentElement.querySelectorAll('[data-row]')];
    const tops = rows.map((r) => r.getBoundingClientRect().top);
    let to = from;
    row.classList.add('is-held');
    row.parentElement.classList.add('is-sorting');
    const move = (ev) => {
      const y = tops[from] + ev.clientY - e.clientY;
      row.style.transform = `translateY(${y - tops[from]}px)`;
      to = tops.reduce((n, v, i) => (Math.abs(v - y) < Math.abs(tops[n] - y) ? i : n), from);
      rows.forEach((r, i) => {
        if (i === from) return;
        const slot = i > from && i <= to ? i - 1 : i < from && i >= to ? i + 1 : i;
        r.style.transform = slot === i ? '' : `translateY(${tops[slot] - tops[i]}px)`;
      });
    };
    const done = (ev) => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', done);
      removeEventListener('pointercancel', done);
      if (ev.type === 'pointerup' && to !== from) relocate(from, to);
      else render();
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', done);
    addEventListener('pointercancel', done);
  });

  // ---- Start ----------------------------------------------------------------
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (fitted) view = { ...view, x: view.x + (w - size.w) / 2, y: view.y + (h - size.h) / 2 };
    size = { w, h };
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    if (!fitted) {
      fitted = true;
      fitView(0);
    }
    paint();
  }
  const watcher = new ResizeObserver(resize);
  watcher.observe($('.rp-map'));
  render();
  resize();
  root
    .querySelector('.rp-team[aria-pressed="true"]')
    ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });

  return {
    redraw: draw,
    say,
    showAll: () => fitView(),
    destroy: () => watcher.disconnect(),
    library: () => lib,
    // For the PNG export: the same painting on another canvas.
    planName: () => planName(lib.activeId),
    teamName,
    teamColor: colorOf,
    paintGround,
    paintTeam: (g, project, team, k) => {
      const held = selected;
      selected = -1;
      paintRoute(g, project, team, { k });
      selected = held;
    },
  };
}

// eden-signup.html: the short Eden signup for every alliance and state.
//
// The page signs in anonymously, reads this account's own entry (if any) so
// a returning player can correct it, and writes
// eden_signups/{round}/entries/{uid}. firestore.rules lets an account create
// and update only its own entry; admins read the list in VTS Admin.

import { mountToolShell } from './tool-shell.js';
import '../css/standalone-footer-v14.css';
import '../css/tool-shell.css';
import {
  ensureAnonymousAuth,
  getCurrentUser,
  getFirebaseAppCheckToken,
  initFirebase,
} from './firebase.js';
import {
  buildEdenSignupDocument,
  EDEN_SIGNUP_MAX_WINDOWS,
  EDEN_SIGNUP_ROUND,
  EDEN_SIGNUP_SLOTS,
  edenSignupPath,
  edenSignupToFormValues,
  formatHour,
  formatSlotWindows,
  gameHourToLocalClock,
  validateEdenSignupInput,
  windowsToSlots,
} from './eden-signup-model.js';

const $ = (id) => document.getElementById(id);

const PROBLEM_TEXT = Object.freeze({
  gameName: 'Type your game name.',
  gameId: 'Type your player ID: the letters and numbers on your game profile.',
  state: 'Type your state number, for example 1097.',
  alliance: 'Type your alliance name or tag.',
  activeSlots: 'Pick at least one time you are active in Eden.',
  windows: 'Check the hours you picked.',
  totalPower: 'Total power should be a number, or leave it empty.',
});

const PROBLEM_FIELD = Object.freeze({
  gameName: 'edenSignupName',
  gameId: 'edenSignupId',
  state: 'edenSignupStateNumber',
  alliance: 'edenSignupAlliance',
  totalPower: 'edenSignupPower',
});

const page = {
  uid: '',
  existing: null,
  context: null,
};

function setStatus(message = '', tone = 'info') {
  const status = $('edenSignupStatus');
  if (!status) return;
  status.textContent = message;
  status.dataset.tone = tone;
  status.hidden = !message;
}

function setStateLine(message) {
  const line = $('edenSignupState');
  if (line) line.textContent = message;
}

// ── Hour windows ─────────────────────────────────────────────────────────

function hourOptions(selected) {
  const fragment = document.createDocumentFragment();
  for (let hour = 0; hour < 24; hour += 1) {
    const option = document.createElement('option');
    option.value = String(hour);
    option.textContent = formatHour(hour);
    if (hour === selected) option.selected = true;
    fragment.append(option);
  }
  return fragment;
}

function localClock(hour) {
  try {
    return gameHourToLocalClock(hour);
  } catch {
    return '';
  }
}

/** "Your time: 16:00–00:00" under the rows, so a player outside UTC−2 can check. */
function renderLocalTime(windows, allDay) {
  const line = $('edenSignupLocalTime');
  if (!line) return;
  const parts = allDay
    ? []
    : windows
        .map(({ from, to }) => [localClock(from), localClock(to)])
        .filter(([from, to]) => from && to)
        .map(([from, to]) => `${from}–${to}`);
  line.textContent = parts.length ? `Your own time: ${parts.join(', ')}` : '';
  line.hidden = !parts.length;
}

function windowRow(window = { from: 14, to: 22 }) {
  const row = document.createElement('div');
  row.className = 'eden-signup-window';
  row.innerHTML = `
    <label><span>From</span><select data-eden-from aria-label="Active from (game time)"></select></label>
    <label><span>Until</span><select data-eden-to aria-label="Active until (game time)"></select></label>
    <button type="button" class="vts-score-secondary eden-signup-remove" data-eden-remove aria-label="Remove this time">×</button>`;
  row.querySelector('[data-eden-from]').append(hourOptions(window.from));
  row.querySelector('[data-eden-to]').append(hourOptions(window.to));
  return row;
}

function readWindows() {
  return Array.from(document.querySelectorAll('.eden-signup-window')).map((row) => ({
    from: Number(row.querySelector('[data-eden-from]').value),
    to: Number(row.querySelector('[data-eden-to]').value),
  }));
}

function renderWindows(windows) {
  const host = $('edenSignupWindows');
  host.replaceChildren(...windows.map((window) => windowRow(window)));
  syncWindowControls();
}

function syncWindowControls() {
  const allDay = $('edenSignupAllDay').checked;
  const rows = document.querySelectorAll('.eden-signup-window');
  $('edenSignupWindows').hidden = allDay;
  $('edenSignupAddWindow').hidden = allDay || rows.length >= EDEN_SIGNUP_MAX_WINDOWS;
  rows.forEach((row) => {
    row.querySelector('[data-eden-remove]').hidden = rows.length <= 1;
  });
  renderPreview();
}

function renderPreview() {
  const allDay = $('edenSignupAllDay').checked;
  const windows = readWindows();
  renderLocalTime(windows, allDay);
  const slots = windowsToSlots(windows, allDay);
  const chosen = new Set(slots);
  const preview = $('edenSignupPreview');
  preview.replaceChildren(
    ...EDEN_SIGNUP_SLOTS.map((slot) => {
      const cell = document.createElement('span');
      const hour = Number(slot.slice(1));
      cell.className = chosen.has(slot) ? 'is-on' : '';
      cell.textContent = String(hour).padStart(2, '0');
      return cell;
    })
  );
  const text = slots.length
    ? `${formatSlotWindows(slots)} game time · ${slots.length} ${slots.length === 1 ? 'hour' : 'hours'}`
    : 'No hours picked yet.';
  preview.setAttribute('aria-label', `Your Eden hours: ${text}`);
  $('edenSignupPreviewText').textContent = text;
}

// ── Form values ──────────────────────────────────────────────────────────

function readForm() {
  return {
    gameName: $('edenSignupName').value,
    gameId: $('edenSignupId').value,
    state: $('edenSignupStateNumber').value,
    alliance: $('edenSignupAlliance').value,
    totalPower: $('edenSignupPower').value,
    inCompetition: $('edenSignupInCompetition').checked,
    note: $('edenSignupNote').value,
    allDay: $('edenSignupAllDay').checked,
    windows: readWindows(),
  };
}

function fillForm(values) {
  $('edenSignupName').value = values.gameName || '';
  $('edenSignupId').value = values.gameId || '';
  $('edenSignupStateNumber').value = values.state || '';
  $('edenSignupAlliance').value = values.alliance || '';
  $('edenSignupPower').value = values.totalPower || '';
  $('edenSignupInCompetition').checked = values.inCompetition === true;
  $('edenSignupNote').value = values.note || '';
  $('edenSignupAllDay').checked = values.allDay === true;
  renderWindows(values.windows?.length ? values.windows : [{ from: 14, to: 22 }]);
}

function showProblems(problems) {
  document.querySelectorAll('.eden-signup-page [aria-invalid="true"]').forEach((field) => {
    field.removeAttribute('aria-invalid');
  });
  const error = $('edenSignupError');
  if (!problems.length) {
    error.hidden = true;
    error.textContent = '';
    return;
  }
  for (const problem of problems) {
    const id = PROBLEM_FIELD[problem];
    if (id) $(id)?.setAttribute('aria-invalid', 'true');
  }
  error.textContent = problems.map((problem) => PROBLEM_TEXT[problem]).join(' ');
  error.hidden = false;
  const first = problems.map((problem) => PROBLEM_FIELD[problem]).find(Boolean);
  if (first) $(first)?.focus();
  else error.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

function showSuccess(entry) {
  $('edenSignupForm').hidden = true;
  $('edenSignupState').hidden = true;
  const success = $('edenSignupSuccess');
  $('edenSignupSuccessName').textContent = entry.gameName;
  $('edenSignupSuccessText').textContent =
    `State ${entry.state} · ${entry.alliance} · Eden hours ${formatSlotWindows(
      entry.activeSlots
    )} game time. Leadership will place you on a team. You can change this from the same phone.`;
  success.hidden = false;
  success.focus();
}

function showForm() {
  $('edenSignupSuccess').hidden = true;
  $('edenSignupForm').hidden = false;
  $('edenSignupState').hidden = false;
  setStateLine(
    page.existing
      ? 'You signed up from this phone already. Change anything and send again.'
      : 'Fill the three steps and send. Every field without "optional" is needed.'
  );
  $('edenSignupName').focus();
}

// ── Firestore ────────────────────────────────────────────────────────────

async function firestoreContext() {
  if (page.context) return page.context;
  const initialized = initFirebase();
  if (!initialized?.configured || !initialized.db) throw new Error('firebase_unavailable');
  const { importFirestore } = await import('./firebase-sdk.js');
  const firestore = await importFirestore();
  page.context = { firestore, db: initialized.db };
  return page.context;
}

async function signIn() {
  const user = getCurrentUser() || (await ensureAnonymousAuth());
  page.uid = user?.uid || '';
  if (!page.uid) throw new Error('auth_unavailable');
  // App Check is attached to Firestore requests once it is initialised.
  try {
    await getFirebaseAppCheckToken();
  } catch {
    // Without App Check the write may still pass; the save reports otherwise.
  }
  return page.uid;
}

async function loadOwnEntry() {
  const { firestore, db } = await firestoreContext();
  const snapshot = await firestore.getDoc(
    firestore.doc(db, edenSignupPath(EDEN_SIGNUP_ROUND, page.uid))
  );
  return snapshot?.exists?.() ? snapshot.data() : null;
}

async function saveEntry(values) {
  const { firestore, db } = await firestoreContext();
  const ref = firestore.doc(db, edenSignupPath(EDEN_SIGNUP_ROUND, page.uid));
  const document = buildEdenSignupDocument({
    round: EDEN_SIGNUP_ROUND,
    uid: page.uid,
    values,
    timestamps: { createdAt: firestore.serverTimestamp(), updatedAt: firestore.serverTimestamp() },
  });
  if (!page.existing) {
    await firestore.setDoc(ref, document);
    return document;
  }
  // An edit keeps the stored createdAt (the rules compare it) and clears an
  // optional field the player emptied.
  const changes = { ...document };
  delete changes.createdAt;
  if (!('totalPower' in changes)) changes.totalPower = firestore.deleteField();
  if (!('note' in changes)) changes.note = firestore.deleteField();
  await firestore.updateDoc(ref, changes);
  return document;
}

function saveErrorMessage(error) {
  const code = String(error?.code || error?.message || '');
  if (code.includes('permission-denied')) {
    return 'The signup could not be saved: Eden signups may be paused right now. Ask your leader. (permission-denied)';
  }
  if (code.includes('unavailable') || code.includes('network') || !navigator.onLine) {
    return 'No connection. Check your internet and send again.';
  }
  return `The signup could not be saved. Try again in a moment. (${code || 'unknown'})`;
}

// ── Start ────────────────────────────────────────────────────────────────

async function start() {
  renderWindows([{ from: 14, to: 22 }]);

  $('edenSignupAllDay').addEventListener('change', syncWindowControls);
  $('edenSignupWindows').addEventListener('change', renderPreview);
  $('edenSignupWindows').addEventListener('click', (event) => {
    const remove = event.target.closest('[data-eden-remove]');
    if (!remove) return;
    remove.closest('.eden-signup-window')?.remove();
    syncWindowControls();
  });
  $('edenSignupAddWindow').addEventListener('click', () => {
    const rows = document.querySelectorAll('.eden-signup-window');
    if (rows.length >= EDEN_SIGNUP_MAX_WINDOWS) return;
    $('edenSignupWindows').append(windowRow({ from: 20, to: 23 }));
    syncWindowControls();
    document.querySelector('.eden-signup-window:last-child [data-eden-from]')?.focus();
  });
  $('edenSignupId').addEventListener('input', (event) => {
    const input = event.target;
    const upper = input.value.toUpperCase();
    if (upper !== input.value) input.value = upper;
  });
  $('edenSignupEdit').addEventListener('click', showForm);
  // A field the player corrects drops its red mark; the message goes once
  // nothing is marked any more.
  $('edenSignupForm').addEventListener('input', (event) => {
    if (event.target?.getAttribute?.('aria-invalid') !== 'true') return;
    event.target.removeAttribute('aria-invalid');
    if (!document.querySelector('#edenSignupForm [aria-invalid="true"]')) {
      $('edenSignupError').hidden = true;
    }
  });

  $('edenSignupForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const { values, problems } = validateEdenSignupInput(readForm());
    showProblems(problems);
    if (problems.length) return;
    const submit = $('edenSignupSubmit');
    submit.disabled = true;
    submit.textContent = 'Sending…';
    setStatus('');
    try {
      if (!page.uid) await signIn();
      const saved = await saveEntry(values);
      page.existing = saved;
      setStatus('Your Eden signup is saved.', 'success');
      showSuccess(values);
    } catch (error) {
      setStatus(saveErrorMessage(error), 'error');
    } finally {
      submit.disabled = false;
      submit.textContent = page.existing ? 'Save my changes' : 'Send my Eden signup';
    }
  });

  try {
    await signIn();
    page.existing = await loadOwnEntry();
  } catch (error) {
    page.existing = null;
    if (String(error?.message || '') === 'firebase_unavailable') {
      setStatus('The signup is offline right now. Try again later.', 'error');
      setStateLine('');
      return;
    }
  }
  $('edenSignupSubmit').disabled = false;
  if (page.existing) {
    fillForm(edenSignupToFormValues(page.existing));
    $('edenSignupSubmit').textContent = 'Save my changes';
    showSuccess(page.existing);
  } else {
    setStateLine('Fill the three steps and send. Every field without "optional" is needed.');
  }
}

mountToolShell({ bar: true });
void start();

// js/boh-signup-admin.js
//
// The 2027 Signups admin tab: the season/scoring-version picker leadership
// publishes, the manual add/edit form, and the season's signup list.
//
// Reads go straight to Firestore (`boh_allstar_config/current` and
// `boh_allstar/{season}/submissions`, both admin-readable). Writes split in two:
//
//   * the season document is an ordinary admin write, pinned by
//     `validAllStarBohConfig()` in firestore.rules. The picker is revealed for
//     superadmins only, which is the policy this phase was asked for;
//   * a signup is written by the `bohSignupAdmin` Cloud Function, because the
//     submissions collection is owner-written and must stay that way. This
//     module only builds the request; the dashboard POSTs it with the admin
//     session's ID token and App Check token.

import { BOH_SCORING_PROFILES, getBohScoringProfile } from './all-star-boh-model.js';
import { readBohSignupFormValues, writeBohSignupFormValues } from './boh-signup-document.js';
import {
  COMPETITION_BOH_SLOTS,
  COMPETITION_BUILDING_HIT_SLOTS,
  COMPETITION_EPIC_SLOTS,
  slotToGameClock,
} from './competition-schedule.js';
import { CURRENT_COMPETITION, signupFormat } from './competition-current.js';
import { deadTroopPowerFromCounts } from './dead-troops.js';

export const BOH_SIGNUP_ADMIN_ENDPOINT =
  'https://us-central1-abocombo.cloudfunctions.net/bohSignupAdmin';
export const BOH_SIGNUP_CONFIG_PATH = 'boh_allstar_config/current';
export const BOH_SIGNUP_SEASON_PATTERN = /^[A-Za-z0-9_-]{1,80}$/;
export const BOH_SIGNUP_PROFILE_IDS = Object.freeze(
  BOH_SCORING_PROFILES.map((profile) => profile.id)
);

/** The default a fresh manual entry sends for a field the form does not show. */
export const BOH_SIGNUP_ADMIN_DEFAULTS = Object.freeze({
  stats: Object.freeze({
    artifactPower: null,
    royalTechPower: null,
  }),
  commitment: Object.freeze({
    availability: 'all',
    secondaryRole: '',
    contactNumber: '',
    currentState: '',
    joinReason: '',
  }),
});

export function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * The Function request for the signed-in admin's form values. Every key the
 * Function pins is present: a missing key is rejected there by design, so this
 * is the one place that fills the gaps with an explicit default.
 */
export function buildBohSignupAdminRequest(input = {}) {
  const values = input.values && typeof input.values === 'object' ? input.values : {};
  const stats = { ...BOH_SIGNUP_ADMIN_DEFAULTS.stats, ...(values.stats || {}) };
  const commitment = { ...BOH_SIGNUP_ADMIN_DEFAULTS.commitment, ...(values.commitment || {}) };
  for (const field of Object.keys(stats)) {
    if (stats[field] === '' || stats[field] === undefined) stats[field] = null;
  }
  const request = {
    action: input.submissionUid ? 'update' : 'create',
    seasonId: String(input.seasonId || ''),
    scoringProfileId: String(input.scoringProfileId || ''),
    gameName: String(values.gameName || '').trim(),
    stats: {
      artifactPower: stats.artifactPower,
      buildingPower: numberOrZero(stats.buildingPower),
      dragonPower: numberOrZero(stats.dragonPower),
      heroCombatPower: numberOrZero(stats.heroCombatPower),
      level50HeroCount: numberOrZero(stats.level50HeroCount),
      readySpeedHeroes: stringList(stats.readySpeedHeroes),
      rocLevel: numberOrZero(stats.rocLevel),
      royalTechPower: stats.royalTechPower,
      t9TroopTypes: stringList(stats.t9TroopTypes),
      technologyPower: numberOrZero(stats.technologyPower),
      totalCastlePower: numberOrZero(stats.totalCastlePower),
      troopPower: numberOrZero(stats.troopPower),
      unitSpecialtyPower: numberOrZero(stats.unitSpecialtyPower),
    },
    commitment: {
      availability: String(commitment.availability || 'all'),
      contactNumber: String(commitment.contactNumber || ''),
      currentState: String(commitment.currentState || ''),
      fightingTimeIds: stringList(commitment.fightingTimeIds),
      joinReason: String(commitment.joinReason || ''),
      notes: String(commitment.notes || ''),
      preferredRole: String(commitment.preferredRole || ''),
      secondaryRole: String(commitment.secondaryRole || ''),
      vts1097Member: commitment.vts1097Member === true,
    },
  };
  // Competition #12 entries carry the BoH and Epic Showdown slots (in the
  // member's order) and the growth-board consent; the Function then accepts
  // an empty fightingTimeIds list.
  if (commitment.bohTimeSlots !== undefined || commitment.epicTimeSlots !== undefined) {
    request.commitment.bohTimeSlots = stringList(commitment.bohTimeSlots);
    request.commitment.epicTimeSlots = stringList(commitment.epicTimeSlots);
    request.commitment.publicComparisonConsent = commitment.publicComparisonConsent === true;
    // Competition #13: the hours the member can join building hits.
    if (commitment.buildingHitSlots !== undefined) {
      request.commitment.buildingHitSlots = stringList(commitment.buildingHitSlots);
    }
  }
  if (input.submissionUid) request.submissionUid = String(input.submissionUid);
  return request;
}

function numberOrZero(value) {
  if (value === null || value === undefined || value === '') return 0;
  const number = Number(value);
  return Number.isFinite(number) ? Math.trunc(number) : 0;
}

function stringList(value) {
  if (Array.isArray(value)) return value.map((entry) => String(entry).trim()).filter(Boolean);
  return String(value ?? '')
    .split(/[,;|\n]+/u)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

/** Server error codes mapped to catalogue keys the panel can show verbatim. */
export const BOH_SIGNUP_ADMIN_ERROR_KEYS = Object.freeze({
  admin_required: 'adminBohSignupErrorSession',
  app_check_required: 'adminBohSignupErrorSession',
  invalid_app_check: 'adminBohSignupErrorSession',
  invalid_auth: 'adminBohSignupErrorSession',
  invalid_request: 'adminBohSignupErrorInvalid',
  request_too_large: 'adminBohSignupErrorInvalid',
  already_exists: 'adminBohSignupErrorExists',
  not_found: 'adminBohSignupErrorMissing',
  // The list only offers Edit on hand-filed rows, so this is a stale list.
  member_owned: 'adminBohSignupErrorInvalid',
  season_not_active: 'adminBohSignupErrorSeason',
  season_not_configured: 'adminBohSignupErrorSeason',
  version_mismatch: 'adminBohSignupErrorSeason',
  unknown_version: 'adminBohSignupErrorSeason',
  origin_denied: 'adminBohSignupErrorGeneric',
  service_unavailable: 'adminBohSignupErrorGeneric',
});

export function readBohSignupAdminError(error, options = {}) {
  const t = typeof options.t === 'function' ? options.t : (key, _vars, fallback) => fallback || key;
  const code = String(error?.code || error?.error || '').trim();
  const key = BOH_SIGNUP_ADMIN_ERROR_KEYS[code];
  return key ? t(key, {}, code) : t('adminBohSignupErrorGeneric', {}, code || 'failed');
}

/* ------------------------------------------------------------------ *
 * Competition #12 slot pickers
 *
 * The manual form keeps each ordered choice in one hidden input
 * (`data-boh-list="true"`, e.g. "+20,+8") that readBohSignupFormValues()
 * already splits into an array. The toggle buttons only edit that list.
 * ------------------------------------------------------------------ */

export const BOH_SIGNUP_SLOT_CATALOGS = Object.freeze({
  'commitment.bohTimeSlots': COMPETITION_BOH_SLOTS,
  'commitment.epicTimeSlots': COMPETITION_EPIC_SLOTS,
  'commitment.buildingHitSlots': COMPETITION_BUILDING_HIT_SLOTS,
});

/** Adds `slot` at the end of the ordered list, or removes it if present. */
export function toggleOrderedSlot(list, slot, catalog = null) {
  const current = stringList(list);
  const value = String(slot || '').trim();
  if (!value || (catalog && !catalog.includes(value))) return current;
  return current.includes(value) ? current.filter((entry) => entry !== value) : [...current, value];
}

/**
 * Reflects a picker's hidden list on its buttons (pressed state and rank).
 * A `[data-boh-slot-fill]` container gets one button per catalogue slot on
 * first use, so long catalogues (the 24 building-hit hours) stay out of the
 * page markup.
 */
export function syncBohSlotPicker(picker) {
  const input = picker?.querySelector?.('input[data-boh-list="true"]');
  if (!input) return [];
  const fill = picker.querySelector('[data-boh-slot-fill]');
  if (fill && !fill.children.length) {
    fill.innerHTML = (BOH_SIGNUP_SLOT_CATALOGS[picker.dataset.bohSlotPicker] || [])
      .map(
        (slot) =>
          `<button class="dash-boh-slot" type="button" data-boh-slot="${esc(slot)}" aria-pressed="false"><span class="dash-boh-slot-rank" data-boh-slot-rank aria-hidden="true"></span><span dir="ltr">${esc(slotToGameClock(slot))}</span></button>`
      )
      .join('');
  }
  const order = stringList(input.value);
  picker.querySelectorAll('[data-boh-slot]').forEach((button) => {
    const rank = order.indexOf(button.dataset.bohSlot) + 1;
    button.setAttribute('aria-pressed', rank ? 'true' : 'false');
    const badge = button.querySelector('[data-boh-slot-rank]');
    if (badge) badge.textContent = rank ? String(rank) : '';
  });
  return order;
}

/**
 * Why a request cannot be sent yet, as a catalogue key, or '' when it can.
 * Competition entries need at least one BoH slot (Competition #13 asks no
 * Epic Showdown times); a 2026 record edited here keeps its two classic
 * fighting times instead.
 */
export function bohSignupAdminSlotProblem(request) {
  const commitment = request?.commitment || {};
  if (commitment.bohTimeSlots === undefined && commitment.epicTimeSlots === undefined) {
    return stringList(commitment.fightingTimeIds).length === 2 ? '' : 'adminBohSignupErrorSlots';
  }
  return stringList(commitment.bohTimeSlots).length ? '' : 'adminBohSignupErrorSlots';
}

function slotSummary(signup, t) {
  const commitment = signup?.commitment || {};
  // One badge per slot: the joined "14:00 › 12:00 › 20:00" string was hard to
  // read, especially in RTL cells, so each chosen time is its own chip.
  const badges = [];
  const addBadges = (key, fallbackPrefix, slots) => {
    for (const slot of stringList(slots)) {
      const clock = key === 'adminBohSignupSlotsLegacy' ? slot : slotToGameClock(slot);
      badges.push(
        `<span class="dash-boh-slot-badge">${esc(
          t(key, { slots: clock }, `${fallbackPrefix} ${clock}`)
        )}</span>`
      );
    }
  };
  addBadges('adminBohSignupSlotsBoh', 'BoH', commitment.bohTimeSlots);
  addBadges('adminBohSignupSlotsEpic', 'Epic', commitment.epicTimeSlots);
  if (!badges.length && !stringList(commitment.buildingHitSlots).length) {
    addBadges('adminBohSignupSlotsLegacy', 'Classic', commitment.fightingTimeIds);
  }
  const chips = badges.length ? `<div class="dash-boh-slot-chips">${badges.join('')}</div>` : '';
  return chips + buildingHitStrip(commitment.buildingHitSlots, t);
}

/**
 * Building-hit hours as one 24-cell strip (00 … 23 game time) instead of up
 * to 24 chips: a member who picked most of the day stays one line tall.
 */
function buildingHitStrip(slots, t) {
  const chosen = new Set(stringList(slots));
  if (!chosen.size) return '';
  const clocks = COMPETITION_BUILDING_HIT_SLOTS.filter((slot) => chosen.has(slot)).map((slot) =>
    slotToGameClock(slot)
  );
  const label = t(
    'adminBohSignupHitsHours',
    { count: clocks.length },
    `Building hits · ${clocks.length} h`
  );
  const cells = COMPETITION_BUILDING_HIT_SLOTS.map((slot) => {
    const clock = slotToGameClock(slot);
    const on = chosen.has(slot);
    return `<span class="dash-boh-hour${on ? ' is-on' : ''}" title="${esc(clock)}">${esc(
      clock.slice(0, 2)
    )}</span>`;
  }).join('');
  return `<div class="dash-boh-hits" role="img" aria-label="${esc(
    `${label}: ${clocks.join(', ')}`
  )}"><span class="dash-boh-hits-label">${esc(label)}</span><span class="dash-boh-hours">${cells}</span></div>`;
}

const POWER_PARTS = Object.freeze([
  ['troopPower', 'adminBohSignupPowerTroop', 'Troops'],
  ['heroCombatPower', 'adminBohSignupPowerHero', 'Heroes'],
  ['technologyPower', 'adminBohSignupPowerTech', 'Tech'],
  ['buildingPower', 'adminBohSignupPowerBuilding', 'Buildings'],
  ['dragonPower', 'adminBohSignupPowerDragon', 'Dragon'],
  ['unitSpecialtyPower', 'adminBohSignupPowerSpecialty', 'Specialty'],
]);

/** 1234567890 → "1.23B", 412345678 → "412.3M": the game's own shorthand. */
export function compactPower(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return '';
  const units = [
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
  ];
  for (const [size, suffix] of units) {
    if (number >= size) {
      const scaled = number / size;
      const digits = scaled >= 100 ? 1 : 2;
      return `${Number(scaled.toFixed(digits))}${suffix}`;
    }
  }
  return String(Math.round(number));
}

function signupStats(signup) {
  return signup?.confirmedStats || signup?.stats || null;
}

function totalPowerOf(signup) {
  const value = Number(signupStats(signup)?.totalCastlePower);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function powerCell(signup, t) {
  const stats = signupStats(signup) || {};
  const total = compactPower(stats.totalCastlePower);
  if (!total) {
    return `<span class="dash-boh-power-missing">${esc(
      t('adminBohSignupPowerMissing', {}, 'No powers yet')
    )}</span>`;
  }
  const parts = POWER_PARTS.map(([field, key, fallback]) => {
    const value = compactPower(stats[field]);
    if (!value) return '';
    return `<span class="dash-boh-power-part"><span>${esc(t(key, {}, fallback))}</span><b>${esc(
      value
    )}</b></span>`;
  }).join('');
  return `<div class="dash-boh-power"><strong class="dash-boh-power-total" title="${esc(
    Number(stats.totalCastlePower).toLocaleString('en-US')
  )}">${esc(total)}</strong>${parts ? `<div class="dash-boh-power-parts">${parts}</div>` : ''}</div>`;
}

/** One line over the table: how many signed up and how strong the field is. */
function signupSummary(signups, t) {
  const powers = signups.map(totalPowerOf).filter(Boolean);
  const average = powers.length
    ? compactPower(powers.reduce((sum, value) => sum + value, 0) / powers.length)
    : '—';
  const publicCount = signups.filter(
    (signup) => signup?.commitment?.publicComparisonConsent === true
  ).length;
  const vars = { count: signups.length, average, public: publicCount };
  return `<p class="dash-boh-signup-summary">${esc(
    t(
      'adminBohSignupSummaryLine',
      vars,
      `${signups.length} signups · average power ${average} · ${publicCount} on the public board`
    )
  )}</p>`;
}

/**
 * Whether the dead-troop reminder applies: the current competition's
 * template may not ask for dead troops at all (Competition #13 does not), and
 * then a missing value is expected rather than something to chase.
 */
export function bohSignupAsksDeadTroops(seasonId) {
  if (seasonId && seasonId === CURRENT_COMPETITION.seasonId) {
    return signupFormat(CURRENT_COMPETITION.signupFormat).deadTroops === true;
  }
  return true;
}

function consentBadge(signup, t) {
  const consent = signup?.commitment?.publicComparisonConsent;
  if (typeof consent !== 'boolean') return '—';
  return consent
    ? `<span class="dash-boh-consent is-public">${esc(
        t('adminBohSignupConsentYes', {}, 'Public board')
      )}</span>`
    : `<span class="dash-boh-consent">${esc(t('adminBohSignupConsentNo', {}, 'Private'))}</span>`;
}

/* ------------------------------------------------------------------ *
 * Pure renderers
 * ------------------------------------------------------------------ */

export function renderBohSignupProfileOptions(selectedId) {
  const selected = getBohScoringProfile(selectedId).id;
  return BOH_SCORING_PROFILES.map((profile) => {
    const label = `${profile.label} (v${profile.version})`;
    return `<option value="${esc(profile.id)}"${profile.id === selected ? ' selected' : ''}>${esc(
      label
    )}</option>`;
  }).join('');
}

export function renderBohSignupRows(signups, t, { superadmin = false, deadTroops = true } = {}) {
  if (!Array.isArray(signups) || !signups.length) {
    return `<div class="dash-empty">${esc(
      t('adminBohSignupListEmpty', {}, 'No signups yet in this season.')
    )}</div>`;
  }
  // Strongest first, so leadership reads the field the way teams are built;
  // signups without powers keep their stored order at the end.
  const ordered = signups
    .map((signup, index) => ({ signup, index }))
    .sort((a, b) => totalPowerOf(b.signup) - totalPowerOf(a.signup) || a.index - b.index)
    .map(({ signup }) => signup);
  const rows = ordered
    .map((signup) => {
      const name = esc(signup.gameName || signup.submissionUid);
      // Who added the row, not how the numbers got in: a member who typed the
      // form also has entryMethod 'manual'. The admin Function stamps updatedBy
      // with the admin's uid while uid stays the member/name id, so only rows
      // whose writer is someone else are leadership's own.
      const byLeadership =
        signup.adminEntry?.memberOwned !== true &&
        Boolean(signup.updatedBy) &&
        signup.updatedBy !== signup.uid;
      // A comparison needs the dead-troop component when the template asks
      // for it: member editors that were left untouched save an all-zero map,
      // hand-filed rows save none at all, and both understate the player.
      const deadPower = deadTroopPowerFromCounts(signupStats(signup)?.deadTroopCounts);
      const missingDead = deadTroops && (deadPower === null || deadPower <= 0);
      const level = Number(signupStats(signup)?.rocLevel);
      const meta = [
        Number.isFinite(level) && level > 0
          ? t('adminBohSignupLevel', { level }, `Lv ${level}`)
          : '',
        byLeadership
          ? t('adminBohSignupManualChip', {}, 'Added by leadership')
          : t('adminBohSignupMemberChip', {}, 'Member form'),
        t(
          'adminBohSignupRevisionShort',
          { revision: signup.revision ?? '' },
          `Rev. ${signup.revision ?? ''}`
        ),
      ].filter(Boolean);
      const slots = slotSummary(signup, t);
      return `<tr>
        <th scope="row" class="dash-boh-player-cell"><span class="dash-boh-player-name">${name}</span><span class="dash-boh-player-meta">${esc(
          meta.join(' · ')
        )}</span>${
          missingDead
            ? `<span class="dash-boh-dead-missing">${esc(
                t('adminBohSignupDeadMissing', {}, 'No dead values')
              )}</span>`
            : ''
        }</th>
        <td class="dash-boh-power-cell">${powerCell(signup, t)}</td>
        <td class="dash-boh-slots-cell">${slots || '—'}</td>
        <td>${consentBadge(signup, t)}</td>
        <td class="dash-boh-actions-cell"><button class="dash-btn" type="button" data-boh-signup-power="${esc(
          signup.submissionUid
        )}">${esc(t('adminBohSignupSubmitPower', {}, 'Submit powers / screenshot'))}</button>${
          // A member's own signup carries fields the admin form cannot show, so
          // only rows leadership added by hand can be edited from here.
          byLeadership
            ? `<button class="dash-btn" type="button" data-boh-signup-edit="${esc(
                signup.submissionUid
              )}">${esc(t('adminBohSignupEdit', {}, 'Edit'))}</button>`
            : ''
        }${
          // Deleting a sign-up is superadmin-only in the rules; a plain admin
          // gets no button rather than a refused click.
          superadmin
            ? `<button class="dash-btn dash-btn-danger" type="button" data-boh-signup-delete="${esc(
                signup.submissionUid
              )}">${esc(t('adminBohSignupDelete', {}, 'Delete'))}</button>`
            : ''
        }</td>
      </tr>`;
    })
    .join('');
  return `${signupSummary(signups, t)}<div class="dash-table-wrap"><table class="dash-table dash-boh-signup-table">
    <thead><tr>
      <th scope="col">${esc(t('adminBohSignupGameName', {}, 'Game name'))}</th>
      <th scope="col">${esc(t('adminBohSignupPowerColumn', {}, 'Power'))}</th>
      <th scope="col">${esc(t('adminBohSignupSlotsColumn', {}, 'Times (game time)'))}</th>
      <th scope="col">${esc(t('adminBohSignupConsentColumn', {}, 'Growth board'))}</th>
      <th scope="col">${esc(t('adminBohSignupActions', {}, 'Actions'))}</th>
    </tr></thead>
    <tbody>${rows}</tbody>
  </table></div>`;
}

/**
 * One admin form, two modes. `submissionUid` switches it to an edit of that
 * stored document; without one the save creates a new signup.
 */
export function createBohSignupAdminView(options = {}) {
  const t = typeof options.t === 'function' ? options.t : (key, _vars, fallback) => fallback || key;
  const state = { signups: [], season: '', config: null, target: '', superadmin: false };

  function fillForm(root, signup) {
    const form = root.querySelector('#dashBohSignupForm');
    if (!form) return;
    // Start from a clean form so an edit never inherits the previous row's
    // choices: writeBohSignupFormValues() only touches fields the signup has.
    form.reset?.();
    form.querySelectorAll('input[data-boh-list="true"]').forEach((input) => {
      input.value = '';
    });
    writeBohSignupFormValues(form, signup || {});
    form.querySelectorAll('[data-boh-slot-picker]').forEach((picker) => syncBohSlotPicker(picker));
    const target = root.querySelector('#dashBohSignupTarget');
    if (target) target.value = signup?.submissionUid || '';
    const cancel = root.querySelector('#dashBohSignupCancelEdit');
    if (cancel) cancel.hidden = !signup;
    const submit = root.querySelector('#dashBohSignupSubmitLabel');
    if (submit) {
      submit.textContent = signup
        ? t('adminBohSignupSaveUpdate', {}, 'Save changes')
        : t('adminBohSignupSave', {}, 'Save signup');
    }
    state.target = signup?.submissionUid || '';
  }

  function renderConfig(root, snapshot) {
    const config = snapshot.config || {};
    state.config = config;
    state.season = snapshot.season || config.activeSeason || '';
    const seasonInput = root.querySelector('#dashBohSignupSeasonInput');
    if (seasonInput && document.activeElement !== seasonInput) {
      seasonInput.value = state.season;
    }
    const profileSelect = root.querySelector('#dashBohSignupProfileSelect');
    if (profileSelect) {
      profileSelect.innerHTML = renderBohSignupProfileOptions(
        config.scoringProfileId || state.season
      );
    }
    const openInput = root.querySelector('#dashBohSignupOpenInput');
    if (openInput) openInput.checked = config.open === true;
    const boardInput = root.querySelector('#dashBohSignupGrowthBoardInput');
    if (boardInput) boardInput.checked = isGrowthBoardVisible(config);
    const grantInput = root.querySelector('#dashBohSignupGrantInput');
    if (grantInput && document.activeElement !== grantInput) {
      grantInput.value = String(config.grantDurationMinutes || 720);
    }
    const summary = root.querySelector('#dashBohSignupsSeason');
    if (summary) {
      summary.textContent = state.season
        ? t(
            'adminBohSignupSeasonSummary',
            {
              season: state.season,
              version: getBohScoringProfile(config.scoringProfileId).label,
            },
            `Season ${state.season} · ${getBohScoringProfile(config.scoringProfileId).label}`
          )
        : t('adminBohSignupNoSeason', {}, 'No active season is configured yet.');
    }
  }

  function render(root, snapshot = {}) {
    state.signups = Array.isArray(snapshot.signups) ? snapshot.signups : [];
    state.superadmin = snapshot.superadmin === true;
    renderConfig(root, snapshot);
    const list = root.querySelector('#dashBohSignupsList');
    if (list) {
      list.innerHTML = renderBohSignupRows(state.signups, t, {
        superadmin: state.superadmin,
        deadTroops: bohSignupAsksDeadTroops(state.season),
      });
      let toolbar = root.querySelector('[data-boh-signup-exports]');
      if (!toolbar) {
        toolbar = document.createElement('section');
        toolbar.dataset.bohSignupExports = 'true';
        toolbar.innerHTML =
          '<p>Private leadership exports include every signup and stored field, final uploads and team results. Keep downloaded files private.</p><button type="button" class="dash-btn" data-signup-export="json">Export all signups JSON</button> <button type="button" class="dash-btn" data-signup-export="csv">Export all signups CSV</button><p role="status" data-signup-export-status></p>';
        list.before(toolbar);
        toolbar.querySelectorAll('[data-signup-export]').forEach((button) =>
          button.addEventListener('click', async () => {
            button.disabled = true;
            const status = toolbar.querySelector('[data-signup-export-status]');
            status.textContent = 'Reading complete cloud records…';
            try {
              const [{ loadVtsScoreSnapshot }, { downloadVtsScoreAudit }] = await Promise.all([
                import('./vts-score-store.js'),
                import('./vts-score-audit.js'),
              ]);
              const data = await loadVtsScoreSnapshot(state.season);
              const audit = downloadVtsScoreAudit(data, button.dataset.signupExport);
              status.textContent = `Downloaded ${audit.counts.signups} signups and ${audit.counts.issues} cross-check items.`;
            } catch (error) {
              status.textContent = `Export failed: ${error.message}`;
            } finally {
              button.disabled = false;
            }
          })
        );
      }
    }
  }

  /** Reads the form and returns the Function request for the current mode. */
  function collectRequest(root) {
    const form = root.querySelector('#dashBohSignupForm');
    const values = readBohSignupFormValues(form || root);
    const commitment = values.commitment || {};
    // A 2026 record edited here has no slots: send its classic fighting times
    // alone so the Function keeps the stored shape.
    if (
      !stringList(commitment.bohTimeSlots).length &&
      !stringList(commitment.epicTimeSlots).length &&
      !stringList(commitment.buildingHitSlots).length &&
      stringList(commitment.fightingTimeIds).length === 2
    ) {
      delete commitment.bohTimeSlots;
      delete commitment.epicTimeSlots;
      delete commitment.buildingHitSlots;
      delete commitment.publicComparisonConsent;
    }
    const target = root.querySelector('#dashBohSignupTarget')?.value || '';
    const profileSelect = root.querySelector('#dashBohSignupProfileSelect');
    const profileId = profileSelect?.value || state.config?.scoringProfileId || '';
    return buildBohSignupAdminRequest({
      values,
      seasonId: state.season,
      scoringProfileId: profileId,
      submissionUid: target || '',
    });
  }

  function readSeasonConfig(root) {
    return {
      activeSeason: String(root.querySelector('#dashBohSignupSeasonInput')?.value || '').trim(),
      scoringProfileId: String(
        root.querySelector('#dashBohSignupProfileSelect')?.value || ''
      ).trim(),
      open: root.querySelector('#dashBohSignupOpenInput')?.checked === true,
      grantDurationMinutes: Number(root.querySelector('#dashBohSignupGrantInput')?.value || 720),
    };
  }

  return Object.freeze({ render, fillForm, collectRequest, readSeasonConfig, state });
}

/**
 * Deletes one sign-up and its final upload in a single atomic batch. The
 * rules admit a superadmin to both deletes, so this is a direct client write;
 * the dashboard asks for confirmation first. One batch means a partial failure
 * cannot leave a sign-up behind without its upload: either both go or neither.
 */
export async function deleteBohSignup({ seasonId, submissionUid }, context) {
  const season = String(seasonId || '').trim();
  const uid = String(submissionUid || '').trim();
  if (!BOH_SIGNUP_SEASON_PATTERN.test(season) || !uid) {
    const error = new Error('A season and sign-up are required.');
    error.code = 'invalid_signup_delete';
    throw error;
  }
  const { firestore, db } = context;
  const { doc, writeBatch } = firestore;
  const batch = writeBatch(db);
  batch.delete(doc(db, `boh_allstar/${season}/submissions/${uid}`));
  batch.delete(doc(db, `boh_allstar/${season}/raceScores/${uid}`));
  await batch.commit();
}

export class BohSignupSeasonError extends Error {
  constructor(field) {
    super(`Invalid season setting: ${field}`);
    this.name = 'BohSignupSeasonError';
    this.code = 'invalid_season_setting';
    this.field = field;
  }
}

/**
 * Client write of the season document. `validAllStarBohConfig()` pins four
 * keys plus the optional `acceptNewSignups` flag, so this writes exactly those
 * four keys — and validates them here first, because a rules denial only tells
 * the operator "permission denied". `acceptNewSignups` is set by the
 * syncCompetitionPhase Function from the Competition #12 schedule; this write
 * carries the stored value forward (read fresh when the context can read) so
 * saving the season form never reopens sign-ups the schedule has closed.
 */
export async function saveBohSignupSeasonConfig(config, context) {
  const season = String(config.activeSeason || '').trim();
  if (!BOH_SIGNUP_SEASON_PATTERN.test(season)) throw new BohSignupSeasonError('activeSeason');
  const scoringProfileId = String(config.scoringProfileId || '').trim();
  if (!BOH_SIGNUP_PROFILE_IDS.includes(scoringProfileId)) {
    throw new BohSignupSeasonError('scoringProfileId');
  }
  const grantDurationMinutes = Math.trunc(Number(config.grantDurationMinutes));
  if (
    !Number.isInteger(grantDurationMinutes) ||
    grantDurationMinutes < 5 ||
    grantDurationMinutes > 10080
  ) {
    throw new BohSignupSeasonError('grantDurationMinutes');
  }
  const { firestore, db } = context;
  const { doc, getDoc, setDoc } = firestore;
  const payload = {
    activeSeason: season,
    scoringProfileId,
    open: config.open === true,
    grantDurationMinutes,
  };
  let acceptNewSignups = config.acceptNewSignups;
  let phaseSyncPausedUntil = config.phaseSyncPausedUntil;
  let growthBoardVisible = config.growthBoardVisible;
  if (typeof getDoc === 'function') {
    const stored = await getDoc(doc(db, BOH_SIGNUP_CONFIG_PATH));
    const data = stored?.exists?.() ? stored.data() : null;
    acceptNewSignups = data?.acceptNewSignups;
    phaseSyncPausedUntil = data?.phaseSyncPausedUntil;
    growthBoardVisible = data?.growthBoardVisible;
  }
  if (typeof acceptNewSignups === 'boolean') payload.acceptNewSignups = acceptNewSignups;
  // The growth-board switch has its own control; a season save keeps it.
  if (typeof growthBoardVisible === 'boolean') payload.growthBoardVisible = growthBoardVisible;
  // A manual pause of the phase sync (set in the console) must survive a save of
  // this form, or saving would silently hand control back to the schedule.
  if (typeof phaseSyncPausedUntil === 'string') payload.phaseSyncPausedUntil = phaseSyncPausedUntil;
  await setDoc(doc(db, BOH_SIGNUP_CONFIG_PATH), payload);
  return payload;
}

/**
 * Shows or hides the Competition growth board on the member page. Any admin
 * may flip it (the rules only reserve the season and scoring version for
 * superadmins); a merge write leaves every other season key untouched. The
 * vtsScore Function reads the same flag and stops serving the board while it
 * is false, so hiding it is not just cosmetic.
 */
export async function saveGrowthBoardVisibility(visible, context) {
  const { firestore, db } = context;
  const payload = { growthBoardVisible: visible === true };
  await firestore.setDoc(firestore.doc(db, BOH_SIGNUP_CONFIG_PATH), payload, { merge: true });
  return payload;
}

/** An absent flag reads as visible, so existing seasons keep their board. */
export function isGrowthBoardVisible(config) {
  return config?.growthBoardVisible !== false;
}

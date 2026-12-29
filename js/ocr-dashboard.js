import {
  loadRoster,
  showRosterModal,
  loadRosterSnapshots,
  takeRosterSnapshot,
  deleteRosterSnapshot,
  loadAllianceList,
  loadRosterAuth,
  rosterLogin,
  rosterLogout,
  setRosterStatus,
  setRosterAlliance,
  toggleBulkCheck,
  toggleBulkSelectAll,
  applyBulkStatus,
  applyBulkAlliance,
  exportRosterCSV,
  copyRosterNames,
  showRosterSnapshotModal,
  configureAlliances,
  renderRoster,
  loadBannerRecords,
  showBannerForm,
  deleteBannerRecord,
  renderBanners,
  hashCode,
  loadDutyRecords,
  showDutyPasteForm,
  processDutyImages,
  editDutyRecord,
  deleteDutyRecord,
  renderDutyRecords,
  loadContributionRecords,
  loadExGuildContributions,
  loadPlayerRegistry,
  showContributionPasteForm,
  showExGuildPasteForm,
  processContributionImages,
  runBohMatchOcr,
  editContributionRecord,
  deleteContributionRecord,
  setContributionReward,
  setContributionPrimary,
  exportContributionRecords,
  renderContributions,
  renderAccountLinks,
  deleteExGuildEntry,
  clearExGuildData,
  setExGuildMatch,
  openDutyListExport,
} from './ocr-roster.js';

import {
  render,
  showModal,
  closeModal,
  buildPlayerSummary,
  canonicalAggregationName,
  animateAnalyticsCards,
  bindAdminTablePager,
  renderAdminTablePager,
  resolveAdminTablePage,
} from './ocr-render.js';
import { processFiles, normalizeStructureTarget, fmtDate, displayGameTime } from './ocr-engine.js';
import { translations } from './translations.js';
import { mountBulkSelect } from './admin-bulk-select.js';
import {
  ACTIVE_EDEN_WORKSPACE,
  ACTIVE_EDEN_WORKSPACE_ID,
  EDEN_WORKSPACE_COLLECTION_PATH,
  edenWorkspaceFirestorePath,
  edenWorkspacePublicUrl,
  edenWorkspaceMutationError,
  edenWorkspaceStorageKey,
  getEdenWorkspace,
  listEdenWorkspaces,
  parseEdenWorkspaceRecord,
  setActiveAdminWorkspaceId,
} from './eden-workspaces.js';
import {
  EDEN_SNAPSHOT_COLLECTION_KEYS,
  EDEN_SNAPSHOT_DOC_KEYS,
  SEASON_REGISTRY_PATH,
  activeEdenSeason,
  buildEdenSnapshotRecallPlan,
  edenRecallDashboardWrite,
  edenSnapshotRecallKeyNeedsAuthorStamp,
  edenSnapshotRecallKeyNeedsTimestamp,
  endEdenSeason,
  findEdenSeason,
  nextEdenSeasonId,
  normalizeSeasonRegistry,
  parseEdenSnapshotJson,
  planEdenSnapshotRecallWrites,
  renameEdenSeason,
  reviveEdenSnapshotTimestamps,
  adoptEdenSeason,
  adoptableEdenWorkspace,
} from './eden-seasons.js';
import {
  createSeasonDraft,
  publishSeason,
  readSeasonPreview,
  parseManagementVotesCsv,
} from './admin-season-release.js';
import { BACKUP_COVERAGE, snapshotValuesEqual } from './admin-backup.js';
import '../css/admin-command-center.css';
const ACTIVE_EDEN_WORKSPACE_DEFAULT_SEASON = ACTIVE_EDEN_WORKSPACE.defaultSeason;

// The archived Eden X1 workspace refuses every mutation: writes log a warning,
// surface a sync failure, and the caller aborts. Reads and exports stay open.
//
// The resolved workspace view is passed through so the guard sees the archive
// an admin recorded in the cloud, not just the shipped default. Without it an
// ended season still looked writable in the tab that changed it.
function blockEdenArchiveWrite(action = 'write') {
  const err = edenWorkspaceMutationError(ACTIVE_EDEN_WORKSPACE_ID, currentEdenWorkspaceView());
  if (!err) return false;
  console.warn(err.message, action);
  log(`${err.message} Blocked: ${action}.`, 'warn');
  showCloudSyncFailure(err, `${ACTIVE_EDEN_WORKSPACE.label} is read-only`);
  return true;
}
import { formatLocaleDate, formatLocaleNumber, resolveRuntimeLocale } from './locale-format.js';
import {
  fromEdenVoteDatetimeLocal,
  isEdenVoteDeadlineExpired,
  normalizeEdenVoteClosesAt,
  toEdenVoteDatetimeLocal,
} from './eden-vote-deadline.js';
import {
  CONDUCT_BULK_MAX_ROWS,
  R5_ADJUSTMENT_CATEGORIES,
  R5_ADJUSTMENT_CATEGORY_KEYS,
  R5_ADJUSTMENTS_LOCAL_KEY,
  createR5Adjustment,
  createLocalR5Adjustment,
  defaultR5PointsForCategory,
  deleteR5Adjustment,
  deleteLocalR5Adjustment,
  filterR5Adjustments,
  loadR5Adjustments,
  loadLocalR5Adjustments,
  normalizeR5Adjustment,
  parseConductBulkText,
  resolveR5PlayerIdentity,
  updateR5Adjustment,
  updateLocalR5Adjustment,
} from './ocr-adjustments.js';
import { createVtsScoreAdminView } from './vts-score-admin-view.js';
import { loadCompetitionGrowthSnapshot, loadVtsScoreSnapshot } from './vts-score-store.js';
import {
  BOH_SIGNUP_ADMIN_ENDPOINT,
  BOH_SIGNUP_CONFIG_PATH,
  BOH_SIGNUP_SEASON_PATTERN,
  BOH_SIGNUP_SLOT_CATALOGS,
  bohSignupAdminSlotProblem,
  createBohSignupAdminView,
  deleteBohSignup,
  readBohSignupAdminError,
  saveBohSignupSeasonConfig,
  saveGrowthBoardVisibility,
  syncBohSlotPicker,
  toggleOrderedSlot,
} from './boh-signup-admin.js';
import { COMPETITION_SCHEDULE_DOC_PATH } from './competition-schedule.js';
import {
  buildCompetitionSeasonStart,
  createCompetitionScheduleAdminView,
  describeCompetitionScheduleError,
  saveCompetitionSchedule,
} from './competition-schedule-admin.js';
import {
  BOH_MATCH_FIXTURES,
  BOH_MATCH_TEAMS,
  getBohMatchFixture,
  bohMatchEntriesFromOcr,
  bohMatchEntriesFromText,
  deleteBohMatchResult,
  deleteLocalBohMatchResult,
  loadBohMatchResults,
  loadLocalBohMatchResults,
  normalizeBohMatchEntries,
  saveBohMatchResult,
  saveLocalBohMatchResult,
  summarizeBohMatchResults,
  unratedBohMatchEntries,
} from './boh-match-results.js';
import {
  conductSuggestionToAdjustment,
  createConductSuggestion,
  createLocalConductSuggestion,
  deleteConductSuggestion,
  deleteLocalConductSuggestion,
  loadConductSuggestions,
  loadLocalConductSuggestions,
  CONDUCT_SUGGESTION_REVIEW_PAGE_SIZE,
  normalizeConductSuggestionReviewFilter,
  normalizeConductSuggestionStatus,
  selectConductSuggestionsForReview,
  reviewConductSuggestion,
  reviewLocalConductSuggestion,
  summarizeConductSuggestions,
} from './ocr-conduct-suggestions.js';
import {
  EDEN_X1_CONTRIBUTION_RANKING_MODES,
  DEFAULT_DUTY_POINT_WEIGHTS,
  DEFAULT_CONTRIBUTION_WEIGHT,
  DEFAULT_FORM_POINT_WEIGHT,
  DUTY_ACCOUNT_CLASSES,
  DUTY_ACTIVITIES,
  buildWeightedContributionRows,
  dutyEntryAccountLink,
  dutyEntryScoredNames,
  normalizeDutyPointWeights,
  normalizeContributionWeight,
  normalizeFormPointWeight,
  getWeightedContributionRecordLabel,
  normalizeEdenX1ContributionRankingMode,
  sanitizePublicR5Adjustments,
} from './contribution-weighting.js';
import {
  DEFAULT_REWARD_SETTINGS,
  REWARD_QUOTA_KEYS,
  normalizeRewardSettings,
} from './eden-reward-settings.js';
import { csvFooterCellLines, getExportBranding } from './export-branding.js';
import {
  ADMIN_EXPORT_COLUMNS,
  buildAdminAllDataRows as buildAdminAllDataRowsFromData,
  buildAttackDebugCsv,
  buildDutyDebugCsv,
  csvLine,
  describeAdminExportCoverage,
  roundWeightedCsvRow,
  rowsToCsv,
  withCsvFooter,
} from './admin-export-model.js';
import {
  compactPlayerIdentity,
  resolveCanonicalPlayerIdentity,
  stripGuildTagsFromPlayerName,
} from './ocr-name-normalizer.js';
import {
  PLAYER_REGISTRY_KEY,
  normalizePlayerRegistry,
  readStoredPlayerRegistry,
  writeStoredPlayerRegistry,
} from './player-registry.js';
// Cached superadmin claim, refreshed by refreshSuperAdminSurfaces(). UI gating
// only — the rules and the callable are the real boundary.
let dashSuperAdmin = null;
import {
  applyDashboardAttackMutation,
  dashboardAttackFingerprint,
  mergeDashboardOcrAttacks,
} from './dashboard-attack-mutations.js';
import {
  normalizeEdenVoteRedirects,
  resolveEdenVoteCandidateWithRedirects,
} from './eden-vote-candidates.js';
import { getPublicVtsPlayerProfile } from './vts-public-players.js';
import {
  classifyRemoteSnapshot,
  conductAdjustmentFingerprint,
  createAdminEditGuard,
  createRevisionWriteQueue,
  normalizeSyncRevision,
} from './admin-sync-guard.js';
import { hasUsableDashboardCache } from './dashboard-cache-policy.js';
import {
  clearAdminLogView,
  flushAdminLogPersistence,
  formatAdminLogMessage,
  getAdminLogViewCutoff,
  listAdminLogEntries,
  resetAdminLogView,
  subscribeAdminLogStore,
} from './admin-log-store.js';
import { createAdminLogSync } from './admin-log-sync.js';
// --- Serverless OCR Dashboard ---
let firebaseApiPromise = null;
let firestoreApiPromise = null;
let allianceViewModulePromise = null;
let allianceViewMountPromise = null;
let allianceViewController = null;
let allianceViewSettingsLoaded = false;
let allianceViewVoteSettingsUnsubscribe = null;
let allianceViewContributionFrame = 0;
let localAllianceViewFirestoreContext = null;
const allianceViewContributionSubscribers = new Set();
let throneBuffsModulePromise = null;
const STALE_ASSET_RECOVERY_KEY = 'vts_admin_stale_asset_recovery_v1';
// Throne Buffs is a standing program: its history key is deliberately global,
// never scoped to the Eden season workspace, so a season rollover cannot
// move or clear the assignment history.
const THRONE_BUFFS_HISTORY_LOCAL_KEY = 'vtsThroneBuffsHistory';

function isDynamicImportLoadFailure(err) {
  const message = String(err?.message || err?.reason?.message || err || '');
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload/i.test(
    message
  );
}

let staleAssetRecoveryAttempted = false;

async function recoverFromStaleAssetGraph(reason) {
  if (!isDynamicImportLoadFailure(reason)) return false;

  // In-memory guard first: if sessionStorage is unavailable (e.g. blocked
  // storage), the storage guard below can never engage and reloads would loop.
  if (staleAssetRecoveryAttempted) return false;
  staleAssetRecoveryAttempted = true;

  try {
    if (sessionStorage.getItem(STALE_ASSET_RECOVERY_KEY) === '1') return false;
    sessionStorage.setItem(STALE_ASSET_RECOVERY_KEY, '1');
  } catch {}

  try {
    setLoginError(dashT('adminLoading'));
  } catch {}

  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((registration) => registration.unregister()));
    }
  } catch (err) {
    console.warn('[assets] stale admin asset cleanup failed:', err);
  }

  console.warn('[assets] refreshing admin after stale asset graph:', reason);
  window.location.reload();
  return true;
}

function loadFirebaseApi() {
  if (!firebaseApiPromise) {
    firebaseApiPromise = import('./firebase.js').catch((err) => {
      firebaseApiPromise = null;
      recoverFromStaleAssetGraph(err);
      throw err;
    });
  }
  return firebaseApiPromise;
}

function loadFirestoreApi() {
  if (!firestoreApiPromise) {
    firestoreApiPromise = import('./firebase-sdk.js')
      .then(({ importFirestore }) => importFirestore())
      .catch((err) => {
        firestoreApiPromise = null;
        recoverFromStaleAssetGraph(err);
        throw err;
      });
  }
  return firestoreApiPromise;
}
import {
  STORAGE_KEY,
  ROSTER_KEY,
  ROSTER_SNAPSHOTS_KEY,
  BANNER_KEY,
  DUTY_LIST_KEY,
  CONTRIBUTION_KEY,
  EX_GUILD_CONTRIBUTION_KEY,
  FS_PATH,
  FS_ROSTER_PATH,
  ALLIANCE_KEY,
  LOG_KEY,
  state,
  $id,
  esc,
  log,
  appendLogEntry,
  restoreLogs,
  findBestMatch,
  resolvePlayerNameForAttack,
  checkOcrService,
  ocrVisionRequest,
  describeOcrRequestError,
  getOcrRetryDelayMs,
  isRetryableOcrRequestError,
  formatDatasetStructureLabel,
  getDatasetStructureTarget,
  isNameOnlyStructure,
  trimRosterSnapshots,
  sanitizeForFirestore,
  getSupportedOcrImageFiles,
  describeRejectedOcrImageFiles,
  readOcrImageDataUrl,
  cleanDutyRawName,
  resolveDutyPlayerName,
  getDutyOperatorNote,
} from './ocr-shared.js';

// --- Mutable State (initialized locally, synced to `state` for cross-module sharing) ---
state.dashData = null;
state.searchQ = '';
state.attackSearchQ = '';
state.rosterNames = [];
state.rosterSnapshots = [];
state.bannerRecords = [];
state.dutyRecords = [];
state.contributionRecords = [];
state.exGuildContributions = [];
state.playerRegistry = readStoredPlayerRegistry();
state.r5Adjustments = [];
state.r5Season = '';
state.alliancePublicConductAdjustments = [];
state.alliancePublicConductSnapshotLoaded = false;
state.edenX1Votes = [];
state.edenX1VoteHistory = [];
state.edenX1VoteSettings = null;
// Weights the scoring uses for duty. Null until loaded; the scorer falls back
// to its own defaults, so a failed load scores rather than scoring nothing.
state.dutyPointWeights = null;
state.includeDemolitionPoints = true;
// Whole-score multipliers, tuned in the same panel. 1 leaves the arithmetic
// exactly as it was before they existed.
state.contributionWeight = DEFAULT_CONTRIBUTION_WEIGHT;
state.formPointWeight = DEFAULT_FORM_POINT_WEIGHT;
// Reward distribution rules for this season, in the same superadmin-only
// family. Defaults until loaded, so the tables always have a distribution.
state.rewardSettings = normalizeRewardSettings(null);
let dutyPointWeightsVersion = 0;
let edenX1VoteSettingsVersion = 0;
let edenX1VoteSettingsSaveQueue = Promise.resolve();
state.r5EditingId = '';
state.conductSuggestions = [];
state.bohMatchEntries = [];
state.bohMatchResults = [];
state.vtsScoreSnapshot = null;
// Eden 2027 signups: the config document plus the season's submission rows.
state.bohSignupsSnapshot = null;
state.sortCol = 'adjustedTotal';
state.sortDir = 'desc';
state.structureFilterKey = '';
state.cloudSyncConfigured = false;
state.cloudAdminReady = false;
state.cloudSyncStatus = null;
state.cloudSyncStatusDetail = '';
state.adminUser = null;
state.adminIsAdmin = false;

const DASHBOARD_CLOUD_SAVE_DEBOUNCE_MS = 1200;
const DASHBOARD_CLOUD_RETRY_QUEUE_KEY = edenWorkspaceStorageKey(
  'vts_dashboard_cloud_retry_queue',
  ACTIVE_EDEN_WORKSPACE_ID
);
const DASHBOARD_CLOUD_RETRY_LIMIT = 6;
const ADMIN_LOCAL_TEST_KEY = 'vts_admin_local_test_auth';
const DASHBOARD_CLOUD_BOOT_TIMEOUT_MS = (() => {
  let override =
    typeof globalThis !== 'undefined'
      ? Number(globalThis.VTS_DASHBOARD_CLOUD_BOOT_TIMEOUT_MS)
      : NaN;
  if (!Number.isFinite(override) && typeof localStorage !== 'undefined') {
    try {
      override = Number(localStorage.getItem('vts_dashboard_cloud_boot_timeout_ms'));
    } catch (e) {}
  }
  return Number.isFinite(override) && override > 0 ? override : 6500;
})();
const DASHBOARD_CLOUD_WRITE_TIMEOUT_MS = (() => {
  let override =
    typeof globalThis !== 'undefined'
      ? Number(globalThis.VTS_DASHBOARD_CLOUD_WRITE_TIMEOUT_MS)
      : NaN;
  if (!Number.isFinite(override) && typeof localStorage !== 'undefined') {
    try {
      override = Number(localStorage.getItem('vts_dashboard_cloud_write_timeout_ms'));
    } catch (e) {}
  }
  return Number.isFinite(override) && override > 0 ? override : 20000;
})();
const DASHBOARD_CLOUD_RETRY_FLUSH_DELAY_MS = 2500;
// Vote records are season records: they follow the active Eden workspace.
// eden-x1 keeps the historical eden_x1_* paths (read-only archive), eden-x2
// writes to dedicated eden_x2_* collections.
const EDEN_X1_VOTES_COLLECTION_PATH = edenWorkspaceFirestorePath(ACTIVE_EDEN_WORKSPACE_ID, 'votes');
const EDEN_X1_VOTE_HISTORY_COLLECTION_PATH = edenWorkspaceFirestorePath(
  ACTIVE_EDEN_WORKSPACE_ID,
  'voteHistory'
);
const EDEN_X1_VOTE_SETTINGS_DOC_PATH = edenWorkspaceFirestorePath(
  ACTIVE_EDEN_WORKSPACE_ID,
  'voteSettings'
);
const DUTY_POINT_WEIGHTS_DOC_PATH = edenWorkspaceFirestorePath(
  ACTIVE_EDEN_WORKSPACE_ID,
  'dutyPointWeights'
);
const DUTY_POINT_WEIGHTS_LOCAL_KEY = edenWorkspaceStorageKey(
  'vts_duty_point_weights',
  ACTIVE_EDEN_WORKSPACE_ID
);
const REWARD_SETTINGS_DOC_PATH = edenWorkspaceFirestorePath(
  ACTIVE_EDEN_WORKSPACE_ID,
  'rewardSettings'
);
const REWARD_SETTINGS_LOCAL_KEY = edenWorkspaceStorageKey(
  'vts_reward_settings',
  ACTIVE_EDEN_WORKSPACE_ID
);

const EDEN_X1_PUBLIC_VOTE_RESULTS_DOC_PATH = edenWorkspaceFirestorePath(
  ACTIVE_EDEN_WORKSPACE_ID,
  'publicVoteResults'
);
const EDEN_X1_VOTE_SETTINGS_LOCAL_KEY = edenWorkspaceStorageKey(
  'vts_eden_x1_vote_admin_settings',
  ACTIVE_EDEN_WORKSPACE_ID
);
const R5_ADJUSTMENT_SEASON_LOCAL_KEY = edenWorkspaceStorageKey(
  'vts_r5_adjustment_season',
  ACTIVE_EDEN_WORKSPACE_ID
);
const EDEN_X1_TEAM_VOTE_CATEGORY = 'team_players';
let dashboardCloudSaveTimer = null;
let dashboardCloudSaveInFlight = false;
let dashboardCloudSavePendingData = null;
let dashboardCloudSavePendingBaseRevision = null;
let dashboardCloudSavePendingVersion = 0;
let dashboardCloudSaveWaiters = [];
let dashboardCloudRetryFlushTimer = null;
let dashboardCloudRetryFlushInFlight = false;
let dashboardRenderFrame = 0;
let dashboardLocalCacheJson = '';

function readDashboardCloudRetryQueue() {
  try {
    const parsed = JSON.parse(localStorage.getItem(DASHBOARD_CLOUD_RETRY_QUEUE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((entry) => entry?.payload) : [];
  } catch {
    return [];
  }
}

function writeDashboardCloudRetryQueue(queue) {
  try {
    const next = (Array.isArray(queue) ? queue : []).slice(-DASHBOARD_CLOUD_RETRY_LIMIT);
    if (next.length) localStorage.setItem(DASHBOARD_CLOUD_RETRY_QUEUE_KEY, JSON.stringify(next));
    else localStorage.removeItem(DASHBOARD_CLOUD_RETRY_QUEUE_KEY);
  } catch (err) {
    console.warn('Could not persist dashboard cloud retry queue', err);
  }
}

function queueDashboardCloudRetry(kind, payload, reason = '', baseRevision = null) {
  if (!payload || typeof payload !== 'object') return;
  const queue = readDashboardCloudRetryQueue().filter((entry) => entry?.kind !== kind);
  const entry = {
    kind,
    payload,
    reason: String(reason || '').slice(0, 300),
    queuedAt: new Date().toISOString(),
  };
  if (Number.isInteger(baseRevision) && baseRevision >= 0) {
    entry.baseRevision = baseRevision;
  }
  queue.push(entry);
  writeDashboardCloudRetryQueue(queue);
  setCloudSyncStatus('local', dashT('adminCloudRetryPending'));
  if (shouldAutoFlushDashboardCloudRetry(reason)) scheduleDashboardCloudRetryFlush();
}

function shouldAutoFlushDashboardCloudRetry(reason = '') {
  if (state.adminIsAdmin !== true || state.cloudSyncConfigured === false) return false;
  return !isDashboardPermissionErrorText(reason);
}

function scheduleDashboardCloudRetryFlush(delayMs = DASHBOARD_CLOUD_RETRY_FLUSH_DELAY_MS) {
  if (dashboardCloudRetryFlushTimer || dashboardCloudRetryFlushInFlight) return;
  const schedule =
    typeof window !== 'undefined' && window.setTimeout ? window.setTimeout : setTimeout;
  dashboardCloudRetryFlushTimer = schedule(async () => {
    dashboardCloudRetryFlushTimer = null;
    if (!readDashboardCloudRetryQueue().length) return;
    dashboardCloudRetryFlushInFlight = true;
    try {
      await flushDashboardCloudRetryQueue();
    } finally {
      dashboardCloudRetryFlushInFlight = false;
    }
  }, delayMs);
}

function withDashboardCloudTimeout(promise, timeoutMs, label) {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) return promise;
  let timer = null;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error(`${label} timed out`);
      err.name = 'DashboardCloudTimeoutError';
      err.code = 'dashboard-cloud-timeout';
      reject(err);
    }, timeoutMs);
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function isDashboardCloudTimeout(err) {
  return err?.code === 'dashboard-cloud-timeout' || err?.name === 'DashboardCloudTimeoutError';
}

function getDashboardErrorText(err) {
  if (!err) return '';
  if (typeof err === 'string') return err;
  return `${err?.name || ''} ${err?.code || ''} ${err?.message || err || ''} ${err?.stack || ''}`;
}

function isDashboardPermissionErrorText(text) {
  return /permission-denied|permission|insufficient|admin/i.test(text);
}

function isFirestoreInternalWatchAssertion(err) {
  const text = getDashboardErrorText(err);
  return /FIRESTORE\s*\([^)]*\):\s*(?:INTERNAL\s+)?ASSERTION FAILED:\s*Unexpected state|Unexpected state\s*\(ID:\s*(?:ca9|b815)\)/i.test(
    text
  );
}

function isRecoverableDashboardCloudError(err) {
  if (isDashboardCloudTimeout(err)) return true;
  const text = getDashboardErrorText(err);
  if (isDashboardPermissionErrorText(text)) return false;
  return (
    /network|fetch|offline|unavailable|connection|closed|proxy|timeout|ERR_/i.test(text) ||
    isFirestoreInternalWatchAssertion(err)
  );
}

function handleDashboardFirestoreBackgroundError(event) {
  const err = event?.reason || event?.error || event?.message || event;
  if (!isFirestoreInternalWatchAssertion(err)) return;
  state._cloudInitPromise = null;
  if (typeof event?.preventDefault === 'function') event.preventDefault();
  if (state.cloudSyncStatus !== 'error') {
    setCloudSyncStatus('local', dashT('adminCloudLocalCache'));
  }
  console.warn(
    'Firestore background listener failed after cloud fallback; continuing with local dashboard cache.',
    err?.message || err
  );
}

let dashboardFirestoreErrorGuardInstalled = false;
function installDashboardFirestoreErrorGuard() {
  if (
    dashboardFirestoreErrorGuardInstalled ||
    typeof window === 'undefined' ||
    typeof window.addEventListener !== 'function'
  ) {
    return;
  }
  dashboardFirestoreErrorGuardInstalled = true;
  window.addEventListener('error', handleDashboardFirestoreBackgroundError);
  window.addEventListener('unhandledrejection', handleDashboardFirestoreBackgroundError);
}

function showDashboardCloudFallback(err, label = 'Cloud sync') {
  if (isRecoverableDashboardCloudError(err)) {
    state._cloudInitPromise = null;
    const message = dashT('adminCloudLocalCache');
    setCloudSyncStatus('local', message);
    logDashboardEvent('adminCloudLocalCache', 'warn', {}, { source: 'cloud' });
    return message;
  }
  return showCloudSyncFailure(err, `${label} failed`);
}

async function runDashboardCloudTaskWithTimeout(
  label,
  task,
  timeoutMs = DASHBOARD_CLOUD_BOOT_TIMEOUT_MS,
  options = {}
) {
  const operation = Promise.resolve().then(task);
  try {
    return await withDashboardCloudTimeout(operation, timeoutMs, label);
  } catch (err) {
    if (options.optional === true && isRecoverableDashboardCloudError(err)) {
      operation
        .then(() => logDashboardEvent('adminCloudSynced', 'info', {}, { source: 'cloud' }))
        .catch(() => {});
      logDashboardEvent('adminCloudSyncing', 'warn', {}, { source: 'cloud' });
      return null;
    }
    showDashboardCloudFallback(err, label);
    return null;
  }
}

installDashboardFirestoreErrorGuard();

function writeDashboardLocalCache(data) {
  try {
    const json = JSON.stringify(data);
    if (json === dashboardLocalCacheJson) return;
    localStorage.setItem(STORAGE_KEY, json);
    dashboardLocalCacheJson = json;
  } catch (e) {}
}

const AUXILIARY_RECORD_CACHES = [
  ['bannerRecords', BANNER_KEY],
  ['dutyRecords', DUTY_LIST_KEY],
  ['contributionRecords', CONTRIBUTION_KEY],
  ['exGuildContributions', EX_GUILD_CONTRIBUTION_KEY],
];
const DASHBOARD_CLOUD_FIELD_KEYS = new Set([
  'updatedAtMs',
  'syncRevision',
  'last_updated',
  'total_attacks',
  'attacks',
  'players_summary',
  'bannerRecords',
  'dutyRecords',
  'contributionRecords',
  'exGuildContributions',
  'playerRegistry',
  'r5Season',
  'publicConductAdjustments',
]);

function writeAuxiliaryLocalCaches() {
  try {
    AUXILIARY_RECORD_CACHES.forEach(([field, key]) => {
      localStorage.setItem(key, JSON.stringify(Array.isArray(state[field]) ? state[field] : []));
    });
    const registry = normalizePlayerRegistry(state.playerRegistry || readStoredPlayerRegistry());
    if (registry.players.length)
      localStorage.setItem(PLAYER_REGISTRY_KEY, JSON.stringify(registry));
  } catch (e) {}
}

function hydrateAuxiliaryRecordsFromDashboardData(data) {
  if (!data || typeof data !== 'object') return false;
  let changed = false;
  AUXILIARY_RECORD_CACHES.forEach(([field]) => {
    if (Array.isArray(data[field])) {
      state[field] = data[field];
      changed = true;
    }
  });
  if (data.playerRegistry && typeof data.playerRegistry === 'object') {
    state.playerRegistry = writeStoredPlayerRegistry(data.playerRegistry);
    changed = true;
  }
  const cloudSeason = String(data.r5Season || '').trim();
  if (cloudSeason) {
    state.r5Season = cloudSeason;
    changed = true;
  }
  if (Array.isArray(data.publicConductAdjustments)) {
    state.alliancePublicConductAdjustments = data.publicConductAdjustments;
    state.alliancePublicConductSnapshotLoaded = true;
    changed = true;
  }
  if (changed) writeAuxiliaryLocalCaches();
  if (changed) publishAllianceViewContributionModel();
  return changed;
}

function attachAuxiliaryRecords(data) {
  const base =
    data && typeof data === 'object'
      ? { ...data }
      : { last_updated: fmtDate(new Date()), total_attacks: 0, attacks: [], players_summary: [] };
  AUXILIARY_RECORD_CACHES.forEach(([field]) => {
    const records = Array.isArray(state[field]) ? state[field] : [];
    if (records.length || Array.isArray(base[field])) base[field] = records;
  });
  const registry = normalizePlayerRegistry(state.playerRegistry || readStoredPlayerRegistry());
  if (registry.players.length || base.playerRegistry) base.playerRegistry = registry;
  const r5Season = state.r5Season || getDashboardR5SeasonKey();
  base.r5Season = r5Season;
  base.publicConductAdjustments = sanitizePublicR5Adjustments(state.r5Adjustments, r5Season);
  return base;
}

function pruneDashboardCloudData(data) {
  if (!data || typeof data !== 'object') return data;
  return Object.fromEntries(
    Object.entries(data).filter(([key]) => DASHBOARD_CLOUD_FIELD_KEYS.has(key))
  );
}

function activeDashboardSubtabName() {
  return (
    document.querySelector('#ocrDashboardRoot .dash-subtab-btn.dash-subtab-active')?.dataset
      ?.subtab || 'dashboard'
  );
}

function renderDashboardSubtab(name = activeDashboardSubtabName()) {
  if (name === 'dashboard' || name === 'analytics') {
    render();
    if (name === 'analytics') animateAnalyticsCards();
    return;
  }
  if (name === 'roster') renderRoster();
  if (name === 'banners') renderBanners();
  if (name === 'banners' || name === 'pathers' || name === 'speedTiles' || name === 'shieldWall')
    renderDutyRecords();
  if (name === 'contributions') renderContributions();
  if (name === 'accounts') renderAccountLinks();
  if (name === 'allianceView') void ensureAllianceViewMountedOrUpdated();
  if (name === 'allStarBoh') renderBohMatchPanel();
  if (name === 'bohSignups') renderBohSignupsPanel();
  if (name === 'vtsScore') renderVtsScorePanel();
  if (name === 'throneBuffs') void ensureThroneBuffsMounted();
  if (name === 'combos') void ensureCombosMounted();
  if (name === 'userRoles') void ensureUserRolesMounted();
  if (name === 'complaints') void ensureComplaintsMounted();
  if (name === 'seasonLifecycle') void refreshEdenSeasonLifecyclePanel();
  if (name === 'operations') void ensureOperationsMounted();
  if (name === 'edenVotes') renderEdenX1VoteAdmin();
  if (name === 'conduct') renderConductAdjustments();
  if (name === 'conductSuggest') renderConductSuggestPanel();
}

let operationsController = null;
async function ensureOperationsMounted() {
  const mount = $id('dashOperationsRoot');
  if (!mount) return;
  try {
    const db = await ensureCloudSyncReady();
    if (!db) throw new Error(dashT('adminCloudLocalCache'));
    const { renderAdminOperations } = await import('./admin-operations.js');
    operationsController?.destroy();
    operationsController = renderAdminOperations(mount, {
      db,
      firestore: await loadFirestoreApi(),
      isSuperAdmin: dashSuperAdmin === true,
      uid: state.adminUser?.uid || '',
    });
  } catch (err) {
    mount.textContent = err.message;
  }
}

function bindAdminCommandCenter() {
  const role = $id('dashOperatorRole');
  if (role) role.textContent = dashSuperAdmin === true ? 'Super Admin' : 'Admin';
  const root = $id('ocrDashboardRoot');
  if (!root || root.dataset.commandBound) return;
  root.dataset.commandBound = '1';
  root.addEventListener('click', async (event) => {
    const quickTool = event.target.closest('[data-quick-tool]')?.dataset.quickTool;
    if (quickTool) {
      switchDashSubtab(quickTool, { focus: true });
      return;
    }
    const action = event.target.closest('[data-admin-action]')?.dataset.adminAction;
    if (!action) return;
    if (action === 'uploads') switchDashSubtab('uploadStructures', { focus: true });
    if (action === 'season' || action === 'recovery') {
      seasonPanelFocusTarget =
        action === 'recovery' ? 'dashSeasonRecoveryCard' : 'dashSeasonStartCard';
      switchDashSubtab('seasonLifecycle', { focus: true });
    }
    if (action === 'operations') switchDashSubtab('operations', { focus: true });
    if (action === 'preview') {
      // Open from the click itself so the browser does not block the new tab
      // after asynchronous cloud reads. The content remains same-origin.
      const target = window.open('about:blank', '_blank');
      try {
        if (!target) throw new Error('Allow this site to open the preview tab.');
        if (ACTIVE_EDEN_WORKSPACE.legacy) {
          target.location.replace(
            new URL(edenWorkspacePublicUrl(ACTIVE_EDEN_WORKSPACE_ID), window.location.href).href
          );
          return;
        }
        const db = await ensureCloudSyncReady();
        if (!db) throw new Error(dashT('adminCloudLocalCache'));
        const projection = await readSeasonPreview({
          db,
          firestore: await loadFirestoreApi(),
          uid: state.adminUser.uid,
          workspaceId: ACTIVE_EDEN_WORKSPACE_ID,
        });
        target.sessionStorage.setItem(
          `vts_eden_admin_preview__${ACTIVE_EDEN_WORKSPACE_ID}`,
          JSON.stringify(projection)
        );
        const url = new URL(edenWorkspacePublicUrl(ACTIVE_EDEN_WORKSPACE_ID), window.location.href);
        url.searchParams.set('preview', '1');
        target.location.replace(url.href);
      } catch (err) {
        target?.close();
        window.showToast?.(err.message, 'error', 9000);
      }
    }
  });
}

let userRolesModulePromise = null;

/**
 * Reveals the Users & Roles tab only for a superadmin. This is presentation:
 * the setUserRole callable re-checks the caller's claim server-side and
 * firestore.rules gate the audit trail independently, so hiding the button is
 * a courtesy, never the boundary.
 */
async function refreshSuperAdminSurfaces() {
  let superadmin = false;
  try {
    // The local test bypass already stands in for the admin claim on
    // localhost; it stands in for superadmin too, so the specs exercise the
    // same code path a real superadmin takes. isLocalAdminTestBypass() is
    // hostname-locked, so this cannot apply in production.
    if (isLocalAdminTestBypass()) return applySuperAdminSurfaces(true);
    const { isSuperAdminAuthUser } = await import('./firebase.js');
    superadmin = await isSuperAdminAuthUser();
  } catch {
    // Treat an unreadable claim as "not a superadmin": failing closed keeps a
    // transient auth error from exposing the surface.
    superadmin = false;
  }
  return applySuperAdminSurfaces(superadmin);
}

function applySuperAdminSurfaces(superadmin) {
  const changed = dashSuperAdmin !== superadmin;
  dashSuperAdmin = superadmin;
  const roleBadge = document.getElementById('dashOperatorRole');
  if (roleBadge) roleBadge.textContent = superadmin ? 'Super Admin' : 'Admin';
  document.querySelectorAll('[data-requires-superadmin]').forEach((element) => {
    element.hidden = !superadmin;
  });
  // Restricted tabs reflect the claim; shared alliance tools stay available
  // to ordinary Admins, including throne assignments.
  SUPERADMIN_DASH_SUBTABS.forEach((name) => {
    document.querySelectorAll(`[data-subtab="${name}"]`).forEach((btn) => {
      btn.disabled = !superadmin;
      btn.title = superadmin ? '' : dashT('adminRolesSuperadminRequired');
    });
  });
  document.querySelectorAll('[data-subtab-scope="global"]').forEach((nav) => {
    nav.hidden = !superadmin && !nav.querySelector('[data-subtab="throneBuffs"]');
  });
  // A rendered signups list carries its own superadmin-only Delete buttons, so
  // it re-renders when the claim lands or changes.
  if (changed && state.bohSignupsSnapshot) {
    const root = $id('dashBohSignupsRoot');
    if (root) renderBohSignupsSnapshot(root, state.bohSignupsSnapshot);
  }
  syncAdminToolNavigation();
  return superadmin;
}

/**
 * Candidate accounts come from users/{uid} profiles, which only exist once
 * someone has signed in. Roles themselves are never read from there — a
 * profile document is member-writable, so treating it as authority would be an
 * escalation path. The claim is the only source of truth.
 */
async function loadRoleCandidates() {
  const { callListUserRoles } = await import('./firebase.js');
  const members = [];
  let pageToken;
  do {
    const page = await callListUserRoles({ pageToken });
    members.push(...page.members);
    pageToken = page.nextPageToken || undefined;
  } while (pageToken);
  return members.sort(
    (a, b) => a.displayName.localeCompare(b.displayName) || a.uid.localeCompare(b.uid)
  );
}

async function ensureUserRolesMounted() {
  if (!(await refreshSuperAdminSurfaces())) return;
  if (!userRolesModulePromise) {
    userRolesModulePromise = Promise.all([
      import('./admin-roles-controller.js'),
      import('../css/admin-roles.css'),
    ])
      .then(([module]) => module)
      .catch((error) => {
        userRolesModulePromise = null;
        void recoverFromStaleAssetGraph(error);
        throw error;
      });
  }
  try {
    const module = await userRolesModulePromise;
    const mount = $id('dashUserRolesRoot');
    if (!mount) return;
    const { callSetUserRole, currentAuthUid } = await import('./firebase.js');
    module.renderRolesController(mount, {
      currentUid: currentAuthUid(),
      listMembers: loadRoleCandidates,
      setUserRole: callSetUserRole,
      t: dashT,
    });
  } catch (error) {
    console.error('USER ROLES LOAD ERROR:', error);
    const mount = $id('dashUserRolesRoot');
    if (mount) {
      mount.innerHTML = `<div class="dash-empty" role="alert">${esc(
        dashT('adminRolesLoadFailed')
      )}</div>`;
    }
  }
}

let complaintsModulePromise = null;

const COMPLAINTS_COLLECTION = 'complaints';
// The inbox is bounded on purpose: a superadmin reviewing month-old filings
// does not need an unbounded read, and the reviewed filter runs in the panel.
const COMPLAINTS_PAGE_LIMIT = 100;

/**
 * Reads the newest filings. Both the read and the review write are gated on the
 * superadmin claim by firestore.rules, so a non-superadmin reaching this code
 * would still be refused by the server.
 */
async function loadComplaintRecords() {
  const { collection, getDocs, limit, orderBy, query } = await loadFirestoreApi();
  const db = await ensureCloudSyncReady();
  if (!db) return [];
  const snap = await getDocs(
    query(
      collection(db, COMPLAINTS_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(COMPLAINTS_PAGE_LIMIT)
    )
  );
  return snap.docs.map((entry) => {
    const data = entry.data() || {};
    const createdAtMs = data.createdAt?.toMillis?.();
    return {
      id: entry.id,
      category: String(data.category || 'other').slice(0, 40),
      description: String(data.description || '').slice(0, 4000),
      images: Array.isArray(data.images)
        ? data.images.filter((value) => typeof value === 'string').slice(0, 3)
        : [],
      anonymous: data.anonymous === true,
      // An anonymous filing carries no name by rule; the empty string is the
      // honest value here rather than a placeholder that could be mistaken
      // for a real author.
      submittedByName:
        typeof data.submittedByName === 'string' ? data.submittedByName.slice(0, 80) : '',
      reviewed: data.reviewed === true,
      createdAtMs: typeof createdAtMs === 'number' ? createdAtMs : 0,
    };
  });
}

async function reviewComplaintRecord(id, reviewed) {
  const { doc, updateDoc, serverTimestamp } = await loadFirestoreApi();
  const db = await ensureCloudSyncReady();
  if (!db) throw new Error('complaint review unavailable');
  const { currentAuthUid } = await import('./firebase.js');
  // The rules pin reviewedBy to the caller and allow only these three fields,
  // so this is the complete shape the write may carry.
  await updateDoc(doc(db, COMPLAINTS_COLLECTION, String(id)), {
    reviewed: reviewed === true,
    reviewedAt: serverTimestamp(),
    reviewedBy: currentAuthUid(),
  });
}

/**
 * Screenshots live in Cloud Storage under a path only a superadmin may read.
 * They are fetched as blobs with the superadmin's own credentials and shown
 * through local object URLs: a download URL would carry a token that opens the
 * image for anyone it is pasted to, bypassing the superadmin-only rule.
 */
async function resolveComplaintImageUrl(storagePath) {
  const path = String(storagePath || '');
  if (!path) return '';
  const { importFirebaseStorage } = await import('./firebase-sdk.js');
  const db = await ensureCloudSyncReady();
  if (!db) throw new Error('complaint image unavailable');
  const { getStorage, ref, getBlob } = await importFirebaseStorage();
  const blob = await getBlob(ref(getStorage(db.app), path));
  return URL.createObjectURL(blob);
}

/**
 * Superadmin purge: spam and personal data must be removable. The screenshots
 * go first, so a failure leaves the record (and its paths) for a retry rather
 * than orphaned images nobody can find.
 */
async function deleteComplaintRecord(id, imagePaths = []) {
  const db = await ensureCloudSyncReady();
  if (!db) throw new Error('complaint delete unavailable');
  const paths = (Array.isArray(imagePaths) ? imagePaths : []).filter(
    (path) => typeof path === 'string' && path.startsWith('complaints/')
  );
  if (paths.length) {
    const { importFirebaseStorage } = await import('./firebase-sdk.js');
    const { getStorage, ref, deleteObject } = await importFirebaseStorage();
    const storage = getStorage(db.app);
    for (const path of paths) {
      try {
        await deleteObject(ref(storage, path));
      } catch (error) {
        if (error?.code !== 'storage/object-not-found') throw error;
      }
    }
  }
  const { doc, deleteDoc } = await loadFirestoreApi();
  await deleteDoc(doc(db, COMPLAINTS_COLLECTION, String(id)));
}

async function ensureComplaintsMounted() {
  if (!(await refreshSuperAdminSurfaces())) return;
  if (!complaintsModulePromise) {
    complaintsModulePromise = Promise.all([
      import('./admin-complaints.js'),
      import('../css/admin-complaints.css'),
    ])
      .then(([module]) => module)
      .catch((error) => {
        complaintsModulePromise = null;
        void recoverFromStaleAssetGraph(error);
        throw error;
      });
  }
  try {
    const module = await complaintsModulePromise;
    const mount = $id('dashComplaintsRoot');
    if (!mount) return;
    module.renderComplaintsController(mount, {
      listComplaints: loadComplaintRecords,
      reviewComplaint: reviewComplaintRecord,
      deleteComplaint: deleteComplaintRecord,
      resolveImageUrl: resolveComplaintImageUrl,
      formatDate: (ms) =>
        formatLocaleDate(new Date(ms), getDashboardLang(), {
          dateStyle: 'short',
          timeStyle: 'short',
        }),
      t: dashT,
    });
  } catch (error) {
    console.error('COMPLAINTS LOAD ERROR:', error);
    const mount = $id('dashComplaintsRoot');
    if (mount) {
      mount.innerHTML = `<div class="dash-empty" role="alert">${esc(
        isFirestorePermissionDenied(error)
          ? describeCloudSyncError(error)
          : dashT('adminComplaintsLoadFailed')
      )}</div>`;
    }
  }
}

function loadThroneBuffsHistory() {
  try {
    const raw = localStorage.getItem(THRONE_BUFFS_HISTORY_LOCAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('THRONE BUFFS HISTORY LOAD ERROR:', error);
    return [];
  }
}

function saveThroneBuffsHistory(record) {
  const history = loadThroneBuffsHistory();
  const index = history.findIndex((item) => item?.weekKey === record.weekKey);
  if (index >= 0) history[index] = record;
  else history.push(record);
  try {
    localStorage.setItem(THRONE_BUFFS_HISTORY_LOCAL_KEY, JSON.stringify(history));
  } catch (error) {
    console.warn('THRONE BUFFS HISTORY SAVE ERROR:', error);
  }
}

let combosModulePromise = null;

/**
 * Mounts the Combos tab on first visit. The tab runs the same planner interface as
 * the local tool (npm run combos:plan) against the shipped database, so it needs
 * nothing from Firestore; the planner stylesheet loads with it.
 */
async function ensureCombosMounted() {
  if (!combosModulePromise) {
    combosModulePromise = Promise.all([
      import('./admin-combos.js'),
      import('../css/admin-combos.css'),
      import('../css/combos-planner.css'),
    ])
      .then(([module]) => module)
      .catch((error) => {
        combosModulePromise = null;
        void recoverFromStaleAssetGraph(error);
        throw error;
      });
  }
  try {
    const module = await combosModulePromise;
    const mount = $id('dashCombosRoot');
    if (mount) module.renderCombos(mount);
  } catch (error) {
    console.error('COMBOS TAB LOAD ERROR:', error);
    const mount = $id('dashCombosRoot');
    if (mount) {
      mount.innerHTML = `<div class="dash-empty" role="alert">${esc(
        'Could not load the combos tool. Reload the page and try again.'
      )}</div>`;
    }
  }
}

async function ensureThroneBuffsMounted() {
  const mount = $id('dashThroneRoot');
  if (!mount) return;
  if (!mount.firstElementChild)
    mount.innerHTML = `<p class="dash-empty" role="status">${esc(dashT('adminLoading'))}</p>`;
  if (!throneBuffsModulePromise) {
    throneBuffsModulePromise = Promise.all([
      import('./admin-throne-buffs.js'),
      import('../css/admin-throne-buffs.css'),
    ])
      .then(([module]) => module)
      .catch((error) => {
        throneBuffsModulePromise = null;
        void recoverFromStaleAssetGraph(error);
        throw error;
      });
  }
  try {
    const module = await throneBuffsModulePromise;
    // The Throne Buffs UI reads its strings through the dashboard's own
    // translator, so publish it once for the module's embedded t() helper.
    window.dashT = dashT;
    const db = await ensureCloudSyncReady();
    if (!db) throw new Error('Cloud access is required to share throne assignments.');
    const firestore = await loadFirestoreApi();
    const { loadThroneHistory, saveThroneWeek } = await import('./throne-buffs-cloud.js');
    const cloudHistory = await loadThroneHistory({ db, firestore });
    const revisions = new Map(cloudHistory.map((record) => [record.weekKey, record.syncRevision]));
    const history = [
      ...cloudHistory,
      ...loadThroneBuffsHistory().filter((record) => !revisions.has(record.weekKey)),
    ];
    module.renderThroneBuffs(mount, {
      history,
      rosterMembers: Array.isArray(state.rosterNames)
        ? state.rosterNames.map((name) => ({ name }))
        : [],
      onSave: async (record) => {
        const saved = await saveThroneWeek({
          db,
          firestore,
          uid: state.adminUser.uid,
          record,
          expectedRevision: revisions.get(record.weekKey) || 0,
        });
        revisions.set(record.weekKey, saved.syncRevision);
        saveThroneBuffsHistory(saved);
        return saved;
      },
    });
  } catch (error) {
    console.error('THRONE BUFFS LOAD ERROR:', error);
    const mount = $id('dashThroneRoot');
    if (mount) {
      mount.innerHTML = `<div class="dash-empty" role="alert">${esc(
        `Throne assignments could not load. ${error?.message || 'Check the connection and reopen this panel.'}`
      )}</div>`;
    }
  }
}

const CONDUCT_CATEGORY_I18N_KEYS = {
  banner_help: 'adminConductCategoryBannerHelp',
  connected_road: 'adminConductCategoryConnectedRoad',
  extra_effort: 'adminConductCategoryExtraEffort',
  merit_other: 'adminConductCategoryMeritOther',
  path_block: 'adminConductCategoryPathBlock',
  toxicity: 'adminConductCategoryToxicity',
  ignored_coordination: 'adminConductCategoryIgnoredCoordination',
  penalty_other: 'adminConductCategoryPenaltyOther',
  forfeit_premium: 'adminConductCategoryForfeitPremium',
  grant_premium: 'adminConductCategoryGrantPremium',
};

const CONDUCT_MANUAL_PLAYER_VALUE = '__manual_conduct_player__';

function getDashboardR5SeasonKey() {
  try {
    const saved = localStorage.getItem(R5_ADJUSTMENT_SEASON_LOCAL_KEY);
    if (saved) return saved;
  } catch (e) {}
  return ACTIVE_EDEN_WORKSPACE_DEFAULT_SEASON || `season-${new Date().getUTCFullYear()}`;
}

state.r5Season = state.r5Season || getDashboardR5SeasonKey();

function canonicalEdenVoterKey(voterName, storedVoterKey = '') {
  const rawVoterKey = String(storedVoterKey || '').trim();
  const cleanVoterName = stripGuildTagsFromPlayerName(voterName);
  const publicProfile =
    getPublicVtsPlayerProfile(voterName) ||
    getPublicVtsPlayerProfile(cleanVoterName) ||
    getPublicVtsPlayerProfile(rawVoterKey);
  const identitySource = String(publicProfile?.name || cleanVoterName || rawVoterKey).trim();
  try {
    return resolveCanonicalPlayerIdentity(identitySource).playerKey || rawVoterKey;
  } catch {
    return rawVoterKey || compactPlayerIdentity(voterName);
  }
}

function normalizeEdenX1VoteRecord(record = {}) {
  const voterName = String(record.voterName || '').trim();
  const voterKey = canonicalEdenVoterKey(voterName, record.voterKey);
  const rawCandidateNames = Array.isArray(record.candidateNames)
    ? record.candidateNames
    : [record.candidateName, record.candidateName2, record.candidateName3, record.candidateName4];
  const rawCandidateKeys = Array.isArray(record.candidateKeys)
    ? record.candidateKeys
    : [record.candidateKey, record.candidateKey2, record.candidateKey3, record.candidateKey4];
  const candidates = rawCandidateNames
    .map((name, index) => {
      const candidateName = String(name || '').trim();
      const candidateKey = String(
        rawCandidateKeys[index] || compactPlayerIdentity(candidateName)
      ).trim();
      return { candidateKey, candidateName };
    })
    .filter((candidate) => candidate.candidateName && candidate.candidateKey)
    .slice(0, 4);
  const candidateNames = candidates.map((candidate) => candidate.candidateName);
  const candidateKeys = candidates.map((candidate) => candidate.candidateKey);
  return {
    id: String(record.id || '').trim(),
    season: String(record.season || '').trim(),
    category: String(record.category || '').trim(),
    voterKey,
    voterName,
    candidateKey: candidateKeys[0] || '',
    candidateName: candidateNames[0] || '',
    candidateKeys,
    candidateNames,
    candidates,
    voterAuthUid: String(record.voterAuthUid || '').trim(),
    updatedAt: record.updatedAt || '',
  };
}

function edenVoteUpdatedAtMs(record) {
  const raw = record?.updatedAt || record?.createdAt;
  if (typeof raw?.toMillis === 'function') return raw.toMillis();
  if (typeof raw?.toDate === 'function') return raw.toDate().getTime();
  return Date.parse(raw || '') || 0;
}

function edenX1VoteCanonicalId(vote) {
  return `${vote?.season || ''}__${vote?.category || EDEN_X1_TEAM_VOTE_CATEGORY}__${vote?.voterKey || ''}`;
}

function shouldReplaceEdenX1Vote(current, next) {
  const currentTime = edenVoteUpdatedAtMs(current);
  const nextTime = edenVoteUpdatedAtMs(next);
  if (nextTime !== currentTime) return nextTime > currentTime;
  return next.id === edenX1VoteCanonicalId(next) && current.id !== edenX1VoteCanonicalId(current);
}

function dedupeEdenX1Votes(votes = []) {
  const latestByVoter = new Map();
  votes.map(normalizeEdenX1VoteRecord).forEach((vote) => {
    const key = `${vote.season}|${vote.category}|${vote.voterKey}`;
    if (!vote.season || !vote.category || !vote.voterKey) return;
    const current = latestByVoter.get(key);
    if (!current || shouldReplaceEdenX1Vote(current, vote)) latestByVoter.set(key, vote);
  });
  return [...latestByVoter.values()];
}

function edenVoteUpdatedAtLabel(record) {
  const raw = record?.updatedAt || record?.createdAt;
  const date =
    typeof raw?.toDate === 'function'
      ? raw.toDate()
      : typeof raw === 'string'
        ? new Date(raw)
        : null;
  if (!date || Number.isNaN(date.getTime())) return 'pending';
  return formatLocaleDate(date, getDashboardLang(), {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function currentEdenVoteSeason() {
  return state.r5Season || getDashboardR5SeasonKey();
}

function defaultEdenX1VoteSettings() {
  return {
    season: currentEdenVoteSeason(),
    votingOpen: true,
    allowEditing: true,
    showMemberResults: false,
    showManagementResults: false,
    showPublicResults: false,
    showVoterNames: false,
    contributionRankingMode: EDEN_X1_CONTRIBUTION_RANKING_MODES.EXTENDED,
    closesAt: '',
  };
}

function normalizeEdenX1VoteSettings(settings = {}) {
  const defaults = defaultEdenX1VoteSettings();
  // One switch published both result sets until 16.5.1. It stays the fallback
  // for the two that replaced it, so a stored document keeps meaning what it
  // meant, and it is still written as the conservative aggregate for any reader
  // that only knows the old field.
  const legacyPublished = settings.showPublicResults === true;
  const readToggle = (key) => (key in settings ? settings[key] === true : legacyPublished);
  const showMemberResults = readToggle('showMemberResults');
  const showManagementResults = readToggle('showManagementResults');
  return {
    ...defaults,
    season: String(settings.season || defaults.season),
    votingOpen: settings.votingOpen !== false,
    allowEditing: settings.allowEditing !== false,
    showMemberResults,
    showManagementResults,
    showMemberVoteCounts: settings.showMemberVoteCounts !== false,
    showManagementVoteCounts: settings.showManagementVoteCounts !== false,
    showPublicResults: showMemberResults && showManagementResults,
    showVoterNames: settings.showVoterNames === true,
    contributionRankingMode: normalizeEdenX1ContributionRankingMode(
      settings.contributionRankingMode
    ),
    closesAt: normalizeEdenVoteClosesAt(settings.closesAt),
    // Stored only while there is something to store: settings are written as a
    // whole document, so leaving the field out is also how the last redirect
    // is removed.
    ...withEdenVoteRedirects(settings.candidateRedirects),
  };
}

function withEdenVoteRedirects(value) {
  const redirects = normalizeEdenVoteRedirects(value);
  return Object.keys(redirects).length ? { candidateRedirects: redirects } : {};
}

function activeEdenVoteRedirects(settings = state.edenX1VoteSettings) {
  return normalizeEdenVoteRedirects(settings?.candidateRedirects);
}

function hasEdenX1VoteSeasonMismatch(settings = {}) {
  const settingsSeason = String(settings?.season || '').trim();
  const currentSeason = String(currentEdenVoteSeason() || '').trim();
  return Boolean(settingsSeason && currentSeason && settingsSeason !== currentSeason);
}

function formatEdenX1VoteDeadlineDate(closesAt) {
  const normalized = normalizeEdenVoteClosesAt(closesAt);
  if (!normalized) return '';
  return formatLocaleDate(normalized, getDashboardLang(), {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function readLocalEdenX1VoteSettings() {
  try {
    return normalizeEdenX1VoteSettings(
      JSON.parse(localStorage.getItem(EDEN_X1_VOTE_SETTINGS_LOCAL_KEY) || 'null') || {}
    );
  } catch {
    return defaultEdenX1VoteSettings();
  }
}

function writeLocalEdenX1VoteSettings(settings) {
  try {
    localStorage.setItem(
      EDEN_X1_VOTE_SETTINGS_LOCAL_KEY,
      JSON.stringify(normalizeEdenX1VoteSettings(settings))
    );
  } catch (err) {
    console.warn('Could not persist Eden X1 vote settings locally', err);
  }
}

function normalizeEdenX1VoteHistoryRecord(record = {}) {
  const voterName = String(record.voterName || '').trim();
  const voterKey = String(record.voterKey || compactPlayerIdentity(voterName)).trim();
  const beforeNames = Array.isArray(record.previousCandidateNames)
    ? record.previousCandidateNames.map((name) => String(name || '').trim()).filter(Boolean)
    : [];
  const afterNames = Array.isArray(record.candidateNames)
    ? record.candidateNames.map((name) => String(name || '').trim()).filter(Boolean)
    : [];
  return {
    id: String(record.id || '').trim(),
    voteId: String(record.voteId || '').trim(),
    season: String(record.season || '').trim(),
    category: String(record.category || '').trim(),
    voterKey,
    voterName,
    previousCandidateNames: beforeNames,
    candidateNames: afterNames,
    action: String(record.action || '').trim(),
    createdAt: record.createdAt || '',
  };
}

function renderEdenX1VoteSettings() {
  const settings = normalizeEdenX1VoteSettings(
    state.edenX1VoteSettings || readLocalEdenX1VoteSettings()
  );
  state.edenX1VoteSettings = settings;
  const seasonMismatch = hasEdenX1VoteSeasonMismatch(settings);
  const currentSeason = currentEdenVoteSeason();
  const setChecked = (id, value) => {
    const input = $id(id);
    if (input) input.checked = Boolean(value);
  };
  setChecked('dashEdenVoteOpenToggle', settings.votingOpen);
  setChecked('dashEdenVoteEditingToggle', settings.allowEditing);
  setChecked('dashEdenVotePublicResultsToggle', settings.showMemberResults);
  setChecked('dashEdenVoteManagementResultsToggle', settings.showManagementResults);
  setChecked('dashEdenVoteMemberCountsToggle', settings.showMemberVoteCounts);
  setChecked('dashEdenVoteManagementCountsToggle', settings.showManagementVoteCounts);
  setChecked('dashEdenVoteShowNamesToggle', settings.showVoterNames);
  setChecked(
    'dashEdenContributionModeExtended',
    settings.contributionRankingMode === EDEN_X1_CONTRIBUTION_RANKING_MODES.EXTENDED
  );
  setChecked(
    'dashEdenContributionModeDefault',
    settings.contributionRankingMode === EDEN_X1_CONTRIBUTION_RANKING_MODES.DEFAULT
  );
  const contributionModeStatus = $id('dashEdenContributionModeStatus');
  if (contributionModeStatus) {
    const modeLabel = dashT(
      settings.contributionRankingMode === EDEN_X1_CONTRIBUTION_RANKING_MODES.DEFAULT
        ? 'adminEdenContributionModeDefault'
        : 'adminEdenContributionModeExtended'
    );
    contributionModeStatus.textContent = dashT('adminEdenContributionModeActive', {
      mode: modeLabel,
    });
  }
  const seasonMismatchPanel = $id('dashEdenVoteSeasonMismatch');
  if (seasonMismatchPanel) seasonMismatchPanel.hidden = !seasonMismatch;
  const seasonMismatchHint = $id('dashEdenVoteSeasonMismatchHint');
  if (seasonMismatchHint) {
    seasonMismatchHint.textContent = dashT('adminEdenVotesSeasonMismatchHint', {
      storedSeason: settings.season,
      currentSeason,
    });
  }
  seasonMismatchPanel
    ?.closest('.dash-eden-vote-admin-options')
    ?.querySelectorAll('input, button:not(#dashEdenVoteActivateSeasonBtn)')
    .forEach((control) => (control.disabled = seasonMismatch));
  const deadlineInput = $id('dashEdenVoteClosesAtInput');
  if (deadlineInput) {
    deadlineInput.value = toEdenVoteDatetimeLocal(settings.closesAt);
    deadlineInput.setCustomValidity('');
  }
  const clearDeadline = $id('dashEdenVoteClearDeadlineBtn');
  if (clearDeadline) clearDeadline.disabled = seasonMismatch || !settings.closesAt;
  const deadlinePreview = $id('dashEdenVoteDeadlinePreview');
  const deadlineDate = formatEdenX1VoteDeadlineDate(settings.closesAt);
  const deadlineExpired = isEdenVoteDeadlineExpired(settings.closesAt);
  if (deadlinePreview) {
    deadlinePreview.textContent = !deadlineDate
      ? dashT('adminEdenVotesDeadlineNone')
      : dashT(
          deadlineExpired ? 'adminEdenVotesDeadlineExpired' : 'adminEdenVotesDeadlineScheduled',
          { date: deadlineDate }
        );
    deadlinePreview.dataset.state = deadlineExpired
      ? 'expired'
      : settings.closesAt
        ? 'active'
        : 'none';
  }
  const status = $id('dashEdenVoteSettingsStatus');
  if (status) {
    status.textContent = seasonMismatch
      ? dashT('adminEdenVotesSeasonMismatchTitle')
      : deadlineExpired
        ? dashT('adminEdenVotesDeadlineExpired', { date: deadlineDate })
        : settings.votingOpen
          ? dashT('adminEdenVotesSettingsOpen')
          : dashT('adminEdenVotesSettingsClosed');
  }
}

function renderEdenX1VoteHistory() {
  const host = $id('dashEdenVoteHistory');
  if (!host) return;
  const season = currentEdenVoteSeason();
  const history = (Array.isArray(state.edenX1VoteHistory) ? state.edenX1VoteHistory : [])
    .map(normalizeEdenX1VoteHistoryRecord)
    .filter(
      (entry) =>
        entry.category === EDEN_X1_TEAM_VOTE_CATEGORY &&
        (!season || entry.season === season) &&
        entry.voterName
    )
    .sort((a, b) => edenVoteUpdatedAtMs(b) - edenVoteUpdatedAtMs(a));
  if (!history.length) {
    host.innerHTML = `<div class="dash-empty">${esc(dashT('adminEdenVotesHistoryEmpty'))}</div>`;
    return;
  }
  host.innerHTML = `<div class="dash-duty-summary-table-wrap">
    <table class="dash-duty-summary-table dash-eden-vote-history-table">
      <thead><tr><th>${esc(dashT('adminVoteVoter'))}</th><th>${esc(dashT('adminEdenVotesHistoryBefore'))}</th><th>${esc(dashT('adminEdenVotesHistoryAfter'))}</th><th>${esc(dashT('adminEdenVotesHistoryAction'))}</th><th>${esc(dashT('adminVoteUpdated'))}</th></tr></thead>
      <tbody>${history
        .map(
          (entry) => `<tr>
            <td><strong class="dash-duty-cell-value">${esc(entry.voterName)}</strong></td>
            <td><span class="dash-duty-cell-value">${esc(entry.previousCandidateNames.join(', ') || '--')}</span></td>
            <td><span class="dash-duty-cell-value">${esc(entry.candidateNames.join(', ') || '--')}</span></td>
            <td><span class="dash-duty-cell-value">${esc(entry.action || '--')}</span></td>
            <td><span class="dash-duty-cell-value dash-duty-times">${esc(edenVoteUpdatedAtLabel(entry))}</span></td>
          </tr>`
        )
        .join('')}</tbody>
    </table>
  </div>`;
  hydrateConductSummaryTableLabels(host);
}

const edenBallotAccountNames = new Map();
let edenBallotAccountNamesLoading = false;

// public_profiles is readable by signed-in accounts; a guest session has none.
async function loadEdenBallotAccountNames(uids) {
  const missing = uids.filter((uid) => uid && !edenBallotAccountNames.has(uid));
  if (!missing.length || edenBallotAccountNamesLoading) return;
  edenBallotAccountNamesLoading = true;
  try {
    const db = await ensureCloudSyncReady();
    if (!db) return;
    const { doc, getDoc } = await loadFirestoreApi();
    await Promise.all(
      missing.slice(0, 300).map(async (uid) => {
        try {
          const snap = await getDoc(doc(db, 'public_profiles', uid));
          edenBallotAccountNames.set(uid, String(snap.exists() ? snap.data()?.gameName || '' : ''));
        } catch {
          edenBallotAccountNames.set(uid, '');
        }
      })
    );
    renderEdenX1VoteResults();
  } catch {
    // Flags are advisory; the ballot table still renders without them.
  } finally {
    edenBallotAccountNamesLoading = false;
  }
}

function renderEdenBallotFlags(vote, sessionVoterKeys) {
  const flags = [];
  const sessionCount = sessionVoterKeys.get(vote.voterAuthUid)?.size || 0;
  if (sessionCount > 1) {
    flags.push(dashT('adminVoteFlagSharedSession', { count: sessionCount }));
  }
  const accountName = edenBallotAccountNames.get(vote.voterAuthUid) || '';
  if (accountName && compactPlayerIdentity(accountName) !== compactPlayerIdentity(vote.voterName)) {
    flags.push(dashT('adminVoteFlagAccountName', { name: accountName }));
  }
  if (!flags.length) return '';
  return flags
    .map((flag) => `<span class="dash-vote-flag" role="note">${esc(flag)}</span>`)
    .join('');
}

function renderEdenX1VoteAdmin() {
  renderEdenX1VoteSettings();
  renderEdenX1VoteResults();
  renderEdenX1VoteHistory();
}

function collectEdenX1VoteTotals(votes, season, redirects = activeEdenVoteRedirects()) {
  const dedupedVotes = dedupeEdenX1Votes(votes).filter(
    (vote) =>
      vote.category === EDEN_X1_TEAM_VOTE_CATEGORY &&
      (!season || vote.season === season) &&
      vote.voterName &&
      vote.candidates.length
  );
  const totals = new Map();
  let totalSelections = 0;
  dedupedVotes.forEach((vote) => {
    const countedFamilyKeys = new Set();
    vote.candidates.forEach((candidate) => {
      const resolved = resolveEdenVoteCandidateWithRedirects(candidate, redirects);
      const familyKey =
        resolved.familyKey || resolved.playerKey || compactPlayerIdentity(resolved.rawName);
      if (!familyKey || countedFamilyKeys.has(familyKey)) return;
      countedFamilyKeys.add(familyKey);
      totalSelections += 1;
      if (!totals.has(familyKey)) {
        totals.set(familyKey, {
          candidateName: resolved.canonicalName || resolved.rawName,
          playerKey: resolved.playerKey || familyKey,
          familyKey,
          count: 0,
          voters: new Map(),
          latest: 0,
          variants: new Map(),
        });
      }
      const row = totals.get(familyKey);
      row.count += 1;
      row.voters.set(vote.voterKey || vote.voterName, vote.voterName);
      row.latest = Math.max(row.latest, edenVoteUpdatedAtMs(vote));
      const variantName = resolved.rawName || candidate.candidateKey || 'Unknown';
      const rawName = resolved.redirectedFrom ? `${variantName} →` : variantName;
      row.variants.set(rawName, (row.variants.get(rawName) || 0) + 1);
    });
  });
  return {
    dedupedVotes,
    totalSelections,
    totalRows: [...totals.values()].sort(
      (a, b) =>
        b.count - a.count || b.latest - a.latest || a.candidateName.localeCompare(b.candidateName)
    ),
  };
}

function buildEdenX1PublicVoteResults(
  settings = state.edenX1VoteSettings,
  votes = state.edenX1Votes
) {
  const normalizedSettings = normalizeEdenX1VoteSettings(settings || {});
  const season = normalizedSettings.season || currentEdenVoteSeason();
  const { totalRows } = collectEdenX1VoteTotals(
    votes || [],
    season,
    normalizedSettings.candidateRedirects || {}
  );
  return {
    season,
    published: normalizedSettings.showMemberResults === true,
    rankings: normalizedSettings.showMemberResults
      ? totalRows.slice(0, 100).map((row) => ({
          playerName: row.candidateName,
          playerKey: row.playerKey,
          familyKey: row.familyKey,
          rank: totalRows.findIndex((candidate) => candidate.count === row.count) + 1,
          ...(normalizedSettings.showMemberVoteCounts
            ? { votes: row.count, voters: row.voters.size }
            : {}),
        }))
      : [],
  };
}

async function publishEdenX1PublicVoteResults(settings = state.edenX1VoteSettings) {
  if (blockEdenArchiveWrite('publish public vote results')) return false;
  if (hasEdenX1VoteSeasonMismatch(settings)) return false;
  if (state.adminIsAdmin !== true) return false;
  const db = await ensureCloudSyncReady();
  if (!db) return false;
  const { doc, serverTimestamp, setDoc } = await loadFirestoreApi();
  await setDoc(doc(db, EDEN_X1_PUBLIC_VOTE_RESULTS_DOC_PATH), {
    ...buildEdenX1PublicVoteResults(settings),
    updatedAt: serverTimestamp(),
    updatedBy: state.adminUser?.uid || '',
  });
  return true;
}

// Superadmin-only: count one account's votes for another player. The source
// list is built without redirects so an already-moved account can still be
// found; the saved list shows what is active and removes it in one click.
function renderEdenVoteRedirectPanel(votes, season, totalRows) {
  if (dashSuperAdmin !== true || edenWorkspaceMutationError(ACTIVE_EDEN_WORKSPACE_ID)) return '';
  const redirects = activeEdenVoteRedirects();
  const sources = collectEdenX1VoteTotals(votes, season, {}).totalRows.filter(
    (row) => !redirects[row.familyKey]
  );
  const targetNames = new Set();
  totalRows.forEach((row) => targetNames.add(row.candidateName));
  (state.rosterNames || []).forEach((name) => name && targetNames.add(String(name)));
  const entries = Object.entries(redirects);
  const list = entries.length
    ? `<ul class="dash-eden-vote-redirect-list">${entries
        .map(
          ([key, entry]) => `<li>
            <span class="dash-duty-cell-value"><strong>${esc(entry.from)}</strong> <span aria-hidden="true">→</span><span class="sr-only">${esc(dashT('adminEdenVotesRedirectArrow'))}</span> <strong>${esc(entry.to)}</strong></span>
            <button type="button" class="dash-btn dash-btn-xs" data-eden-vote-redirect-remove="${esc(key)}" aria-label="${esc(dashT('adminEdenVotesRedirectRemoveFor', { from: entry.from, to: entry.to }))}">${esc(dashT('adminEdenVotesRedirectRemove'))}</button>
          </li>`
        )
        .join('')}</ul>`
    : `<p class="dash-card-subtitle">${esc(dashT('adminEdenVotesRedirectNone'))}</p>`;
  return `<section class="dash-duty-summary-table-wrap dash-eden-vote-redirects" aria-labelledby="dashEdenVoteRedirectTitle">
    <h3 id="dashEdenVoteRedirectTitle" class="dash-modal-section-label">${esc(dashT('adminEdenVotesRedirectTitle'))}</h3>
    <p class="dash-card-subtitle">${esc(dashT('adminEdenVotesRedirectHint'))}</p>
    <form class="dash-eden-vote-redirect-form" data-eden-vote-redirect-form>
      <label><span>${esc(dashT('adminEdenVotesRedirectFrom'))}</span>
        <select class="dash-input" data-eden-vote-redirect-from required>
          <option value="">${esc(dashT('adminEdenVotesRedirectPick'))}</option>
          ${sources
            .map(
              (row) =>
                `<option value="${esc(row.familyKey)}">${esc(row.candidateName)} (${row.count})</option>`
            )
            .join('')}
        </select>
      </label>
      <label><span>${esc(dashT('adminEdenVotesRedirectTo'))}</span>
        <input class="dash-input" type="text" list="dashEdenVoteRedirectTargets" data-eden-vote-redirect-to autocomplete="off" required />
        <datalist id="dashEdenVoteRedirectTargets">${[...targetNames]
          .sort((a, b) => a.localeCompare(b))
          .map((name) => `<option value="${esc(name)}"></option>`)
          .join('')}</datalist>
      </label>
      <button type="submit" class="dash-btn dash-btn-primary">${esc(dashT('adminEdenVotesRedirectSave'))}</button>
    </form>
    ${list}
    <p class="dash-eden-vote-redirect-status" data-eden-vote-redirect-status role="status" aria-live="polite"></p>
  </section>`;
}

async function saveEdenVoteRedirects(nextRedirects) {
  if (dashSuperAdmin !== true) return false;
  const current = normalizeEdenX1VoteSettings(
    state.edenX1VoteSettings || readLocalEdenX1VoteSettings()
  );
  const saved = await saveEdenX1VoteSettings({ ...current, candidateRedirects: nextRedirects });
  renderEdenX1VoteResults();
  const status = document.querySelector('[data-eden-vote-redirect-status]');
  if (status) {
    status.textContent = dashT(
      saved ? 'adminEdenVotesRedirectSaved' : 'adminEdenVotesRedirectFailed'
    );
  }
  return saved;
}

function bindEdenVoteRedirectControls(host) {
  if (!host || host.dataset.voteRedirectBound) return;
  host.dataset.voteRedirectBound = '1';
  host.addEventListener('submit', (event) => {
    const form = event.target.closest('[data-eden-vote-redirect-form]');
    if (!form) return;
    event.preventDefault();
    const fromKey = form.querySelector('[data-eden-vote-redirect-from]')?.value || '';
    const fromLabel =
      form.querySelector('[data-eden-vote-redirect-from] option:checked')?.textContent || fromKey;
    const to = String(form.querySelector('[data-eden-vote-redirect-to]')?.value || '').trim();
    if (!fromKey || !to) return;
    const next = {
      ...activeEdenVoteRedirects(),
      [fromKey]: { from: fromLabel.replace(/\s*\(\d+\)$/, ''), to },
    };
    void saveEdenVoteRedirects(next);
  });
  host.addEventListener('click', (event) => {
    const button = event.target.closest('[data-eden-vote-redirect-remove]');
    if (!button) return;
    const next = { ...activeEdenVoteRedirects() };
    delete next[button.dataset.edenVoteRedirectRemove];
    void saveEdenVoteRedirects(next);
  });
}

function renderEdenX1VoteResults() {
  const host = $id('dashEdenVoteResults');
  if (!host) return;
  const season = currentEdenVoteSeason();
  const votes = Array.isArray(state.edenX1Votes) ? state.edenX1Votes : [];
  const { dedupedVotes, totalSelections, totalRows } = collectEdenX1VoteTotals(votes, season);
  if (!dedupedVotes.length) {
    host.innerHTML = `<div class="dash-empty">${esc(dashT('adminEdenVotesEmpty'))}</div>`;
    return;
  }
  const ballotRows = dedupedVotes
    .slice()
    .sort(
      (a, b) =>
        edenVoteUpdatedAtMs(b) - edenVoteUpdatedAtMs(a) || a.voterName.localeCompare(b.voterName)
    );
  // Ballot claims (audit M7): a voter name is chosen by the visitor, so flag
  // ballots for review rather than trusting the name. Only admins see this.
  const sessionVoterKeys = new Map();
  ballotRows.forEach((vote) => {
    if (!vote.voterAuthUid) return;
    if (!sessionVoterKeys.has(vote.voterAuthUid))
      sessionVoterKeys.set(vote.voterAuthUid, new Set());
    sessionVoterKeys.get(vote.voterAuthUid).add(vote.voterKey);
  });
  loadEdenBallotAccountNames([...sessionVoterKeys.keys()]);
  const flaggedBallots = ballotRows.filter((vote) =>
    renderEdenBallotFlags(vote, sessionVoterKeys)
  ).length;
  const redirectPanel = renderEdenVoteRedirectPanel(votes, season, totalRows);

  host.innerHTML = `<div class="dash-duty-upload-summary">
    <div class="dash-duty-summary-kpis dash-vote-summary-kpis">
      <div class="dash-duty-summary-kpi"><strong>${totalSelections}</strong><span>${esc(dashT('adminVotesLabel'))}</span></div>
      <div class="dash-duty-summary-kpi"><strong>${totalRows.length}</strong><span>${esc(dashT('adminCandidatesLabel'))}</span></div>
      <div class="dash-duty-summary-kpi"><strong>${esc(season)}</strong><span>${esc(dashT('adminSeasonLabel'))}</span></div>
    </div>
    <div class="dash-duty-summary-table-wrap">
      <h3 class="dash-modal-section-label">${esc(dashT('adminVoteCandidateTotals'))}</h3>
      <table class="dash-duty-summary-table dash-vote-summary-table">
        <thead><tr><th>#</th><th>${esc(dashT('adminVoteCandidate'))}</th><th>${esc(dashT('adminVotesLabel'))}</th><th>${esc(dashT('adminVoteVoters'))}</th><th>${esc(dashT('adminVoteMatchedFrom'))}</th></tr></thead>
        <tbody>${totalRows
          .map(
            (row, index) => `<tr data-eden-vote-candidate="${esc(row.familyKey)}">
              <td>${index + 1}</td>
              <td><strong class="dash-duty-cell-value">${esc(row.candidateName)}</strong></td>
              <td><span class="dash-duty-cell-value dash-positive">${row.count}</span></td>
              <td>
                <details class="dash-vote-voters" data-eden-vote-voters="${esc(row.familyKey)}">
                  <summary aria-label="${esc(dashT('adminVoteShowVotersAria', { count: row.voters.size }))}">${row.voters.size}</summary>
                  <ul>${[...row.voters.values()]
                    .sort((a, b) => a.localeCompare(b))
                    .map((name) => `<li>${esc(name)}</li>`)
                    .join('')}</ul>
                </details>
              </td>
              <td><span class="dash-duty-cell-value">${esc(
                [...row.variants.entries()]
                  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
                  .map(([name, count]) => `${name} (${count})`)
                  .join(', ')
              )}</span></td>
            </tr>`
          )
          .join('')}</tbody>
      </table>
    </div>
    ${redirectPanel}
    <div class="dash-duty-summary-table-wrap">
      <h3 class="dash-modal-section-label">${esc(dashT('adminVoteBallots'))}</h3>
      ${flaggedBallots ? `<p class="dash-hint dash-vote-flag-summary">${esc(dashT('adminVoteFlagSummary', { count: flaggedBallots }))}</p>` : ''}
      <table class="dash-duty-summary-table">
        <thead><tr><th>${esc(dashT('adminVoteVoter'))}</th><th>${esc(dashT('adminVoteSelection'))}</th><th>${esc(dashT('adminVoteUpdated'))}</th>${dashSuperAdmin === true ? `<th>${esc(dashT('adminEdenVotesBallotAction'))}</th>` : ''}</tr></thead>
        <tbody>${ballotRows
          .map(
            (vote) => `<tr>
              <td><strong class="dash-duty-cell-value">${esc(vote.voterName)}</strong>${renderEdenBallotFlags(vote, sessionVoterKeys)}</td>
              <td><span class="dash-duty-cell-value">${esc(vote.candidateNames.join(', '))}</span></td>
              <td><span class="dash-duty-cell-value dash-duty-times">${esc(edenVoteUpdatedAtLabel(vote))}</span></td>
              ${dashSuperAdmin === true ? `<td><button type="button" class="dash-btn dash-btn-xs dash-btn-danger" data-eden-vote-delete="${esc(vote.id)}" aria-label="${esc(dashT('adminEdenVotesDeleteBallotFor', { name: vote.voterName }))}">${esc(dashT('adminDelete'))}</button></td>` : ''}
            </tr>`
          )
          .join('')}</tbody>
      </table>
    </div>
  </div>`;
  hydrateConductSummaryTableLabels(host);
}

// Debug/audit export of the currently loaded Eden X1 Team-Player ballots.
// One row per candidate selection so the sheet can be sorted by candidate to
// spot typos/near-duplicates. The canonical and family columns are display-only
// audit fields; stored candidate names and keys remain unchanged in Firestore.
function exportEdenX1VotesCsv() {
  const season = currentEdenVoteSeason();
  const redirects = activeEdenVoteRedirects();
  const votes = dedupeEdenX1Votes(Array.isArray(state.edenX1Votes) ? state.edenX1Votes : []).filter(
    (vote) =>
      vote.category === EDEN_X1_TEAM_VOTE_CATEGORY &&
      (!season || vote.season === season) &&
      vote.voterName &&
      vote.candidates.length
  );
  if (!votes.length) {
    alert(dashT('adminEdenVotesExportEmpty'));
    return 0;
  }
  const csvCell = (value) => {
    const text = String(value ?? '');
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const header = [
    'season',
    'voterName',
    'voterKey',
    'voterAuthUid',
    'choiceRank',
    'candidateName',
    'candidateKey',
    'candidateNameNormalized',
    'candidateCanonicalName',
    'candidateFamilyKey',
    'updatedAt',
    'voteId',
  ];
  const rows = [header.join(',')];
  votes
    .slice()
    .sort(
      (a, b) =>
        a.voterName.localeCompare(b.voterName) || edenVoteUpdatedAtMs(b) - edenVoteUpdatedAtMs(a)
    )
    .forEach((vote) => {
      vote.candidates.forEach((candidate, index) => {
        const resolved = resolveEdenVoteCandidateWithRedirects(candidate, redirects);
        rows.push(
          [
            vote.season,
            vote.voterName,
            vote.voterKey,
            vote.voterAuthUid,
            index + 1,
            candidate.candidateName,
            candidate.candidateKey,
            compactPlayerIdentity(candidate.candidateName),
            resolved.canonicalName,
            resolved.familyKey,
            edenVoteUpdatedAtLabel(vote),
            vote.id,
          ]
            .map(csvCell)
            .join(',')
        );
      });
    });
  const stamp = new Date().toISOString().slice(0, 10);
  downloadCsv(rows.join('\n'), `eden-x1-votes-${safeCsvFilename(season) || 'season'}-${stamp}.csv`);
  return votes.length;
}

// Console/debug helper: dumps the raw deduped vote records for name matching.
window.exportEdenX1Votes = exportEdenX1VotesCsv;

async function loadEdenX1Votes() {
  const host = $id('dashEdenVoteResults');
  if (!host) return false;
  if (state.adminIsAdmin !== true) {
    renderEdenX1VoteAdmin();
    return false;
  }
  try {
    const db = await ensureCloudSyncReady();
    if (!db) {
      renderEdenX1VoteAdmin();
      return false;
    }
    const { collection, getDocs, query, where } = await loadFirestoreApi();
    const season = currentEdenVoteSeason();
    const ref = collection(db, EDEN_X1_VOTES_COLLECTION_PATH);
    const snapshot = await getDocs(season ? query(ref, where('season', '==', season)) : ref);
    const votes = [];
    snapshot.forEach((docSnap) =>
      votes.push(normalizeEdenX1VoteRecord({ id: docSnap.id, ...docSnap.data() }))
    );
    state.edenX1Votes = votes;
    renderEdenX1VoteAdmin();
    return true;
  } catch (err) {
    console.error('EDEN X1 VOTE LOAD ERROR:', err);
    host.innerHTML = `<div class="dash-empty">${esc(dashT('adminEdenVotesLoadFailed', { error: err?.message || err || dashT('edenX1UnknownError') }))}</div>`;
    showCloudSyncFailure(err, 'Eden X1 vote load failed');
    return false;
  }
}

async function loadEdenX1VoteHistory() {
  if (!$id('dashEdenVoteHistory')) return false;
  if (state.adminIsAdmin !== true) {
    renderEdenX1VoteHistory();
    return false;
  }
  try {
    const db = await ensureCloudSyncReady();
    if (!db) {
      renderEdenX1VoteHistory();
      return false;
    }
    const { collection, getDocs, query, where } = await loadFirestoreApi();
    const season = currentEdenVoteSeason();
    const ref = collection(db, EDEN_X1_VOTE_HISTORY_COLLECTION_PATH);
    const snapshot = await getDocs(season ? query(ref, where('season', '==', season)) : ref);
    const history = [];
    snapshot.forEach((docSnap) => history.push(normalizeEdenX1VoteHistoryRecord(docSnap.data())));
    state.edenX1VoteHistory = history;
    renderEdenX1VoteHistory();
    return true;
  } catch (err) {
    console.error('EDEN X1 VOTE HISTORY LOAD ERROR:', err);
    const host = $id('dashEdenVoteHistory');
    if (host) {
      host.innerHTML = `<div class="dash-empty">${esc(dashT('adminEdenVotesHistoryLoadFailed', { error: err?.message || err || dashT('edenX1UnknownError') }))}</div>`;
    }
    showCloudSyncFailure(err, 'Eden X1 vote history load failed');
    return false;
  }
}

async function deleteEdenX1Ballot(voteId) {
  if (blockEdenArchiveWrite('delete vote')) return false;
  if (dashSuperAdmin !== true) return false;
  const season = currentEdenVoteSeason();
  const selected = dedupeEdenX1Votes(state.edenX1Votes || []).find(
    (vote) =>
      vote.id === voteId && vote.season === season && vote.category === EDEN_X1_TEAM_VOTE_CATEGORY
  );
  if (
    !selected ||
    !window.confirm(dashT('adminEdenVotesDeleteConfirm', { name: selected.voterName }))
  ) {
    return false;
  }
  const status = $id('dashEdenVoteDeleteStatus');
  try {
    const db = await ensureCloudSyncReady();
    if (!db) throw new Error(dashT('adminCloudLocalCache'));
    const { collection, doc, getDocs, query, serverTimestamp, where, writeBatch } =
      await loadFirestoreApi();
    const snapshot = await getDocs(
      query(collection(db, EDEN_X1_VOTES_COLLECTION_PATH), where('season', '==', season))
    );
    const allVotes = [];
    snapshot.forEach((docSnap) =>
      allVotes.push(normalizeEdenX1VoteRecord({ id: docSnap.id, ...docSnap.data() }))
    );
    const matching = allVotes.filter(
      (vote) => vote.category === EDEN_X1_TEAM_VOTE_CATEGORY && vote.voterKey === selected.voterKey
    );
    if (!matching.some((vote) => vote.id === selected.id)) {
      throw new Error(dashT('adminEdenVotesDeleteStale'));
    }
    const remaining = allVotes.filter((vote) => !matching.includes(vote));
    const batch = writeBatch(db);
    matching.forEach((vote) => batch.delete(doc(db, EDEN_X1_VOTES_COLLECTION_PATH, vote.id)));
    const historyRef = doc(collection(db, EDEN_X1_VOTE_HISTORY_COLLECTION_PATH));
    const historyEntry = {
      id: historyRef.id,
      voteId: edenX1VoteCanonicalId(selected),
      season,
      category: EDEN_X1_TEAM_VOTE_CATEGORY,
      voterKey: selected.voterKey,
      voterName: selected.voterName,
      previousCandidateKeys: selected.candidateKeys,
      previousCandidateNames: selected.candidateNames,
      candidateKeys: [],
      candidateNames: [],
      voterAuthUid: state.adminUser?.uid || '',
      action: 'deleted',
      createdAt: serverTimestamp(),
    };
    batch.set(historyRef, historyEntry);
    batch.set(doc(db, EDEN_X1_PUBLIC_VOTE_RESULTS_DOC_PATH), {
      ...buildEdenX1PublicVoteResults(state.edenX1VoteSettings, remaining),
      updatedAt: serverTimestamp(),
      updatedBy: state.adminUser?.uid || '',
    });
    await batch.commit();
    state.edenX1Votes = remaining;
    state.edenX1VoteHistory = [
      { ...historyEntry, createdAt: new Date().toISOString() },
      ...(state.edenX1VoteHistory || []),
    ];
    renderEdenX1VoteAdmin();
    if (status) status.textContent = dashT('adminEdenVotesDeleted', { name: selected.voterName });
    return true;
  } catch (err) {
    if (status) status.textContent = dashT('adminEdenVotesDeleteFailed');
    showCloudSyncFailure(err, 'Eden X2 vote delete failed');
    return false;
  }
}

async function loadEdenX1VoteSettings() {
  state.edenX1VoteSettings = readLocalEdenX1VoteSettings();
  renderEdenX1VoteSettings();
  publishAllianceViewContributionModel();
  if (state.adminIsAdmin !== true) return false;
  const loadVersion = edenX1VoteSettingsVersion;
  try {
    const db = await ensureCloudSyncReady();
    if (!db) return false;
    const { doc, getDoc } = await loadFirestoreApi();
    const snap = await getDoc(doc(db, EDEN_X1_VOTE_SETTINGS_DOC_PATH));
    if (snap.exists() && loadVersion === edenX1VoteSettingsVersion) {
      state.edenX1VoteSettings = normalizeEdenX1VoteSettings(snap.data());
      writeLocalEdenX1VoteSettings(state.edenX1VoteSettings);
      renderEdenX1VoteSettings();
      publishAllianceViewContributionModel();
    }
    return true;
  } catch (err) {
    console.error('EDEN X1 VOTE SETTINGS LOAD ERROR:', err);
    return false;
  }
}

function readLocalDutyPointWeights() {
  try {
    const stored = JSON.parse(localStorage.getItem(DUTY_POINT_WEIGHTS_LOCAL_KEY) || 'null');
    const source = stored && typeof stored === 'object' ? stored : {};
    return {
      weights: normalizeDutyPointWeights(source.weights || source),
      includeDemolitionPoints: source.includeDemolitionPoints !== false,
      contributionWeight: normalizeContributionWeight(source.contributionWeight),
      formPointWeight: normalizeFormPointWeight(source.formPointWeight),
    };
  } catch {
    return {
      weights: normalizeDutyPointWeights(null),
      includeDemolitionPoints: true,
      contributionWeight: DEFAULT_CONTRIBUTION_WEIGHT,
      formPointWeight: DEFAULT_FORM_POINT_WEIGHT,
    };
  }
}

function writeLocalDutyPointWeights(settings) {
  try {
    localStorage.setItem(DUTY_POINT_WEIGHTS_LOCAL_KEY, JSON.stringify(settings));
  } catch {
    /* private mode and full quotas are not worth failing a save over */
  }
}

// Reads the weight table for this workspace. Anything missing falls back to
// the defaults per cell, so a partially written document still scores.
async function loadDutyPointWeights() {
  const localSettings = readLocalDutyPointWeights();
  state.dutyPointWeights = localSettings.weights;
  state.includeDemolitionPoints = localSettings.includeDemolitionPoints;
  state.contributionWeight = localSettings.contributionWeight;
  state.formPointWeight = localSettings.formPointWeight;
  renderDutyPointWeights();
  if (state.adminIsAdmin !== true) return false;
  const loadVersion = dutyPointWeightsVersion;
  try {
    const db = await ensureCloudSyncReady();
    if (!db) return false;
    const { doc, getDoc } = await loadFirestoreApi();
    const snap = await getDoc(doc(db, DUTY_POINT_WEIGHTS_DOC_PATH));
    if (snap.exists() && loadVersion === dutyPointWeightsVersion) {
      const data = snap.data() || {};
      state.dutyPointWeights = normalizeDutyPointWeights(data.weights);
      state.includeDemolitionPoints = data.includeDemolitionPoints !== false;
      state.contributionWeight = normalizeContributionWeight(data.contributionWeight);
      state.formPointWeight = normalizeFormPointWeight(data.formPointWeight);
      writeLocalDutyPointWeights({
        weights: state.dutyPointWeights,
        includeDemolitionPoints: state.includeDemolitionPoints,
        contributionWeight: state.contributionWeight,
        formPointWeight: state.formPointWeight,
      });
      renderDutyPointWeights();
      render();
    }
    return true;
  } catch (err) {
    console.error('DUTY POINT WEIGHTS LOAD ERROR:', err);
    return false;
  }
}

// Saving restates every score for this season the moment it lands, because
// duty points are derived at render time rather than stored. That is the
// intent — a weight is a rule, not a per-row value — but it is why the editor
// says so out loud before saving. The two whole-score multipliers ride in the
// same document for the same reason.
async function saveDutyPointWeights(nextWeights, includeDemolitionPoints = true, multipliers = {}) {
  if (blockEdenArchiveWrite('save duty point weights')) return false;
  dutyPointWeightsVersion += 1;
  const weights = normalizeDutyPointWeights(nextWeights);
  state.dutyPointWeights = weights;
  state.includeDemolitionPoints = includeDemolitionPoints !== false;
  state.contributionWeight = normalizeContributionWeight(multipliers.contributionWeight);
  state.formPointWeight = normalizeFormPointWeight(multipliers.formPointWeight);
  writeLocalDutyPointWeights({
    weights,
    includeDemolitionPoints: state.includeDemolitionPoints,
    contributionWeight: state.contributionWeight,
    formPointWeight: state.formPointWeight,
  });
  renderDutyPointWeights();
  render();
  if (state.adminIsAdmin !== true) return false;
  const status = $id('dashDutyWeightsStatus');
  try {
    const db = await ensureCloudSyncReady();
    if (!db) return false;
    const { doc, serverTimestamp, setDoc } = await loadFirestoreApi();
    await setDoc(doc(db, DUTY_POINT_WEIGHTS_DOC_PATH), {
      weights,
      includeDemolitionPoints: state.includeDemolitionPoints,
      contributionWeight: state.contributionWeight,
      formPointWeight: state.formPointWeight,
      updatedAt: serverTimestamp(),
      updatedBy: state.adminUser?.uid || '',
    });
    if (status) status.textContent = dashT('adminDutyWeightsSaved');
    return true;
  } catch (err) {
    console.error('DUTY POINT WEIGHTS SAVE ERROR:', err);
    if (status) status.textContent = showCloudSyncFailure(err, 'Duty weight save failed');
    return false;
  }
}

function renderDutyPointWeights() {
  const weights = normalizeDutyPointWeights(state.dutyPointWeights);
  for (const activity of DUTY_ACTIVITIES) {
    for (const cls of DUTY_ACCOUNT_CLASSES) {
      const input = document.querySelector(
        `[data-duty-weight="${activity}"][data-duty-class="${cls}"]`
      );
      if (input && document.activeElement !== input) input.value = String(weights[activity][cls]);
    }
  }
  const demolitionToggle = $id('dashIncludeDemolitionPointsToggle');
  if (demolitionToggle) demolitionToggle.checked = state.includeDemolitionPoints !== false;
  const contributionInput = $id('dashContributionWeightInput');
  if (contributionInput && document.activeElement !== contributionInput) {
    contributionInput.value = String(normalizeContributionWeight(state.contributionWeight));
  }
  const formPointsInput = $id('dashFormPointWeightInput');
  if (formPointsInput && document.activeElement !== formPointsInput) {
    formPointsInput.value = String(normalizeFormPointWeight(state.formPointWeight));
  }
}

function collectScoringMultipliersFromInputs() {
  return {
    contributionWeight: $id('dashContributionWeightInput')?.value,
    formPointWeight: $id('dashFormPointWeightInput')?.value,
  };
}

function collectDutyPointWeightsFromInputs() {
  const next = {};
  for (const activity of DUTY_ACTIVITIES) {
    next[activity] = {};
    for (const cls of DUTY_ACCOUNT_CLASSES) {
      const input = document.querySelector(
        `[data-duty-weight="${activity}"][data-duty-class="${cls}"]`
      );
      next[activity][cls] = input ? Number(input.value) : undefined;
    }
  }
  return next;
}

// Reward distribution rules for the season: how many players each category
// rewards and who holds the guild-master reward. Kept beside the duty weights
// because both are season rules that restate the published rewards, and both
// are superadmin-only.
function readLocalRewardSettings() {
  try {
    return normalizeRewardSettings(
      JSON.parse(localStorage.getItem(REWARD_SETTINGS_LOCAL_KEY) || 'null')
    );
  } catch {
    return normalizeRewardSettings(null);
  }
}

function writeLocalRewardSettings(settings) {
  try {
    localStorage.setItem(REWARD_SETTINGS_LOCAL_KEY, JSON.stringify(settings));
  } catch {
    /* private mode and full quotas are not worth failing a save over */
  }
}

async function loadRewardSettings() {
  state.rewardSettings = readLocalRewardSettings();
  renderRewardSettings();
  if (state.adminIsAdmin !== true) return false;
  try {
    const db = await ensureCloudSyncReady();
    if (!db) return false;
    const { doc, getDoc } = await loadFirestoreApi();
    const snap = await getDoc(doc(db, REWARD_SETTINGS_DOC_PATH));
    if (snap.exists()) {
      state.rewardSettings = normalizeRewardSettings(snap.data() || {});
      writeLocalRewardSettings(state.rewardSettings);
      renderRewardSettings();
      render();
    }
    return true;
  } catch (err) {
    console.error('REWARD SETTINGS LOAD ERROR:', err);
    return false;
  }
}

async function saveRewardSettings(nextSettings) {
  if (blockEdenArchiveWrite('save reward settings')) return false;
  const settings = normalizeRewardSettings(nextSettings);
  state.rewardSettings = settings;
  writeLocalRewardSettings(settings);
  renderRewardSettings();
  render();
  if (state.adminIsAdmin !== true) return false;
  const status = $id('dashRewardSettingsStatus');
  try {
    const db = await ensureCloudSyncReady();
    if (!db) return false;
    const { doc, serverTimestamp, setDoc } = await loadFirestoreApi();
    await setDoc(doc(db, REWARD_SETTINGS_DOC_PATH), {
      ...settings,
      updatedAt: serverTimestamp(),
      updatedBy: state.adminUser?.uid || '',
    });
    if (status) status.textContent = dashT('adminRewardSettingsSaved');
    return true;
  } catch (err) {
    console.error('REWARD SETTINGS SAVE ERROR:', err);
    if (status) status.textContent = showCloudSyncFailure(err, 'Reward settings save failed');
    return false;
  }
}

function renderRewardSettings() {
  const settings = normalizeRewardSettings(state.rewardSettings);
  for (const key of REWARD_QUOTA_KEYS) {
    const input = document.querySelector(`[data-reward-quota="${key}"]`);
    if (input && document.activeElement !== input) input.value = String(settings.quotas[key]);
  }
  const source = $id('dashRewardGuildMasterSource');
  if (source && document.activeElement !== source) source.value = settings.guildMasterSource;
  const r5 = $id('dashRewardR5Player');
  if (r5 && document.activeElement !== r5) r5.value = settings.r5PlayerKey;
}

function collectRewardSettingsFromInputs() {
  const quotas = {};
  for (const key of REWARD_QUOTA_KEYS) {
    quotas[key] = document.querySelector(`[data-reward-quota="${key}"]`)?.value;
  }
  return {
    quotas,
    guildMasterSource: $id('dashRewardGuildMasterSource')?.value,
    r5PlayerKey: $id('dashRewardR5Player')?.value,
  };
}

function wireRewardSettings() {
  $id('dashRewardSettingsSaveBtn')?.addEventListener('click', () => {
    void saveRewardSettings(collectRewardSettingsFromInputs());
  });
  $id('dashRewardSettingsResetBtn')?.addEventListener('click', () => {
    if (!confirm(dashT('adminRewardSettingsResetConfirm'))) return;
    void saveRewardSettings(DEFAULT_REWARD_SETTINGS);
  });
  // The guild-master choice only matters when it follows the R5, so the name
  // field follows that switch instead of sitting there looking authoritative.
  const source = $id('dashRewardGuildMasterSource');
  const r5 = $id('dashRewardR5Player');
  const syncR5Disabled = () => {
    if (!r5) return;
    const usesR5 = (source?.value || DEFAULT_REWARD_SETTINGS.guildMasterSource) === 'r5';
    r5.disabled = !usesR5;
    r5.closest('.dash-reward-r5-field')?.classList.toggle('is-disabled', !usesR5);
  };
  source?.addEventListener('change', syncR5Disabled);
  syncR5Disabled();
}

function wireDutyPointWeights() {
  $id('dashDutyWeightsSaveBtn')?.addEventListener('click', () => {
    void saveDutyPointWeights(
      collectDutyPointWeightsFromInputs(),
      $id('dashIncludeDemolitionPointsToggle')?.checked !== false,
      collectScoringMultipliersFromInputs()
    );
  });
  $id('dashDutyWeightsResetBtn')?.addEventListener('click', () => {
    if (!confirm(dashT('adminDutyWeightsResetConfirm'))) return;
    void saveDutyPointWeights(DEFAULT_DUTY_POINT_WEIGHTS, true, {
      contributionWeight: DEFAULT_CONTRIBUTION_WEIGHT,
      formPointWeight: DEFAULT_FORM_POINT_WEIGHT,
    });
  });
}

async function saveEdenX1VoteSettings(nextSettings) {
  if (blockEdenArchiveWrite('save vote settings')) return false;
  edenX1VoteSettingsVersion += 1;
  const settings = normalizeEdenX1VoteSettings(nextSettings);
  state.edenX1VoteSettings = settings;
  writeLocalEdenX1VoteSettings(settings);
  renderEdenX1VoteSettings();
  publishAllianceViewContributionModel();
  if (state.adminIsAdmin !== true) return false;
  const persistLatestSettings = async () => {
    try {
      const db = await ensureCloudSyncReady();
      if (!db) return false;
      const latestSettings = normalizeEdenX1VoteSettings(state.edenX1VoteSettings || settings);
      const { doc, serverTimestamp, setDoc } = await loadFirestoreApi();
      await setDoc(doc(db, EDEN_X1_VOTE_SETTINGS_DOC_PATH), {
        ...latestSettings,
        updatedAt: serverTimestamp(),
        updatedBy: state.adminUser?.uid || '',
      });
      if (latestSettings.showMemberResults) await loadEdenX1Votes();
      await publishEdenX1PublicVoteResults(latestSettings);
      const status = $id('dashEdenVoteSettingsStatus');
      if (status) status.textContent = dashT('adminEdenVotesSettingsSaved');
      return true;
    } catch (err) {
      console.error('EDEN X1 VOTE SETTINGS SAVE ERROR:', err);
      const status = $id('dashEdenVoteSettingsStatus');
      if (status)
        status.textContent = `${dashT('adminEdenVotesSettingsSaveFailed')}: ${describeCloudSyncError(err)}`;
      showCloudSyncFailure(err, 'Eden X1 vote settings save failed');
      return false;
    }
  };
  edenX1VoteSettingsSaveQueue = edenX1VoteSettingsSaveQueue.then(
    persistLatestSettings,
    persistLatestSettings
  );
  return edenX1VoteSettingsSaveQueue;
}

async function activateCurrentEdenX1VoteSeason() {
  if (blockEdenArchiveWrite('activate vote season')) return false;
  const previousSettings = normalizeEdenX1VoteSettings(
    state.edenX1VoteSettings || readLocalEdenX1VoteSettings()
  );
  if (!hasEdenX1VoteSeasonMismatch(previousSettings)) {
    renderEdenX1VoteSettings();
    return true;
  }
  const saved = await saveEdenX1VoteSettings({
    ...previousSettings,
    season: currentEdenVoteSeason(),
    votingOpen: false,
    allowEditing: false,
    // A new season starts unpublished on every switch, both the split pair and
    // the legacy aggregate they feed.
    showMemberResults: false,
    showManagementResults: false,
    showPublicResults: false,
    showVoterNames: false,
    closesAt: '',
  });
  if (!saved && !isLocalAdminTestBypass()) {
    // The settings write can succeed before publishing the companion results
    // document fails. Re-read cloud authority instead of blindly restoring the
    // stale season locally.
    await loadEdenX1VoteSettings();
    const status = $id('dashEdenVoteSettingsStatus');
    if (status) status.textContent = dashT('adminEdenVotesSettingsSaveFailed');
    return false;
  }
  return true;
}

async function loadEdenX1VoteAdminData() {
  renderEdenX1VoteAdmin();
  const [, votesLoaded] = await Promise.all([
    loadEdenX1VoteSettings(),
    loadEdenX1Votes(),
    loadEdenX1VoteHistory(),
  ]);
  if (votesLoaded === true) state._edenVotesLoaded = true;
  renderEdenX1VoteAdmin();
}

async function refreshEdenX1VoteAdminData() {
  await loadEdenX1VoteAdminData();
  if (state.edenX1VoteSettings?.showMemberResults === true) {
    await publishEdenX1PublicVoteResults(state.edenX1VoteSettings);
  }
}

function bindEdenX1VoteAdminControls() {
  if (bindEdenX1VoteAdminControls.bound) return;
  bindEdenX1VoteAdminControls.bound = true;
  $id('dashEdenVoteRefreshBtn')?.addEventListener('click', () => refreshEdenX1VoteAdminData());
  $id('dashEdenVoteExportBtn')?.addEventListener('click', () => exportEdenX1VotesCsv());
  $id('dashEdenVoteResults')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-eden-vote-delete]');
    if (button) void deleteEdenX1Ballot(button.dataset.edenVoteDelete);
  });
  bindEdenVoteRedirectControls($id('dashEdenVoteResults'));
  $id('dashEdenVoteActivateSeasonBtn')?.addEventListener('click', () =>
    activateCurrentEdenX1VoteSeason()
  );
  [
    ['dashEdenVoteOpenToggle', 'votingOpen'],
    ['dashEdenVoteEditingToggle', 'allowEditing'],
    // Two switches now: the members' ballot and the management sheet publish
    // independently, because the sheet is not season-scoped.
    ['dashEdenVotePublicResultsToggle', 'showMemberResults'],
    ['dashEdenVoteManagementResultsToggle', 'showManagementResults'],
    ['dashEdenVoteMemberCountsToggle', 'showMemberVoteCounts'],
    ['dashEdenVoteManagementCountsToggle', 'showManagementVoteCounts'],
    ['dashEdenVoteShowNamesToggle', 'showVoterNames'],
  ].forEach(([id, key]) => {
    $id(id)?.addEventListener('change', (event) => {
      saveEdenX1VoteSettings({
        ...(state.edenX1VoteSettings || readLocalEdenX1VoteSettings()),
        [key]: Boolean(event.target.checked),
      });
    });
  });
  document.querySelectorAll('input[name="edenContributionRankingMode"]').forEach((input) => {
    input.addEventListener('change', (event) => {
      if (!event.target.checked) return;
      saveEdenX1VoteSettings({
        ...(state.edenX1VoteSettings || readLocalEdenX1VoteSettings()),
        contributionRankingMode: normalizeEdenX1ContributionRankingMode(event.target.value),
      });
    });
  });
  const deadlineInput = $id('dashEdenVoteClosesAtInput');
  const persistDeadline = () => {
    if (!deadlineInput) return;
    deadlineInput.setCustomValidity('');
    const closesAt = fromEdenVoteDatetimeLocal(deadlineInput.value);
    if (deadlineInput.value && !closesAt) {
      deadlineInput.setCustomValidity(dashT('adminEdenVotesDeadlineInvalid'));
      deadlineInput.reportValidity();
      return;
    }
    const currentSettings = normalizeEdenX1VoteSettings(
      state.edenX1VoteSettings || readLocalEdenX1VoteSettings()
    );
    if (hasEdenX1VoteSeasonMismatch(currentSettings)) {
      renderEdenX1VoteSettings();
      return;
    }
    if (currentSettings.closesAt === closesAt) {
      renderEdenX1VoteSettings();
      return;
    }
    saveEdenX1VoteSettings({ ...currentSettings, closesAt });
  };
  deadlineInput?.addEventListener('input', () => deadlineInput.setCustomValidity(''));
  deadlineInput?.addEventListener('change', persistDeadline);
  $id('dashEdenVoteSaveDeadlineBtn')?.addEventListener('click', persistDeadline);
  $id('dashEdenVoteClearDeadlineBtn')?.addEventListener('click', () => {
    if (!deadlineInput) return;
    deadlineInput.value = '';
    persistDeadline();
  });
}

function formatSignedPoints(points) {
  const n = Number(points || 0);
  if (!n) return '0';
  return `${n > 0 ? '+' : '-'}${formatLocaleNumber(Math.abs(n), getDashboardLang())}`;
}

function conductCategoryLabel(categoryKey) {
  const key = String(categoryKey || '');
  return (
    dashT(CONDUCT_CATEGORY_I18N_KEYS[key] || '') || R5_ADJUSTMENT_CATEGORIES[key]?.label || key
  );
}

function conductCreatedAtLabel(record) {
  const raw = record?.createdAt;
  const date =
    typeof raw?.toDate === 'function'
      ? raw.toDate()
      : typeof raw === 'string'
        ? new Date(raw)
        : null;
  if (!date || Number.isNaN(date.getTime())) return dashT('adminConductDatePending');
  return formatLocaleDate(date, getDashboardLang(), {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function conductCreatedAtMs(record) {
  const raw = record?.createdAt;
  if (typeof raw?.toMillis === 'function') return raw.toMillis();
  if (typeof raw?.toDate === 'function') return raw.toDate().getTime();
  return Date.parse(raw || '') || 0;
}

function hydrateConductSummaryTableLabels(root) {
  if (!root) return;
  root.querySelectorAll('table').forEach((table) => {
    table.classList.add('dash-table--stack');
    const labels = Array.from(table.querySelectorAll('thead th')).map((th) =>
      (th.textContent || '').replace(/\s+/g, ' ').trim()
    );
    table.querySelectorAll('tbody tr').forEach((row) => {
      Array.from(row.children).forEach((cell, index) => {
        if (cell.tagName === 'TD' && labels[index]) cell.dataset.label = labels[index];
      });
    });
  });
}

function collectConductPlayerSummary(rows) {
  const byPlayer = new Map();
  rows.forEach((record) => {
    const playerName = String(record?.playerName || '').trim();
    const playerKey = String(record?.playerKey || compactPlayerIdentity(playerName)).trim();
    if (!playerKey || !playerName) return;
    if (!byPlayer.has(playerKey)) {
      byPlayer.set(playerKey, {
        playerName,
        entries: 0,
        points: 0,
        categoryCounts: new Map(),
        latestMs: 0,
        latestLabel: dashT('adminConductDatePending'),
      });
    }
    const row = byPlayer.get(playerKey);
    const points = Number(record.points || 0);
    row.entries += 1;
    row.points += Number.isFinite(points) ? points : 0;
    const categoryKey = String(record.category || '').trim();
    if (categoryKey) {
      row.categoryCounts.set(categoryKey, (row.categoryCounts.get(categoryKey) || 0) + 1);
    }
    const createdMs = conductCreatedAtMs(record);
    if (createdMs >= row.latestMs) {
      row.latestMs = createdMs;
      row.latestLabel = conductCreatedAtLabel(record);
    }
  });
  return Array.from(byPlayer.values()).sort(
    (a, b) =>
      b.points - a.points || b.entries - a.entries || a.playerName.localeCompare(b.playerName)
  );
}

function formatConductCategoryBreakdown(categoryCounts) {
  const parts = Array.from(categoryCounts || [])
    .sort(
      (a, b) => b[1] - a[1] || conductCategoryLabel(a[0]).localeCompare(conductCategoryLabel(b[0]))
    )
    .map(([categoryKey, count]) => `${conductCategoryLabel(categoryKey)} ${count}`);
  if (!parts.length) return '<span style="color:var(--text-dim)">--</span>';
  return parts.map(esc).join(' / ');
}

function renderConductMatchedPlayerCell(row) {
  const playerName = row?.playerName || '';
  return `<span class="dash-duty-player-stack">
    <strong class="dash-duty-cell-value">${esc(playerName)}</strong>
    <span class="dash-duty-match-confirm"><span>${esc(dashT('adminExGuildMatchTo'))}</span><b>${esc(playerName)}</b></span>
  </span>`;
}

function renderConductSummary(rows) {
  const host = $id('dashConductSummary');
  if (!host) return;
  if (!rows.length) {
    host.innerHTML = '';
    return;
  }
  const summaryRows = collectConductPlayerSummary(rows);
  const totalPoints = rows.reduce((sum, record) => {
    const points = Number(record.points || 0);
    return sum + (Number.isFinite(points) ? points : 0);
  }, 0);
  const bonusRows = rows.filter((record) => Number(record.points || 0) > 0).length;
  const penaltyRows = rows.filter((record) => Number(record.points || 0) < 0).length;
  const latestRow = rows.reduce((latest, record) => {
    return conductCreatedAtMs(record) > conductCreatedAtMs(latest) ? record : latest;
  }, rows[0]);
  host.innerHTML = `<div class="dash-duty-upload-summary">
    <div class="dash-duty-summary-kpis">
      <div class="dash-duty-summary-kpi"><strong>${rows.length}</strong><span>${esc(dashT('adminSummaryEntries'))}</span></div>
      <div class="dash-duty-summary-kpi"><strong>${esc(formatSignedPoints(totalPoints))}</strong><span>${esc(dashT('adminSummaryPoints'))}</span></div>
      <div class="dash-duty-summary-kpi"><strong>${bonusRows}</strong><span>${esc(dashT('adminSummaryBonus'))}</span></div>
      <div class="dash-duty-summary-kpi"><strong>${penaltyRows}</strong><span>${esc(dashT('adminSummaryPenalty'))}</span></div>
      <div class="dash-duty-summary-kpi"><strong>${summaryRows.length}</strong><span>${esc(dashT('adminSummaryPlayers'))}</span></div>
      <div class="dash-duty-summary-kpi"><strong>${esc(conductCreatedAtLabel(latestRow))}</strong><span>${esc(dashT('adminSummaryLatest'))}</span></div>
    </div>
    <div class="dash-duty-summary-table-wrap">
      <table class="dash-duty-summary-table">
        <thead><tr><th>${esc(dashT('adminDutySummaryPlayer'))}</th><th>${esc(dashT('adminConductPoints'))}</th><th>${esc(dashT('adminDutySummaryEntries'))}</th><th>${esc(dashT('adminConductCategory'))}</th><th>${esc(dashT('adminDutySummaryTimes'))}</th></tr></thead>
        <tbody>${summaryRows
          .map((row) => {
            const pointsClass = row.points >= 0 ? 'dash-positive' : 'dash-negative';
            return `<tr>
          <td>${renderConductMatchedPlayerCell(row)}</td>
          <td><span class="dash-duty-cell-value ${pointsClass}">${esc(formatSignedPoints(row.points))}</span></td>
          <td><span class="dash-duty-cell-value">${row.entries}</span></td>
          <td><span class="dash-duty-cell-value dash-duty-status-breakdown">${formatConductCategoryBreakdown(row.categoryCounts)}</span></td>
          <td><span class="dash-duty-cell-value dash-duty-times">${esc(row.latestLabel)}</span></td>
        </tr>`;
          })
          .join('')}</tbody>
      </table>
    </div>
  </div>`;
  hydrateConductSummaryTableLabels(host);
}

function setConductStatus(message = '', type = 'info') {
  const el = $id('dashConductStatus');
  if (!el) return;
  el.textContent = message;
  el.className = `dash-upload-status ${message ? type : 'hidden'}`;
}

function readRosterDisplayName(member) {
  if (!member) return '';
  if (typeof member === 'string') return stripGuildTagsFromPlayerName(member);
  return stripGuildTagsFromPlayerName(member.name || '');
}

function collectConductPlayerOptions() {
  const players = new Map();
  const addPlayer = (name) => {
    const cleanName = stripGuildTagsFromPlayerName(name);
    if (!cleanName) return;
    try {
      const identity = resolveR5PlayerIdentity({ name: cleanName });
      players.set(identity.playerKey, identity.playerName);
    } catch (e) {}
  };

  const latestRoster = state.rosterSnapshots?.length
    ? state.rosterSnapshots[state.rosterSnapshots.length - 1]?.members || []
    : [];
  latestRoster.forEach((member) => addPlayer(readRosterDisplayName(member)));
  (state.rosterNames || []).forEach(addPlayer);
  (state._lastRenderedAdjustedPlayerSummary || state._lastRenderedPlayerSummary || []).forEach(
    (row) => addPlayer(row.name)
  );
  (state.exGuildContributions || []).forEach((row) => addPlayer(row.playerName));
  (state.r5Adjustments || []).forEach((row) => addPlayer(row.playerName));

  return [...players.entries()]
    .map(([playerKey, playerName]) => ({ playerKey, playerName }))
    .sort((a, b) => a.playerName.localeCompare(b.playerName));
}

function getConductPlayerSearchParts() {
  const rawQuery = ($id('dashConductPlayerSearchInput')?.value || '').trim();
  return {
    rawQuery,
    textQuery: rawQuery.toLowerCase(),
    compactQuery: compactPlayerIdentity(rawQuery),
  };
}

function conductPlayerOptionMatches(row, textQuery, compactQuery) {
  if (!textQuery && !compactQuery) return true;
  const playerName = String(row?.playerName || '');
  const playerKey = String(row?.playerKey || '');
  return (
    playerName.toLowerCase().includes(textQuery) ||
    compactPlayerIdentity(playerName).includes(compactQuery) ||
    playerKey.includes(compactQuery)
  );
}

function setConductPlayerSearchExpanded(expanded, options = {}) {
  const input = $id('dashConductPlayerSearchInput');
  const button = $id('dashConductPlayerSearchBtn');
  if (!input) return;
  input.classList.toggle('hidden', !expanded);
  button?.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  if (!expanded) {
    input.value = '';
    renderConductPlayerOptions($id('dashConductPlayer')?.value || '');
  } else if (options.focus) {
    requestAnimationFrame(() => {
      input.focus();
      input.select();
    });
  }
}

function syncConductManualPlayerInput(options = {}) {
  const select = $id('dashConductPlayer');
  const input = $id('dashConductManualPlayerInput');
  if (!select || !input) return;
  const manual = select.value === CONDUCT_MANUAL_PLAYER_VALUE;
  input.classList.toggle('hidden', !manual);
  if (!manual) {
    input.value = '';
    input.setAttribute('aria-invalid', 'false');
    return;
  }
  if (options.prefill && !input.value.trim()) input.value = options.prefill;
  if (options.focus) {
    requestAnimationFrame(() => {
      input.focus();
      input.select();
    });
  }
}

function conductManualPlayerOptionHtml() {
  return `<option value="${CONDUCT_MANUAL_PLAYER_VALUE}">${esc(dashT('adminConductManualPlayerOption'))}</option>`;
}

function renderConductPlayerOptions(preferredPlayerKey = '') {
  const select = $id('dashConductPlayer');
  if (!select) return;
  const options = state._conductPlayerOptions || [];
  const { rawQuery, textQuery, compactQuery } = getConductPlayerSearchParts();
  const filtered = options.filter((row) =>
    conductPlayerOptionMatches(row, textQuery, compactQuery)
  );
  select.innerHTML = [
    ...filtered.map(
      (row) =>
        `<option value="${esc(row.playerKey)}" data-player-name="${esc(row.playerName)}">${esc(row.playerName)}</option>`
    ),
    conductManualPlayerOptionHtml(),
  ].join('');
  const nextValue = filtered.some((row) => row.playerKey === preferredPlayerKey)
    ? preferredPlayerKey
    : preferredPlayerKey === CONDUCT_MANUAL_PLAYER_VALUE || !filtered.length
      ? CONDUCT_MANUAL_PLAYER_VALUE
      : filtered[0]?.playerKey || CONDUCT_MANUAL_PLAYER_VALUE;
  select.value = nextValue;
  syncConductManualPlayerInput({
    prefill: nextValue === CONDUCT_MANUAL_PLAYER_VALUE ? rawQuery : '',
  });
}

function renderConductPlayerPicker() {
  const select = $id('dashConductPlayer');
  if (!select) return;
  const previous = select.value;
  const options = collectConductPlayerOptions();
  const signature = options.map((row) => `${row.playerKey}:${row.playerName}`).join('|');
  select.dataset.signature = signature;
  state._conductPlayerOptions = options;
  renderConductPlayerOptions(previous);
}

function renderConductCategoryPicker() {
  const select = $id('dashConductCategory');
  if (!select) return;
  const previous = select.value;
  const signature = R5_ADJUSTMENT_CATEGORY_KEYS.map(
    (key) => `${key}:${conductCategoryLabel(key)}`
  ).join('|');
  if (select.dataset.signature !== signature) {
    select.dataset.signature = signature;
    select.innerHTML = R5_ADJUSTMENT_CATEGORY_KEYS.map(
      (key) => `<option value="${esc(key)}">${esc(conductCategoryLabel(key))}</option>`
    ).join('');
  }
  select.value = R5_ADJUSTMENT_CATEGORY_KEYS.includes(previous) ? previous : 'banner_help';
}

// The list filter mirrors the picker above: options are rebuilt only when their
// labels change, so a language switch re-labels them in place.
function renderConductCategoryFilter() {
  const select = $id('dashConductCategoryFilter');
  if (!select) return;
  const previous = select.value;
  const allLabel = dashT('adminSuggestFilterAll');
  const signature = [`all:${allLabel}`]
    .concat(R5_ADJUSTMENT_CATEGORY_KEYS.map((key) => `${key}:${conductCategoryLabel(key)}`))
    .join('|');
  if (select.dataset.signature !== signature) {
    select.dataset.signature = signature;
    select.innerHTML = [
      `<option value="">${esc(allLabel)}</option>`,
      ...R5_ADJUSTMENT_CATEGORY_KEYS.map(
        (key) => `<option value="${esc(key)}">${esc(conductCategoryLabel(key))}</option>`
      ),
    ].join('');
  }
  // An unknown value falls back to All rather than leaving a filter selected
  // that matches nothing.
  select.value = R5_ADJUSTMENT_CATEGORY_KEYS.includes(previous) ? previous : '';
}

function resetConductForm() {
  state.r5EditingId = '';
  state._r5EditingFingerprint = '';
  const form = $id('dashConductForm');
  if (form) form.reset();
  setConductPlayerSearchExpanded(false);
  renderConductCategoryPicker();
  renderConductPlayerPicker();
  const category = $id('dashConductCategory')?.value || 'banner_help';
  const points = $id('dashConductPoints');
  if (points) points.value = defaultR5PointsForCategory(category);
  $id('dashConductCancelEditBtn')?.classList.add('hidden');
  const saveLabel = $id('dashConductSaveBtn')?.querySelector('span');
  if (saveLabel) saveLabel.textContent = dashT('adminConductSave');
  finishAdminEditSession();
}

function startConductEdit(id) {
  const record = (state.r5Adjustments || []).find((item) => item.id === id);
  if (!record) return;
  adminEditGuard.begin('conduct-form', dashboardCloudBaseRevision);
  state.r5EditingId = id;
  state._r5EditingFingerprint = conductAdjustmentFingerprint(record);
  setConductPlayerSearchExpanded(false);
  renderConductPlayerPicker();
  renderConductCategoryPicker();
  const player = $id('dashConductPlayer');
  if (player) player.value = record.playerKey;
  syncConductManualPlayerInput();
  const category = $id('dashConductCategory');
  if (category) category.value = record.category;
  const points = $id('dashConductPoints');
  if (points) points.value = record.points;
  const note = $id('dashConductNote');
  if (note) note.value = record.note || '';
  $id('dashConductCancelEditBtn')?.classList.remove('hidden');
  const saveLabel = $id('dashConductSaveBtn')?.querySelector('span');
  if (saveLabel) saveLabel.textContent = dashT('adminConductUpdate');
}

function renderConductAdjustments() {
  const list = $id('dashConductList');
  if (!list) return;
  renderConductCategoryPicker();
  renderConductCategoryFilter();
  renderConductPlayerPicker();
  const seasonEl = $id('dashConductSeason');
  if (seasonEl) seasonEl.textContent = dashT('adminConductSeasonLabel', { season: state.r5Season });
  const category = $id('dashConductCategory')?.value || 'banner_help';
  const points = $id('dashConductPoints');
  if (points && !points.value) points.value = defaultR5PointsForCategory(category);

  const searchEl = $id('dashConductSearch');
  const searchQuery = searchEl?.value || '';
  // Empty means every category. The filter answers "which bonus?" — before it,
  // a season of merits and penalties could only be read by scrolling.
  const categoryFilter = $id('dashConductCategoryFilter')?.value || '';

  const rows = filterR5Adjustments(state.r5Adjustments, {
    season: state.r5Season,
    category: categoryFilter,
    playerQuery: searchQuery,
  })
    .slice()
    .sort((a, b) => {
      const aMs =
        typeof a.createdAt?.toMillis === 'function'
          ? a.createdAt.toMillis()
          : Date.parse(a.createdAt || '') || 0;
      const bMs =
        typeof b.createdAt?.toMillis === 'function'
          ? b.createdAt.toMillis()
          : Date.parse(b.createdAt || '') || 0;
      return bMs - aMs;
    });

  conductBulkPanel.render();
  ensureConductSuggestionsLoaded();
  renderConductSuggestionReview();
  renderConductSummary(rows);
  if (!rows.length) {
    // "Nothing this season yet" is only true with no filter narrowing the list;
    // a category with no entries is the common case now that it can be picked.
    const filtered = Boolean(categoryFilter || searchQuery.trim());
    list.innerHTML = `<div class="dash-empty">${esc(
      dashT(filtered ? 'adminConductNoMatch' : 'adminConductEmpty')
    )}</div>`;
    return;
  }
  // A season accumulates hundreds of adjustments; the list pages like the
  // other long admin tables instead of pushing everything below it off-screen.
  const conductPage = resolveAdminTablePage(
    'conduct',
    `${state.r5Season || ''}|${categoryFilter}|${searchQuery}|${rows.length}`,
    rows
  );
  list.innerHTML =
    conductPage.rows
      .map((record) => {
        const pointsValue = Number(record.points || 0);
        return `<article class="dash-conduct-row">
        <div>
          <strong>${esc(record.playerName)}</strong>
          <span>${esc(conductCategoryLabel(record.category))} · ${esc(conductCreatedAtLabel(record))}</span>
          ${record.note ? `<p>${esc(record.note)}</p>` : ''}
        </div>
        <div class="dash-conduct-row-actions">
          <b class="${pointsValue >= 0 ? 'dash-positive' : 'dash-negative'}">${formatSignedPoints(pointsValue)}</b>
          <button class="dash-btn dash-btn-xs" type="button" data-conduct-edit="${esc(record.id)}">${esc(dashT('adminEdit'))}</button>
          <button class="dash-btn dash-btn-xs dash-btn-danger" type="button" data-conduct-delete="${esc(record.id)}">${esc(dashT('adminDelete'))}</button>
        </div>
      </article>`;
      })
      .join('') +
    renderAdminTablePager('conduct', conductPage, 'dashConductList', { showAll: true });

  bindAdminTablePager(list, 'conduct', conductPage, () => {
    renderConductAdjustments();
    const nextSearch = $id('dashConductSearch');
    if (nextSearch) nextSearch.focus();
  });

  list.querySelectorAll('[data-conduct-edit]').forEach((btn) => {
    btn.addEventListener('click', () => startConductEdit(btn.dataset.conductEdit));
  });
  list.querySelectorAll('[data-conduct-delete]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.conductDelete;
      if (!id || !confirm(dashT('adminConductDeleteConfirm'))) return;
      try {
        await deleteConductAdjustmentRecord(id);
        refreshAlliancePublicConductAdjustments();
        renderConductAdjustments();
        await savePublicConductSnapshot();
        render();
        setConductStatus(dashT('adminConductDeleted'), 'success');
      } catch (err) {
        setConductStatus(
          showCloudSyncFailure(err, 'Bonus team effort points delete failed'),
          'error'
        );
      }
    });
  });
  mountConductBulkSelect(list, conductPage.rows);
}

// PNG/CSV of the season's adjustments grouped by player, following the list's
// category filter. The export module loads on first use.
async function exportConductAdjustments(kind) {
  try {
    const module = await import('./conduct-adjustment-export.js');
    const category = $id('dashConductCategoryFilter')?.value || '';
    const model = module.buildConductExportModel(state.r5Adjustments, {
      season: state.r5Season,
      category,
      categoryLabel: conductCategoryLabel,
    });
    if (!model.entryCount) {
      setConductStatus(dashT('adminConductExportEmpty'), 'info');
      return;
    }
    if (kind === 'csv') {
      await module.downloadConductExportCsv(model);
      return;
    }
    const light = document.documentElement?.dataset?.theme === 'light';
    await module.downloadConductExportPng(model, {
      title: dashT('adminConductTitle'),
      seasonLabel: dashT('adminConductSeasonLabel', { season: state.r5Season }),
      totalLabel: dashT('adminConductExportTotal'),
      emptyLabel: dashT('adminConductExportEmpty'),
      theme: light ? 'light' : 'dark',
    });
  } catch (err) {
    console.error('Bonus team effort export failed:', err);
    setConductStatus(err?.message || String(err || ''), 'error');
  }
}

// One adjustment through the same delete path the row's own button uses.
async function deleteConductAdjustmentRecord(id) {
  if (state.cloudSyncConfigured === false) {
    deleteLocalR5Adjustment(id);
  } else {
    const current = (state.r5Adjustments || []).find((record) => record.id === id);
    await deleteR5Adjustment(id, {
      expectedFingerprint: conductAdjustmentFingerprint(current),
    });
  }
  state.r5Adjustments = (state.r5Adjustments || []).filter((record) => record.id !== id);
}

// Batch delete for the visible conduct adjustments. Each goes through the
// single-delete path; a failure stops the batch and reports what was removed.
function mountConductBulkSelect(list, rows) {
  const articles = Array.from(list.querySelectorAll(':scope > .dash-conduct-row'));
  mountBulkSelect(list, {
    scope: 'conduct',
    t: dashT,
    items: rows.map((record, index) => ({
      id: record.id,
      slot: articles[index]?.firstElementChild || null,
      label: record.playerName || record.id,
    })),
    actions: [
      {
        id: 'delete',
        label: dashT('adminBulkDelete'),
        danger: true,
        run: async (ids) => {
          if (!confirm(dashT('adminBulkDeleteConfirm', { count: ids.length }))) return false;
          let deleted = 0;
          try {
            for (const id of ids) {
              await deleteConductAdjustmentRecord(id);
              deleted += 1;
            }
          } catch (err) {
            setConductStatus(
              showCloudSyncFailure(err, 'Bonus team effort points delete failed'),
              'error'
            );
          }
          if (!deleted) return false;
          refreshAlliancePublicConductAdjustments();
          renderConductAdjustments();
          await savePublicConductSnapshot();
          render();
          if (deleted === ids.length) {
            setConductStatus(dashT('adminBulkConductDeleted', { count: deleted }), 'success');
          }
          return true;
        },
      },
    ],
  });
}

function hasLocalConductAdjustments() {
  try {
    const rows = JSON.parse(localStorage.getItem(R5_ADJUSTMENTS_LOCAL_KEY) || '[]');
    return Array.isArray(rows) && rows.length > 0;
  } catch {
    return false;
  }
}

function refreshAlliancePublicConductAdjustments() {
  state.alliancePublicConductAdjustments = sanitizePublicR5Adjustments(
    state.r5Adjustments,
    state.r5Season
  );
  state.alliancePublicConductSnapshotLoaded = true;
  publishAllianceViewContributionModel();
}

async function loadConductAdjustmentsForSeason() {
  state.r5Season = state.r5Season || getDashboardR5SeasonKey();
  if (state.cloudSyncConfigured === false) {
    state.r5Adjustments = loadLocalR5Adjustments(state.r5Season);
    refreshAlliancePublicConductAdjustments();
    renderConductAdjustments();
    return;
  }
  if (!state.adminIsAdmin && !hasLocalConductAdjustments()) return;
  try {
    state.r5Adjustments = await loadR5Adjustments(state.r5Season);
    refreshAlliancePublicConductAdjustments();
    renderConductAdjustments();
  } catch (err) {
    showCloudSyncFailure(err, 'Conduct adjustments load failed');
  }
}

async function savePublicConductSnapshot() {
  if (blockEdenArchiveWrite('save conduct snapshot')) return false;
  const canCloudSave = state.cloudSyncConfigured !== false && state.adminIsAdmin === true;
  return saveDashboardAuxiliaryRecords({
    cloud: canCloudSave,
    immediate: true,
    awaitCloud: canCloudSave,
  });
}

// --- Conduct bulk paste ------------------------------------------------------
// One textarea, one preview, one batched write. Rows are re-parsed from the
// textarea on every keystroke so the preview can never drift from the text the
// admin is looking at; the only extra state is the set of line numbers they
// unticked. The same panel drives superadmin adjustments and admin suggestions,
// which differ only in what a row is saved as.

function conductRecordSignature(record) {
  return [
    record?.playerKey || '',
    record?.category || '',
    Number(record?.points || 0),
    String(record?.note || '').trim(),
  ].join('|');
}

function existingConductSignatures() {
  const signatures = new Set();
  (Array.isArray(state.r5Adjustments) ? state.r5Adjustments : []).forEach((record) => {
    if (record?.season !== state.r5Season) return;
    signatures.add(conductRecordSignature(record));
  });
  return signatures;
}

function existingConductSuggestionSignatures() {
  const signatures = new Set();
  (Array.isArray(state.conductSuggestions) ? state.conductSuggestions : []).forEach((record) => {
    if (record?.season !== state.r5Season || record?.status === 'rejected') return;
    signatures.add(conductRecordSignature(record));
  });
  return signatures;
}

function createConductBulkPanel(config) {
  const excluded = new Set();

  function defaultCategory() {
    const value = $id(config.categoryId)?.value || '';
    return R5_ADJUSTMENT_CATEGORY_KEYS.includes(value) ? value : 'penalty_other';
  }

  function renderCategoryPicker() {
    const select = $id(config.categoryId);
    if (!select) return;
    const previous = select.value;
    const signature = R5_ADJUSTMENT_CATEGORY_KEYS.map(
      (key) => `${key}:${conductCategoryLabel(key)}`
    ).join('|');
    if (select.dataset.signature !== signature) {
      select.dataset.signature = signature;
      select.innerHTML = R5_ADJUSTMENT_CATEGORY_KEYS.map(
        (key) => `<option value="${esc(key)}">${esc(conductCategoryLabel(key))}</option>`
      ).join('');
    }
    select.value = R5_ADJUSTMENT_CATEGORY_KEYS.includes(previous) ? previous : 'penalty_other';
  }

  function readDraft() {
    const parsed = parseConductBulkText($id(config.inputId)?.value || '', {
      defaultCategory: defaultCategory(),
    });
    const existing = config.existingSignatures();
    const rows = parsed.rows.map((row) => ({
      ...row,
      duplicate: existing.has(conductRecordSignature(row)),
      included: !excluded.has(row.lineNumber),
    }));
    return { ...parsed, rows, selected: rows.filter((row) => row.included) };
  }

  function setAddButton(count) {
    const addBtn = $id(config.addBtnId);
    if (!addBtn) return;
    addBtn.disabled = !count;
    const label = addBtn.querySelector('span');
    if (!label) return;
    label.textContent = count
      ? dashT(config.addCountLabelKey, { count })
      : dashT(config.addLabelKey);
  }

  function render() {
    const host = $id(config.previewId);
    if (!host) return;
    renderCategoryPicker();
    const { rows, errors, truncated, selected } = readDraft();

    if (!rows.length && !errors.length) {
      host.innerHTML = `<div class="dash-empty">${esc(dashT('adminConductBulkEmpty'))}</div>`;
      setAddButton(0);
      return;
    }

    const duplicates = rows.filter((row) => row.duplicate).length;
    const notices = [
      `<span>${esc(dashT('adminConductBulkCount', { count: selected.length, total: rows.length }))}</span>`,
    ];
    if (duplicates) {
      notices.push(
        `<span class="dash-conduct-bulk-warn">${esc(dashT('adminConductBulkDuplicates', { count: duplicates }))}</span>`
      );
    }
    if (truncated) {
      notices.push(
        `<span class="dash-conduct-bulk-warn">${esc(dashT('adminConductBulkTruncated', { max: CONDUCT_BULK_MAX_ROWS }))}</span>`
      );
    }

    const rowsHtml = rows
      .map((row) => {
        const pointsClass = row.points >= 0 ? 'dash-positive' : 'dash-negative';
        return `<label class="dash-conduct-bulk-row${row.duplicate ? ' is-duplicate' : ''}">
        <input type="checkbox" data-conduct-bulk-line="${row.lineNumber}"${row.included ? ' checked' : ''}>
        <strong>${esc(row.playerName)}</strong>
        <b class="${pointsClass}">${esc(formatSignedPoints(row.points))}</b>
        <span>${esc(conductCategoryLabel(row.category))}</span>
        <small>${esc(row.note || '')}</small>
        ${row.duplicate ? `<em>${esc(dashT('adminConductBulkDuplicate'))}</em>` : ''}
      </label>`;
      })
      .join('');

    const errorsHtml = errors.length
      ? `<div class="dash-conduct-bulk-errors">${errors
          .map(
            (error) =>
              `<p><b>${esc(dashT('adminConductBulkLine', { line: error.lineNumber }))}</b> ${esc(error.message)}</p>`
          )
          .join('')}</div>`
      : '';

    host.innerHTML = `<div class="dash-conduct-bulk-notices">${notices.join('')}</div>
    <div class="dash-conduct-bulk-rows">${rowsHtml}</div>
    ${errorsHtml}`;

    host.querySelectorAll('[data-conduct-bulk-line]').forEach((box) => {
      box.addEventListener('change', () => {
        const line = Number(box.dataset.conductBulkLine);
        if (box.checked) excluded.delete(line);
        else excluded.add(line);
        render();
      });
    });

    setAddButton(selected.length);
  }

  function clear() {
    const input = $id(config.inputId);
    if (input) input.value = '';
    excluded.clear();
    render();
  }

  async function submit() {
    const addBtn = $id(config.addBtnId);
    const { selected } = readDraft();
    if (!selected.length) return;
    if (!confirm(dashT(config.confirmKey, { count: selected.length }))) return;

    if (addBtn) addBtn.disabled = true;
    let saved = 0;
    const failures = [];
    try {
      for (const row of selected) {
        config.setStatus(
          dashT('adminConductBulkSaving', { done: saved + 1, total: selected.length }),
          'info'
        );
        try {
          await config.saveRow(row);
          saved += 1;
        } catch (err) {
          failures.push({ row, message: err?.message || String(err) });
        }
      }
    } finally {
      if (saved) await config.afterSave();
      if (addBtn) addBtn.disabled = false;
    }

    if (!failures.length) {
      clear();
      config.setStatus(dashT(config.savedKey, { count: saved }), 'success');
      return;
    }
    // Keep the pasted text so the admin can retry the rows that did not land.
    render();
    config.setStatus(
      `${dashT('adminConductBulkPartial', { count: saved, failed: failures.length })} ${failures[0].message}`,
      'error'
    );
  }

  function bind() {
    const input = $id(config.inputId);
    if (!input || input.dataset.bound) return;
    input.dataset.bound = '1';
    renderCategoryPicker();
    input.addEventListener('input', () => {
      excluded.clear();
      render();
    });
    $id(config.categoryId)?.addEventListener('change', render);
    $id(config.clearBtnId)?.addEventListener('click', clear);
    $id(config.addBtnId)?.addEventListener('click', () => {
      submit().catch((err) => {
        config.setStatus(showCloudSyncFailure(err, config.failureLabel), 'error');
      });
    });
    render();
  }

  return { render, clear, bind };
}

const conductBulkPanel = createConductBulkPanel({
  inputId: 'dashConductBulkInput',
  categoryId: 'dashConductBulkCategory',
  previewId: 'dashConductBulkPreview',
  addBtnId: 'dashConductBulkAddBtn',
  clearBtnId: 'dashConductBulkClearBtn',
  addLabelKey: 'adminConductBulkAdd',
  addCountLabelKey: 'adminConductBulkAddCount',
  confirmKey: 'adminConductBulkConfirm',
  savedKey: 'adminConductBulkSaved',
  failureLabel: 'Bonus team effort points save failed',
  setStatus: (message, type) => setConductStatus(message, type),
  existingSignatures: () => existingConductSignatures(),
  saveRow: async (row) => {
    const record = {
      season: state.r5Season,
      playerKey: row.playerKey,
      playerName: row.playerName,
      category: row.category,
      points: row.points,
      note: row.note,
    };
    if (state.cloudSyncConfigured === false) createLocalR5Adjustment(record);
    else await createR5Adjustment(record);
  },
  afterSave: async () => {
    await loadConductAdjustmentsForSeason();
    await savePublicConductSnapshot();
    render();
  },
});

// --- Admin conduct suggestions ----------------------------------------------
// Any admin can propose points; only a superadmin turns a proposal into a real
// adjustment. The suggestion carries its author, so the review queue always
// answers "who asked for this".

function setSuggestStatus(message = '', type = 'info') {
  const el = $id('dashSuggestStatus');
  if (!el) return;
  el.textContent = message;
  el.className = `dash-upload-status ${message ? type : 'hidden'}`;
}

function currentAdminUid() {
  return state.adminUser?.uid || '';
}

function currentAdminLabel() {
  const user = state.adminUser;
  return user?.displayName || user?.email || user?.uid || 'admin';
}

function renderSuggestPlayerOptions() {
  const list = $id('dashSuggestPlayerOptions');
  if (!list) return;
  const options = collectConductPlayerOptions();
  const signature = options.map((row) => row.playerName).join('|');
  if (list.dataset.signature === signature) return;
  list.dataset.signature = signature;
  list.innerHTML = options
    .map((row) => `<option value="${esc(row.playerName)}"></option>`)
    .join('');
}

function renderSuggestCategoryPicker() {
  const select = $id('dashSuggestCategory');
  if (!select) return;
  const previous = select.value;
  const signature = R5_ADJUSTMENT_CATEGORY_KEYS.map(
    (key) => `${key}:${conductCategoryLabel(key)}`
  ).join('|');
  if (select.dataset.signature !== signature) {
    select.dataset.signature = signature;
    select.innerHTML = R5_ADJUSTMENT_CATEGORY_KEYS.map(
      (key) => `<option value="${esc(key)}">${esc(conductCategoryLabel(key))}</option>`
    ).join('');
  }
  select.value = R5_ADJUSTMENT_CATEGORY_KEYS.includes(previous) ? previous : 'banner_help';
}

function conductSuggestionStatusLabel(status) {
  const key = String(status || 'pending');
  return dashT(
    key === 'approved'
      ? 'adminSuggestStatusApproved'
      : key === 'rejected'
        ? 'adminSuggestStatusRejected'
        : 'adminSuggestStatusPending'
  );
}

function seasonConductSuggestions() {
  return (Array.isArray(state.conductSuggestions) ? state.conductSuggestions : []).filter(
    (record) => record?.season === state.r5Season
  );
}

function renderSuggestionRow(record, options = {}) {
  const pointsValue = Number(record.points || 0);
  const status = normalizeConductSuggestionStatus(record.status);
  const meta = [
    conductCategoryLabel(record.category),
    conductCreatedAtLabel(record),
    options.showAuthor
      ? dashT('adminSuggestBy', { admin: record.suggestedByName || record.suggestedBy })
      : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const actions = (options.actions || []).join('');
  return `<article class="dash-conduct-row dash-suggestion-row" data-suggestion-status="${esc(status)}">
    <div>
      <strong>${esc(record.playerName)}</strong>
      <span>${esc(meta)}</span>
      ${record.note ? `<p>${esc(record.note)}</p>` : ''}
      ${record.reviewNote ? `<p class="dash-suggestion-review-note">${esc(record.reviewNote)}</p>` : ''}
    </div>
    <div class="dash-conduct-row-actions">
      <span class="dash-suggestion-badge" data-status="${esc(status)}">${esc(conductSuggestionStatusLabel(status))}</span>
      <b class="${pointsValue >= 0 ? 'dash-positive' : 'dash-negative'}">${formatSignedPoints(pointsValue)}</b>
      ${actions}
    </div>
  </article>`;
}

function renderOwnConductSuggestions() {
  const list = $id('dashSuggestList');
  if (!list) return;
  renderSuggestCategoryPicker();
  renderSuggestPlayerOptions();
  const seasonEl = $id('dashSuggestSeason');
  if (seasonEl) seasonEl.textContent = dashT('adminConductSeasonLabel', { season: state.r5Season });
  const points = $id('dashSuggestPoints');
  if (points && !points.value) {
    points.value = defaultR5PointsForCategory($id('dashSuggestCategory')?.value || 'banner_help');
  }

  const query = ($id('dashSuggestSearch')?.value || '').trim().toLowerCase();
  const uid = currentAdminUid();
  const rows = seasonConductSuggestions()
    .filter((record) => !uid || record.suggestedBy === uid)
    .filter((record) => !query || (record.playerName || '').toLowerCase().includes(query));

  if (!rows.length) {
    list.innerHTML = `<div class="dash-empty">${esc(dashT('adminSuggestEmpty'))}</div>`;
    return;
  }
  list.innerHTML = rows
    .map((record) =>
      renderSuggestionRow(record, {
        actions:
          record.status === 'pending'
            ? [
                `<button class="dash-btn dash-btn-xs dash-btn-danger" type="button" data-suggestion-withdraw="${esc(record.id)}">${esc(dashT('adminSuggestWithdraw'))}</button>`,
              ]
            : [],
      })
    )
    .join('');

  list.querySelectorAll('[data-suggestion-withdraw]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.suggestionWithdraw;
      if (!id || !confirm(dashT('adminSuggestWithdrawConfirm'))) return;
      try {
        if (state.cloudSyncConfigured === false) deleteLocalConductSuggestion(id);
        else await deleteConductSuggestion(id);
        await loadConductSuggestionsForSeason();
        setSuggestStatus(dashT('adminSuggestWithdrawn'), 'success');
      } catch (err) {
        setSuggestStatus(showCloudSyncFailure(err, 'Suggestion withdraw failed'), 'error');
      }
    });
  });
}

// Review controls. Pending-only and capped by default: the reviewer's job is
// the queue, and a whole season of decided suggestions buries the few that
// still need an answer. Module-level rather than on `state` because nothing
// outside this panel reads them and `state` is a synced contract.
let conductReviewFilter = 'pending';
let conductReviewShowAll = false;

function renderConductSuggestionReview() {
  const list = $id('dashConductReviewList');
  if (!list) return;
  const allRows = seasonConductSuggestions();
  const summary = summarizeConductSuggestions(allRows, state.r5Season);
  const countEl = $id('dashConductReviewCount');
  if (countEl) {
    countEl.textContent = dashT('adminSuggestReviewCount', {
      pending: summary.pending,
      total: summary.total,
    });
  }

  const view = selectConductSuggestionsForReview(allRows, {
    filter: conductReviewFilter,
    showAll: conductReviewShowAll,
  });
  syncConductReviewControls(view);

  if (!allRows.length) {
    list.innerHTML = `<div class="dash-empty">${esc(dashT('adminSuggestReviewEmpty'))}</div>`;
    return;
  }
  if (!view.rows.length) {
    // The season has suggestions, just none under this filter — say which of
    // the two empty states this is rather than implying the queue is clear.
    list.innerHTML = `<div class="dash-empty">${esc(dashT('adminSuggestReviewNoneForFilter'))}</div>`;
    return;
  }
  list.innerHTML = view.rows
    .map((record) =>
      renderSuggestionRow(record, {
        showAuthor: true,
        actions:
          record.status === 'pending'
            ? [
                `<button class="dash-btn dash-btn-xs dash-btn-primary" type="button" data-suggestion-approve="${esc(record.id)}">${esc(dashT('adminSuggestApprove'))}</button>`,
                `<button class="dash-btn dash-btn-xs dash-btn-danger" type="button" data-suggestion-reject="${esc(record.id)}">${esc(dashT('adminSuggestReject'))}</button>`,
              ]
            : [],
      })
    )
    .join('');

  list.querySelectorAll('[data-suggestion-approve]').forEach((btn) => {
    btn.addEventListener('click', () => {
      void reviewConductSuggestionAction(btn.dataset.suggestionApprove, 'approved');
    });
  });
  list.querySelectorAll('[data-suggestion-reject]').forEach((btn) => {
    btn.addEventListener('click', () => {
      void reviewConductSuggestionAction(btn.dataset.suggestionReject, 'rejected');
    });
  });
}

// Keeps the filter pills, the cap toggle and approve-all describing the list
// that is actually on screen. Approve-all names its count because it is the
// number of adjustments a click is about to create.
function syncConductReviewControls(view) {
  document.querySelectorAll('[data-suggestion-filter]').forEach((button) => {
    const active = button.dataset.suggestionFilter === view.filter;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });

  const showAllBtn = $id('dashConductShowAllBtn');
  if (showAllBtn) {
    const expandable = view.hidden > 0 || conductReviewShowAll;
    showAllBtn.hidden = !expandable;
    showAllBtn.textContent = conductReviewShowAll
      ? dashT('adminSuggestShowFewer', { count: CONDUCT_SUGGESTION_REVIEW_PAGE_SIZE })
      : dashT('adminSuggestShowAll', { count: view.matched });
  }

  const approveAllBtn = $id('dashConductApproveAllBtn');
  if (approveAllBtn) {
    approveAllBtn.hidden = view.approvableIds.length === 0;
    approveAllBtn.textContent = dashT('adminSuggestApproveAll', {
      count: view.approvableIds.length,
    });
  }
}

function wireConductReviewControls() {
  document.querySelectorAll('[data-suggestion-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      conductReviewFilter = normalizeConductSuggestionReviewFilter(button.dataset.suggestionFilter);
      // Switching filters starts at the top of the new list rather than
      // carrying over an expansion the reviewer asked for on a different one.
      conductReviewShowAll = false;
      renderConductSuggestionReview();
    });
  });
  $id('dashConductShowAllBtn')?.addEventListener('click', () => {
    conductReviewShowAll = !conductReviewShowAll;
    renderConductSuggestionReview();
  });
  $id('dashConductApproveAllBtn')?.addEventListener('click', () => {
    void approveAllVisibleConductSuggestions();
  });
}

// Bulk approve of exactly what is on screen. Every row still mints its own
// adjustment, so this is a loop rather than one write, but it asks once and
// reloads once instead of per row. A failure part-way through leaves the
// approvals that already landed in place and says how many did not, because
// silently reporting success for a partial run is worse than the partial run.
async function approveAllVisibleConductSuggestions() {
  const view = selectConductSuggestionsForReview(seasonConductSuggestions(), {
    filter: conductReviewFilter,
    showAll: conductReviewShowAll,
  });
  const ids = view.approvableIds;
  if (!ids.length) return;
  if (!confirm(dashT('adminSuggestApproveAllConfirm', { count: ids.length }))) return;

  let done = 0;
  const failures = [];
  setConductStatus(dashT('adminConductSaving'), 'info');
  for (const id of ids) {
    const record = seasonConductSuggestions().find((entry) => entry.id === id);
    if (!record) continue;
    try {
      const payload = conductSuggestionToAdjustment(record);
      const created =
        state.cloudSyncConfigured === false
          ? createLocalR5Adjustment(payload)
          : await createR5Adjustment(payload);
      const adjustmentId = created?.id || '';
      if (state.cloudSyncConfigured === false) {
        reviewLocalConductSuggestion(id, { status: 'approved', reviewNote: '', adjustmentId });
      } else {
        await reviewConductSuggestion(id, { status: 'approved', reviewNote: '', adjustmentId });
      }
      done += 1;
    } catch (err) {
      failures.push(err);
    }
  }

  try {
    await loadConductSuggestionsForSeason();
    await loadConductAdjustmentsForSeason();
    await savePublicConductSnapshot();
    render();
  } catch (err) {
    setConductStatus(showCloudSyncFailure(err, 'Suggestion review failed'), 'error');
    return;
  }

  if (failures.length) {
    setConductStatus(
      dashT('adminSuggestApproveAllPartial', {
        done,
        count: ids.length,
        failed: failures.length,
      }),
      'error'
    );
    return;
  }
  setConductStatus(dashT('adminSuggestApproveAllDone', { count: done }), 'success');
}

async function reviewConductSuggestionAction(id, status) {
  const record = seasonConductSuggestions().find((entry) => entry.id === id);
  if (!record) return;
  const approving = status === 'approved';
  if (
    !confirm(
      dashT(approving ? 'adminSuggestApproveConfirm' : 'adminSuggestRejectConfirm', {
        player: record.playerName,
        points: formatSignedPoints(Number(record.points || 0)),
      })
    )
  ) {
    return;
  }
  const reviewNote = approving ? '' : prompt(dashT('adminSuggestRejectReason'), '') || '';

  try {
    setConductStatus(dashT('adminConductSaving'), 'info');
    let adjustmentId = '';
    if (approving) {
      // Mint the adjustment first: a suggestion marked approved without a
      // matching adjustment would silently award nothing.
      const payload = conductSuggestionToAdjustment(record);
      const created =
        state.cloudSyncConfigured === false
          ? createLocalR5Adjustment(payload)
          : await createR5Adjustment(payload);
      adjustmentId = created?.id || '';
    }
    if (state.cloudSyncConfigured === false) {
      reviewLocalConductSuggestion(id, { status, reviewNote, adjustmentId });
    } else {
      await reviewConductSuggestion(id, { status, reviewNote, adjustmentId });
    }
    await loadConductSuggestionsForSeason();
    if (approving) {
      await loadConductAdjustmentsForSeason();
      await savePublicConductSnapshot();
      render();
    }
    setConductStatus(
      dashT(approving ? 'adminSuggestApproved' : 'adminSuggestRejected'),
      approving ? 'success' : 'info'
    );
  } catch (err) {
    setConductStatus(showCloudSyncFailure(err, 'Suggestion review failed'), 'error');
  }
}

async function loadConductSuggestionsForSeason() {
  state.r5Season = state.r5Season || getDashboardR5SeasonKey();
  try {
    state.conductSuggestions =
      state.cloudSyncConfigured === false
        ? loadLocalConductSuggestions(state.r5Season)
        : await loadConductSuggestions(state.r5Season);
  } catch (err) {
    state.conductSuggestions = Array.isArray(state.conductSuggestions)
      ? state.conductSuggestions
      : [];
    showCloudSyncFailure(err, 'Conduct suggestions load failed');
  }
  renderOwnConductSuggestions();
  renderConductSuggestionReview();
}

function ensureConductSuggestionsLoaded() {
  if (state._conductSuggestionsLoaded) return;
  state._conductSuggestionsLoaded = true;
  void loadConductSuggestionsForSeason();
}

function renderConductSuggestPanel() {
  bindConductSuggestControls();
  renderOwnConductSuggestions();
  conductSuggestBulkPanel.render();
  ensureConductSuggestionsLoaded();
}

async function saveConductSuggestionRow(row) {
  const record = {
    season: state.r5Season,
    playerKey: row.playerKey,
    playerName: row.playerName,
    category: row.category,
    points: row.points,
    note: row.note,
    suggestedBy: currentAdminUid() || 'local-admin',
    suggestedByName: currentAdminLabel(),
  };
  if (state.cloudSyncConfigured === false) return createLocalConductSuggestion(record);
  return createConductSuggestion(record);
}

const conductSuggestBulkPanel = createConductBulkPanel({
  inputId: 'dashSuggestBulkInput',
  categoryId: 'dashSuggestBulkCategory',
  previewId: 'dashSuggestBulkPreview',
  addBtnId: 'dashSuggestBulkAddBtn',
  clearBtnId: 'dashSuggestBulkClearBtn',
  addLabelKey: 'adminSuggestBulkAdd',
  addCountLabelKey: 'adminSuggestBulkAddCount',
  confirmKey: 'adminSuggestBulkConfirm',
  savedKey: 'adminSuggestBulkSaved',
  failureLabel: 'Suggestion save failed',
  setStatus: (message, type) => setSuggestStatus(message, type),
  existingSignatures: () => existingConductSuggestionSignatures(),
  saveRow: (row) => saveConductSuggestionRow(row),
  afterSave: async () => {
    await loadConductSuggestionsForSeason();
  },
});

function bindConductSuggestControls() {
  const form = $id('dashSuggestForm');
  if (!form || form.dataset.bound) return;
  form.dataset.bound = '1';
  renderSuggestCategoryPicker();
  renderSuggestPlayerOptions();
  conductSuggestBulkPanel.bind();
  $id('dashSuggestCategory')?.addEventListener('change', (event) => {
    const points = $id('dashSuggestPoints');
    if (points) points.value = defaultR5PointsForCategory(event.target.value);
  });
  $id('dashSuggestSearch')?.addEventListener('input', renderOwnConductSuggestions);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const playerInput = $id('dashSuggestPlayer');
    const rawName = (playerInput?.value || '').trim();
    playerInput?.setAttribute('aria-invalid', 'false');
    if (!rawName) {
      setSuggestStatus(dashT('adminConductNoPlayers'), 'warn');
      playerInput?.setAttribute('aria-invalid', 'true');
      playerInput?.focus();
      return;
    }
    try {
      const identity = resolveR5PlayerIdentity({ name: rawName });
      setSuggestStatus(dashT('adminSuggestSaving'), 'info');
      await saveConductSuggestionRow({
        playerKey: identity.playerKey,
        playerName: identity.playerName,
        category: $id('dashSuggestCategory')?.value || 'banner_help',
        points: $id('dashSuggestPoints')?.value,
        note: $id('dashSuggestNote')?.value || '',
      });
      form.reset();
      renderSuggestCategoryPicker();
      const points = $id('dashSuggestPoints');
      if (points) points.value = defaultR5PointsForCategory($id('dashSuggestCategory')?.value);
      await loadConductSuggestionsForSeason();
      setSuggestStatus(dashT('adminSuggestSaved'), 'success');
    } catch (err) {
      setSuggestStatus(showCloudSyncFailure(err, 'Suggestion save failed'), 'error');
    }
  });
}

function bindConductControls() {
  const form = $id('dashConductForm');
  if (!form || form.dataset.bound) return;
  form.dataset.bound = '1';
  const category = $id('dashConductCategory');
  category?.addEventListener('change', () => {
    const points = $id('dashConductPoints');
    if (points) points.value = defaultR5PointsForCategory(category.value);
  });
  conductBulkPanel.bind();
  wireConductReviewControls();
  wireDutyPointWeights();
  void loadDutyPointWeights();
  wireRewardSettings();
  void loadRewardSettings();
  $id('dashConductCancelEditBtn')?.addEventListener('click', resetConductForm);
  $id('dashConductSearch')?.addEventListener('input', () => renderConductAdjustments());
  $id('dashConductCategoryFilter')?.addEventListener('change', () => renderConductAdjustments());
  $id('dashConductExportPngBtn')?.addEventListener(
    'click',
    () => void exportConductAdjustments('png')
  );
  $id('dashConductExportCsvBtn')?.addEventListener(
    'click',
    () => void exportConductAdjustments('csv')
  );
  const playerSearchButton = $id('dashConductPlayerSearchBtn');
  const playerSearchInput = $id('dashConductPlayerSearchInput');
  playerSearchButton?.addEventListener('click', () => {
    const expanded = playerSearchInput && !playerSearchInput.classList.contains('hidden');
    setConductPlayerSearchExpanded(!expanded, { focus: !expanded });
  });
  playerSearchInput?.addEventListener('input', () => {
    renderConductPlayerOptions($id('dashConductPlayer')?.value || '');
  });
  playerSearchInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setConductPlayerSearchExpanded(false);
      $id('dashConductPlayer')?.focus();
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      $id('dashConductPlayer')?.focus();
    }
  });
  $id('dashConductPlayer')?.addEventListener('change', () =>
    syncConductManualPlayerInput({ focus: true })
  );
  $id('dashConductManualPlayerInput')?.addEventListener('input', (event) => {
    event.target.setAttribute('aria-invalid', 'false');
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const player = $id('dashConductPlayer');
    const selected = player?.selectedOptions?.[0];
    const categoryKey = $id('dashConductCategory')?.value || 'merit_other';
    const points = $id('dashConductPoints')?.value;
    const note = $id('dashConductNote')?.value || '';
    const manualPlayerInput = $id('dashConductManualPlayerInput');
    player?.setAttribute('aria-invalid', 'false');
    manualPlayerInput?.setAttribute('aria-invalid', 'false');
    let playerKey = player?.value || '';
    let playerName = selected?.dataset.playerName || selected?.textContent || '';
    if (playerKey === CONDUCT_MANUAL_PLAYER_VALUE) {
      const manualName = ($id('dashConductManualPlayerInput')?.value || '').trim();
      if (!manualName) {
        setConductStatus(dashT('adminConductNoPlayers'), 'warn');
        manualPlayerInput?.setAttribute('aria-invalid', 'true');
        manualPlayerInput?.focus();
        return;
      }
      try {
        const identity = resolveR5PlayerIdentity({ name: manualName });
        playerKey = identity.playerKey;
        playerName = identity.playerName;
      } catch (err) {
        setConductStatus(err?.message || dashT('adminConductNoPlayers'), 'warn');
        return;
      }
    }
    if (!playerKey || !playerName) {
      setConductStatus(dashT('adminConductNoPlayers'), 'warn');
      player?.setAttribute('aria-invalid', 'true');
      player?.focus();
      return;
    }
    try {
      setConductStatus(dashT('adminConductSaving'), 'info');
      if (state.r5EditingId) {
        const patch = {
          playerKey,
          playerName,
          category: categoryKey,
          points,
          note,
        };
        if (state.cloudSyncConfigured === false) {
          updateLocalR5Adjustment(state.r5EditingId, patch);
        } else {
          await updateR5Adjustment(state.r5EditingId, patch, {
            expectedFingerprint: state._r5EditingFingerprint,
          });
        }
        setConductStatus(dashT('adminConductUpdated'), 'success');
      } else {
        const record = {
          season: state.r5Season,
          playerKey,
          playerName,
          category: categoryKey,
          points,
          note,
        };
        if (state.cloudSyncConfigured === false) {
          createLocalR5Adjustment(record);
        } else {
          await createR5Adjustment(record);
        }
        setConductStatus(dashT('adminConductSaved'), 'success');
      }
      resetConductForm();
      await loadConductAdjustmentsForSeason();
      await savePublicConductSnapshot();
      render();
    } catch (err) {
      setConductStatus(showCloudSyncFailure(err, 'Bonus team effort points save failed'), 'error');
    }
  });
}

export function scheduleDashboardRender() {
  publishAllianceViewContributionModel();
  if (dashboardRenderFrame) return;
  const run = () => {
    dashboardRenderFrame = 0;
    renderDashboardSubtab();
  };
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    dashboardRenderFrame = window.requestAnimationFrame(run);
  } else {
    dashboardRenderFrame = setTimeout(run, 0);
  }
}

// --- Roster Admin Functions (remain in dashboard scope) ---

async function initDashboardFirebase() {
  const { initFirebase } = await loadFirebaseApi();
  const firebase = initFirebase();
  state.cloudSyncConfigured = Boolean(firebase?.configured && firebase.db && firebase.auth);
  if (!state.cloudSyncConfigured) {
    logDashboardEvent('adminCloudLocalCache', 'warn', {}, { source: 'cloud' });
  }
  return state.cloudSyncConfigured;
}

async function ensureDashboardCloudInitialized() {
  if (!state._cloudInitPromise) {
    state._cloudInitPromise = (async () => {
      try {
        return await initDashboardFirebase();
      } catch (err) {
        console.warn('Cloud sync unavailable; continuing with local dashboard data.', err);
        state.cloudSyncConfigured = false;
        return false;
      }
    })();
  }
  return state._cloudInitPromise;
}

async function waitForAdminAuthUser(timeoutMs = 4000, options = {}) {
  const { getCurrentUser, isAdminAuthUser, onUserChanged } = await loadFirebaseApi();
  if (await isAdminAuthUser(state.adminUser, options)) return state.adminUser;
  const currentUser = getCurrentUser();
  if (await isAdminAuthUser(currentUser, options)) return currentUser;

  return new Promise((resolve) => {
    let done = false;
    let unsubscribe = () => {};
    const finish = (user = null) => {
      if (done) return;
      done = true;
      clearTimeout(timeout);
      try {
        unsubscribe();
      } catch (e) {}
      resolve(user);
    };
    const timeout = setTimeout(() => finish(null), timeoutMs);
    unsubscribe = onUserChanged((user) => {
      Promise.resolve(isAdminAuthUser(user, options))
        .then((isAdmin) => {
          if (isAdmin) finish(user);
        })
        .catch(() => {});
    });
  });
}

async function ensureCloudSyncReady() {
  await ensureDashboardCloudInitialized();
  if (!state.cloudSyncConfigured) return null;
  const { getCurrentUser, getDb, isAdminAuthUser } = await loadFirebaseApi();
  const db = getDb();
  if (!db) return null;
  // Validate the same custom claim Firestore enforces. Keeping the session
  // object avoids a transient auth-state callback from downgrading an active
  // admin before its persisted token is visible through getCurrentUser().
  let currentUser = null;
  if (await isAdminAuthUser(state.adminUser)) {
    currentUser = state.adminUser;
  } else {
    const liveUser = getCurrentUser();
    if (await isAdminAuthUser(liveUser)) currentUser = liveUser;
  }
  if (!currentUser && state.adminIsAdmin === true) {
    const waited = await waitForAdminAuthUser(4000);
    if (await isAdminAuthUser(waited)) currentUser = waited;
  }
  if (!currentUser) {
    // Transient probe miss: mark cloud not-ready but do NOT tear down the admin
    // session. Nulling state.adminUser/adminIsAdmin here poisons every later
    // write until a full re-login, which is exactly the failure we hit.
    state.cloudAdminReady = false;
    setCloudSyncStatus('error', dashT('adminCloudAdminRequired'));
    return null;
  }
  state.adminUser = currentUser;
  state.adminIsAdmin = true;
  state.cloudAdminReady = true;
  return db;
}

function cloneAllianceViewTestValue(value) {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

function getLocalAllianceViewFirestoreContext() {
  if (localAllianceViewFirestoreContext) return localAllianceViewFirestoreContext;
  const documents = new Map([
    [
      'boh_allstar_config/current',
      { activeSeason: 'season-2026', open: true, grantDurationMinutes: 720 },
    ],
  ]);
  const listeners = new Map();
  let transactionQueue = Promise.resolve();

  const documentSnapshotFor = (path) => ({
    id: path.split('/').pop(),
    exists: () => documents.has(path),
    data: () => cloneAllianceViewTestValue(documents.get(path)),
  });
  const collectionSnapshotFor = (path) => {
    const prefix = `${path}/`;
    return {
      docs: [...documents.keys()]
        .filter(
          (documentPath) =>
            documentPath.startsWith(prefix) && !documentPath.slice(prefix.length).includes('/')
        )
        .map(documentSnapshotFor),
      forEach(callback) {
        this.docs.forEach(callback);
      },
    };
  };
  const snapshotFor = (reference) =>
    reference.kind === 'collection'
      ? collectionSnapshotFor(reference.path)
      : documentSnapshotFor(reference.path);
  const notifyPath = (path) => {
    const documentReference = { kind: 'doc', path };
    for (const listener of listeners.get(`doc:${path}`) || []) {
      listener(snapshotFor(documentReference));
    }
    const collectionPath = path.split('/').slice(0, -1).join('/');
    const collectionReference = { kind: 'collection', path: collectionPath };
    for (const listener of listeners.get(`collection:${collectionPath}`) || []) {
      listener(snapshotFor(collectionReference));
    }
  };
  const firestore = {
    doc: (_db, path) => ({ kind: 'doc', path: String(path) }),
    collection: (_db, path) => ({ kind: 'collection', path: String(path) }),
    getDoc: async (reference) => snapshotFor(reference),
    getDocs: async (reference) => snapshotFor(reference),
    setDoc: async (reference, value) => {
      documents.set(reference.path, cloneAllianceViewTestValue(value));
      notifyPath(reference.path);
    },
    Timestamp: { fromMillis: (ms) => new Date(ms) },
    onSnapshot: (reference, onNext) => {
      const key = `${reference.kind || 'doc'}:${reference.path}`;
      const pathListeners = listeners.get(key) || new Set();
      pathListeners.add(onNext);
      listeners.set(key, pathListeners);
      queueMicrotask(() => onNext(snapshotFor(reference)));
      return () => {
        pathListeners.delete(onNext);
        if (!pathListeners.size) listeners.delete(key);
      };
    },
    runTransaction: (_db, handler) => {
      const run = async () => {
        const writes = new Map();
        const transaction = {
          get: async (reference) => snapshotFor(reference),
          set: (reference, value) => writes.set(reference.path, cloneAllianceViewTestValue(value)),
          delete: (reference) => writes.set(reference.path, undefined),
        };
        const result = await handler(transaction);
        for (const [path, value] of writes) {
          if (value === undefined) documents.delete(path);
          else documents.set(path, value);
        }
        for (const path of writes.keys()) notifyPath(path);
        return result;
      };
      transactionQueue = transactionQueue.then(run, run);
      return transactionQueue;
    },
    serverTimestamp: () => new Date(),
  };
  const user = {
    uid: 'local-alliance-view-admin',
    getIdTokenResult: async () => ({ claims: { admin: true, superadmin: true } }),
  };
  localAllianceViewFirestoreContext = { db: { kind: 'local-alliance-view' }, user, firestore };
  return localAllianceViewFirestoreContext;
}

window.getVtsAdminFirestoreContext = async function () {
  if (isLocalAdminTestBypass()) return getLocalAllianceViewFirestoreContext();
  const db = await ensureCloudSyncReady();
  if (!db) throw new Error(dashT('adminCloudAdminRequired'));
  return {
    db,
    user: state.adminUser,
    firestore: await loadFirestoreApi(),
  };
};

// --- Sub-tab Switching ---

// --- Roster ---

// ── Sub-tab Switching ────────────────────────────────────
// These two were behind a shared PIN, which protected nothing: firestore.rules
// had no concept of it, so any admin could read and write eden vote settings
// and conduct adjustments directly. They are now gated on the superadmin claim,
// which the rules and the setUserRole callable enforce independently.
// Eden Votes and Bonus Team Effort Points were PIN-hidden; the whole Alliance
// Management side is superadmin-only, so its tabs join them here.
//
// BoH Match Results is deliberately not on this list: the people who upload a
// team's end-of-match score list are the team leaders, who are admins, not
// superadmins. firestore.rules gates the collection on the admin claim to
// match.
const SUPERADMIN_DASH_SUBTABS = new Set([
  'edenVotes',
  'conduct',
  'allianceView',
  'vtsScore',
  'userRoles',
  // Complaints are member-filed and may name another member or an officer, so
  // the whole inbox is superadmin-only — including the list read, which
  // firestore.rules restricts to isSuperAdmin() independently of this gate.
  'complaints',
  // Ending a season archives a workspace for good, so the whole rollover panel
  // is behind the second privilege level.
  'seasonLifecycle',
]);

let seasonPanelFocusTarget = '';

function focusAdminTool(element) {
  if (!element) return;
  element.tabIndex = -1;
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: 'start', behavior: 'instant' });
}

function syncAdminToolNavigation() {
  const picker = $id('dashToolSelect');
  const groups = [...document.querySelectorAll('#ocrDashboardRoot .dash-subtab-group')];
  const available = (button) => !button.disabled && !button.closest('[hidden]');
  for (const group of groups) {
    const allTabs = [...group.querySelectorAll('.dash-subtab-btn')];
    allTabs.forEach((tab) => {
      tab.tabIndex = -1;
    });
    const tabs = allTabs.filter(available);
    const entry = tabs.find((tab) => tab.classList.contains('dash-subtab-active')) || tabs[0];
    tabs.forEach((tab) => {
      tab.tabIndex = tab === entry ? 0 : -1;
    });
  }
  if (picker) {
    const options = groups
      .map((group) => {
        const tabs = [...group.querySelectorAll('.dash-subtab-btn')].filter(available);
        if (!tabs.length) return '';
        const scope = group.closest('[data-subtab-scope="global"]') ? 'Alliance' : 'Eden';
        const title = group.querySelector('.dash-subtab-group-title')?.textContent.trim() || scope;
        return `<optgroup label="${esc(`${scope} · ${title}`)}">${tabs
          .map(
            (tab) =>
              `<option value="${esc(tab.dataset.subtab)}">${esc(tab.textContent.trim().replace(/\s+/g, ' '))}</option>`
          )
          .join('')}</optgroup>`;
      })
      .join('');
    if (picker.dataset.options !== options) {
      picker.innerHTML = options;
      picker.dataset.options = options;
    }
  }
  const active = document.querySelector('#ocrDashboardRoot .dash-subtab-active');
  if (picker && active) picker.value = active.dataset.subtab;
  if (active) {
    const root = $id('ocrDashboardRoot');
    if (root) root.dataset.activeTool = active.dataset.subtab;
    document.querySelectorAll('#ocrDashboardRoot [data-quick-tool]').forEach((button) => {
      if (button.dataset.quickTool === active.dataset.subtab)
        button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }
  const context = $id('dashToolContext');
  if (context && active) {
    const label = active.textContent.trim().replace(/\s+/g, ' ');
    const global = active.closest('[data-subtab-scope="global"]');
    context.textContent = global
      ? `${label} · Alliance-wide records. The Eden season selector does not change this tool.`
      : `${label} · ${currentEdenWorkspaceView().label}. Changes apply to this selected Eden season.`;
  }
}

function switchDashSubtab(name, { focus = false } = {}) {
  const panel = $id('dashSubtab' + name.charAt(0).toUpperCase() + name.slice(1));
  if (!panel) return;
  if (SUPERADMIN_DASH_SUBTABS.has(name) && dashSuperAdmin !== true) {
    // The claim resolves asynchronously. Refusing while it is merely unknown
    // would lock a real superadmin out of their own tab whenever they clicked
    // faster than the token check, so resolve first and decide once.
    if (dashSuperAdmin === null) {
      void refreshSuperAdminSurfaces().then((allowed) => {
        if (allowed) switchDashSubtab(name, { focus });
        else window.showToast?.(dashT('adminRolesSuperadminRequired'), 'error', 6000);
      });
      return;
    }
    // Known not to be a superadmin: say why rather than doing nothing.
    window.showToast?.(dashT('adminRolesSuperadminRequired'), 'error', 6000);
    return;
  }
  document
    .querySelectorAll('#ocrDashboardRoot .dash-subtab-panel')
    .forEach((p) => p.classList.add('hidden'));
  document.querySelectorAll('#ocrDashboardRoot .dash-subtab-btn').forEach((b) => {
    b.classList.remove('dash-subtab-active');
    b.setAttribute('aria-selected', 'false');
    b.tabIndex = -1;
  });
  if (panel) panel.classList.remove('hidden');
  const btn = document.querySelector(`#ocrDashboardRoot .dash-subtab-btn[data-subtab="${name}"]`);
  if (btn) {
    btn.classList.add('dash-subtab-active');
    btn.setAttribute('aria-selected', 'true');
    btn.tabIndex = 0;
  }
  // On mobile the grouped rail becomes a fixed bottom dock. Only the nav of
  // the active scope can dock; the other nav stays in the page flow so its
  // tabs remain reachable on a phone.
  const activeNav = btn?.closest('.dash-subtab-nav') || null;
  document.querySelectorAll('#ocrDashboardRoot .dash-subtab-nav').forEach((nav) => {
    nav.classList.toggle('dash-subtab-nav-docked', nav === activeNav);
  });
  syncAdminToolNavigation();
  const url = new URL(window.location.href);
  url.searchParams.set('tool', name);
  window.history.replaceState(null, '', url);
  if (name !== 'analytics') state._analyticsAnimated = false;
  // Let the newly selected panel paint before any data-heavy table/chart work.
  // Previously every hidden admin panel rendered synchronously inside the click.
  requestAnimationFrame(() => requestAnimationFrame(() => renderDashboardSubtab(name)));
  if (focus) requestAnimationFrame(() => focusAdminTool(panel));
  if (name === 'edenVotes') {
    if (state.adminIsAdmin === true) loadEdenX1VoteAdminData();
  }
}
window.switchDashSubtab = switchDashSubtab;
window.seedDashboardForSmokeTest = function (dashData, rosterSnapshots = []) {
  state.dashData = normalizeDashboardDataForCache(dashData);
  state.rosterSnapshots = Array.isArray(rosterSnapshots) ? rosterSnapshots : [];
};

function bindSubtabNavigation() {
  // Each labelled group is its own tablist, so arrow-key roving focus stays
  // inside one area instead of walking the whole former 11-tab rail.
  document.querySelectorAll('#ocrDashboardRoot .dash-subtab-group-tabs').forEach((group) => {
    group.setAttribute('role', 'tablist');
    group.setAttribute(
      'aria-label',
      group.closest('.dash-subtab-group')?.querySelector('h3')?.textContent.trim() || 'Admin tools'
    );
  });
  const nav = document.querySelector(
    '#ocrDashboardRoot .dash-subtab-nav:not(.dash-subtab-nav-grouped)'
  );
  if (nav) nav.setAttribute('role', 'tablist');
  document.querySelectorAll('#ocrDashboardRoot .dash-subtab-panel').forEach((panel) => {
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('tabindex', '-1');
  });
  const initiallyActiveNav = document
    .querySelector('#ocrDashboardRoot .dash-subtab-btn.dash-subtab-active')
    ?.closest('.dash-subtab-nav');
  document.querySelectorAll('#ocrDashboardRoot .dash-subtab-nav').forEach((navEl) => {
    navEl.classList.toggle('dash-subtab-nav-docked', navEl === initiallyActiveNav);
  });
  document.querySelectorAll('#ocrDashboardRoot .dash-subtab-btn').forEach((btn) => {
    btn.setAttribute('role', 'tab');
    const panelId =
      'dashSubtab' + btn.dataset.subtab.charAt(0).toUpperCase() + btn.dataset.subtab.slice(1);
    btn.id ||= `${panelId}Tab`;
    btn.setAttribute('aria-controls', panelId);
    $id(panelId)?.setAttribute('aria-labelledby', btn.id);
    btn.setAttribute(
      'aria-selected',
      btn.classList.contains('dash-subtab-active') ? 'true' : 'false'
    );
    btn.tabIndex = btn.classList.contains('dash-subtab-active') ? 0 : -1;
    if (btn.dataset.subtabBound) return;
    btn.dataset.subtabBound = '1';
    btn.onclick = () => switchDashSubtab(btn.dataset.subtab, { focus: true });
    btn.onkeydown = (event) => {
      if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(event.key))
        return;
      const scope = btn.closest('[role="tablist"]') || document;
      const tabs = Array.from(scope.querySelectorAll('.dash-subtab-btn')).filter(
        (tab) => !tab.disabled && !tab.closest('[hidden]')
      );
      const current = tabs.indexOf(btn);
      if (current < 0) return;
      event.preventDefault();
      const last = tabs.length - 1;
      const nextIndex =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? last
            : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
              ? (current - 1 + tabs.length) % tabs.length
              : (current + 1) % tabs.length;
      tabs[nextIndex]?.focus();
      if (tabs[nextIndex]) switchDashSubtab(tabs[nextIndex].dataset.subtab);
    };
  });
  const picker = $id('dashToolSelect');
  // Keep focus in the native picker so repeated arrow-key changes remain usable.
  if (picker) picker.onchange = () => switchDashSubtab(picker.value);
  syncAdminToolNavigation();
}

// --- Eden workspace command strip ---
// The strip shows the selected workspace's lifecycle and publication state and
// hosts the safe season actions. Switching workspaces persists the choice and
// reloads, which disposes every Firestore listener and re-resolves all
// workspace-scoped paths and cache keys in one step.
let edenWorkspaceCloudRecord = null;

function currentEdenWorkspaceView() {
  return parseEdenWorkspaceRecord(edenWorkspaceCloudRecord) || ACTIVE_EDEN_WORKSPACE;
}

function edenWorkspaceLifecycleI18nKey(lifecycle) {
  if (lifecycle === 'archived') return 'adminWorkspaceLifecycleArchived';
  if (lifecycle === 'active') return 'adminWorkspaceLifecycleActive';
  return 'adminWorkspaceLifecycleDraft';
}

function refreshEdenWorkspaceStrip() {
  const select = $id('dashWorkspaceSelect');
  if (select) {
    const registered = edenSeasonRegistryView?.registry?.seasons || [];
    const workspaces = listEdenWorkspaces([
      ACTIVE_EDEN_WORKSPACE_ID,
      ...registered.map((entry) => entry.workspaceId),
    ]);
    select.innerHTML = workspaces
      .map(
        (workspace) =>
          `<option value="${esc(workspace.id)}">${esc(registered.find((entry) => entry.workspaceId === workspace.id)?.label || workspace.label)}</option>`
      )
      .join('');
    select.value = ACTIVE_EDEN_WORKSPACE_ID;
  }
  document.querySelectorAll('[data-selected-season]').forEach((element) => {
    element.textContent =
      edenSeasonRegistryView?.registry?.seasons.find(
        (entry) => entry.workspaceId === ACTIVE_EDEN_WORKSPACE_ID
      )?.label || ACTIVE_EDEN_WORKSPACE.label;
  });
  const ws = currentEdenWorkspaceView();
  const lifecycleBadge = $id('dashWorkspaceLifecycle');
  if (lifecycleBadge) {
    lifecycleBadge.dataset.lifecycle = ws.lifecycle;
    lifecycleBadge.textContent = ws.legacy
      ? `${dashT('adminWorkspaceLifecycleArchived')} · ${dashT('adminWorkspaceReadonlyBadge')}`
      : dashT(edenWorkspaceLifecycleI18nKey(ws.lifecycle));
  }
  const publication = $id('dashWorkspacePublication');
  const publishBtn = $id('dashWorkspacePublishBtn');
  const unpublishBtn = $id('dashWorkspaceUnpublishBtn');
  if (publication) {
    if (ws.legacy) {
      publication.hidden = true;
    } else {
      publication.hidden = false;
      publication.dataset.published = ws.publication ? 'true' : 'false';
      publication.textContent = ws.publication
        ? dashT('adminWorkspacePublishState', { n: ws.publication.revision })
        : dashT('adminWorkspaceUnpublishedState');
    }
  }
  if (publishBtn) {
    publishBtn.hidden = ws.legacy || dashSuperAdmin !== true;
    publishBtn.disabled = ws.lifecycle === 'archived';
    publishBtn.setAttribute(
      'aria-label',
      ws.publication
        ? dashT('adminWorkspaceRepublishBtn', { workspace: ws.label })
        : dashT('adminWorkspacePublishBtn')
    );
  }
  if (unpublishBtn) {
    unpublishBtn.hidden = ws.legacy || !ws.publication || dashSuperAdmin !== true;
    unpublishBtn.disabled = ws.lifecycle === 'archived';
  }
}

async function loadEdenWorkspaceCloudRecord() {
  if (ACTIVE_EDEN_WORKSPACE.legacy) {
    edenWorkspaceCloudRecord = null;
    refreshEdenWorkspaceStrip();
    return;
  }
  try {
    const db = await ensureCloudSyncReady();
    if (!db) return;
    const { doc, getDoc } = await loadFirestoreApi();
    const snap = await getDoc(doc(db, EDEN_WORKSPACE_COLLECTION_PATH, ACTIVE_EDEN_WORKSPACE_ID));
    edenWorkspaceCloudRecord = snap.exists() ? snap.data() : null;
  } catch (err) {
    console.warn('Eden workspace record unavailable:', err?.message || err);
  }
  refreshEdenWorkspaceStrip();
}

async function publishActiveEdenWorkspace({ unpublish = false, restoreRevision = null } = {}) {
  if (ACTIVE_EDEN_WORKSPACE.legacy || blockEdenArchiveWrite('publish season')) return false;
  if (!(await refreshSuperAdminSurfaces())) return false;
  try {
    const ws = currentEdenWorkspaceView();
    const view = await loadEdenSeasonRegistry();
    const previous = activeEdenSeason(view.registry);
    const activates = !unpublish && previous?.workspaceId && previous.workspaceId !== ws.id;
    const message = activates
      ? `Publish ${ws.label} and archive ${previous.label}? A backup of the previous season will be downloaded first.`
      : restoreRevision !== null
        ? `Restore public revision ${restoreRevision} as a new publication? Working uploads are unchanged.`
        : dashT(unpublish ? 'adminWorkspaceUnpublishConfirm' : 'adminWorkspacePublishConfirm', {
            workspace: ws.label,
          });
    if (!window.confirm(message)) return false;
    if (activates && !(await exportActiveEdenWorkspaceSnapshot(previous.workspaceId))) return false;
    const db = await ensureCloudSyncReady();
    if (!db) throw new Error(dashT('adminCloudLocalCache'));
    const { revision } = await publishSeason({
      db,
      firestore: await loadFirestoreApi(),
      uid: state.adminUser.uid,
      workspaceId: ws.id,
      unpublish,
      restoreRevision,
      expectedActiveWorkspace: previous?.workspaceId || '',
      loadLegacyManagementVotes: async () => {
        const { loadManagementVotesPayloadWithFallback, summarizeManagementVotePayload } =
          await import('./eden-x1-management-votes.js');
        const payload = await loadManagementVotesPayloadWithFallback({ workspace: ws.id });
        return summarizeManagementVotePayload(payload).rankings;
      },
    });
    await loadEdenWorkspaceCloudRecord();
    await refreshEdenSeasonLifecyclePanel();
    logDashboardEvent(
      unpublish ? 'adminLogWorkspaceUnpublished' : 'adminLogWorkspacePublished',
      'success',
      { workspace: ws.label, revision: String(revision) },
      { source: 'workspace' }
    );
    window.showToast?.(
      unpublish
        ? dashT('adminWorkspaceUnpublishedToast')
        : dashT('adminWorkspacePublishedToast', { n: revision }),
      'success',
      7000
    );
    return true;
  } catch (err) {
    showCloudSyncFailure(err, 'Season publication failed');
    window.showToast?.(err.message, 'error', 9000);
    return false;
  }
}

async function exportActiveEdenWorkspaceSnapshot(workspaceId = ACTIVE_EDEN_WORKSPACE_ID) {
  const ws = getEdenWorkspace(workspaceId);
  try {
    const db = await ensureCloudSyncReady();
    if (!db) throw new Error(dashT('adminCloudLocalCache'));
    const snapshot = await readEdenWorkspaceSnapshot(db, workspaceId);
    downloadAdminJson(snapshot, `vts-${ws.id}-snapshot`);
    window.showToast?.(dashT('adminWorkspaceSnapshotToast'), 'success', 5000);
    logDashboardEvent(
      'adminLogWorkspaceSnapshot',
      'success',
      { workspace: ws.label },
      { source: 'workspace' }
    );
    return true;
  } catch (err) {
    showCloudSyncFailure(err, 'Workspace snapshot failed');
    return false;
  }
}

function downloadAdminJson(value, name) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' })
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = `${name}-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function readEdenWorkspaceSnapshot(db, workspaceId) {
  const { doc, getDoc, collection, getDocs } = await loadFirestoreApi();
  const docs = {};
  // Fail closed: never label a partially read cloud export a complete snapshot.
  for (const key of EDEN_SNAPSHOT_DOC_KEYS) {
    const path = edenWorkspaceFirestorePath(workspaceId, key);
    if (!path) continue;
    const snap = await getDoc(doc(db, path));
    docs[key] = snap.exists() ? snap.data() : null;
  }
  for (const key of EDEN_SNAPSHOT_COLLECTION_KEYS) {
    const path =
      key === 'publications'
        ? `eden_seasons/${workspaceId}/publications`
        : edenWorkspaceFirestorePath(workspaceId, key);
    if (!path) continue;
    const snap = await getDocs(collection(db, path));
    docs[key] = snap.docs.map((entry) => ({ id: entry.id, data: entry.data() }));
  }
  return {
    schema: 'vts-eden-workspace-snapshot-v1',
    workspace: workspaceId,
    label: getEdenWorkspace(workspaceId).label,
    exportedAt: new Date().toISOString(),
    docs,
  };
}

function edenWorkspaceFirestorePathsForExport() {
  return Object.fromEntries(
    [...EDEN_SNAPSHOT_DOC_KEYS, ...EDEN_SNAPSHOT_COLLECTION_KEYS].map((key) => [
      key,
      key === 'publications'
        ? `eden_seasons/${ACTIVE_EDEN_WORKSPACE_ID}/publications`
        : edenWorkspaceFirestorePath(ACTIVE_EDEN_WORKSPACE_ID, key),
    ])
  );
}

// --- Season lifecycle panel (superadmin) ---
//
// One panel owns the whole rollover: the registry that names every season, the
// two transitions that close one season and open the next, the label rename,
// the read-only browse of an ended season, and the dry-run-first recall of a
// workspace snapshot. Ending a season is what archives its workspace, so the
// freeze goes through the same lifecycle path the command strip uses, and every
// write in here consults blockEdenArchiveWrite first.

let edenSeasonRegistryView = null;
// Why the last registry load failed, so the panel can say so and offer a retry
// instead of showing "Loading" forever.
let edenSeasonRegistryError = '';
let edenRecallDraft = null;
let edenRecallLocalBackup = null;
// Which season the rename input is editing. Empty means "the running season".
let edenSeasonRenameTargetId = '';

function edenSeasonLifecycleLabel(state) {
  if (state === 'ended') return dashT('adminSeasonStateEnded');
  if (state === 'active') return dashT('adminSeasonStateActive');
  return dashT('adminSeasonStateDraft');
}

function edenSeasonWorkspaceLabel(workspaceId) {
  const id = String(workspaceId || '');
  return id ? getEdenWorkspace(id).label : dashT('adminSeasonWorkspaceNone');
}

function edenSeasonStartedWindow(season) {
  const started = season.startedAtMs
    ? formatLocaleDate(season.startedAtMs, getDashboardLang())
    : '—';
  const ended = season.endedAtMs ? formatLocaleDate(season.endedAtMs, getDashboardLang()) : '—';
  return dashT('adminSeasonWindow', { started, ended });
}

// Every workspace the release serves, with the season its records currently
// hold. A workspace can only host a new season when it is still published-from
// capable, unarchived and empty of another season's data, so the reads below
// are what makes the "start the next season" button honest.
async function readEdenWorkspaceViews(db, registry) {
  const { doc, getDoc } = await loadFirestoreApi();
  const views = [];
  for (const workspace of listEdenWorkspaces(registry.seasons.map((entry) => entry.workspaceId))) {
    const view = { ...workspace, holdsSeasonId: '' };
    if (!workspace.legacy) {
      const recordSnap = await getDoc(doc(db, EDEN_WORKSPACE_COLLECTION_PATH, workspace.id));
      Object.assign(
        view,
        parseEdenWorkspaceRecord(recordSnap.exists() ? recordSnap.data() : null) || {}
      );
    }
    const dashboardPath = edenWorkspaceFirestorePath(workspace.id, 'dashboardData');
    if (dashboardPath) {
      const dashboardSnap = await getDoc(doc(db, dashboardPath));
      if (dashboardSnap.exists()) {
        view.holdsSeasonId = String(dashboardSnap.data()?.r5Season || '');
      }
    }
    views.push(view);
  }
  return views;
}

async function loadEdenSeasonRegistry() {
  const db = await ensureCloudSyncReady();
  if (!db) throw new Error(dashT('adminCloudLocalCache'));
  const { doc, getDoc } = await loadFirestoreApi();
  const snap = await getDoc(doc(db, SEASON_REGISTRY_PATH));
  const registry = normalizeSeasonRegistry(snap.exists() ? snap.data() : null);
  const workspaces = await readEdenWorkspaceViews(db, registry);
  return { registry, workspaces };
}

function edenSeasonRegistryPayload(registry, serverTimestamp) {
  return {
    schemaVersion: 1,
    seasons: registry.seasons.map((season) => ({
      id: season.id,
      label: season.label,
      state: season.state,
      workspaceId: season.workspaceId,
      startedAtMs: season.startedAtMs,
      endedAtMs: season.endedAtMs,
    })),
    updatedAt: serverTimestamp(),
    updatedBy: state.adminUser?.uid || '',
  };
}

async function saveEdenSeasonRegistry(registry) {
  const db = await ensureCloudSyncReady();
  if (!db) throw new Error(dashT('adminCloudLocalCache'));
  const { doc, setDoc, serverTimestamp } = await loadFirestoreApi();
  await setDoc(doc(db, SEASON_REGISTRY_PATH), edenSeasonRegistryPayload(registry, serverTimestamp));
}

// Archiving is the existing lifecycle path: the same workspace record the
// command strip writes, with the terminal lifecycle. Nothing is deleted. The
// archive guard decides whether the record may be written at all, so a workspace
// that is already archived is left untouched and a retried end is safe — the
// season still gets marked ended, it simply has nothing left to freeze.
//
// The archive and the registry's "ended" mark land in one batch: either the
// workspace freezes and the season ends, or neither happens.
async function endEdenSeasonAtomically(workspaceId, registry) {
  const db = await ensureCloudSyncReady();
  if (!db) throw new Error(dashT('adminCloudLocalCache'));
  const { doc, getDoc, serverTimestamp, writeBatch } = await loadFirestoreApi();
  const ref = doc(db, EDEN_WORKSPACE_COLLECTION_PATH, workspaceId);
  const snap = await getDoc(ref);
  const existing =
    parseEdenWorkspaceRecord(snap.exists() ? snap.data() : null) || getEdenWorkspace(workspaceId);
  const archive = !edenWorkspaceMutationError(workspaceId, existing);
  const batch = writeBatch(db);
  if (archive) {
    batch.set(ref, {
      id: workspaceId,
      lifecycle: 'archived',
      active: false,
      createdAtMs: existing.createdAtMs || Date.now(),
      archivedAtMs: Date.now(),
      publication: existing.publication || null,
      updatedAt: serverTimestamp(),
      updatedBy: state.adminUser?.uid || '',
    });
  }
  batch.set(doc(db, SEASON_REGISTRY_PATH), edenSeasonRegistryPayload(registry, serverTimestamp));
  await batch.commit();
  return archive;
}

function seasonTransitionMessage(result) {
  const reasons = {
    'unknown-season': dashT('adminSeasonReasonUnknownSeason'),
    'season-not-active': dashT('adminSeasonReasonNotActive'),
    'season-already-ended': dashT('adminSeasonReasonAlreadyEnded'),
    'active-season-exists': dashT('adminSeasonReasonActiveExists'),
    'duplicate-season-id': dashT('adminSeasonReasonDuplicate'),
    'no-free-workspace': dashT('adminSeasonNoFreeWorkspace'),
    'unknown-workspace': dashT('adminSeasonReasonUnknownWorkspace'),
    'workspace-archived': dashT('adminSeasonReasonWorkspaceArchived'),
    'workspace-retired': dashT('adminSeasonReasonWorkspaceRetired'),
    'workspace-in-use': dashT('adminSeasonReasonWorkspaceInUse'),
    'empty-label': dashT('adminSeasonReasonEmptyLabel'),
    'label-unchanged': dashT('adminSeasonReasonLabelUnchanged'),
  };
  return (
    reasons[result?.reason] || dashT('adminSeasonReasonGeneric', { reason: result?.reason || '' })
  );
}

async function endCurrentEdenSeason() {
  // The workspace being changed is the season's own, not the one on screen, so
  // the guard lives in archiveEdenWorkspace() where that workspace's record is
  // read. The registry document is global and carries no workspace records.
  const view = edenSeasonRegistryView;
  const season = view ? activeEdenSeason(view.registry) : null;
  if (!season) {
    window.showToast?.(dashT('adminSeasonEndNothing'), 'info', 5000);
    return false;
  }
  const workspaceLabel = edenSeasonWorkspaceLabel(season.workspaceId);
  if (
    !window.confirm(
      dashT('adminSeasonEndConfirm', { season: season.label, workspace: workspaceLabel })
    )
  ) {
    return false;
  }
  // A snapshot of the season's records is downloaded first, and nothing
  // changes unless it was. The export reads the workspace this page serves.
  if (season.workspaceId !== ACTIVE_EDEN_WORKSPACE_ID) {
    window.showToast?.(
      dashT('adminSeasonBackupSwitch', { workspace: workspaceLabel }),
      'error',
      9000
    );
    return false;
  }
  if (!(await exportActiveEdenWorkspaceSnapshot())) return false;
  try {
    const result = endEdenSeason(view.registry, season.id, { nowMs: Date.now() });
    if (!result.ok) {
      window.showToast?.(seasonTransitionMessage(result), 'error', 8000);
      return false;
    }
    const archived = await endEdenSeasonAtomically(season.workspaceId, result.registry);
    logDashboardEvent(
      'adminLogSeasonEnded',
      'success',
      { season: result.season.label, workspace: workspaceLabel },
      { source: 'workspace' }
    );
    window.showToast?.(
      dashT(archived ? 'adminSeasonEndDone' : 'adminSeasonEndAlreadyArchived', {
        season: result.season.label,
      }),
      'success',
      7000
    );
    await refreshEdenSeasonLifecyclePanel();
    return true;
  } catch (err) {
    showCloudSyncFailure(err, 'Season end failed');
    window.showToast?.(
      dashT('adminSeasonActionFailed', { error: err?.message || err }),
      'error',
      9000
    );
    return false;
  }
}

async function adoptCurrentEdenSeason() {
  const view = edenSeasonRegistryView;
  const workspace = view ? adoptableEdenWorkspace(view) : null;
  if (!workspace) return false;
  const result = adoptEdenSeason(view.registry, { nowMs: Date.now(), workspace });
  if (!result.ok) {
    window.showToast?.(seasonTransitionMessage(result), 'error', 8000);
    return false;
  }
  if (
    !window.confirm(
      dashT('adminSeasonAdoptConfirm', { season: result.season.label, workspace: workspace.label })
    )
  ) {
    return false;
  }
  try {
    await saveEdenSeasonRegistry(result.registry);
    logDashboardEvent(
      'adminLogSeasonStarted',
      'success',
      { season: result.season.label, workspace: workspace.label },
      { source: 'workspace' }
    );
    window.showToast?.(
      dashT('adminSeasonAdoptDone', { season: result.season.label, workspace: workspace.label }),
      'success',
      7000
    );
    await refreshEdenSeasonLifecyclePanel();
    return true;
  } catch (err) {
    showCloudSyncFailure(err, 'Season adopt failed');
    window.showToast?.(
      dashT('adminSeasonActionFailed', { error: err?.message || err }),
      'error',
      9000
    );
    return false;
  }
}

async function startNextEdenSeason() {
  if (!(await refreshSuperAdminSurfaces())) return false;
  const view = edenSeasonRegistryView || (await loadEdenSeasonRegistry());
  const proposed = nextEdenSeasonId(view.registry);
  const number = Number($id('dashNewSeasonNumber')?.value || proposed.replace('season-x', ''));
  if (!Number.isInteger(number) || number < 3 || number > 9999) {
    window.showToast?.('Choose a valid season number.', 'error', 6000);
    return false;
  }
  const workspaceId = `eden-x${number}`;
  const label = $id('dashNewSeasonLabel')?.value.trim() || `Eden X${number}`;
  if (
    !window.confirm(
      `Prepare ${label}? The current season stays online until you publish this draft.`
    )
  )
    return false;
  const button = $id('dashSeasonStartBtn');
  if (button) button.disabled = true;
  try {
    const db = await ensureCloudSyncReady();
    if (!db) throw new Error(dashT('adminCloudLocalCache'));
    await createSeasonDraft({
      db,
      firestore: await loadFirestoreApi(),
      uid: state.adminUser.uid,
      workspaceId,
      label,
      sourceWorkspaceId: ACTIVE_EDEN_WORKSPACE_ID,
      copyRoster: $id('dashNewSeasonCopyRoster')?.checked === true,
      copySettings: $id('dashNewSeasonCopySettings')?.checked === true,
    });
    setActiveAdminWorkspaceId(workspaceId);
    window.location.assign('admin.html');
    return true;
  } catch (err) {
    window.showToast?.(err.message, 'error', 9000);
    if (button) button.disabled = false;
    return false;
  }
}
async function renameEdenSeasonLabel(seasonId, label) {
  const view = edenSeasonRegistryView;
  if (!view) return false;
  const result = renameEdenSeason(view.registry, seasonId, label, { nowMs: Date.now() });
  if (!result.ok) {
    window.showToast?.(seasonTransitionMessage(result), 'error', 8000);
    return false;
  }
  try {
    await saveEdenSeasonRegistry(result.registry);
    logDashboardEvent(
      'adminLogSeasonRenamed',
      'success',
      { season: result.season.id, label: result.season.label },
      { source: 'workspace' }
    );
    window.showToast?.(
      dashT('adminSeasonRenameDone', { label: result.season.label }),
      'success',
      6000
    );
    await refreshEdenSeasonLifecyclePanel();
    return true;
  } catch (err) {
    showCloudSyncFailure(err, 'Season rename failed');
    window.showToast?.(
      dashT('adminSeasonActionFailed', { error: err?.message || err }),
      'error',
      9000
    );
    return false;
  }
}

// Browsing reuses the workspace switch: that workspace's records load, the
// archive guard makes the whole admin read-only, and the snapshot button still
// exports. No second read-only mode to maintain.
function browseEdenSeason(season) {
  if (!season?.workspaceId) return false;
  if (season.workspaceId === ACTIVE_EDEN_WORKSPACE_ID) {
    window.showToast?.(dashT('adminSeasonBrowseCurrent'), 'info', 5000);
    return false;
  }
  const workspaceLabel = edenSeasonWorkspaceLabel(season.workspaceId);
  if (!window.confirm(dashT('adminSeasonBrowseConfirm', { workspace: workspaceLabel })))
    return false;
  setActiveAdminWorkspaceId(season.workspaceId);
  setTimeout(() => window.location.reload(), 350);
  return true;
}

async function readEdenWorkspaceLiveRecords() {
  const db = await ensureCloudSyncReady();
  if (!db) throw new Error(dashT('adminCloudLocalCache'));
  const { doc, getDoc, collection, getDocs } = await loadFirestoreApi();
  const paths = edenWorkspaceFirestorePathsForExport();
  const live = { docs: {}, collections: {} };
  for (const key of EDEN_SNAPSHOT_DOC_KEYS) {
    const path = paths[key];
    if (!path) continue;
    const snap = await getDoc(doc(db, path));
    if (snap.exists()) live.docs[key] = snap.data();
  }
  for (const key of EDEN_SNAPSHOT_COLLECTION_KEYS) {
    const path = paths[key];
    if (!path) continue;
    const snap = await getDocs(collection(db, path));
    live.collections[key] = snap.docs.map((entry) => ({ id: entry.id, data: entry.data() }));
  }
  return live;
}

async function dryRunEdenSnapshotRecall(file) {
  if (!file) return null;
  const { fullBackupToSnapshot } = await import('./admin-backup.js');
  let parsed;
  let original;
  try {
    original = JSON.parse(await file.text());
    parsed = parseEdenSnapshotJson(
      JSON.stringify(fullBackupToSnapshot(original, ACTIVE_EDEN_WORKSPACE_ID))
    );
  } catch (err) {
    window.showToast?.(err.message, 'error', 9000);
    return null;
  }
  if (!parsed.ok) {
    edenRecallDraft = null;
    window.showToast?.(dashT(snapshotRecallReasonKey(parsed.reason)), 'error', 9000);
    renderEdenSeasonLifecyclePanel();
    return null;
  }
  edenRecallLocalBackup = original.schema === 'vts-admin-full-export-v1' ? original : null;
  try {
    const ws = currentEdenWorkspaceView();
    const guardErr = edenWorkspaceMutationError(ACTIVE_EDEN_WORKSPACE_ID, ws);
    const live = await readEdenWorkspaceLiveRecords();
    const plan = buildEdenSnapshotRecallPlan({
      snapshot: parsed.snapshot,
      live,
      workspaceId: ACTIVE_EDEN_WORKSPACE_ID,
      workspaceLabel: ws.label,
      writable: !guardErr,
    });
    edenRecallDraft = plan.ok
      ? { snapshot: parsed.snapshot, live, plan, fileName: String(file.name || '') }
      : null;
    if (!plan.ok) {
      window.showToast?.(dashT(snapshotRecallReasonKey(plan.reason)), 'error', 9000);
    } else {
      logDashboardEvent(
        'adminLogSeasonRecallChecked',
        'info',
        {
          workspace: ws.label,
          create: String(plan.totals.create),
          update: String(plan.totals.update),
        },
        { source: 'workspace' }
      );
    }
    renderEdenSeasonLifecyclePanel();
    return plan;
  } catch (err) {
    edenRecallDraft = null;
    showCloudSyncFailure(err, 'Snapshot dry run failed');
    window.showToast?.(
      dashT('adminSeasonActionFailed', { error: err?.message || err }),
      'error',
      9000
    );
    return null;
  }
}

function snapshotRecallReasonKey(reason) {
  const keys = {
    'snapshot-unreadable': 'adminSeasonRecallUnreadable',
    'snapshot-unsupported-schema': 'adminSeasonRecallUnsupportedSchema',
    'snapshot-empty': 'adminSeasonRecallEmpty',
    'snapshot-workspace-mismatch': 'adminSeasonRecallWorkspaceMismatch',
    'workspace-read-only': 'adminSeasonRecallReadOnly',
  };
  return keys[reason] || 'adminSeasonRecallUnreadable';
}

function snapshotRecallWarningText(code) {
  if (code === 'public-projection-republish')
    return 'The public page stays unchanged. Preview and publish the restored working data separately.';
  const keys = {
    'vote-history-append-only': 'adminSeasonRecallVoteHistoryWarning',
    'conduct-create-needs-author': 'adminSeasonRecallConductWarning',
    'season-mismatch': 'adminSeasonRecallSeasonWarning',
  };
  return keys[code] ? dashT(keys[code]) : '';
}

async function applyEdenSnapshotRecall() {
  if (!(await refreshSuperAdminSurfaces())) return false;
  if (blockEdenArchiveWrite('recall snapshot')) return false;
  const draft = edenRecallDraft;
  if (!draft?.plan?.ok) return false;
  const writes = planEdenSnapshotRecallWrites(draft.plan, draft.snapshot).filter(
    (write) => write.key !== 'publicProjection'
  );
  if (!writes.length) {
    window.showToast?.(dashT('adminSeasonRecallNothing'), 'info', 6000);
    return false;
  }
  const ws = currentEdenWorkspaceView();
  if (
    !window.confirm(
      dashT('adminSeasonRecallApplyConfirm', { n: writes.length, workspace: ws.label })
    )
  ) {
    return false;
  }
  // The recall overwrites live records, so today's state is downloaded first
  // and the recall only runs once that backup exists.
  if (!(await exportActiveEdenWorkspaceSnapshot())) return false;
  try {
    const db = await ensureCloudSyncReady();
    if (!db) throw new Error(dashT('adminCloudLocalCache'));
    const { doc, runTransaction, serverTimestamp, Timestamp } = await loadFirestoreApi();
    const paths = edenWorkspaceFirestorePathsForExport();
    const live = draft.live;
    if (!live) throw new Error('Check the backup again before restoring.');
    let written = 0;
    let refused = 0;
    let firstError = '';
    for (const write of writes) {
      const path = paths[write.key];
      if (!path) {
        refused += 1;
        continue;
      }
      let payload = reviveEdenSnapshotTimestamps(write.data, (millis) =>
        Timestamp.fromMillis(millis)
      );
      if (write.key === 'dashboardData') {
        payload = edenRecallDashboardWrite(payload, live.docs?.dashboardData, {
          nowMs: Date.now(),
        });
      }
      if (edenSnapshotRecallKeyNeedsTimestamp(write.key)) {
        payload = { ...payload, updatedAt: serverTimestamp() };
      }
      if (edenSnapshotRecallKeyNeedsAuthorStamp(write.key)) {
        payload = { ...payload, updatedBy: state.adminUser?.uid || '' };
      }
      const expected =
        write.kind === 'doc'
          ? live.docs[write.key]
          : live.collections[write.key]?.find((entry) => entry.id === write.id)?.data;
      if (write.key === 'conductAdjustments' && !expected) {
        payload = { ...payload, restoredBy: state.adminUser.uid, restoredAt: serverTimestamp() };
      }
      try {
        const ref = write.kind === 'doc' ? doc(db, path) : doc(db, path, write.id);
        // The payload goes to Firestore as-is: sanitizeForFirestore() would walk
        // into the revived Timestamp instances and flatten them to plain maps,
        // which the conduct and vote validators refuse (`createdAt is
        // timestamp`). The snapshot is already JSON-clean, so there is nothing
        // the sanitizer would legitimately strip.
        await runTransaction(db, async (tx) => {
          const current = await tx.get(ref);
          if (!snapshotValuesEqual(current.exists() ? current.data() : null, expected || null)) {
            throw new Error('This record changed during restore. Review a fresh dry run.');
          }
          tx.set(ref, payload);
        });
        written += 1;
      } catch (err) {
        refused += 1;
        if (!firstError) firstError = err?.message || String(err);
      }
    }
    logDashboardEvent(
      refused ? 'adminLogSeasonRecallPartial' : 'adminLogSeasonRecalled',
      refused ? 'warn' : 'success',
      { workspace: ws.label, written: String(written), refused: String(refused) },
      { source: 'workspace' }
    );
    window.showToast?.(
      refused
        ? dashT('adminSeasonRecallPartial', { written, refused, error: firstError })
        : dashT('adminSeasonRecallDone', { written, workspace: ws.label }),
      refused ? 'warn' : 'success',
      9000
    );
    if (!refused && edenRecallLocalBackup) {
      if (Array.isArray(edenRecallLocalBackup.roster?.names)) {
        localStorage.setItem(ROSTER_KEY, edenRecallLocalBackup.roster.names.join('\n'));
        loadRoster();
      }
      if (Array.isArray(edenRecallLocalBackup.alliances)) {
        localStorage.setItem(ALLIANCE_KEY, JSON.stringify(edenRecallLocalBackup.alliances));
        loadAllianceList();
      }
    }
    if (!refused) {
      edenRecallDraft = null;
      edenRecallLocalBackup = null;
    }
    await refreshEdenSeasonLifecyclePanel();
    return refused === 0;
  } catch (err) {
    showCloudSyncFailure(err, 'Snapshot recall failed');
    window.showToast?.(
      dashT('adminSeasonActionFailed', { error: err?.message || err }),
      'error',
      9000
    );
    return false;
  }
}

function renderEdenSeasonRecallReport(plan) {
  if (!plan?.ok) return '';
  const rows = plan.rows
    .map((row) => {
      const detail =
        row.kind === 'doc'
          ? dashT(`adminSeasonRecallDocMode${row.mode.charAt(0).toUpperCase()}${row.mode.slice(1)}`)
          : dashT('adminSeasonRecallCollectionCounts', {
              create: row.create,
              update: row.update,
              unchanged: row.unchanged,
            });
      return `<tr><td>${esc(row.key)}</td><td>${
        row.readOnly ? dashT('adminSeasonRecallReadOnlyRow') : detail
      }</td></tr>`;
    })
    .join('');
  return `
    <p class="dash-empty">${esc(
      dashT('adminSeasonRecallCollectionCounts', {
        create: plan.totals.create,
        update: plan.totals.update,
        unchanged: plan.totals.unchanged,
      })
    )}</p>
    <div class="dash-table-wrap">
      <table class="dash-table">
        <thead><tr><th scope="col">${esc(dashT('adminSeasonRecallColDocument'))}</th><th scope="col">${esc(
          dashT('adminSeasonRecallColChange')
        )}</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    ${plan.warnings
      .map((code) => snapshotRecallWarningText(code))
      .filter(Boolean)
      .map((text) => `<p class="dash-empty">${esc(text)}</p>`)
      .join('')}
  `;
}

function renderEdenSeasonLifecyclePanel() {
  const root = $id('dashSeasonLifecycleRoot');
  if (!root) return;
  const view = edenSeasonRegistryView;
  if (!view) {
    if (edenSeasonRegistryError) {
      root.innerHTML = `<div class="dash-empty">${esc(
        dashT('adminSeasonRegistryFailed', { error: edenSeasonRegistryError })
      )} <button class="dash-btn" type="button" id="dashSeasonRetryBtn">${esc(
        dashT('bohAccessRetry')
      )}</button></div>`;
      const retry = $id('dashSeasonRetryBtn');
      if (retry) retry.onclick = () => void refreshEdenSeasonLifecyclePanel();
      return;
    }
    root.innerHTML = `<div class="dash-empty">${esc(dashT('adminSeasonLifecycleLoading'))}</div>`;
    return;
  }
  const { registry, workspaces } = view;
  const season = activeEdenSeason(registry);
  // The rename row can point at any season in the timeline; the save button
  // follows the last one picked and falls back to the running season.
  const renameTarget = findEdenSeason(registry, edenSeasonRenameTargetId) || season;

  // The registry starts empty while a workspace already runs a season; adopting
  // it is the first step, or there is nothing to end and nowhere to start.
  const adoptable = adoptableEdenWorkspace({ registry, workspaces });
  // An archived workspace still shows the panel: browsing the timeline and
  // checking a snapshot are reads. Only the transitions are disabled, and the
  // archive guard refuses them again independently.
  const readOnly = Boolean(
    edenWorkspaceMutationError(ACTIVE_EDEN_WORKSPACE_ID, currentEdenWorkspaceView())
  );
  const rows = registry.seasons
    .map((entry) => {
      const canBrowse =
        Boolean(entry.workspaceId) && entry.workspaceId !== ACTIVE_EDEN_WORKSPACE_ID;
      return `<tr>
        <td><strong>${esc(entry.label)}</strong><br /><span class="dash-th-right">${esc(entry.id)}</span></td>
        <td>${esc(edenSeasonLifecycleLabel(entry.state))}</td>
        <td>${esc(edenSeasonWorkspaceLabel(entry.workspaceId))}</td>
        <td>${esc(edenSeasonStartedWindow(entry))}</td>
        <td>
          <button class="dash-btn" type="button" data-season-rename="${esc(entry.id)}">${esc(
            dashT('adminSeasonRenameBtn')
          )}</button>
          <button class="dash-btn" type="button" data-season-browse="${esc(entry.id)}" ${
            canBrowse ? '' : 'disabled'
          }>${esc(dashT('adminSeasonBrowseBtn'))}</button>
        </td>
      </tr>`;
    })
    .join('');
  const recall = edenRecallDraft
    ? `<p class="dash-empty">${esc(
        dashT('adminSeasonRecallPlanFor', {
          file: edenRecallDraft.fileName || '—',
          workspace: currentEdenWorkspaceView().label,
        })
      )}</p>
      ${renderEdenSeasonRecallReport(edenRecallDraft.plan)}
      <button class="dash-btn dash-btn-primary" type="button" id="dashSeasonRecallApplyBtn">${esc(
        dashT('adminSeasonRecallApplyBtn')
      )}</button>`
    : `<p class="dash-empty">${esc(dashT('adminSeasonRecallHint'))}</p>`;
  root.innerHTML = `
    <section class="dash-season-start-card" id="dashSeasonStartCard" tabindex="-1">
      <div><p class="dash-command-eyebrow">SUPER ADMIN · NEW SEASON</p><h2>Start your next Eden season</h2>
      <p>Prepare the dashboard, uploads and public hub together. Your current season stays online until you publish.</p></div>
      <div class="dash-season-start-fields">
        <label>Season number <input id="dashNewSeasonNumber" name="seasonNumber" class="dash-input" type="number" min="3" max="9999" step="1" value="${esc(nextEdenSeasonId(registry).replace('season-x', ''))}" /></label>
        <label>Display name <input id="dashNewSeasonLabel" name="seasonLabel" class="dash-input" maxlength="60" autocomplete="off" placeholder="Eden ${esc(nextEdenSeasonId(registry).replace('season-', '').toUpperCase())}" /></label>
        <label class="dash-form-check"><input id="dashNewSeasonCopyRoster" type="checkbox" /> <span>Copy roster baseline<br /><small>Member identities only; season totals start empty.</small></span></label>
        <label class="dash-form-check"><input id="dashNewSeasonCopySettings" type="checkbox" /> <span>Copy scoring and reward settings<br /><small>Votes and uploaded results always start empty.</small></span></label>
      </div>
      <button class="dash-btn dash-btn-primary" id="dashSeasonStartBtn" type="button">Start ${esc(nextEdenSeasonId(registry).replace('season-', '').toUpperCase())} season</button>
    </section>
    <section class="dash-card dash-card-align-start">
      <h2>Season management vote results</h2>
      <p>Import a CSV with Name,Votes columns for this season. Preview it before saving; publish separately to update the public hub.</p>
      <label class="dash-form-field">Results CSV <input id="dashManagementVotesFile" class="dash-input" type="file" accept=".csv,text/csv" /></label>
      <output id="dashManagementVotesPreview" aria-live="polite"></output>
      <button class="dash-btn" id="dashManagementVotesSaveBtn" type="button" disabled>Save reviewed results</button>
    </section>
    <section class="dash-card dash-card-align-start">
      <h2>Recover a publication</h2><p>Restore a previous public revision without changing working uploads.</p>
      <label class="dash-form-field">Publication revision <input id="dashPublicationRevision" class="dash-input" type="number" min="1" step="1" /></label>
      <button class="dash-btn" id="dashPublicationRollbackBtn" type="button" ${readOnly ? 'disabled' : ''}>Restore public revision</button>
      <p id="dashPublicationHistoryStatus" aria-live="polite">Loading saved revisions…</p>
    </section>
    <div class="dash-card dash-card-align-start dash-season-timeline">
      <div class="dash-card-hdr">
        <div class="dash-card-hdr-wrap">
          <h2 class="dash-card-title">${esc(dashT('adminSeasonLifecycleTitle'))}</h2>
          <p class="dash-card-subtitle">${esc(
            dashT('adminSeasonLifecycleSubtitle', { workspace: currentEdenWorkspaceView().label })
          )}</p>
        </div>
      </div>
      <div class="dash-workspace-strip">
        <span class="dash-workspace-label">${esc(dashT('adminSeasonCurrentLabel'))}</span>
        <span class="dash-workspace-lifecycle" data-lifecycle="${esc(season?.state || 'draft')}">${esc(
          season ? `${season.label} · ${season.id}` : dashT('adminSeasonCurrentNone')
        )}</span>
        ${
          adoptable
            ? `<button class="dash-btn dash-btn-primary" type="button" id="dashSeasonAdoptBtn" ${
                readOnly ? 'disabled' : ''
              }>${esc(
                dashT('adminSeasonAdoptBtn', {
                  season: adoptable.holdsSeasonId,
                  workspace: adoptable.label,
                })
              )}</button>`
            : ''
        }
        <button class="dash-btn" type="button" id="dashSeasonEndBtn" ${
          season && !readOnly ? '' : 'disabled'
        }>${esc(dashT('adminSeasonEndBtn'))}</button>

      </div>
      ${readOnly ? `<p class="dash-empty">${esc(dashT('adminSeasonReadOnlyNotice'))}</p>` : ''}
      <div class="dash-workspace-strip">
        <label class="dash-workspace-label" for="dashSeasonRenameInput">${esc(
          dashT('adminSeasonRenameLabelField')
        )}</label>
        <input
          id="dashSeasonRenameInput"
          class="dash-input"
          type="text"
          maxlength="60"
          placeholder="${esc(dashT('adminSeasonRenamePlaceholder'))}"
          value="${esc(renameTarget?.label || '')}"
        />
        <button class="dash-btn" type="button" id="dashSeasonRenameBtn" ${
          renameTarget && !readOnly ? '' : 'disabled'
        }>${esc(dashT('adminSeasonRenameSave'))}</button>
        <span class="dash-workspace-label">${esc(
          dashT('adminSeasonRenameKeyHint', { id: renameTarget?.id || '—' })
        )}</span>
      </div>
      ${
        rows
          ? `<div class="dash-table-wrap"><table class="dash-table">
              <thead><tr>
                <th scope="col">${esc(dashT('adminSeasonColSeason'))}</th>
                <th scope="col">${esc(dashT('adminSeasonColState'))}</th>
                <th scope="col">${esc(dashT('adminSeasonColWorkspace'))}</th>
                <th scope="col">${esc(dashT('adminSeasonColWindow'))}</th>
                <th scope="col">${esc(dashT('adminSeasonColActions'))}</th>
              </tr></thead>
              <tbody>${rows}</tbody>
            </table></div>`
          : `<p class="dash-empty">${esc(dashT('adminSeasonLifecycleEmpty'))}</p>`
      }
    </div>
    <div class="dash-card dash-card-align-start" id="dashSeasonRecoveryCard" tabindex="-1">
      <div class="dash-card-hdr">
        <div class="dash-card-hdr-wrap">
          <h2 class="dash-card-title">${esc(dashT('adminSeasonRecallTitle'))}</h2>
          <p class="dash-card-subtitle">${esc(dashT('adminSeasonRecallSubtitle'))}</p>
        </div>
      </div>
      <div class="dash-workspace-strip">
        <label class="dash-workspace-label" for="dashSeasonRecallFile">${esc(
          dashT('adminSeasonRecallPick')
        )}</label>
        <input id="dashSeasonRecallFile" class="dash-input" type="file" accept="application/json,.json" />
        <button class="dash-btn" type="button" id="dashSeasonRecallDryRunBtn">${esc(
          dashT('adminSeasonRecallDryRunBtn')
        )}</button>
      </div>
      ${recall}
    </div>
  `;
  bindEdenSeasonLifecycleControls(root);
  if (seasonPanelFocusTarget) {
    focusAdminTool($id(seasonPanelFocusTarget));
    seasonPanelFocusTarget = '';
  }
  void loadPublicationHistory();
}

async function loadPublicationHistory() {
  const status = $id('dashPublicationHistoryStatus');
  if (!status || ACTIVE_EDEN_WORKSPACE.legacy) return;
  try {
    const db = await ensureCloudSyncReady();
    const { collection, getDocs, query, orderBy, limit } = await loadFirestoreApi();
    const snap = await getDocs(
      query(
        collection(db, `eden_seasons/${ACTIVE_EDEN_WORKSPACE_ID}/publications`),
        orderBy('revision', 'desc'),
        limit(20)
      )
    );
    status.textContent = snap.empty
      ? 'No saved publication revisions yet.'
      : `Available revisions: ${snap.docs.map((entry) => entry.data().revision).join(', ')}`;
  } catch (err) {
    status.textContent = `Publication history unavailable: ${err.message}`;
  }
}

function bindEdenSeasonLifecycleControls(root) {
  let reviewedManagementVotes = null;
  const managementFile = $id('dashManagementVotesFile');
  if (managementFile)
    managementFile.onchange = async () => {
      const save = $id('dashManagementVotesSaveBtn');
      const preview = $id('dashManagementVotesPreview');
      reviewedManagementVotes = null;
      save.disabled = true;
      try {
        const file = managementFile.files?.[0];
        if (!file) return;
        if (file.size > 250_000) throw new Error('Use a CSV smaller than 250 KB.');
        reviewedManagementVotes = parseManagementVotesCsv(await file.text());
        preview.textContent = `${reviewedManagementVotes.length} players reviewed: ${reviewedManagementVotes
          .slice(0, 5)
          .map((row) => `${row.playerName} (${row.votes})`)
          .join(', ')}${reviewedManagementVotes.length > 5 ? '…' : ''}`;
        save.disabled = blockEdenArchiveWrite('prepare management results');
      } catch (err) {
        preview.textContent = err.message;
      }
    };
  const managementSave = $id('dashManagementVotesSaveBtn');
  if (managementSave)
    managementSave.onclick = async () => {
      if (
        !reviewedManagementVotes ||
        !(await refreshSuperAdminSurfaces()) ||
        blockEdenArchiveWrite('save management results')
      )
        return;
      if (
        !window.confirm(`Save reviewed management results for ${currentEdenWorkspaceView().label}?`)
      )
        return;
      managementSave.disabled = true;
      try {
        const db = await ensureCloudSyncReady();
        const { doc, setDoc, serverTimestamp } = await loadFirestoreApi();
        await setDoc(
          doc(db, edenWorkspaceFirestorePath(ACTIVE_EDEN_WORKSPACE_ID, 'managementVotes')),
          {
            season: state.r5Season || ACTIVE_EDEN_WORKSPACE.defaultSeason,
            rows: reviewedManagementVotes,
            updatedAt: serverTimestamp(),
            updatedBy: state.adminUser.uid,
          }
        );
        $id('dashManagementVotesPreview').textContent = 'Saved. Preview and publish when ready.';
      } catch (err) {
        managementSave.disabled = false;
        window.showToast?.(err.message, 'error', 8000);
      }
    };
  const rollback = $id('dashPublicationRollbackBtn');
  if (rollback)
    rollback.onclick = () => {
      const revision = Number($id('dashPublicationRevision')?.value);
      if (!Number.isInteger(revision) || revision < 1) {
        window.showToast?.('Choose a saved publication revision.', 'error', 5000);
        return;
      }
      void publishActiveEdenWorkspace({ restoreRevision: revision });
    };
  const numberInput = $id('dashNewSeasonNumber');
  if (numberInput)
    numberInput.oninput = () => {
      const number = Number(numberInput.value);
      if (Number.isInteger(number) && number >= 3 && number <= 9999) {
        $id('dashSeasonStartBtn').textContent = `Start X${number} season`;
        $id('dashNewSeasonLabel').placeholder = `Eden X${number}`;
      }
    };
  const adoptBtn = $id('dashSeasonAdoptBtn');
  if (adoptBtn) adoptBtn.onclick = () => void adoptCurrentEdenSeason();
  const endBtn = $id('dashSeasonEndBtn');
  if (endBtn) endBtn.onclick = () => void endCurrentEdenSeason();
  const startBtn = $id('dashSeasonStartBtn');
  if (startBtn) startBtn.onclick = () => void startNextEdenSeason();
  const renameBtn = $id('dashSeasonRenameBtn');
  if (renameBtn) {
    renameBtn.onclick = () => {
      const registry = edenSeasonRegistryView?.registry || normalizeSeasonRegistry(null);
      const season =
        findEdenSeason(registry, edenSeasonRenameTargetId) || activeEdenSeason(registry);
      const input = $id('dashSeasonRenameInput');
      if (season && input) void renameEdenSeasonLabel(season.id, input.value);
    };
  }
  root.querySelectorAll('[data-season-rename]').forEach((button) => {
    button.onclick = () => {
      const season = findEdenSeason(edenSeasonRegistryView?.registry, button.dataset.seasonRename);
      const input = $id('dashSeasonRenameInput');
      if (!season) return;
      // Pin the save button to this season: the row is what the admin picked,
      // and its key is what the hint under the input has to show.
      edenSeasonRenameTargetId = season.id;
      if (input) {
        input.value = season.label;
        input.focus();
      }
      window.showToast?.(dashT('adminSeasonRenamePick', { season: season.label }), 'info', 5000);
    };
  });
  root.querySelectorAll('[data-season-browse]').forEach((button) => {
    button.onclick = () => {
      const season = findEdenSeason(edenSeasonRegistryView?.registry, button.dataset.seasonBrowse);
      if (season) browseEdenSeason(season);
    };
  });
  const dryRunBtn = $id('dashSeasonRecallDryRunBtn');
  if (dryRunBtn) {
    dryRunBtn.onclick = () => {
      const input = $id('dashSeasonRecallFile');
      void dryRunEdenSnapshotRecall(input?.files?.[0] || null);
    };
  }
  const applyBtn = $id('dashSeasonRecallApplyBtn');
  if (applyBtn) applyBtn.onclick = () => void applyEdenSnapshotRecall();
}

async function refreshEdenSeasonLifecyclePanel() {
  const root = $id('dashSeasonLifecycleRoot');
  if (!root) return;
  if (dashSuperAdmin !== true) return;
  try {
    edenSeasonRegistryView = await loadEdenSeasonRegistry();
    edenSeasonRegistryError = '';
  } catch (err) {
    edenSeasonRegistryError = isFirestorePermissionDenied(err)
      ? describeCloudSyncError(err)
      : String(err?.message || err || 'unknown');
    console.warn('Season registry unavailable:', err?.message || err);
    window.showToast?.(
      dashT('adminSeasonRegistryFailed', { error: edenSeasonRegistryError }),
      'warn',
      9000
    );
    edenSeasonRegistryView = null;
  }
  renderEdenSeasonLifecyclePanel();
}

function bindEdenWorkspaceStrip() {
  const select = $id('dashWorkspaceSelect');
  if (select && !select.dataset.bound) {
    select.dataset.bound = '1';
    select.value = ACTIVE_EDEN_WORKSPACE_ID;
    select.onchange = () => {
      const next = select.value;
      if (!next || next === ACTIVE_EDEN_WORKSPACE_ID) return;
      if (
        !window.confirm(
          dashT('adminWorkspaceSwitchConfirm', { workspace: getEdenWorkspaceLabel(next) })
        )
      ) {
        select.value = ACTIVE_EDEN_WORKSPACE_ID;
        return;
      }
      setActiveAdminWorkspaceId(next);
      if (typeof window.showToast === 'function') {
        window.showToast(
          dashT('adminWorkspaceSwitchToast', { workspace: getEdenWorkspaceLabel(next) }),
          'info',
          4000
        );
      }
      setTimeout(() => window.location.reload(), 350);
    };
  }
  const publishBtn = $id('dashWorkspacePublishBtn');
  if (publishBtn && !publishBtn.dataset.bound) {
    publishBtn.dataset.bound = '1';
    publishBtn.onclick = () => {
      void publishActiveEdenWorkspace();
    };
  }
  const unpublishBtn = $id('dashWorkspaceUnpublishBtn');
  if (unpublishBtn && !unpublishBtn.dataset.bound) {
    unpublishBtn.dataset.bound = '1';
    unpublishBtn.onclick = () => {
      void publishActiveEdenWorkspace({ unpublish: true });
    };
  }
  const snapshotBtn = $id('dashWorkspaceSnapshotBtn');
  if (snapshotBtn && !snapshotBtn.dataset.bound) {
    snapshotBtn.dataset.bound = '1';
    snapshotBtn.onclick = () => {
      void exportActiveEdenWorkspaceSnapshot();
    };
  }
  refreshEdenWorkspaceStrip();
}

function getEdenWorkspaceLabel(workspaceId) {
  return getEdenWorkspace(workspaceId).label;
}

function hydrateDashboardStateFromLocalStorage() {
  if (!Array.isArray(state.dashData?.attacks) || !state.dashData.attacks.length) {
    try {
      const cached = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (
        cached?.attacks ||
        cached?.bannerRecords ||
        cached?.dutyRecords ||
        cached?.contributionRecords
      ) {
        state.dashData = normalizeDashboardDataForCache(cached);
        hydrateAuxiliaryRecordsFromDashboardData(state.dashData);
      }
    } catch (e) {}
  }
  if (!state.rosterSnapshots?.length) {
    try {
      const cachedRoster = JSON.parse(localStorage.getItem(ROSTER_SNAPSHOTS_KEY) || '[]');
      if (Array.isArray(cachedRoster)) state.rosterSnapshots = cachedRoster;
    } catch (e) {}
  }
  return hasUsableDashboardCache(state.dashData);
}

window.refreshOcrDashboardFromStorage = function refreshOcrDashboardFromStorage() {
  hydrateDashboardStateFromLocalStorage();
  scheduleDashboardRender();
};

window.setOcrDashboardDataForTest = function setOcrDashboardDataForTest(
  dashData,
  rosterSnapshots = [],
  r5Adjustments = []
) {
  state.dashData = normalizeDashboardDataForCache(dashData);
  hydrateAuxiliaryRecordsFromDashboardData(state.dashData);
  state.rosterSnapshots = Array.isArray(rosterSnapshots) ? rosterSnapshots : [];
  state.r5Season = state.r5Season || getDashboardR5SeasonKey();
  state.r5Adjustments = (Array.isArray(r5Adjustments) ? r5Adjustments : [])
    .map((record) => {
      try {
        return normalizeR5Adjustment(record, { season: record?.season || state.r5Season });
      } catch (e) {
        return null;
      }
    })
    .filter(Boolean);
  refreshAlliancePublicConductAdjustments();
  writeDashboardLocalCache(attachAuxiliaryRecords(state.dashData));
  try {
    localStorage.setItem(ROSTER_SNAPSHOTS_KEY, JSON.stringify(state.rosterSnapshots));
  } catch (e) {}
  renderConductAdjustments();
  render();
};

window.setEdenX1VotesForTest = function setEdenX1VotesForTest(
  votes = [],
  history = [],
  settings = null
) {
  state.edenX1Votes = dedupeEdenX1Votes(Array.isArray(votes) ? votes : []);
  state.edenX1VoteHistory = (Array.isArray(history) ? history : []).map(
    normalizeEdenX1VoteHistoryRecord
  );
  if (settings) state.edenX1VoteSettings = normalizeEdenX1VoteSettings(settings);
  publishAllianceViewContributionModel();
  renderEdenX1VoteAdmin();
};

window.getAllianceViewStateForTest = function getAllianceViewStateForTest() {
  return isLocalAdminTestBypass() ? allianceViewController?.getState?.() || null : null;
};

// ── Roster Snapshots (local + Firestore) ──────────────────
const ROSTER_SNAPSHOTS_BACKUP_KEY = 'vts_roster_snapshots_backup_v1';

function rosterCloudUpdated(data) {
  return String(data?.updated || '');
}

function backupRosterSnapshots(snapshots, reason) {
  if (!Array.isArray(snapshots) || !snapshots.length) return;
  try {
    localStorage.setItem(
      ROSTER_SNAPSHOTS_BACKUP_KEY,
      JSON.stringify({ savedAt: new Date().toISOString(), reason, snapshots })
    );
  } catch (e) {}
}

function applyRosterCloudData(data) {
  if (!Array.isArray(data?.snapshots)) return false;
  state.rosterSnapshots = trimRosterSnapshots(data.snapshots);
  state._rosterCloudBaseUpdated = rosterCloudUpdated(data);
  state._rosterDeferredCloudData = null;
  state._rosterCloudConflict = false;
  localStorage.setItem(ROSTER_SNAPSHOTS_KEY, JSON.stringify(state.rosterSnapshots));
  renderRoster();
  return true;
}

function createRosterCloudConflictError(cloudData) {
  const error = new Error(rosterCloudConflictMessage());
  error.name = 'RosterCloudConflictError';
  error.code = 'roster-cloud-conflict';
  error.cloudData = cloudData;
  return error;
}

const rosterCloudConflictMessage = () => dashT('adminCloudStaleWriteSkipped');

function cloneRosterSnapshots(snapshots) {
  try {
    if (typeof structuredClone === 'function') return structuredClone(snapshots);
    return JSON.parse(JSON.stringify(snapshots));
  } catch {
    return snapshots.slice();
  }
}

function nextRosterCloudUpdated(cloudUpdated) {
  const cloudMs = Date.parse(cloudUpdated);
  return new Date(Math.max(Date.now(), Number.isFinite(cloudMs) ? cloudMs + 1 : 0)).toISOString();
}

async function writeRosterSnapshotsToFirestore({ snapshots, sourceLength }, baseUpdated) {
  try {
    const db = await ensureCloudSyncReady();
    if (!db) return { ok: false };
    const { doc, runTransaction } = await loadFirestoreApi();
    if (snapshots.length !== sourceLength) {
      logDashboardEvent(
        'adminLogRosterTrimmed',
        'warn',
        { count: snapshots.length },
        { source: 'roster' }
      );
    }
    const ref = doc(db, FS_ROSTER_PATH);
    let writtenData = null;
    await runTransaction(db, async (transaction) => {
      const current = await transaction.get(ref);
      const cloudData = current.exists() ? current.data() : null;
      const cloudUpdated = rosterCloudUpdated(cloudData);
      const expectedUpdated = baseUpdated === null ? null : String(baseUpdated);
      if (
        (cloudData && (expectedUpdated === null || expectedUpdated !== cloudUpdated)) ||
        (!cloudData && expectedUpdated !== null && expectedUpdated !== '')
      ) {
        throw createRosterCloudConflictError(cloudData);
      }
      writtenData = sanitizeForFirestore({
        snapshots,
        updated: nextRosterCloudUpdated(cloudUpdated),
      });
      transaction.set(ref, writtenData);
    });
    state._rosterCloudBaseUpdated = rosterCloudUpdated(writtenData);
    return { ok: true, revision: state._rosterCloudBaseUpdated };
  } catch (e) {
    console.error('ROSTER FIRESTORE SAVE ERROR:', e);
    if (e?.code === 'roster-cloud-conflict') {
      backupRosterSnapshots(snapshots, 'cloud-conflict');
      state._rosterCloudConflict = true;
      if (e.cloudData) state._rosterDeferredCloudData = e.cloudData;
      setCloudSyncStatus('error', e.message);
      logDashboardEvent('adminCloudStaleWriteSkipped', 'warn', {}, { source: 'roster' });
      if (typeof window.showToast === 'function') window.showToast(e.message, 'warn', 9000);
      return { ok: false };
    }
    showCloudSyncFailure(e, 'Roster cloud save failed');
    return { ok: false };
  }
}

function reconcileDeferredRosterCloudData() {
  const deferred = state._rosterDeferredCloudData;
  if (!deferred) return;
  const incomingUpdated = rosterCloudUpdated(deferred);
  const currentUpdated = String(state._rosterCloudBaseUpdated || '');
  if (!incomingUpdated || incomingUpdated <= currentUpdated) {
    state._rosterDeferredCloudData = null;
    return;
  }
  if (state._rosterCloudConflict) return;
  state._rosterCloudConflict = true;
  backupRosterSnapshots(state.rosterSnapshots, 'cloud-conflict');
  setCloudSyncStatus('error', rosterCloudConflictMessage());
  logDashboardEvent('adminCloudStaleWriteSkipped', 'warn', {}, { source: 'roster' });
  if (typeof window.showToast === 'function') {
    window.showToast(rosterCloudConflictMessage(), 'warn', 9000);
  }
}

const rosterCloudWriteQueue = createRevisionWriteQueue(writeRosterSnapshotsToFirestore, {
  onIdle() {
    state._rosterCloudSaveInFlight = false;
    reconcileDeferredRosterCloudData();
  },
});

export function saveRosterSnapshotsToFirestore(
  snapshotInput = state.rosterSnapshots,
  baseUpdated = state._rosterCloudBaseUpdated ?? null
) {
  if (blockEdenArchiveWrite('save roster snapshots')) return Promise.resolve(false);
  const sourceSnapshots = cloneRosterSnapshots(Array.isArray(snapshotInput) ? snapshotInput : []);
  const snapshots = trimRosterSnapshots(sourceSnapshots);
  state._rosterCloudSaveInFlight = true;
  return rosterCloudWriteQueue
    .enqueue({ snapshots, sourceLength: sourceSnapshots.length }, baseUpdated)
    .then((result) => result?.ok === true);
}
async function loadRosterSnapshotsFromFirestore() {
  if (state._fsRosterUnsub) {
    state._fsRosterUnsub();
    state._fsRosterUnsub = null;
  }
  try {
    const db = await ensureCloudSyncReady();
    if (!db) return;
    const { doc, getDoc, onSnapshot } = await loadFirestoreApi();
    const snap = await getDoc(doc(db, FS_ROSTER_PATH));
    if (snap.exists()) {
      const data = snap.data();
      if (Array.isArray(data.snapshots)) {
        if (JSON.stringify(state.rosterSnapshots) !== JSON.stringify(data.snapshots)) {
          backupRosterSnapshots(state.rosterSnapshots, 'cloud-refresh');
        }
        applyRosterCloudData(data);
      }
    }
    state._fsRosterUnsub = onSnapshot(
      doc(db, FS_ROSTER_PATH),
      (s) => {
        if (s.exists()) {
          const d = s.data();
          if (Array.isArray(d.snapshots)) {
            if (
              state._rosterCloudSaveInFlight ||
              Number(state._rosterCloudSaveQueued || 0) > 0 ||
              rosterCloudWriteQueue.state().pending > 0
            ) {
              state._rosterDeferredCloudData = d;
              return;
            }
            if (rosterCloudUpdated(d) === state._rosterCloudBaseUpdated) return;
            applyRosterCloudData(d);
          }
        }
      },
      (err) => {
        if (state._signingOut) return;
        console.error('ROSTER SYNC ERROR:', err);
        showCloudSyncFailure(err, 'Roster sync listener error');
      }
    );
  } catch (e) {
    if (state._signingOut) return;
    console.error('ROSTER FIRESTORE LOAD ERROR:', e);
    showCloudSyncFailure(e, 'Roster cloud load failed');
  }
}

// ── Roster Image OCR ─────────────────────────────────────
async function processRosterImages(files) {
  if (state._rosterProcessing) {
    logDashboardEvent('adminLogRosterAlreadyRunning', 'warn', {}, { source: 'roster' });
    return;
  }
  state._rosterProcessing = true;
  const valid = getSupportedOcrImageFiles(files);
  if (!valid.length) {
    const rejected = describeRejectedOcrImageFiles(files);
    const params = rejected.length ? { files: rejected.slice(0, 3).join(', ') } : {};
    if (rejected.length) {
      logDashboardEvent('adminRosterUnsupportedImageStatus', 'warn', params, {
        source: 'roster',
        localOnly: true,
      });
    } else {
      logDashboardEvent('adminRosterNoImageSelectedStatus', 'warn', {}, { source: 'roster' });
    }
    state._rosterProcessing = false;
    return;
  }

  const prog = $id('dashRosterProgress');
  const progText = $id('dashRosterProgressText');
  if (prog) prog.classList.remove('hidden');

  logDashboardEvent(
    'adminRosterScanningImagesLog',
    'info',
    { count: valid.length },
    { source: 'roster' }
  );

  let allNames = [];

  for (let i = 0; i < valid.length; i++) {
    const f = valid[i];
    if (progText)
      progText.textContent = dashT('adminRosterScanningImageProgress', {
        current: i + 1,
        total: valid.length,
      });
    const imageUrl = await readOcrImageDataUrl(f);

    try {
      const promptTxt = `You are analyzing a game alliance roster or member list screenshot.

Extract ALL player names visible in the image. Return them as a flat JSON array of strings.

RULES:
- Output ONLY valid JSON: an array of strings like ["Name1", "Name2", ...]
- Do NOT wrap in markdown blocks. No commentary.
- Include alliance/clan tags if visible (e.g. "[VTS]PlayerName").
- Remove duplicate names.
- Ignore headers, column titles, rank numbers, power levels, or any non-name text.
- If no names are clearly visible, return [].

JSON SCHEMA: ["Player One", "Player Two", "Player Three"]`;

      let raw = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          raw = await ocrVisionRequest([
            {
              role: 'user',
              content: [
                { type: 'text', text: promptTxt },
                { type: 'image_url', image_url: { url: imageUrl } },
              ],
            },
          ]);
          if (raw?.choices?.[0]?.message?.content) break;
        } catch (e) {
          if (attempt === 3 || !isRetryableOcrRequestError(e)) throw e;
          const delayMs = getOcrRetryDelayMs(e, attempt);
          const delaySeconds = Math.max(1, Math.ceil(delayMs / 1000));
          logDashboardEvent(
            'adminRosterOcrRetryLog',
            'warn',
            {
              error: describeOcrRequestError(e, dashT),
              seconds: delaySeconds,
              attempt,
              total: 3,
            },
            { file: f.name, source: 'ocr', localOnly: true }
          );
          await new Promise((r) => setTimeout(r, delayMs));
        }
      }

      const text = raw?.choices?.[0]?.message?.content || '';
      let names = [];
      try {
        const cleaned = text
          .replace(/```(?:json)?\s*/gi, '')
          .replace(/```/g, '')
          .trim();
        names = JSON.parse(cleaned);
      } catch (e) {
        names = text
          .split('\n')
          .map((l) => l.replace(/^[\d\s."'[\],]+/, '').trim())
          .filter(Boolean);
      }
      if (!Array.isArray(names)) names = [];
      names = names
        .filter((n) => typeof n === 'string' && n.trim().length > 0)
        .map((n) => n.trim());
      allNames.push(...names);
    } catch (e) {
      logDashboardEvent(
        'adminRosterOcrErrorLog',
        'error',
        { error: describeOcrRequestError(e, dashT) },
        { file: f.name, source: 'ocr', localOnly: true }
      );
    }
  }

  if (prog) prog.classList.add('hidden');
  state._rosterProcessing = false;

  const unique = [...new Set(allNames.map((n) => n.toLowerCase()))]
    .map((k) => allNames.find((n) => n.toLowerCase() === k))
    .filter(Boolean)
    .sort();

  if (!unique.length) {
    logDashboardEvent('adminLogRosterNoNames', 'warn', {}, { source: 'roster' });
    alert(dashT('adminRosterExtractFailedAlert'));
    return;
  }

  logDashboardEvent(
    'adminLogRosterExtracted',
    'info',
    { count: unique.length },
    { source: 'roster' }
  );

  const input = prompt(
    dashT('adminRosterReviewExtractedPrompt', { count: unique.length }),
    unique.join('\n')
  );
  if (input !== null && input.trim()) {
    takeRosterSnapshot(input);
  } else {
    logDashboardEvent('adminLogRosterCancelled', 'warn', {}, { source: 'roster' });
  }
}

// ── Banner Records ────────────────────────────────────────

function isLocalAdminTestBypass() {
  if (typeof location === 'undefined') return false;
  const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
  return (
    localHosts.has(location.hostname) &&
    (globalThis.VTS_ADMIN_LOCAL_TEST_AUTH === true ||
      localStorage.getItem(ADMIN_LOCAL_TEST_KEY) === '1')
  );
}

function isAuthed() {
  return state.adminIsAdmin === true || isLocalAdminTestBypass();
}

function setLoginError(message = '') {
  const err = $id('dashLoginErr');
  if (!err) return;
  err.textContent = message;
  err.classList.toggle('hidden', !message);
}

function describeAdminAuthError(err) {
  const text = `${err?.code || ''} ${err?.message || err || ''}`;
  if (
    /auth\/invalid-credential|auth\/wrong-password|auth\/user-not-found|auth\/invalid-login-credentials/i.test(
      text
    )
  ) {
    return dashT('adminLoginInvalid');
  }
  if (/auth\/too-many-requests/i.test(text)) return dashT('adminLoginTooMany');
  if (/auth\/operation-not-allowed/i.test(text)) return dashT('adminLoginEmailDisabled');
  return err?.message || String(err || dashT('adminLoginFailed'));
}

let connectingTimer = null;
let connectingProgressValue = 0;
let _isConnecting = false;

async function completeConnectingProgress(statusMsg = '') {
  setConnectingProgress(96, statusMsg || dashT('adminConnectingData'), { immediate: true });
  await new Promise((resolve) => requestAnimationFrame(resolve));
  setConnectingProgress(100, '', { force: true, immediate: true });
}

function showConnecting(statusMsg = '') {
  _isConnecting = true;
  $id('dashLogin')?.classList.add('hidden');
  $id('dashApp')?.classList.add('hidden');
  const overlay = $id('dashConnecting');
  if (overlay) {
    overlay.classList.remove('hidden');
    overlay.setAttribute('aria-busy', 'true');
  }
  const status = $id('dashConnectingStatus');
  if (status) status.textContent = statusMsg;
  connectingProgressValue = 4;
  setConnectingProgress(connectingProgressValue);
  if (connectingTimer) clearTimeout(connectingTimer);
  connectingTimer = setTimeout(() => {
    console.warn('Connecting overlay exceeded 12s - forcing dashboard open.');
    hideConnecting();
    if (isAuthed()) {
      showApp();
      render();
    } else showLogin();
  }, 12000);
}
function hideConnecting() {
  _isConnecting = false;
  if (connectingTimer) {
    clearTimeout(connectingTimer);
    connectingTimer = null;
  }
  const overlay = $id('dashConnecting');
  if (!overlay) return;
  overlay.classList.add('hidden');
  overlay.removeAttribute('aria-busy');
}
function setConnectingStatus(msg) {
  const status = $id('dashConnectingStatus');
  if (status) status.textContent = msg || '';
}
function setConnectingProgress(pct, statusMsg, options = {}) {
  const fill = $id('dashConnectingBarFill');
  const pctEl = $id('dashConnectingBarPct');
  const clamped = Math.max(0, Math.min(100, pct));
  connectingProgressValue = options.force ? clamped : Math.max(connectingProgressValue, clamped);
  if (fill) {
    if (options.immediate === true) fill.style.transition = 'none';
    fill.style.width = `${connectingProgressValue}%`;
    if (options.immediate === true) {
      void fill.offsetWidth;
      fill.style.removeProperty('transition');
    }
  }
  if (pctEl) pctEl.textContent = `${Math.floor(connectingProgressValue)}%`;
  if (statusMsg) setConnectingStatus(statusMsg);
}
function updateLastSynced() {
  const el = $id('dashUpdated');
  if (!el) return;
  const time = formatLocaleDate(new Date(), getDashboardLang(), {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  el.textContent = ' - ' + dashT('adminLastSynced', { time });
}
function setRefreshNeedsCloud(needsCloud) {
  const btn = $id('dashRefreshBtn');
  if (!btn) return;
  btn.classList.toggle('dash-refresh-needed', Boolean(needsCloud));
  if (needsCloud) btn.title = dashT('adminCloudRefreshHint');
  else btn.removeAttribute('title');
}
function renderCloudSyncStatus() {
  const status = state.cloudSyncStatus;
  const statusEl = $id('dashCloudStatus');
  const textEl = $id('dashCloudStatusText');
  const bannerEl = $id('dashCloudBanner');
  const bannerTextEl = $id('dashCloudBannerText');
  const bannerBtn = $id('dashCloudBannerBtn');
  if (!statusEl || !textEl) return;
  if (!status) {
    statusEl.classList.add('hidden');
    bannerEl?.classList.add('hidden');
    setRefreshNeedsCloud(false);
    return;
  }
  const textKeys = {
    syncing: 'adminCloudSyncing',
    live: 'adminCloudSynced',
    local: 'adminCloudLocalCache',
    error: 'adminCloudSyncError',
  };
  const key = textKeys[status] || textKeys.syncing;
  const detail = state.cloudSyncStatusDetail || '';
  statusEl.dataset.state = status;
  textEl.textContent = dashT(key);
  if (detail) {
    statusEl.title = detail;
  } else {
    statusEl.removeAttribute('title');
  }
  statusEl.classList.remove('hidden');
  const needsCloud = status === 'local' || status === 'error';
  setRefreshNeedsCloud(needsCloud);

  if (bannerEl && bannerTextEl) {
    bannerEl.dataset.state = status;
    bannerTextEl.textContent = detail || dashT(status === 'local' ? 'adminCloudRetryPending' : key);
    bannerEl.classList.toggle('hidden', !needsCloud);
    if (bannerBtn) {
      // When the failure is an auth/permission issue, the button re-opens the
      // login screen (see handler below), so label it accordingly.
      const needsLogin = status === 'error' && !state.adminIsAdmin;
      const btnKey = needsLogin ? 'adminLoginBtn' : 'adminBtnRefresh';
      const btnSpan = bannerBtn.querySelector('[data-i18n]') || bannerBtn;
      btnSpan.setAttribute('data-i18n', btnKey);
      btnSpan.textContent = dashT(btnKey);
    }
  }
  if (bannerBtn && bannerBtn.dataset.cloudBannerWired !== '1') {
    bannerBtn.dataset.cloudBannerWired = '1';
    bannerBtn.addEventListener('click', () => {
      if (state.cloudSyncStatus === 'error' && !state.adminIsAdmin) {
        showLogin();
        return;
      }
      $id('dashRefreshBtn')?.click();
    });
  }
}
function setCloudSyncStatus(status, detail = '') {
  state.cloudSyncStatus = status;
  state.cloudSyncStatusDetail = detail || '';
  renderCloudSyncStatus();
}
function describeCloudSyncError(err) {
  const text = `${err?.code || ''} ${err?.message || err || ''}`;
  const authText = text.replace(/vts_admin/gi, '');
  // A permission-denied comes back from Firestore itself: the account is signed
  // in and the write still got refused. Reporting that as "not signed in as
  // admin" sent a superadmin hunting through accounts when the real cause was a
  // firestore.rules release lagging behind the deployed app, so the two cases
  // are now distinct. The local "no admin session" path below keeps the old
  // wording because there it is literally true.
  if (/permission-denied|insufficient permissions/i.test(authText)) {
    // The superadmin surfaces are only shown once the claim is confirmed, so a
    // refusal there can only mean the live firestore.rules release lags the
    // site: say that plainly instead of suggesting the account is wrong.
    return dashT(dashSuperAdmin === true ? 'adminRulesOutdated' : 'adminCloudPermissionDenied');
  }
  if (/(?:^|[^\w])admin(?:[^\w]|$)/i.test(authText) || /permission/i.test(authText)) {
    return dashT('adminCloudAdminRequired');
  }
  if (
    /app ?check.*(?:missing|unavailable)|missing.*app ?check|unavailable.*app ?check/i.test(text)
  ) {
    return dashT('adminOcrUnavailable');
  }
  if (/Firebase not initialized|missing|config/i.test(text)) {
    return dashT('edenX1NoFirebase');
  }
  if (isRecoverableDashboardCloudError(err)) {
    return dashT('adminCloudLocalCache');
  }
  return err?.message || err?.code || String(err || dashT('adminCloudSyncError'));
}
function showCloudSyncFailure(err) {
  const message = describeCloudSyncError(err);
  const recoverable = isRecoverableDashboardCloudError(err);
  if (recoverable) state._cloudInitPromise = null;
  setCloudSyncStatus(recoverable ? 'local' : 'error', message);
  if (recoverable) {
    logDashboardEvent('adminCloudLocalCache', 'warn', {}, { source: 'cloud' });
  } else {
    logDashboardEvent('adminCloudSyncError', 'error', {}, { source: 'cloud' });
  }
  if (!_isConnecting && typeof window.showToast === 'function')
    window.showToast(message, recoverable ? 'info' : 'error', 7000);
  return message;
}
function setRefreshBusy(busy) {
  const btn = $id('dashRefreshBtn');
  if (!btn) return;
  btn.disabled = busy;
  btn.classList.toggle('dash-btn-busy', busy);
  btn.setAttribute('aria-busy', busy ? 'true' : 'false');
}

function getDashboardLang() {
  return resolveRuntimeLocale();
}

function dashT(key, vars = {}) {
  const lang = getDashboardLang();
  const dictionaries = window.VTS_TRANSLATIONS || translations;
  let text =
    dictionaries[lang]?.[key] ||
    translations[lang]?.[key] ||
    dictionaries.en?.[key] ||
    translations.en?.[key] ||
    key;
  Object.entries(vars).forEach(([name, value]) => {
    text = text.replaceAll(`{${name}}`, String(value));
  });
  return text.replace(/Eden[ -]?X\d+/g, ACTIVE_EDEN_WORKSPACE.label);
}

function logDashboardEvent(key, type = 'info', params = {}, options = {}) {
  return log(dashT(key, params), type, options.file || null, {
    messageKey: key,
    params,
    source: options.source || 'dashboard',
    localOnly: options.localOnly === true,
  });
}

let adminLogSyncController = null;
let adminLogControlsBound = false;
let adminLogSyncState = 'local';
let adminLogRenderFrame = null;

function formatAdminLogTime(entry) {
  if (entry?.legacyTime) return entry.legacyTime;
  const millis = Number(entry?.createdAtMs) || Number(entry?.clientCreatedAtMs) || 0;
  if (!millis) return '--:--:--';
  try {
    return formatLocaleDate(millis, getDashboardLang(), {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return new Date(millis).toISOString().slice(11, 19);
  }
}

function getFilteredAdminLogEntries() {
  return listAdminLogEntries({
    query: $id('dashLogSearch')?.value || '',
    severity: $id('dashLogSeverity')?.value || 'all',
    limit: 200,
  });
}

function adminLogSourceLabel(entry) {
  const labels = [];
  if (entry?.source && entry.source !== 'system') labels.push(entry.source);
  if (entry?.file) labels.push(entry.file);
  return labels.join(' · ');
}

function renderAdminActivityTerminal() {
  const out = $id('dashLogOutput');
  if (!out) return;
  const entries = getFilteredAdminLogEntries();
  if (!$id('dashTerminalBody')?.hidden) {
    const wasNearBottom = out.scrollHeight - out.scrollTop - out.clientHeight < 36;
    const fragment = document.createDocumentFragment();
    [...entries].reverse().forEach((entry) => {
      appendLogEntry(fragment, {
        ...entry,
        time: formatAdminLogTime(entry),
        file: adminLogSourceLabel(entry),
        msg: formatAdminLogMessage(entry, dashT),
      });
    });
    out.replaceChildren(fragment);
    if (wasNearBottom) out.scrollTop = out.scrollHeight;
  }

  const totalVisible = listAdminLogEntries({ limit: 200 }).length;
  const severeCount = listAdminLogEntries({ limit: 200 }).filter(
    (entry) => entry.severity === 'warn' || entry.severity === 'error'
  ).length;
  const summary = $id('dashTerminalSummary');
  const count = $id('dashTerminalCount');
  const severe = $id('dashTerminalSevereCount');
  const empty = $id('dashTerminalEmpty');
  const restore = $id('dashRestoreLogViewBtn');
  if (summary)
    summary.textContent = dashT('adminTerminalSummary', {
      count: formatLocaleNumber(totalVisible, getDashboardLang()),
    });
  if (count) {
    count.textContent = dashT('adminTerminalCount', {
      count: formatLocaleNumber(entries.length, getDashboardLang()),
      limit: formatLocaleNumber(200, getDashboardLang()),
    });
  }
  if (severe) {
    severe.textContent = dashT('adminTerminalWarnings', {
      count: formatLocaleNumber(severeCount, getDashboardLang()),
    });
    severe.hidden = severeCount === 0;
  }
  if (empty) empty.hidden = entries.length > 0;
  if (restore) restore.hidden = getAdminLogViewCutoff() === 0;
}

function scheduleAdminActivityTerminalRender() {
  if (adminLogRenderFrame !== null) return;
  adminLogRenderFrame = requestAnimationFrame(() => {
    adminLogRenderFrame = null;
    renderAdminActivityTerminal();
  });
}

function setAdminLogActionStatus(message) {
  const status = $id('dashTerminalActionStatus');
  if (status) status.textContent = message || '';
}

function setAdminLogSyncStatus(status, detail = '') {
  adminLogSyncState = status || 'local';
  const el = $id('dashTerminalSyncStatus');
  if (!el) return;
  const labels = {
    connecting: 'adminTerminalStatusConnecting',
    syncing: 'adminTerminalStatusSyncing',
    live: 'adminTerminalStatusLive',
    offline: 'adminTerminalStatusOffline',
    error: 'adminTerminalStatusError',
    local: 'adminTerminalStatusLocal',
  };
  el.dataset.state = adminLogSyncState;
  el.textContent = dashT(labels[adminLogSyncState] || labels.local);
  if (detail) el.title = detail;
  else el.removeAttribute('title');
}

function adminLogEntriesAsText(entries) {
  return [...entries]
    .reverse()
    .map((entry) => {
      const source = adminLogSourceLabel(entry);
      return `[${formatAdminLogTime(entry)}] [${entry.severity.toUpperCase()}]${source ? ` [${source}]` : ''} ${formatAdminLogMessage(entry, dashT)}`;
    })
    .join('\n');
}

async function copyAdminLogView() {
  const text = adminLogEntriesAsText(getFilteredAdminLogEntries());
  if (!text) {
    setAdminLogActionStatus(dashT('adminTerminalNothingToCopy'));
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
  }
  setAdminLogActionStatus(dashT('adminTerminalCopied'));
}

function exportAdminLogView() {
  const events = getFilteredAdminLogEntries();
  downloadJson(
    {
      schema: 'vts-admin-activity-v1',
      exportedAt: new Date().toISOString(),
      syncState: adminLogSyncState,
      events,
    },
    `vts-admin-activity-${exportTimestampForFilename()}.json`
  );
  setAdminLogActionStatus(
    dashT('adminTerminalExported', {
      count: formatLocaleNumber(events.length, getDashboardLang()),
    })
  );
}

function bindAdminLogControls() {
  if (adminLogControlsBound) return;
  adminLogControlsBound = true;
  const body = $id('dashTerminalBody');
  const toggle = $id('dashTerminalToggle');
  toggle?.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    if (body) body.hidden = expanded;
    if (!expanded) renderAdminActivityTerminal();
  });
  $id('dashLogSearch')?.addEventListener('input', renderAdminActivityTerminal);
  $id('dashLogSeverity')?.addEventListener('change', renderAdminActivityTerminal);
  $id('dashCopyLogBtn')?.addEventListener('click', () => void copyAdminLogView());
  $id('dashExportLogBtn')?.addEventListener('click', exportAdminLogView);

  const clearLogBtn = $id('dashClearLogBtn');
  if (clearLogBtn)
    clearLogBtn.onclick = () => {
      if (!window.confirm(dashT('adminTerminalClearConfirm'))) return;
      clearAdminLogView();
      setAdminLogActionStatus(dashT('adminTerminalCleared'));
      renderAdminActivityTerminal();
    };
  $id('dashRestoreLogViewBtn')?.addEventListener('click', () => {
    resetAdminLogView();
    setAdminLogActionStatus(dashT('adminTerminalRestored'));
    renderAdminActivityTerminal();
  });

  subscribeAdminLogStore(scheduleAdminActivityTerminalRender);
  window.addEventListener('pagehide', flushAdminLogPersistence);
  renderAdminActivityTerminal();
}

function stopAdminLogCloudSync() {
  adminLogSyncController?.stop();
  adminLogSyncController = null;
  setAdminLogSyncStatus('local');
}

async function startAdminLogCloudSync() {
  stopAdminLogCloudSync();
  if (state.adminIsAdmin !== true || !state.adminUser?.uid) return;
  setAdminLogSyncStatus('connecting');
  try {
    const db = await ensureCloudSyncReady();
    if (!db || state.adminIsAdmin !== true || !state.adminUser?.uid) {
      setAdminLogSyncStatus('local');
      return;
    }
    const firestore = await loadFirestoreApi();
    adminLogSyncController = createAdminLogSync({
      db,
      firestore,
      uid: state.adminUser.uid,
      onStatus: ({ status, detail }) => setAdminLogSyncStatus(status, detail),
    });
    adminLogSyncController.start();
  } catch (error) {
    setAdminLogSyncStatus('error', error?.message || error);
  }
}

function refreshRosterSnapshotLabel() {
  const btn = $id('dashRosterSnapshotBtn');
  const label = btn?.querySelector('span');
  if (!label) return;
  const dayName = formatLocaleDate(new Date(), getDashboardLang(), { weekday: 'long' });
  label.textContent = dashT('adminRosterNewSnapshotDated', { day: dayName });
}

function restoreAdminControls() {
  if (document.querySelector('.dash-actions'))
    document.querySelector('.dash-actions').style.display = '';
  if ($id('dashUploadZone')) $id('dashUploadZone').style.display = '';
  if ($id('dashLogArea')) $id('dashLogArea').style.display = '';
  if ($id('dashApiKeyContainer')) $id('dashApiKeyContainer').style.display = 'flex';
  if ($id('dashInsightsCard')) $id('dashInsightsCard').style.display = '';
  if ($id('dashAttackHistoryCard')) $id('dashAttackHistoryCard').style.display = '';
  if (document.querySelector('.dash-kpi-grid'))
    document.querySelector('.dash-kpi-grid').style.display = '';
}

function showApp() {
  hideConnecting();
  $id('dashLogin')?.classList.add('hidden');
  $id('dashApp')?.classList.remove('hidden');
  restoreAdminControls();
}
/**
 * The access card. There is no admin password any more: either the signed-in
 * account carries the admin claim or it does not, so this only ever explains
 * which of those is true and what to do next.
 */
function showLogin({ signedIn = false } = {}) {
  stopAdminLogCloudSync();
  hideConnecting();
  restoreAdminControls();
  $id('dashLogin')?.classList.remove('hidden');
  $id('dashApp')?.classList.add('hidden');
  const hint = document.querySelector('.dash-login-hint');
  const signInBtn = $id('dashAccountSignInBtn');
  // A signed-in account that lacks the claim cannot fix that itself, so point
  // it at the person who can rather than offering a sign-in it already did.
  if (hint) {
    hint.textContent = signedIn ? dashT('adminAccessNoPrivilege') : dashT('adminAccessAccountHint');
  }
  if (signInBtn) signInBtn.hidden = signedIn;
}

function mountStructureUploadPanel() {
  const mount = $id('dashUploadStructuresMount');
  const uploadZone = $id('dashUploadZone');
  if (!mount) return;
  if (uploadZone && uploadZone.parentElement !== mount) mount.appendChild(uploadZone);
}

async function doSignOut() {
  // Mark an explicit sign-out so the auth-state listener doesn't try to restore
  // the session or reopen the dashboard when the user flips to null. Cleared on
  // the next sign-in (doLogin).
  state._signingOut = true;
  allianceViewController?.destroy?.();
  allianceViewController = null;
  allianceViewSettingsLoaded = false;
  if (typeof allianceViewVoteSettingsUnsubscribe === 'function') {
    try {
      allianceViewVoteSettingsUnsubscribe();
    } catch {}
  }
  allianceViewVoteSettingsUnsubscribe = null;
  allianceViewContributionSubscribers.clear();
  stopAdminLogCloudSync();
  if (state._fsUnsub) {
    try {
      state._fsUnsub();
    } catch (e) {}
    state._fsUnsub = null;
  }
  if (state._fsRosterUnsub) {
    try {
      state._fsRosterUnsub();
    } catch (e) {}
    state._fsRosterUnsub = null;
  }
  state._cloudInitPromise = null;
  try {
    const { signOutUser } = await loadFirebaseApi();
    await signOutUser();
  } catch (e) {
    console.warn('Admin sign-out failed', e);
  }
  state.adminUser = null;
  state.adminIsAdmin = false;
  state.cloudAdminReady = false;
  setCloudSyncStatus(null);
  showLogin();
}

async function openAdminDashboardAfterAuth(options = {}) {
  if (state._adminDashboardOpening) return;
  state._adminDashboardOpening = true;
  document.body.classList.add('admin-has-subtool-dock');
  const preferCloudFirst = options.preferCloudFirst === true && state.adminIsAdmin === true;
  const hasLocalCache = hydrateDashboardStateFromLocalStorage();
  try {
    await refreshSuperAdminSurfaces();
    if (hasLocalCache) {
      showApp();
      setCloudSyncStatus('syncing');
      scheduleDashboardRender();
    } else {
      showConnecting(dashT('adminConnectingData'));
      setConnectingProgress(45, dashT('adminConnectingData'));
    }
    if (preferCloudFirst) {
      const secondaryLoads = Promise.allSettled([
        runDashboardCloudTaskWithTimeout('Roster cloud load', loadRosterSnapshotsFromFirestore),
        runDashboardCloudTaskWithTimeout(
          'Bonus team effort points cloud load',
          loadConductAdjustmentsForSeason,
          DASHBOARD_CLOUD_BOOT_TIMEOUT_MS,
          { optional: true }
        ),
      ]).then(() => scheduleDashboardRender());
      await loadData({
        preferCloudFirst: true,
        cloudTimeoutMs: DASHBOARD_CLOUD_BOOT_TIMEOUT_MS,
      });
      void secondaryLoads;
      void runDashboardCloudTaskWithTimeout(
        'Queued cloud sync',
        flushDashboardCloudRetryQueue,
        Math.min(DASHBOARD_CLOUD_BOOT_TIMEOUT_MS, DASHBOARD_CLOUD_WRITE_TIMEOUT_MS)
      );
      if (!hasLocalCache) setConnectingProgress(88, dashT('adminConnectingData'));
    } else {
      if (!hasLocalCache) setConnectingProgress(64, dashT('adminConnectingData'));
      await loadData({ preferCloudFirst: false });
      if (!hasLocalCache) setConnectingProgress(88, dashT('adminConnectingData'));
      if (readDashboardCloudRetryQueue().length) {
        setCloudSyncStatus('local', dashT('adminCloudRetryPending'));
      }
    }
    if (!hasLocalCache) {
      await completeConnectingProgress(dashT('adminConnectingData'));
      showApp();
      scheduleDashboardRender();
    }
    void loadEdenWorkspaceCloudRecord();
    void startAdminLogCloudSync();
  } finally {
    state._adminDashboardOpening = false;
  }
}

// --- Persistence ---
function normalizeDashboardDataForCache(data) {
  if (!data || typeof data !== 'object') return data;
  const attacks = Array.isArray(data.attacks) ? data.attacks : [];
  if (!attacks.length) return data;
  return {
    ...data,
    total_attacks: data.total_attacks ?? attacks.length,
    players_summary: buildSerializablePlayerSummary(attacks),
  };
}

function dashboardNumericValue(value, fallback = 0) {
  const n = typeof value === 'string' ? Number(value.replace(/,/g, '').trim()) : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function dashboardUniqueStructureCount(player) {
  if (player?.unique_structures instanceof Set) return player.unique_structures.size;
  if (Array.isArray(player?.unique_structures)) return player.unique_structures.length;
  return dashboardNumericValue(player?.unique_structures_count ?? player?.unique_structures);
}

function compactDashboardPlayerSummary(playersSummary = []) {
  return (Array.isArray(playersSummary) ? playersSummary : [])
    .map((player) => {
      const name = String(
        player?.name || player?.playerName || player?.display_player_name || ''
      ).trim();
      if (!name) return null;
      return {
        name,
        total_demolition: dashboardNumericValue(
          player?.total_demolition ?? player?.totalDemolition ?? player?.value
        ),
        participation_count: dashboardNumericValue(
          player?.participation_count ?? player?.participationCount
        ),
        unique_structures_count: dashboardUniqueStructureCount(player),
      };
    })
    .filter(Boolean);
}

function sanitizeDashboardDataForPersistence(data) {
  if (!data || typeof data !== 'object') return data;
  const clean = pruneDashboardCloudData(attachAuxiliaryRecords(data));
  delete clean.logs;
  if (Array.isArray(clean.attacks)) {
    clean.attacks = clean.attacks.map((attack) => {
      if (!attack || typeof attack !== 'object') return attack;
      const copy = { ...attack };
      delete copy._validation;
      return copy;
    });
  }
  const summarySource =
    Array.isArray(clean.players_summary) && clean.players_summary.length
      ? clean.players_summary
      : Array.isArray(clean.attacks) && clean.attacks.length
        ? buildSerializablePlayerSummary(clean.attacks)
        : [];
  clean.players_summary = compactDashboardPlayerSummary(summarySource);
  return sanitizeForFirestore(clean);
}

// --- Cloud revision guard --------------------------------------------------
// Client clocks cannot identify the latest real data. Full dashboard writes
// must begin from the same cloud revision they read, or they become backups.
const DASHBOARD_LOCAL_BACKUP_KEY = 'vts_ocr_dashboard_backup_v1';
let dashboardCloudBaseRevision = null;
let dashboardLoadGeneration = 0;
let dashboardAuxiliarySaveInFlight = false;
let dashboardDeferredConflictRevision = 0;
const adminEditGuard = createAdminEditGuard();

const dashboardEditConflictMessage = () => dashT('adminCloudStaleWriteSkipped');

function getProtectedAdminEditControl(target) {
  const control = target?.closest?.('input, textarea, select, [contenteditable="true"]');
  if (!control || control.disabled) return null;
  if (control.matches('input[type="file"], input[type="button"], input[type="submit"]'))
    return null;
  if (!control.closest('#dashModalBody, #dashConductForm')) return null;
  return control;
}

function adminEditScope(control) {
  if (control?.closest('#dashConductForm')) return 'conduct-form';
  return $id('dashModalTitle')?.textContent?.trim() || 'admin-modal';
}

function surfaceDeferredDashboardConflict(cloudData) {
  const revision = dashboardSyncRevision(cloudData);
  state._dashboardLastSaveConflict = true;
  setCloudSyncStatus('error', dashboardEditConflictMessage());
  if (revision !== dashboardDeferredConflictRevision) {
    dashboardDeferredConflictRevision = revision;
    logDashboardEvent('adminCloudStaleWriteSkipped', 'warn', {}, { source: 'cloud' });
    if (typeof window.showToast === 'function') {
      window.showToast(dashboardEditConflictMessage(), 'warn', 9000);
    }
  }
}

function finishAdminEditSession({ applyDeferred = true } = {}) {
  const deferred = adminEditGuard.finish();
  dashboardDeferredConflictRevision = 0;
  if (applyDeferred && deferred) {
    applyDashboardCloudSnapshot(deferred, { schedule: true });
    setCloudSyncStatus('live');
    updateLastSynced();
  }
  return deferred;
}

function bindAdminEditGuard() {
  if (state._adminEditGuardBound || typeof document === 'undefined') return;
  state._adminEditGuardBound = true;
  document.addEventListener(
    'focusin',
    (event) => {
      const control = getProtectedAdminEditControl(event.target);
      if (!control) return;
      adminEditGuard.focus(adminEditScope(control), dashboardCloudBaseRevision);
    },
    true
  );
  const markDirty = (event) => {
    const control = getProtectedAdminEditControl(event.target);
    if (!control) return;
    adminEditGuard.markDirty(adminEditScope(control), dashboardCloudBaseRevision);
  };
  document.addEventListener('input', markDirty, true);
  document.addEventListener('change', markDirty, true);
  document.addEventListener(
    'focusout',
    () => {
      queueMicrotask(() => {
        if (getProtectedAdminEditControl(document.activeElement)) return;
        if ($id('dashModal')?.classList.contains('active')) return;
        if (adminEditGuard.state().scope === 'conduct-form' && state.r5EditingId) return;
        adminEditGuard.blur();
        if (!adminEditGuard.state().dirty) finishAdminEditSession();
      });
    },
    true
  );
  window.addEventListener('vts:admin-edit-surface-opened', (event) => {
    adminEditGuard.begin(event.detail?.scope || 'admin-modal', dashboardCloudBaseRevision);
  });
  window.addEventListener('vts:admin-edit-surface-closed', () => finishAdminEditSession());
}

function applyDashboardRemoteSnapshot(cloudData, { schedule = true } = {}) {
  const incomingRevision = dashboardSyncRevision(cloudData);
  const decision = classifyRemoteSnapshot({
    currentRevision: dashboardCloudBaseRevision,
    incomingRevision,
    editing: adminEditGuard.shouldDeferRemoteSnapshot(),
  });
  if (decision === 'stale' || decision === 'duplicate') return false;
  if (decision === 'defer') {
    adminEditGuard.defer(cloudData, incomingRevision);
    if (!dashboardCloudSaveInFlight && !dashboardAuxiliarySaveInFlight) {
      surfaceDeferredDashboardConflict(cloudData);
    }
    return false;
  }
  return applyDashboardCloudSnapshot(cloudData, { schedule });
}

function prepareForManualDashboardRefresh() {
  const editState = adminEditGuard.state();
  if (!editState.active && !editState.hasDeferredSnapshot) return true;
  if (editState.dirty || editState.hasDeferredSnapshot) {
    const confirmed = window.confirm(dashT('adminUnsavedRefreshConfirm'));
    if (!confirmed) return false;
    backupDashboardSnapshot(attachAuxiliaryRecords(state.dashData));
  }
  finishAdminEditSession({ applyDeferred: false });
  state._dashboardLastSaveConflict = false;
  return true;
}

function parseDashboardLastUpdatedMs(value) {
  // fmtDate format: "dd/mm/yyyy, DayName, HH:MM GT" (local clock).
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4}),[^,]*,\s*(\d{1,2}):(\d{2})/.exec(
    String(value || '').trim()
  );
  if (!m) return 0;
  const ts = new Date(
    Number(m[3]),
    Number(m[2]) - 1,
    Number(m[1]),
    Number(m[4]),
    Number(m[5])
  ).getTime();
  return Number.isFinite(ts) ? ts : 0;
}

function dashboardDataTimestampMs(data) {
  if (!data || typeof data !== 'object') return 0;
  const stamped = Number(data.updatedAtMs);
  if (Number.isFinite(stamped) && stamped > 0) return stamped;
  return parseDashboardLastUpdatedMs(data.last_updated);
}

function withDashboardTimestamp(data, fallbackTimestamp = Date.now()) {
  if (!data || typeof data !== 'object') return data;
  return {
    ...data,
    updatedAtMs: dashboardDataTimestampMs(data) || fallbackTimestamp,
  };
}

function dashboardSyncRevision(data) {
  return normalizeSyncRevision(data?.syncRevision);
}

function noteDashboardCloudBase(data) {
  const revision = dashboardSyncRevision(data);
  if (dashboardCloudBaseRevision === null || revision >= dashboardCloudBaseRevision) {
    dashboardCloudBaseRevision = revision;
  }
  return revision;
}

function dashboardAttackCount(data) {
  if (!data || typeof data !== 'object') return 0;
  if (Array.isArray(data.attacks) && data.attacks.length) return data.attacks.length;
  const n = Number(data.total_attacks);
  return Number.isFinite(n) ? n : 0;
}

// Keeps the newest known-good snapshot; never lets an older snapshot replace
// a newer backup.
function backupDashboardSnapshot(data) {
  try {
    const candidateTs = dashboardDataTimestampMs(data);
    const existing = JSON.parse(localStorage.getItem(DASHBOARD_LOCAL_BACKUP_KEY) || 'null');
    if (existing?.data && dashboardDataTimestampMs(existing.data) >= candidateTs) return;
    localStorage.setItem(
      DASHBOARD_LOCAL_BACKUP_KEY,
      JSON.stringify({ savedAt: new Date().toISOString(), data })
    );
  } catch (err) {
    console.warn('Could not store dashboard backup snapshot', err);
  }
}

function dashboardSnapshotsDiffer(first, second) {
  if (!first || !second) return Boolean(first || second);
  const firstRevision = dashboardSyncRevision(first);
  const secondRevision = dashboardSyncRevision(second);
  if (firstRevision || secondRevision) return firstRevision !== secondRevision;
  return (
    dashboardDataTimestampMs(first) !== dashboardDataTimestampMs(second) ||
    dashboardAttackCount(first) !== dashboardAttackCount(second)
  );
}

function preserveLocalDashboardConflict(localData, cloudData) {
  if (!localData || !dashboardSnapshotsDiffer(localData, cloudData)) return false;
  backupDashboardSnapshot(localData);
  return true;
}

function applyDashboardCloudSnapshot(cloudData, { schedule = false } = {}) {
  state.dashData = normalizeDashboardDataForCache(cloudData);
  noteDashboardCloudBase(state.dashData);
  hydrateAuxiliaryRecordsFromDashboardData(state.dashData);
  if (state.dashData && typeof state.dashData === 'object') delete state.dashData.logs;
  writeDashboardLocalCache(attachAuxiliaryRecords(state.dashData));
  if (schedule) scheduleDashboardRender();
  else render();
  return true;
}

function restoreDashboardLocalFallback(localData) {
  if (!localData || state.dashData) {
    if (state.dashData) logDashboardEvent('adminCloudLocalCache', 'warn', {}, { source: 'cloud' });
    return false;
  }
  state.dashData = normalizeDashboardDataForCache(localData);
  hydrateAuxiliaryRecordsFromDashboardData(state.dashData);
  if (state.dashData && typeof state.dashData === 'object') delete state.dashData.logs;
  render();
  return true;
}

// A write conflict preserves the cloud snapshot and keeps the local payload as a backup.
function createDashboardCloudConflictError(cloudData = null) {
  const err = new Error('Cloud data changed before this device could save.');
  err.name = 'DashboardCloudConflictError';
  err.code = 'dashboard-cloud-conflict';
  err.cloudData = cloudData;
  return err;
}

function isDashboardCloudConflict(err) {
  return err?.code === 'dashboard-cloud-conflict' || err?.name === 'DashboardCloudConflictError';
}

function handleDashboardCloudConflict(localData, err) {
  backupDashboardSnapshot(localData);
  state._dashboardLastSaveConflict = true;
  if (err?.cloudData && adminEditGuard.shouldDeferRemoteSnapshot()) {
    adminEditGuard.defer(err.cloudData, dashboardSyncRevision(err.cloudData));
  } else if (err?.cloudData) {
    applyDashboardCloudSnapshot(err.cloudData, { schedule: true });
  }
  setCloudSyncStatus('error', dashboardEditConflictMessage());
  logDashboardEvent('adminCloudStaleWriteSkipped', 'warn', {}, { source: 'cloud' });
  if (typeof window.showToast === 'function') {
    window.showToast(dashT('adminCloudStaleWriteSkipped'), 'warn', 9000);
  }
}

async function writeDashboardSnapshotToCloud(db, firestore, payload, baseRevision) {
  if (blockEdenArchiveWrite('dashboard cloud write')) return null;
  const { doc, runTransaction } = firestore;
  const expectedBaseRevision =
    Number.isInteger(baseRevision) && baseRevision >= 0 ? baseRevision : null;
  const preparedPayload = sanitizeForFirestore({ ...(payload || {}) });
  let writtenPayload = null;

  await runTransaction(db, async (transaction) => {
    const ref = doc(db, FS_PATH);
    const snap = await transaction.get(ref);
    const cloudData = snap.exists() ? normalizeDashboardDataForCache(snap.data()) : null;
    const cloudRevision = cloudData ? dashboardSyncRevision(cloudData) : 0;

    if (
      (cloudData && (expectedBaseRevision === null || expectedBaseRevision !== cloudRevision)) ||
      (!cloudData && expectedBaseRevision !== null && expectedBaseRevision !== 0)
    ) {
      throw createDashboardCloudConflictError(cloudData);
    }

    writtenPayload = {
      ...preparedPayload,
      updatedAtMs: Math.max(
        Date.now(),
        dashboardDataTimestampMs(preparedPayload),
        dashboardDataTimestampMs(cloudData) + 1
      ),
      syncRevision: cloudRevision + 1,
    };
    transaction.set(ref, writtenPayload);
  });

  noteDashboardCloudBase(writtenPayload);
  return writtenPayload;
}

function createDashboardAttackMutationError(reason) {
  const messages = {
    'missing-dashboard': dashT('adminCloudLocalCache'),
    missing: dashT('adminCloudStaleWriteSkipped'),
    changed: dashT('adminCloudStaleWriteSkipped'),
    'id-collision': dashT('adminCloudStaleWriteSkipped'),
    'invalid-mutation': dashT('adminInvalidValue'),
  };
  const error = new Error(messages[reason] || dashT('adminCloudSyncError'));
  error.name = 'DashboardAttackMutationError';
  error.code = `dashboard-attack-${reason}`;
  return error;
}

function buildDashboardAttackMutationSnapshot(sourceData, mutation) {
  const source =
    sourceData && typeof sourceData === 'object'
      ? sourceData
      : { last_updated: fmtDate(new Date()), total_attacks: 0, attacks: [], players_summary: [] };
  const mutationResult = applyDashboardAttackMutation(source.attacks, mutation);
  return {
    ...mutationResult,
    data: {
      ...source,
      attacks: mutationResult.attacks,
      total_attacks: mutationResult.attacks.length,
      players_summary: buildSerializablePlayerSummary(mutationResult.attacks),
    },
  };
}

async function writeDashboardAttackMutationToCloud(db, firestore, mutation) {
  const { doc, runTransaction } = firestore;
  let writtenPayload = null;
  let mutationResult = null;

  await runTransaction(db, async (transaction) => {
    const ref = doc(db, FS_PATH);
    const snap = await transaction.get(ref);
    const cloudData = snap.exists() ? normalizeDashboardDataForCache(snap.data()) : null;
    if (!cloudData) throw createDashboardAttackMutationError('missing-dashboard');

    mutationResult = buildDashboardAttackMutationSnapshot(cloudData, mutation);
    if (!mutationResult.applied) {
      if (mutation.type === 'delete' && mutationResult.reason === 'missing') {
        writtenPayload = cloudData;
        return;
      }
      throw createDashboardAttackMutationError(mutationResult.reason);
    }

    // A mutation rebuilds the rich in-memory player summary, including each
    // player's hit list. Persist through the compact serializer so a one-field
    // structure edit never duplicates the complete attack history in Firestore.
    const preparedPayload = sanitizeDashboardDataForPersistence({
      ...cloudData,
      ...mutationResult.data,
    });
    const cloudRevision = dashboardSyncRevision(cloudData);
    writtenPayload = {
      ...preparedPayload,
      updatedAtMs: Math.max(Date.now(), dashboardDataTimestampMs(cloudData) + 1),
      syncRevision: cloudRevision + 1,
    };
    transaction.set(ref, writtenPayload);
  });

  if (writtenPayload) noteDashboardCloudBase(writtenPayload);
  return {
    data: writtenPayload,
    applied: Boolean(mutationResult?.applied),
    reason: mutationResult?.reason || '',
  };
}

async function writeDashboardOcrUploadToCloud(db, firestore, incomingAttacks) {
  const { doc, runTransaction } = firestore;
  let writtenPayload = null;

  await runTransaction(db, async (transaction) => {
    const ref = doc(db, FS_PATH);
    const snap = await transaction.get(ref);
    const cloudData = snap.exists()
      ? normalizeDashboardDataForCache(snap.data())
      : { last_updated: fmtDate(new Date()), attacks: [], players_summary: [] };
    const attacks = mergeDashboardOcrAttacks(cloudData.attacks, incomingAttacks);
    const preparedPayload = sanitizeDashboardDataForPersistence({
      ...cloudData,
      last_updated: fmtDate(new Date()),
      attacks,
      total_attacks: attacks.length,
      players_summary: buildSerializablePlayerSummary(attacks),
    });
    const cloudRevision = dashboardSyncRevision(cloudData);
    writtenPayload = {
      ...preparedPayload,
      updatedAtMs: Math.max(Date.now(), dashboardDataTimestampMs(cloudData) + 1),
      syncRevision: cloudRevision + 1,
    };
    transaction.set(ref, writtenPayload);
  });

  noteDashboardCloudBase(writtenPayload);
  return writtenPayload;
}

export async function saveDashboardOcrUpload(localData, incomingAttacks = []) {
  if (blockEdenArchiveWrite('save OCR upload')) return false;
  state.dashData = normalizeDashboardDataForCache(localData);
  const persistedData = sanitizeDashboardDataForPersistence(state.dashData);
  state.dashData = normalizeDashboardDataForCache(persistedData);
  writeDashboardLocalCache(persistedData);
  writeAuxiliaryLocalCaches();

  if (!state.adminIsAdmin) {
    showCloudSyncFailure(new Error(dashT('adminCloudAdminRequired')), 'OCR upload blocked');
    return false;
  }

  try {
    setCloudSyncStatus('syncing');
    const awaitCloud = (promise, label) =>
      withDashboardCloudTimeout(promise, DASHBOARD_CLOUD_WRITE_TIMEOUT_MS, label);
    const db = await awaitCloud(ensureCloudSyncReady(), 'OCR cloud connection');
    if (!db) {
      showCloudSyncFailure(new Error(dashT('adminCloudAdminRequired')), 'OCR upload blocked');
      return false;
    }
    const firestore = await awaitCloud(loadFirestoreApi(), 'Firestore module load');
    const writtenPayload = await awaitCloud(
      writeDashboardOcrUploadToCloud(db, firestore, incomingAttacks),
      'OCR cloud merge'
    );
    applyDashboardCloudSnapshot(writtenPayload, { schedule: true });
    setCloudSyncStatus('live');
    logDashboardEvent('adminLogCloudSaved', 'info', {}, { source: 'ocr' });
    updateLastSynced();
    return true;
  } catch (error) {
    console.error('FIREBASE OCR MERGE ERROR:', error);
    showCloudSyncFailure(error, 'OCR cloud merge failed');
    return false;
  }
}

async function saveDashboardAttackMutation(mutation) {
  if (blockEdenArchiveWrite('edit attack record')) {
    return { ok: false, error: edenWorkspaceMutationError(ACTIVE_EDEN_WORKSPACE_ID) };
  }
  if (state.cloudSyncConfigured === false) {
    const localResult = buildDashboardAttackMutationSnapshot(state.dashData, mutation);
    if (!localResult.applied) {
      const error = createDashboardAttackMutationError(localResult.reason);
      showCloudSyncFailure(error, 'Dashboard change failed');
      return { ok: false, error };
    }
    state.dashData = normalizeDashboardDataForCache(localResult.data);
    await saveData(state.dashData, { cloud: false });
    return { ok: true, applied: true };
  }

  try {
    setCloudSyncStatus('syncing');
    const awaitCloud = (promise, label) =>
      withDashboardCloudTimeout(promise, DASHBOARD_CLOUD_WRITE_TIMEOUT_MS, label);
    const db = await awaitCloud(ensureCloudSyncReady(), 'Dashboard cloud connection');
    if (!db) {
      const error = new Error(dashT('adminCloudAdminRequired'));
      showCloudSyncFailure(error, 'Dashboard change blocked');
      return { ok: false, error };
    }
    const firestore = await awaitCloud(loadFirestoreApi(), 'Firestore module load');
    const result = await awaitCloud(
      writeDashboardAttackMutationToCloud(db, firestore, mutation),
      'Dashboard change'
    );
    applyDashboardCloudSnapshot(result.data, { schedule: true });
    setCloudSyncStatus('live');
    updateLastSynced();
    return { ok: true, applied: result.applied };
  } catch (error) {
    console.error('FIREBASE ATTACK MUTATION ERROR:', error);
    showCloudSyncFailure(error, 'Dashboard change failed');
    return { ok: false, error };
  }
}

function isFirestorePermissionDenied(err) {
  const text = `${err?.code || ''} ${err?.message || err || ''}`;
  return /permission-denied|insufficient permissions/i.test(text);
}

function isFirestoreDocumentTooLarge(err) {
  const text = `${err?.code || ''} ${err?.message || err || ''}`;
  return /maximum allowed size|exceeds the maximum|document .*size/i.test(text);
}

function buildDashboardCloudRepairPayload(auxiliaryPayload = null) {
  const base =
    state.dashData && typeof state.dashData === 'object'
      ? { ...state.dashData }
      : { last_updated: fmtDate(new Date()), total_attacks: 0, attacks: [], players_summary: [] };
  const payload = sanitizeDashboardDataForPersistence(
    auxiliaryPayload && typeof auxiliaryPayload === 'object'
      ? { ...base, ...auxiliaryPayload }
      : base
  );
  return withDashboardTimestamp(payload, dashboardDataTimestampMs(base) || 1);
}

async function writeAuxiliaryPayloadToCloud(db, firestore, auxiliaryPayload, baseRevision) {
  const { doc, runTransaction } = firestore;
  const payload = withDashboardTimestamp(auxiliaryPayload);
  const expectedBaseRevision =
    Number.isInteger(baseRevision) && baseRevision >= 0 ? baseRevision : null;
  try {
    let mergedCloudPayload = null;
    await runTransaction(db, async (transaction) => {
      const ref = doc(db, FS_PATH);
      const snap = await transaction.get(ref);
      const cloudData = snap.exists() ? normalizeDashboardDataForCache(snap.data()) : null;
      const cloudRevision = cloudData ? dashboardSyncRevision(cloudData) : 0;
      if (
        (cloudData && (expectedBaseRevision === null || expectedBaseRevision !== cloudRevision)) ||
        (!cloudData && expectedBaseRevision !== null && expectedBaseRevision !== 0)
      ) {
        throw createDashboardCloudConflictError(cloudData);
      }
      const sourcePayload = cloudData ? payload : buildDashboardCloudRepairPayload(payload);
      const nextPayload = {
        ...sourcePayload,
        updatedAtMs: Math.max(
          Date.now(),
          dashboardDataTimestampMs(sourcePayload),
          dashboardDataTimestampMs(cloudData) + 1
        ),
        syncRevision: cloudRevision + 1,
      };
      if (cloudData) transaction.set(ref, nextPayload, { merge: true });
      else transaction.set(ref, nextPayload);
      mergedCloudPayload = { ...(cloudData || {}), ...nextPayload };
    });
    noteDashboardCloudBase(mergedCloudPayload);
    return { repaired: false, data: mergedCloudPayload };
  } catch (err) {
    if (!isFirestorePermissionDenied(err) && !isFirestoreDocumentTooLarge(err)) throw err;
    // Repair the complete snapshot through the same revision fence.
    const repairPayload = buildDashboardCloudRepairPayload(payload);
    const writtenPayload = await writeDashboardSnapshotToCloud(
      db,
      firestore,
      repairPayload,
      expectedBaseRevision
    );
    state.dashData = normalizeDashboardDataForCache(writtenPayload);
    writeDashboardLocalCache(writtenPayload);
    writeAuxiliaryLocalCaches();
    return { repaired: true, data: writtenPayload };
  }
}

function getAuxiliaryRecordPayload() {
  const r5Season = state.r5Season || getDashboardR5SeasonKey();
  return sanitizeForFirestore({
    updatedAtMs: Date.now(),
    last_updated: fmtDate(new Date()),
    bannerRecords: Array.isArray(state.bannerRecords) ? state.bannerRecords : [],
    dutyRecords: Array.isArray(state.dutyRecords) ? state.dutyRecords : [],
    contributionRecords: Array.isArray(state.contributionRecords) ? state.contributionRecords : [],
    exGuildContributions: Array.isArray(state.exGuildContributions)
      ? state.exGuildContributions
      : [],
    playerRegistry: normalizePlayerRegistry(state.playerRegistry || readStoredPlayerRegistry()),
    r5Season,
    publicConductAdjustments: sanitizePublicR5Adjustments(state.r5Adjustments, r5Season),
  });
}

function resolveDashboardCloudSaveWaiters(maxVersion, result) {
  const ready = [];
  const waiting = [];
  dashboardCloudSaveWaiters.forEach((waiter) => {
    if (waiter.version <= maxVersion) ready.push(waiter);
    else waiting.push(waiter);
  });
  dashboardCloudSaveWaiters = waiting;
  ready.forEach((waiter) => waiter.resolve(result));
}

function queueDashboardCloudSaveFlush(delayMs = DASHBOARD_CLOUD_SAVE_DEBOUNCE_MS) {
  if (dashboardCloudSaveTimer) clearTimeout(dashboardCloudSaveTimer);
  dashboardCloudSaveTimer = window.setTimeout(() => {
    dashboardCloudSaveTimer = null;
    flushDashboardCloudSave();
  }, delayMs);
}

async function flushDashboardCloudRetryQueue() {
  const queued = readDashboardCloudRetryQueue();
  if (!queued.length) return true;

  try {
    setCloudSyncStatus('syncing');
    const awaitCloud = (promise, label) =>
      withDashboardCloudTimeout(promise, DASHBOARD_CLOUD_WRITE_TIMEOUT_MS, label);
    const db = await awaitCloud(ensureCloudSyncReady(), 'Queued cloud connection');
    if (!db) {
      setCloudSyncStatus('local', dashT('adminCloudRetryPending'));
      return false;
    }

    const firestore = await awaitCloud(loadFirestoreApi(), 'Firestore module load');
    const remaining = [];
    for (const entry of queued) {
      try {
        // A queued write is a snapshot from the moment it failed — possibly
        // days old. Never let it overwrite a cloud doc that other devices
        // have updated since (this exact replay erased three days of uploads
        // once). The entry is dropped, not retried: it can only get staler.
        if (entry.kind === 'auxiliary') {
          await awaitCloud(
            writeAuxiliaryPayloadToCloud(db, firestore, entry.payload, entry.baseRevision),
            'Queued auxiliary cloud write'
          );
        } else {
          await awaitCloud(
            writeDashboardSnapshotToCloud(db, firestore, entry.payload, entry.baseRevision),
            'Queued dashboard cloud write'
          );
        }
      } catch (err) {
        if (isDashboardCloudConflict(err)) {
          const localData =
            entry.kind === 'auxiliary'
              ? sanitizeDashboardDataForPersistence({ ...(state.dashData || {}), ...entry.payload })
              : entry.payload;
          handleDashboardCloudConflict(localData, err, `Queued ${entry.kind || 'dashboard'} save`);
          logDashboardEvent('adminCloudStaleQueueDropped', 'warn', {}, { source: 'cloud' });
          continue;
        }
        remaining.push(entry);
        console.warn('Dashboard queued cloud write failed', err);
      }
    }
    writeDashboardCloudRetryQueue(remaining);
    if (remaining.length) {
      setCloudSyncStatus('local', dashT('adminCloudRetryPending'));
      return false;
    }
    setCloudSyncStatus('live');
    logDashboardEvent('adminLogQueuedSynced', 'success', {}, { source: 'cloud' });
    updateLastSynced();
    return true;
  } catch (err) {
    showCloudSyncFailure(err, 'Queued cloud sync failed');
    return false;
  }
}

async function flushDashboardCloudSave() {
  if (dashboardCloudSaveInFlight || !dashboardCloudSavePendingData) return false;
  if (dashboardCloudSaveTimer) {
    clearTimeout(dashboardCloudSaveTimer);
    dashboardCloudSaveTimer = null;
  }
  const persistedData = dashboardCloudSavePendingData;
  const baseRevision = dashboardCloudSavePendingBaseRevision;
  const version = dashboardCloudSavePendingVersion;
  dashboardCloudSavePendingData = null;
  dashboardCloudSavePendingBaseRevision = null;
  dashboardCloudSaveInFlight = true;
  const awaitCloud = (promise, label) =>
    withDashboardCloudTimeout(promise, DASHBOARD_CLOUD_WRITE_TIMEOUT_MS, label);
  let result = false;
  let committedRevision = null;
  try {
    setCloudSyncStatus('syncing');
    const db = await awaitCloud(ensureCloudSyncReady(), 'Dashboard cloud connection');
    if (!db) {
      setCloudSyncStatus('local');
      queueDashboardCloudRetry(
        'dashboard',
        persistedData,
        dashT('adminCloudAdminRequired'),
        baseRevision
      );
      showCloudSyncFailure(new Error(dashT('adminCloudAdminRequired')), 'Save blocked');
      return false;
    }
    const firestore = await awaitCloud(loadFirestoreApi(), 'Firestore module load');
    const writtenPayload = await awaitCloud(
      writeDashboardSnapshotToCloud(db, firestore, persistedData, baseRevision),
      'Dashboard cloud save'
    );
    committedRevision = dashboardSyncRevision(writtenPayload);
    state.dashData = normalizeDashboardDataForCache(writtenPayload);
    writeDashboardLocalCache(writtenPayload);
    setCloudSyncStatus('live');
    logDashboardEvent('adminLogCloudSaved', 'info', {}, { source: 'cloud' });
    result = true;
    return true;
  } catch (e) {
    if (isDashboardCloudConflict(e)) {
      handleDashboardCloudConflict(persistedData, e);
      return false;
    }
    console.error('FIREBASE SAVE ERROR:', e);
    queueDashboardCloudRetry(
      'dashboard',
      persistedData,
      e?.message || e?.code || 'save failed',
      baseRevision
    );
    showCloudSyncFailure(e, 'Save error');
    return false;
  } finally {
    dashboardCloudSaveInFlight = false;
    resolveDashboardCloudSaveWaiters(version, result);
    if (dashboardCloudSavePendingData) {
      // A coalesced follow-up can advance only after this transaction really
      // succeeded. A failure forces it through the conflict path instead.
      dashboardCloudSavePendingBaseRevision = result ? committedRevision : null;
      queueDashboardCloudSaveFlush();
    }
  }
}

function scheduleDashboardCloudSave(persistedData, options = {}) {
  dashboardCloudSavePendingData = persistedData;
  dashboardCloudSavePendingBaseRevision = dashboardCloudSaveInFlight
    ? null
    : dashboardCloudBaseRevision;
  const version = ++dashboardCloudSavePendingVersion;
  setCloudSyncStatus('syncing');
  const promise = new Promise((resolve) => {
    dashboardCloudSaveWaiters.push({ version, resolve });
  });
  if (!dashboardCloudSaveInFlight) {
    queueDashboardCloudSaveFlush(options.immediate ? 0 : DASHBOARD_CLOUD_SAVE_DEBOUNCE_MS);
  }
  return promise;
}

export async function saveData(data, options = {}) {
  if (blockEdenArchiveWrite('save dashboard data')) return false;
  state.dashData = normalizeDashboardDataForCache(data);
  if (state.dashData && typeof state.dashData === 'object') {
    delete state.dashData.logs;
  }
  const persistedData = sanitizeDashboardDataForPersistence(state.dashData);
  if (persistedData && typeof persistedData === 'object') {
    // Kept for display and legacy cache migration; revision fencing controls
    // whether this full snapshot may replace the current cloud document.
    persistedData.updatedAtMs = Date.now();
  }
  state.dashData = normalizeDashboardDataForCache(persistedData);
  writeDashboardLocalCache(persistedData);
  writeAuxiliaryLocalCaches();
  if (options.cloud === false) return false;
  if (!state.adminIsAdmin) {
    queueDashboardCloudRetry(
      'dashboard',
      persistedData,
      dashT('adminCloudAdminRequired'),
      dashboardCloudBaseRevision
    );
    showCloudSyncFailure(new Error(dashT('adminCloudAdminRequired')), 'Save blocked');
    return false;
  }
  const requestedBaseRevision = dashboardCloudSaveInFlight ? null : dashboardCloudBaseRevision;
  const cloudSave = scheduleDashboardCloudSave(persistedData, {
    immediate: options.immediate === true,
  });
  if (options.awaitCloud === true) {
    try {
      return await withDashboardCloudTimeout(
        cloudSave,
        DASHBOARD_CLOUD_WRITE_TIMEOUT_MS,
        'Dashboard cloud save'
      );
    } catch (err) {
      queueDashboardCloudRetry(
        'dashboard',
        persistedData,
        err?.message || err?.code || 'save timed out',
        requestedBaseRevision
      );
      showDashboardCloudFallback(err, 'Dashboard cloud save');
      return false;
    }
  }
  return false;
}

export async function saveDashboardAuxiliaryRecords(options = {}) {
  state._dashboardLastSaveConflict = false;
  const baseRevision = adminEditGuard.expectedBaseRevision(dashboardCloudBaseRevision);
  const sourceData =
    state.dashData && typeof state.dashData === 'object'
      ? state.dashData
      : { last_updated: fmtDate(new Date()), total_attacks: 0, attacks: [], players_summary: [] };
  const localData = sanitizeDashboardDataForPersistence(sourceData);
  state.dashData = normalizeDashboardDataForCache(localData);
  writeDashboardLocalCache(localData);
  writeAuxiliaryLocalCaches();
  if (options.cloud === false) return false;
  dashboardAuxiliarySaveInFlight = true;
  try {
    const awaitCloud = (promise, label) =>
      withDashboardCloudTimeout(promise, DASHBOARD_CLOUD_WRITE_TIMEOUT_MS, label);
    setCloudSyncStatus('syncing');
    const db = await awaitCloud(ensureCloudSyncReady(), 'Special list cloud connection');
    if (!db) {
      setCloudSyncStatus('local');
      queueDashboardCloudRetry(
        'auxiliary',
        getAuxiliaryRecordPayload(),
        dashT('adminCloudAdminRequired'),
        baseRevision
      );
      showCloudSyncFailure(
        new Error(dashT('adminCloudAdminRequired')),
        'Special list save blocked'
      );
      return false;
    }
    const firestore = await awaitCloud(loadFirestoreApi(), 'Firestore module load');
    const auxiliaryPayload = getAuxiliaryRecordPayload();
    const result = await awaitCloud(
      writeAuxiliaryPayloadToCloud(db, firestore, auxiliaryPayload, baseRevision),
      'Special list cloud save'
    );
    adminEditGuard.dropDeferredThrough(dashboardSyncRevision(result.data));
    setCloudSyncStatus('live');
    if (result.repaired)
      logDashboardEvent('adminLogCloudDocumentRepaired', 'warn', {}, { source: 'cloud' });
    updateLastSynced();
    return true;
  } catch (e) {
    console.error('FIREBASE AUXILIARY SAVE ERROR:', e);
    if (isDashboardCloudConflict(e)) {
      handleDashboardCloudConflict(localData, e, 'Special list cloud save');
      return false;
    }
    queueDashboardCloudRetry(
      'auxiliary',
      getAuxiliaryRecordPayload(),
      e?.message || e?.code || 'auxiliary save failed',
      baseRevision
    );
    showCloudSyncFailure(e, 'Special list cloud save failed');
    return false;
  } finally {
    dashboardAuxiliarySaveInFlight = false;
  }
}

window.syncDashboardAuxiliaryRecordsToCloud = saveDashboardAuxiliaryRecords;
window.didDashboardAuxiliarySaveConflict = () => state._dashboardLastSaveConflict === true;

async function loadData(options = {}) {
  const loadGeneration = ++dashboardLoadGeneration;
  const isCurrentLoad = () => loadGeneration === dashboardLoadGeneration;
  const preferCloudFirst = options.preferCloudFirst === true && state.adminIsAdmin === true;
  const cloudTimeoutMs = Number.isFinite(options.cloudTimeoutMs)
    ? options.cloudTimeoutMs
    : preferCloudFirst
      ? DASHBOARD_CLOUD_BOOT_TIMEOUT_MS
      : 0;
  const awaitCloud = (promise, label) => withDashboardCloudTimeout(promise, cloudTimeoutMs, label);
  if (isAuthed()) setCloudSyncStatus('syncing');
  let hadLocalData = false;
  let localData = null;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      dashboardLocalCacheJson = saved;
      localData = normalizeDashboardDataForCache(JSON.parse(saved));
      hadLocalData = hasUsableDashboardCache(localData);
      if (!preferCloudFirst) {
        hydrateAuxiliaryRecordsFromDashboardData(localData);
        state.dashData = localData;
        if (state.dashData && typeof state.dashData === 'object') delete state.dashData.logs;
        writeDashboardLocalCache(attachAuxiliaryRecords(state.dashData));
        render();
      }
    }
  } catch (e) {}
  if (!preferCloudFirst && state.adminIsAdmin !== true) {
    setCloudSyncStatus('local');
    logDashboardEvent('adminCloudAdminRequired', 'warn', {}, { source: 'cloud' });
    return;
  }
  try {
    const db = await awaitCloud(ensureCloudSyncReady(), 'Dashboard cloud connection');
    if (!isCurrentLoad()) return;
    if (!db) {
      if (preferCloudFirst && localData) {
        restoreDashboardLocalFallback(localData);
      }
      setCloudSyncStatus('local');
      logDashboardEvent('adminLogFirestoreLocalOnly', 'warn', {}, { source: 'cloud' });
      return;
    }
    const firestore = await awaitCloud(loadFirestoreApi(), 'Firestore module load');
    const { doc, getDoc, onSnapshot } = firestore;
    if (!isCurrentLoad()) return;
    const snap = await awaitCloud(getDoc(doc(db, FS_PATH)), 'Dashboard cloud read');
    if (!isCurrentLoad()) return;
    if (snap.exists()) {
      const cloudData = normalizeDashboardDataForCache(snap.data());
      noteDashboardCloudBase(cloudData);
      // A readable cloud snapshot is authoritative. Any differing local copy
      // is kept as a backup, never offered as an automatic overwrite.
      const localCandidate = state.dashData || localData;
      if (preserveLocalDashboardConflict(localCandidate, cloudData)) {
        logDashboardEvent('adminLogCloudCacheReplaced', 'warn', {}, { source: 'cloud' });
      }
      applyDashboardCloudSnapshot(cloudData, { schedule: true });
      setCloudSyncStatus('live');
    } else {
      if (hadLocalData && localData) {
        const seedData = state.dashData || localData;
        state.dashData = seedData;
        hydrateAuxiliaryRecordsFromDashboardData(state.dashData);
        if (state.dashData && typeof state.dashData === 'object') delete state.dashData.logs;
        render();
        const seedPayload = withDashboardTimestamp(
          sanitizeDashboardDataForPersistence(seedData),
          Date.now()
        );
        try {
          const writtenPayload = await awaitCloud(
            writeDashboardSnapshotToCloud(db, firestore, seedPayload, 0),
            'Dashboard cloud seed'
          );
          if (!isCurrentLoad()) return;
          state.dashData = normalizeDashboardDataForCache(writtenPayload);
          writeDashboardLocalCache(writtenPayload);
          setCloudSyncStatus('live');
          logDashboardEvent('adminLogCloudCacheUploaded', 'success', {}, { source: 'cloud' });
        } catch (err) {
          if (!isDashboardCloudConflict(err)) throw err;
          handleDashboardCloudConflict(seedData, err, 'Dashboard cloud seed');
        }
      } else {
        state.dashData = null;
        try {
          localStorage.removeItem(STORAGE_KEY);
          dashboardLocalCacheJson = '';
        } catch (e) {}
        render();
        setCloudSyncStatus('live');
      }
    }
    if (!isCurrentLoad()) return;
    if (state._fsUnsub) state._fsUnsub();
    state._fsUnsub = onSnapshot(
      doc(db, FS_PATH),
      (snap) => {
        if (snap.exists()) {
          const cloudData = normalizeDashboardDataForCache(snap.data());
          applyDashboardRemoteSnapshot(cloudData, { schedule: true });
          updateLastSynced();
          if (!adminEditGuard.state().hasDeferredSnapshot) setCloudSyncStatus('live');
          const ind = $id('dashSyncIndicator');
          if (ind) {
            ind.classList.remove('hidden');
            setTimeout(() => ind.classList.add('hidden'), 3500);
          }
        }
      },
      (err) => {
        if (state._signingOut) return;
        console.error('FIREBASE SYNC ERROR:', err);
        showCloudSyncFailure(err, 'Sync listener error');
      }
    );
    logDashboardEvent('adminCloudSynced', 'info', {}, { source: 'cloud' });
    updateLastSynced();
  } catch (e) {
    if (state._signingOut) return;
    if (!isCurrentLoad()) return;
    console.error('FIREBASE AUTH ERROR:', e);
    if (preferCloudFirst && localData) {
      restoreDashboardLocalFallback(localData);
      setCloudSyncStatus('local', e.message || e.code || '');
      if (isDashboardCloudTimeout(e)) {
        state._cloudInitPromise = null;
        logDashboardEvent('adminLogCloudLoadTimeout', 'warn', {}, { source: 'cloud' });
      } else {
        logDashboardEvent('adminLogCloudLoadFailed', 'warn', {}, { source: 'cloud' });
      }
      return;
    }
    showCloudSyncFailure(e, 'Load auth error');
  }
}

async function clearData() {
  if (blockEdenArchiveWrite('clear workspace data')) return;
  state.dashData = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
    dashboardLocalCacheJson = '';
  } catch (e) {}
  clearAdminLogView();
  try {
    setCloudSyncStatus('syncing');
    const db = await ensureCloudSyncReady();
    if (db) {
      const firestore = await loadFirestoreApi();
      const clearedPayload = {
        updatedAtMs: Date.now(),
        last_updated: fmtDate(new Date()),
        total_attacks: 0,
        attacks: [],
        players_summary: [],
      };
      const writtenPayload = await writeDashboardSnapshotToCloud(
        db,
        firestore,
        clearedPayload,
        dashboardCloudBaseRevision
      );
      state.dashData = normalizeDashboardDataForCache(writtenPayload);
      writeDashboardLocalCache(writtenPayload);
      setCloudSyncStatus('live');
    } else {
      setCloudSyncStatus('local');
    }
  } catch (e) {
    showCloudSyncFailure(e, 'Clear cloud data failed');
  }
  renderAdminActivityTerminal();
  render();
  logDashboardEvent('adminLogDatabaseCleared', 'warn', {}, { source: 'dashboard' });
}

// --- Exports ---
const ADMIN_EXPORT_STORAGE_KEYS = [
  STORAGE_KEY,
  ROSTER_KEY,
  ROSTER_SNAPSHOTS_KEY,
  BANNER_KEY,
  DUTY_LIST_KEY,
  CONTRIBUTION_KEY,
  EX_GUILD_CONTRIBUTION_KEY,
  PLAYER_REGISTRY_KEY,
  ALLIANCE_KEY,
  LOG_KEY,
  R5_ADJUSTMENTS_LOCAL_KEY,
  R5_ADJUSTMENT_SEASON_LOCAL_KEY,
];

function exportTimestampForFilename() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

function downloadJson(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function parseStorageJson(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function readStorageSnapshot() {
  const snapshot = {};
  ADMIN_EXPORT_STORAGE_KEYS.forEach((key) => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return;
      snapshot[key] = {
        bytes: raw.length,
        parsed: parseStorageJson(raw),
        raw,
      };
    } catch (e) {
      snapshot[key] = { error: e?.message || String(e) };
    }
  });
  return snapshot;
}

function countEntries(records) {
  return (Array.isArray(records) ? records : []).reduce(
    (sum, record) => sum + (Array.isArray(record?.entries) ? record.entries.length : 0),
    0
  );
}

function buildAdminDatasetCounts() {
  const attacks = Array.isArray(state.dashData?.attacks) ? state.dashData.attacks : [];
  return {
    attacks: attacks.length,
    attackPlayers: attacks.reduce(
      (sum, attack) => sum + (Array.isArray(attack?.players) ? attack.players.length : 0),
      0
    ),
    playerSummaryRows: Array.isArray(state.dashData?.players_summary)
      ? state.dashData.players_summary.length
      : 0,
    rosterNames: Array.isArray(state.rosterNames) ? state.rosterNames.length : 0,
    rosterSnapshots: Array.isArray(state.rosterSnapshots) ? state.rosterSnapshots.length : 0,
    bannerRecords: Array.isArray(state.bannerRecords) ? state.bannerRecords.length : 0,
    dutyRecords: Array.isArray(state.dutyRecords) ? state.dutyRecords.length : 0,
    dutyEntries: countEntries(state.dutyRecords),
    contributionRecords: Array.isArray(state.contributionRecords)
      ? state.contributionRecords.length
      : 0,
    contributionEntries: countEntries(state.contributionRecords),
    exGuildContributions: Array.isArray(state.exGuildContributions)
      ? state.exGuildContributions.length
      : 0,
    conductAdjustments: Array.isArray(state.r5Adjustments) ? state.r5Adjustments.length : 0,
    alliances: Array.isArray(state.allianceList) ? state.allianceList.length : 0,
  };
}

function buildWeightedContributionExportModel() {
  return buildWeightedContributionRows({
    contributionRecords: state.contributionRecords,
    dutyRecords: state.dutyRecords,
    r5Adjustments: state.r5Adjustments,
    season: state.r5Season,
    exGuildContributions: state.exGuildContributions,
    demolitionRecords: state.dashData?.attacks,
    dutyPointWeights: state.dutyPointWeights,
    includeDemolitionPoints: state.includeDemolitionPoints,
    contributionWeight: state.contributionWeight,
    formPointWeight: state.formPointWeight,
  });
}

function stableAllianceViewSourceId(row) {
  const sourceName = String(row?.sourceName || row?.playerName || '')
    .normalize('NFKC')
    .replace(/\s+/g, ' ')
    .trim();
  const playerKey = String(row?.playerKey || compactPlayerIdentity(sourceName)).trim();
  const fingerprint = `${sourceName}\u241f${playerKey}`;
  return `eden_${(hashCode(fingerprint) >>> 0).toString(36)}`;
}

function buildAllianceViewContributionModel() {
  const conductAdjustments = state.alliancePublicConductSnapshotLoaded
    ? state.alliancePublicConductAdjustments
    : state.r5Adjustments;
  const weightedModel = buildWeightedContributionRows({
    contributionRecords: state.contributionRecords,
    dutyRecords: state.dutyRecords,
    r5Adjustments: conductAdjustments,
    season: state.r5Season,
    exGuildContributions: state.exGuildContributions,
    demolitionRecords: state.dashData?.attacks,
    dutyPointWeights: state.dutyPointWeights,
    includeDemolitionPoints: state.includeDemolitionPoints,
    contributionWeight: state.contributionWeight,
    formPointWeight: state.formPointWeight,
  });
  const settings = normalizeEdenX1VoteSettings(
    state.edenX1VoteSettings || readLocalEdenX1VoteSettings()
  );
  const activeMode =
    settings.contributionRankingMode === EDEN_X1_CONTRIBUTION_RANKING_MODES.DEFAULT
      ? 'base'
      : 'extended';
  const sourceOccurrences = new Map();
  const rows = weightedModel.rows.map((row) => {
    const baseSourceId = stableAllianceViewSourceId(row);
    const occurrence = (sourceOccurrences.get(baseSourceId) || 0) + 1;
    sourceOccurrences.set(baseSourceId, occurrence);
    return {
      ...row,
      sourceId: occurrence === 1 ? baseSourceId : `${baseSourceId}_${occurrence}`,
      activeScore: activeMode === 'base' ? row.contributionRewardScore : row.weightedScore,
    };
  });
  return {
    season: state.r5Season || getDashboardR5SeasonKey(),
    activeMode,
    rankingMode: settings.contributionRankingMode,
    record: weightedModel.record
      ? {
          id: weightedModel.record.id || '',
          date: weightedModel.record.date || '',
          label: getWeightedContributionRecordLabel(weightedModel.record),
        }
      : null,
    playerRegistry: normalizePlayerRegistry(state.playerRegistry || readStoredPlayerRegistry()),
    rows,
  };
}

function subscribeAllianceViewContributionModel(listener) {
  if (typeof listener !== 'function') return () => {};
  allianceViewContributionSubscribers.add(listener);
  return () => allianceViewContributionSubscribers.delete(listener);
}

async function ensureAllianceViewVoteSettingsSubscription() {
  if (allianceViewVoteSettingsUnsubscribe || isLocalAdminTestBypass()) return true;
  if (state.adminIsAdmin !== true) return false;
  const db = await ensureCloudSyncReady();
  if (!db) return false;
  const { doc, onSnapshot } = await loadFirestoreApi();
  const reference = doc(db, EDEN_X1_VOTE_SETTINGS_DOC_PATH);
  allianceViewVoteSettingsUnsubscribe = onSnapshot(
    reference,
    (snapshot) => {
      allianceViewSettingsLoaded = true;
      if (!snapshot.exists()) return;
      edenX1VoteSettingsVersion += 1;
      state.edenX1VoteSettings = normalizeEdenX1VoteSettings(snapshot.data());
      writeLocalEdenX1VoteSettings(state.edenX1VoteSettings);
      renderEdenX1VoteSettings();
      publishAllianceViewContributionModel();
    },
    (error) => {
      allianceViewVoteSettingsUnsubscribe = null;
      allianceViewSettingsLoaded = false;
      console.warn('ALLIANCE VIEW VOTE SETTINGS SUBSCRIPTION ERROR:', error);
    }
  );
  return typeof allianceViewVoteSettingsUnsubscribe === 'function';
}

function publishAllianceViewContributionModel() {
  if (!allianceViewContributionSubscribers.size || allianceViewContributionFrame) return;
  const notify = () => {
    allianceViewContributionFrame = 0;
    const model = buildAllianceViewContributionModel();
    for (const listener of allianceViewContributionSubscribers) {
      try {
        listener(model);
      } catch (error) {
        console.warn('Alliance View contribution refresh failed', error);
      }
    }
  };
  allianceViewContributionFrame =
    typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame(notify)
      : setTimeout(notify, 0);
}

async function ensureAllianceViewMountedOrUpdated() {
  if (allianceViewController) {
    void ensureAllianceViewVoteSettingsSubscription();
    allianceViewController.setContributionModel(buildAllianceViewContributionModel());
    return allianceViewController;
  }
  if (allianceViewMountPromise) return allianceViewMountPromise;
  allianceViewMountPromise = (async () => {
    if (!allianceViewSettingsLoaded) {
      if (state.adminIsAdmin === true || !state.edenX1VoteSettings) {
        allianceViewSettingsLoaded = await loadEdenX1VoteSettings();
      } else {
        allianceViewSettingsLoaded = true;
      }
    }
    await ensureAllianceViewVoteSettingsSubscription();
    if (!allianceViewModulePromise) {
      allianceViewModulePromise = import('./admin-alliance-view.js').catch((error) => {
        allianceViewModulePromise = null;
        void recoverFromStaleAssetGraph(error);
        throw error;
      });
    }
    const module = await allianceViewModulePromise;
    allianceViewController = await module.initializeAdminAllianceView({
      container: $id('dashAllianceViewRoot'),
      t: dashT,
      getFirestoreContext: () => window.getVtsAdminFirestoreContext(),
      getContributionModel: buildAllianceViewContributionModel,
      subscribeContributionModel: subscribeAllianceViewContributionModel,
    });
    allianceViewController.setContributionModel(buildAllianceViewContributionModel());
    return allianceViewController;
  })()
    .catch((error) => {
      console.error('ALLIANCE VIEW LOAD ERROR:', error);
      const root = $id('dashAllianceViewRoot');
      if (root) {
        root.innerHTML = `<div class="dash-empty" role="alert">${esc(
          dashT('adminAllianceViewUnavailable')
        )}</div>`;
      }
      return null;
    })
    .finally(() => {
      allianceViewMountPromise = null;
    });
  return allianceViewMountPromise;
}

// --- BoH match results -------------------------------------------------------
// Replaces the All-Star BoH command center. One team, one match: the leader
// picks their team, uploads the Combat Progress captures, and says how the team
// did. Rows stay in the draft until the leader saves, so a bad OCR pass costs
// nothing but a re-upload.

function formatBohScore(value) {
  return Number(value || 0).toLocaleString();
}

function setBohMatchStatus(message = '', type = 'info') {
  const el = $id('dashBohMatchStatus');
  if (!el) return;
  el.textContent = message;
  el.className = `dash-upload-status ${message ? type : 'hidden'}`;
}

function bohMatchDraftEntries() {
  return Array.isArray(state.bohMatchEntries) ? state.bohMatchEntries : [];
}

function setBohMatchDraftEntries(entries) {
  state.bohMatchEntries = normalizeBohMatchEntries(entries);
  renderBohMatchEntries();
}

function renderBohMatchTeamPicker() {
  const select = $id('dashBohMatchTeam');
  if (!select || select.dataset.ready === '1') return;
  select.dataset.ready = '1';
  select.innerHTML = BOH_MATCH_TEAMS.map(
    (team) => `<option value="${esc(team.id)}">${esc(`${team.number}. ${team.label}`)}</option>`
  ).join('');
}

function renderBohMatchEntries() {
  const host = $id('dashBohMatchEntries');
  if (!host) return;
  const entries = bohMatchDraftEntries();
  if (!entries.length) {
    // Not an error state: a leader who missed the screenshots still files the
    // match with a note and the final score.
    host.innerHTML = `<div class="dash-empty">${esc(dashT('adminBohMatchNoRowsHint'))}</div>`;
    return;
  }
  const total = entries.reduce((sum, entry) => sum + entry.score, 0);
  host.innerHTML = `<div class="dash-conduct-bulk-notices">
      <span>${esc(dashT('adminBohMatchRowCount', { count: entries.length }))}</span>
      <span>${esc(dashT('adminBohMatchTotal', { total: formatBohScore(total) }))}</span>
    </div>
    <div class="dash-boh-match-rows">${entries
      .map(
        (entry) => `<div class="dash-boh-match-row" data-boh-row="${esc(entry.playerKey)}">
        <span class="dash-boh-match-rank">${entry.rank}</span>
        <strong>${esc(entry.playerName)}</strong>
        <b>${esc(formatBohScore(entry.score))}</b>
        <label class="dash-boh-match-rating"${entry.rating === null ? ' data-missing="1"' : ''}>
          <span>${esc(dashT('adminBohMatchRating'))}</span>
          <input class="dash-input" type="number" min="0" max="10" step="0.5" inputmode="decimal"
            required aria-required="true"
            placeholder="0-10" value="${entry.rating === null ? '' : esc(entry.rating)}"
            data-boh-row-rating="${esc(entry.playerKey)}">
          <b aria-hidden="true">/10</b>
        </label>
        <input class="dash-input dash-boh-match-row-note" type="text" maxlength="300"
          placeholder="${esc(dashT('adminBohMatchRowNotePh'))}" value="${esc(entry.note || '')}"
          data-boh-row-note="${esc(entry.playerKey)}">
        <button class="dash-btn dash-btn-xs dash-btn-danger" type="button" data-boh-row-remove="${esc(entry.playerKey)}">${esc(dashT('adminDelete'))}</button>
      </div>`
      )
      .join('')}</div>`;

  // Notes and ratings write straight back into the draft rather than being read
  // at submit time, so re-rendering after an upload never discards them.
  const patchEntry = (key, patch) => {
    state.bohMatchEntries = bohMatchDraftEntries().map((entry) =>
      entry.playerKey === key ? { ...entry, ...patch } : entry
    );
  };
  host.querySelectorAll('[data-boh-row-note]').forEach((input) => {
    input.addEventListener('input', () =>
      patchEntry(input.dataset.bohRowNote, {
        note: input.value.slice(0, 300),
      })
    );
  });
  host.querySelectorAll('[data-boh-row-rating]').forEach((input) => {
    input.addEventListener('input', () => {
      const raw = input.value.trim();
      patchEntry(input.dataset.bohRowRating, {
        rating: raw === '' ? null : Math.min(10, Math.max(0, Number(raw) || 0)),
      });
      input.closest('.dash-boh-match-rating')?.toggleAttribute('data-missing', raw === '');
    });
  });
  host.querySelectorAll('[data-boh-row-remove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.bohRowRemove;
      setBohMatchDraftEntries(bohMatchDraftEntries().filter((entry) => entry.playerKey !== key));
    });
  });
}

async function processBohMatchImages(files) {
  if (state._bohMatchProcessing) return;
  state._bohMatchProcessing = true;
  const progress = $id('dashBohMatchProgress');
  const progressText = $id('dashBohMatchProgressText');
  progress?.classList.remove('hidden');
  setBohMatchStatus('');
  try {
    const result = await runBohMatchOcr(files, {
      onProgress: ({ current, total }) => {
        if (progressText) {
          progressText.textContent = dashT('adminBohMatchScanning', { current, total });
        }
      },
    });
    if (result.error && !result.entries.length) {
      setBohMatchStatus(result.error, 'error');
      return;
    }
    // Merge with what is already in the draft: leaders upload one capture at a
    // time as often as they upload the whole set at once.
    setBohMatchDraftEntries([...bohMatchDraftEntries(), ...bohMatchEntriesFromOcr(result)]);
    const count = bohMatchDraftEntries().length;
    if (!count) setBohMatchStatus(dashT('adminBohMatchNoRowsFound'), 'warn');
    else setBohMatchStatus(dashT('adminBohMatchScanned', { count }), 'success');
  } catch (err) {
    setBohMatchStatus(showCloudSyncFailure(err, 'BoH match OCR failed'), 'error');
  } finally {
    progress?.classList.add('hidden');
    state._bohMatchProcessing = false;
  }
}

function showBohMatchPasteForm() {
  const text = prompt(dashT('adminBohMatchPastePrompt'), '');
  if (text === null) return;
  const parsed = bohMatchEntriesFromText(text);
  if (!parsed.length) {
    setBohMatchStatus(dashT('adminBohMatchNoRowsFound'), 'warn');
    return;
  }
  setBohMatchDraftEntries([...bohMatchDraftEntries(), ...parsed]);
  setBohMatchStatus(
    dashT('adminBohMatchScanned', { count: bohMatchDraftEntries().length }),
    'success'
  );
}

function renderBohMatchFixturePicker() {
  const select = $id('dashBohMatchFixture');
  if (!select || select.dataset.ready === '1') return;
  select.dataset.ready = '1';
  select.innerHTML = [
    `<option value="">${esc(dashT('adminBohMatchFixtureNone'))}</option>`,
    ...BOH_MATCH_FIXTURES.map(
      (fixture) =>
        `<option value="${esc(fixture.id)}">${esc(`${fixture.date} - ${fixture.label}`)}</option>`
    ),
  ].join('');
}

function bohMatchEditingId() {
  return state._bohMatchEditingId || '';
}

function setBohMatchEditing(id) {
  state._bohMatchEditingId = id || '';
  const editing = Boolean(id);
  $id('dashBohMatchCancelEditBtn')?.classList.toggle('hidden', !editing);
  const label = $id('dashBohMatchSaveBtn')?.querySelector('span');
  if (label) {
    label.textContent = dashT(editing ? 'adminBohMatchUpdate' : 'adminBohMatchSave');
  }
}

function readBohMatchForm() {
  return {
    id: bohMatchEditingId() || undefined,
    teamId: $id('dashBohMatchTeam')?.value || '',
    fixtureId: $id('dashBohMatchFixture')?.value || '',
    matchDate: $id('dashBohMatchDate')?.value || '',
    opponent: $id('dashBohMatchOpponent')?.value || '',
    teamScore: $id('dashBohMatchTeamScore')?.value || '',
    opponentScore: $id('dashBohMatchOpponentScore')?.value || '',
    note: $id('dashBohMatchNote')?.value || '',
    entries: bohMatchDraftEntries(),
  };
}

function resetBohMatchForm() {
  const form = $id('dashBohMatchForm');
  if (form) form.reset();
  renderBohMatchTeamPicker();
  renderBohMatchFixturePicker();
  setBohMatchDraftEntries([]);
  setBohMatchEditing('');
  const dateInput = $id('dashBohMatchDate');
  if (dateInput) dateInput.value = new Date().toISOString().slice(0, 10);
}

// Loads a saved result back into the form. Everything is editable except who
// filed it and when — the rules freeze those, and the save path re-reads them.
function startBohMatchEdit(id) {
  const record = (state.bohMatchResults || []).find((entry) => entry.id === id);
  if (!record) return;
  renderBohMatchTeamPicker();
  renderBohMatchFixturePicker();
  setBohMatchEditing(id);
  const set = (elementId, value) => {
    const el = $id(elementId);
    if (el) el.value = value ?? '';
  };
  set('dashBohMatchTeam', record.teamId);
  set('dashBohMatchFixture', record.fixtureId);
  set('dashBohMatchDate', record.matchDate);
  set('dashBohMatchOpponent', record.opponent);
  set('dashBohMatchTeamScore', record.teamScore || '');
  set('dashBohMatchOpponentScore', record.opponentScore || '');
  set('dashBohMatchNote', record.note);
  setBohMatchDraftEntries(record.entries || []);
  setBohMatchStatus(dashT('adminBohMatchEditing', { team: record.teamName }), 'info');
  $id('dashBohMatchForm')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// One row per player across every saved match: who turned up, how often, what
// they scored in total, and how their leaders rated them.
function buildBohMatchMemberSummary(records) {
  const byPlayer = new Map();
  (Array.isArray(records) ? records : []).forEach((record) => {
    (record.entries || []).forEach((entry) => {
      const current = byPlayer.get(entry.playerKey) || {
        playerKey: entry.playerKey,
        playerName: entry.playerName,
        matches: 0,
        total: 0,
        best: 0,
        ratings: [],
      };
      current.matches += 1;
      current.total += Number(entry.score || 0);
      current.best = Math.max(current.best, Number(entry.score || 0));
      if (entry.rating !== null && entry.rating !== undefined) current.ratings.push(entry.rating);
      byPlayer.set(entry.playerKey, current);
    });
  });
  return [...byPlayer.values()]
    .map((row) => ({
      ...row,
      average: row.matches ? Math.round(row.total / row.matches) : 0,
      rating: row.ratings.length
        ? Math.round(
            (row.ratings.reduce((sum, value) => sum + value, 0) / row.ratings.length) * 10
          ) / 10
        : null,
    }))
    .sort((a, b) => b.total - a.total || a.playerName.localeCompare(b.playerName));
}

function renderBohMatchSummaryPanel() {
  const host = $id('dashBohMatchSummaryPanel');
  if (!host || host.classList.contains('hidden')) return;
  const records = Array.isArray(state.bohMatchResults) ? state.bohMatchResults : [];
  const totals = summarizeBohMatchResults(records);
  const members = buildBohMatchMemberSummary(records);
  const grandTotal = members.reduce((sum, row) => sum + row.total, 0);

  if (!records.length) {
    host.innerHTML = `<div class="dash-empty">${esc(dashT('adminBohMatchEmpty'))}</div>`;
    return;
  }

  host.innerHTML = `<div class="vts-admin-summary-grid">
      ${[
        'adminBohMatchSummaryMatches',
        'adminBohMatchSummaryTeams',
        'adminBohMatchSummaryMembers',
        'adminBohMatchSummaryTotal',
      ]
        .map((key, index) => {
          const value = [totals.matches, totals.teams, members.length, formatBohScore(grandTotal)][
            index
          ];
          return `<article class="vts-admin-summary-card"><strong>${esc(value)}</strong><span>${esc(dashT(key))}</span></article>`;
        })
        .join('')}
    </div>
    <div class="vts-admin-table-wrap">
      <table class="vts-admin-table">
        <thead><tr>
          <th scope="col">${esc(dashT('adminBohMatchSummaryPlayer'))}</th>
          <th scope="col">${esc(dashT('adminBohMatchSummaryAppearances'))}</th>
          <th scope="col">${esc(dashT('adminBohMatchSummaryTotalScore'))}</th>
          <th scope="col">${esc(dashT('adminBohMatchSummaryAverage'))}</th>
          <th scope="col">${esc(dashT('adminBohMatchSummaryBest'))}</th>
          <th scope="col">${esc(dashT('adminBohMatchRating'))}</th>
        </tr></thead>
        <tbody>${members
          .map(
            (row) => `<tr>
          <th scope="row">${esc(row.playerName)}</th>
          <td>${row.matches}</td>
          <td>${esc(formatBohScore(row.total))}</td>
          <td>${esc(formatBohScore(row.average))}</td>
          <td>${esc(formatBohScore(row.best))}</td>
          <td>${row.rating === null ? '-' : esc(`${row.rating}/10`)}</td>
        </tr>`
          )
          .join('')}</tbody>
      </table>
    </div>`;
}

function toggleBohMatchSummary() {
  const host = $id('dashBohMatchSummaryPanel');
  if (!host) return;
  const showing = !host.classList.toggle('hidden');
  const label = $id('dashBohMatchSummaryBtn')?.querySelector('span');
  if (label)
    label.textContent = dashT(showing ? 'adminBohMatchSummaryHide' : 'adminBohMatchSummaryShow');
  renderBohMatchSummaryPanel();
}

function renderBohMatchResults() {
  const list = $id('dashBohMatchList');
  if (!list) return;
  const rows = Array.isArray(state.bohMatchResults) ? state.bohMatchResults : [];
  const summaryEl = $id('dashBohMatchSummary');
  if (summaryEl) {
    const summary = summarizeBohMatchResults(rows);
    summaryEl.textContent = dashT('adminBohMatchSummary', {
      matches: summary.matches,
      teams: summary.teams,
    });
  }
  if (!rows.length) {
    list.innerHTML = `<div class="dash-empty">${esc(dashT('adminBohMatchEmpty'))}</div>`;
    return;
  }
  list.innerHTML = rows
    .map((record) => {
      const fixture = getBohMatchFixture(record.fixtureId);
      const meta = [
        fixture ? fixture.label : '',
        record.matchDate,
        record.opponent ? dashT('adminBohMatchVs', { opponent: record.opponent }) : '',
        dashT('adminBohMatchRowCount', { count: record.memberCount }),
        record.createdByName ? dashT('adminBohMatchBy', { admin: record.createdByName }) : '',
        record.updatedByName ? dashT('adminBohMatchEditedBy', { admin: record.updatedByName }) : '',
      ]
        .filter(Boolean)
        .join(' · ');
      // The scoreboard headline is the thing leadership reads first, so it goes
      // beside the team name rather than inside the meta line.
      const matchScore =
        record.teamScore || record.opponentScore
          ? `<span class="dash-boh-match-scoreline">${esc(formatBohScore(record.teamScore))} : ${esc(formatBohScore(record.opponentScore))}</span>`
          : '';
      const top = record.entries
        .slice(0, 3)
        .map((entry) => `${esc(entry.playerName)} ${esc(formatBohScore(entry.score))}`)
        .join(' · ');
      return `<article class="dash-conduct-row">
        <div>
          <strong>${esc(record.teamName)}${matchScore}</strong>
          <span>${esc(meta)}</span>
          ${top ? `<p>${top}</p>` : ''}
          ${record.note ? `<p class="dash-boh-match-note-text">${esc(record.note)}</p>` : ''}
        </div>
        <div class="dash-conduct-row-actions">
          <b>${esc(formatBohScore(record.totalScore))}</b>
          <button class="dash-btn dash-btn-xs" type="button" data-boh-match-edit="${esc(record.id)}">${esc(dashT('adminEdit'))}</button>
          <button class="dash-btn dash-btn-xs dash-btn-danger" type="button" data-boh-match-delete="${esc(record.id)}">${esc(dashT('adminDelete'))}</button>
        </div>
      </article>`;
    })
    .join('');

  list.querySelectorAll('[data-boh-match-edit]').forEach((btn) => {
    btn.addEventListener('click', () => startBohMatchEdit(btn.dataset.bohMatchEdit));
  });
  list.querySelectorAll('[data-boh-match-delete]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.bohMatchDelete;
      if (!id || !confirm(dashT('adminBohMatchDeleteConfirm'))) return;
      try {
        if (state.cloudSyncConfigured === false) deleteLocalBohMatchResult(id);
        else await deleteBohMatchResult(id);
        await loadBohMatchResultsForAdmin();
        setBohMatchStatus(dashT('adminBohMatchDeleted'), 'success');
      } catch (err) {
        setBohMatchStatus(showCloudSyncFailure(err, 'BoH match result delete failed'), 'error');
      }
    });
  });

  renderBohMatchSummaryPanel();
}

async function loadBohMatchResultsForAdmin() {
  try {
    state.bohMatchResults =
      state.cloudSyncConfigured === false
        ? loadLocalBohMatchResults()
        : await loadBohMatchResults();
  } catch (err) {
    state.bohMatchResults = Array.isArray(state.bohMatchResults) ? state.bohMatchResults : [];
    showCloudSyncFailure(err, 'BoH match results load failed');
  }
  renderBohMatchResults();
}

// --- VtsScore admin leader board ---------------------------------------------
// Its own tab now that the All-Star BoH command center that used to host it is
// gone. Read-only: race scores are written by the authenticated vtsScore Cloud
// Function, so the worst this surface can do is show stale numbers, which the
// Refresh button fixes.

let vtsScoreView = null;
let vtsScoreLoading = false;

function setVtsScoreStatus(message = '', type = 'info') {
  const el = $id('dashVtsScoreStatus');
  if (!el) return;
  el.textContent = message;
  el.className = `dash-upload-status ${message ? type : 'hidden'}`;
}

async function openAdminPowerEditor({ root, snapshot, submissionUid, mode = 'power-final' }) {
  try {
    const { openCompetitionAdminEntry } = await import('./competition-admin-entry.js');
    openCompetitionAdminEntry({
      root,
      snapshot,
      submissionUid,
      mode,
      endpoint: BOH_SIGNUP_ADMIN_ENDPOINT,
      post: (endpoint, payload) => postAdminFunction(endpoint, payload, 'entry_failed'),
      onSaved: async () => {
        state.vtsScoreSnapshot = null;
        state.bohSignupsSnapshot = null;
        if (root.id === 'dashVtsScoreRoot') await loadVtsScoreAdminSnapshot({ force: true });
        else await loadBohSignupsAdmin({ force: true });
      },
    });
  } catch (error) {
    showCloudSyncFailure(error, 'Member power editor failed');
  }
}

function ensureVtsScoreView() {
  if (vtsScoreView) return vtsScoreView;
  vtsScoreView = createVtsScoreAdminView({
    t: (key, vars, fallback) => {
      const translated = dashT(key, vars || {});
      return translated === key ? fallback || key : translated;
    },
    locale: () => getDashboardLang(),
    setStatus: (message, type) => setVtsScoreStatus(message, type),
    onEntry: (options) => void openAdminPowerEditor(options),
    growth: {
      load: () => loadCompetitionGrowthSnapshot(),
    },
  });
  return vtsScoreView;
}

async function loadVtsScoreAdminSnapshot(options = {}) {
  const root = $id('dashVtsScoreRoot');
  if (!root || vtsScoreLoading) return;
  if (state.vtsScoreSnapshot && !options.force) {
    ensureVtsScoreView().render(root, state.vtsScoreSnapshot);
    return;
  }
  vtsScoreLoading = true;
  setVtsScoreStatus(dashT('adminVtsScoreLoading'), 'info');
  try {
    const snapshot = await loadVtsScoreSnapshot();
    state.vtsScoreSnapshot = snapshot;
    const seasonEl = $id('dashVtsScoreSeason');
    if (seasonEl) {
      seasonEl.textContent = dashT('adminConductSeasonLabel', { season: snapshot.season });
    }
    ensureVtsScoreView().render(root, snapshot);
    setVtsScoreStatus('');
  } catch (err) {
    root.innerHTML = `<div class="dash-empty" role="alert">${esc(dashT('adminVtsScoreUnavailable'))}</div>`;
    setVtsScoreStatus(showCloudSyncFailure(err, 'VtsScore load failed'), 'error');
  } finally {
    vtsScoreLoading = false;
  }
}

function renderVtsScorePanel() {
  bindVtsScoreControls();
  void loadVtsScoreAdminSnapshot();
}

function bindVtsScoreControls() {
  const button = $id('dashVtsScoreRefreshBtn');
  if (!button || button.dataset.bound) return;
  button.dataset.bound = '1';
  button.addEventListener('click', () => {
    void loadVtsScoreAdminSnapshot({ force: true });
  });
}

// --- Eden 2027 signup registrations ------------------------------------------
// Two writers on purpose. The season document (`boh_allstar_config/current`) is
// an ordinary admin Firestore write pinned by validAllStarBohConfig(); a signup
// is filed by the bohSignupAdmin Cloud Function, because the submissions
// collection stays owner-written and tests/unit/all-star-boh-security.test.mjs
// pins that rule. The season/version picker is revealed to superadmins only;
// the manual form is open to any admin, which is who files entries by hand.

let bohSignupsView = null;
let bohSignupsLoading = false;
let competitionScheduleView = null;

function setBohSignupsStatus(message = '', type = 'info') {
  const el = $id('dashBohSignupsStatus');
  if (!el) return;
  el.textContent = message;
  el.className = `dash-upload-status ${message ? type : 'hidden'}`;
}

function ensureBohSignupsView() {
  if (bohSignupsView) return bohSignupsView;
  bohSignupsView = createBohSignupAdminView({
    t: (key, vars, fallback) => {
      const translated = dashT(key, vars || {});
      return translated === key ? fallback || key : translated;
    },
  });
  return bohSignupsView;
}

function ensureCompetitionScheduleView() {
  if (competitionScheduleView) return competitionScheduleView;
  competitionScheduleView = createCompetitionScheduleAdminView({
    t: (key, vars, fallback) => {
      const translated = dashT(key, vars || {});
      return translated === key ? fallback || key : translated;
    },
    locale: () => getDashboardLang(),
  });
  return competitionScheduleView;
}

function renderBohSignupsSnapshot(root, snapshot) {
  // The row Delete is superadmin-only in the rules; the list mirrors that
  // claim. dashSuperAdmin is null until the claim resolves, which reads as
  // not-superadmin, so a slow claim never flashes a button that would refuse.
  ensureBohSignupsView().render(root, {
    ...snapshot,
    superadmin: dashSuperAdmin === true,
  });
  ensureCompetitionScheduleView().render(root, snapshot);
  renderEdenSignupsSection(root, snapshot);
}

function bohSignupsSeason(value) {
  const season = String(value || '').trim();
  return BOH_SIGNUP_SEASON_PATTERN.test(season) ? season : '';
}

async function loadBohSignupsSnapshot() {
  const { firestore, db } = await window.getVtsAdminFirestoreContext();
  const configSnap = await firestore.getDoc(firestore.doc(db, BOH_SIGNUP_CONFIG_PATH));
  const config = configSnap?.exists?.() ? configSnap.data() : {};
  const season = bohSignupsSeason(config.activeSeason);
  // The Competition #12 schedule is signed-in readable; a failed read leaves
  // the panel empty instead of hiding the signups.
  let schedule = null;
  try {
    const scheduleSnap = await firestore.getDoc(firestore.doc(db, COMPETITION_SCHEDULE_DOC_PATH));
    schedule = scheduleSnap?.exists?.() ? scheduleSnap.data() : null;
  } catch {
    schedule = null;
  }
  let signups = [];
  if (season) {
    const docs = await firestore.getDocs(
      firestore.collection(db, `boh_allstar/${season}/submissions`)
    );
    signups = docs.docs
      .map((entry) => ({ submissionUid: entry.id, ...entry.data() }))
      .sort((left, right) =>
        String(left.gameName || '').localeCompare(
          String(right.gameName || ''),
          getDashboardLang(),
          {
            sensitivity: 'base',
          }
        )
      );
  }
  // Eden-only signups (eden-signup.html). Their own collection and rules: a
  // failed read (for example before those rules are deployed) leaves the
  // competition list untouched and the Eden card says what went wrong.
  let edenSignups = null;
  try {
    const { loadEdenSignups } = await loadEdenSignupAdmin();
    edenSignups = await loadEdenSignups({ firestore, db });
  } catch (error) {
    edenSignups = { error: error?.code || 'read_failed' };
  }
  return { season, config, signups, schedule, edenSignups };
}

let edenSignupAdminPromise = null;

function loadEdenSignupAdmin() {
  edenSignupAdminPromise ??= import('./eden-signup-admin.js').catch((error) => {
    edenSignupAdminPromise = null;
    throw error;
  });
  return edenSignupAdminPromise;
}

function renderEdenSignupsSection(root, snapshot) {
  const host = root?.querySelector?.('#dashEdenSignupsCard');
  if (!host) return;
  void loadEdenSignupAdmin()
    .then(({ renderEdenSignupsCard }) =>
      renderEdenSignupsCard(host, snapshot, { canDelete: Boolean(state.adminUser) })
    )
    .catch(() => {});
}

function setEdenSignupsStatus(message = '', type = 'info') {
  const el = $id('dashEdenSignupsStatus');
  if (!el) return;
  el.textContent = message;
  el.className = `dash-upload-status ${message ? type : 'hidden'}`;
}

function bindEdenSignupsControls() {
  const host = $id('dashEdenSignupsCard');
  if (!host || host.dataset.bound) return;
  host.dataset.bound = '1';
  $id('dashEdenSignupsExportBtn')?.addEventListener('click', async () => {
    try {
      const { buildEdenAvailability, downloadEdenAvailabilityCsv } = await loadEdenSignupAdmin();
      const snapshot = state.bohSignupsSnapshot || {};
      const rows =
        host.edenAvailability ||
        buildEdenAvailability({
          entries: snapshot.edenSignups?.entries || [],
          signups: snapshot.signups || [],
        });
      downloadEdenAvailabilityCsv(rows, snapshot.edenSignups?.round);
      setEdenSignupsStatus(`Downloaded ${rows.length} players.`, 'success');
    } catch (err) {
      setEdenSignupsStatus(showCloudSyncFailure(err, 'Eden export failed'), 'error');
    }
  });
  host.addEventListener('click', async (event) => {
    const button = event.target.closest?.('[data-eden-signup-delete]');
    if (!button) return;
    const name = button.dataset.edenSignupName || button.dataset.edenSignupDelete;
    if (!window.confirm(`Delete the Eden signup of ${name}?`)) return;
    button.disabled = true;
    try {
      const { deleteEdenSignup } = await loadEdenSignupAdmin();
      await deleteEdenSignup(
        await window.getVtsAdminFirestoreContext(),
        button.dataset.edenSignupDelete,
        state.bohSignupsSnapshot?.edenSignups?.round
      );
      setEdenSignupsStatus(`Deleted ${name}.`, 'success');
      await loadBohSignupsAdmin({ force: true });
    } catch (err) {
      button.disabled = false;
      setEdenSignupsStatus(showCloudSyncFailure(err, 'Eden signup delete failed'), 'error');
    }
  });
}

async function loadBohSignupsAdmin(options = {}) {
  const root = $id('dashBohSignupsRoot');
  if (!root || bohSignupsLoading) return;
  if (state.bohSignupsSnapshot && !options.force) {
    renderBohSignupsSnapshot(root, state.bohSignupsSnapshot);
    return;
  }
  bohSignupsLoading = true;
  setBohSignupsStatus(dashT('adminBohSignupsLoading'), 'info');
  try {
    const snapshot = await loadBohSignupsSnapshot();
    state.bohSignupsSnapshot = snapshot;
    renderBohSignupsSnapshot(root, snapshot);
    setBohSignupsStatus('');
  } catch (err) {
    root.innerHTML = `<div class="dash-empty" role="alert">${esc(
      dashT('adminBohSignupsUnavailable')
    )}</div>`;
    setBohSignupsStatus(showCloudSyncFailure(err, 'Signups load failed'), 'error');
  } finally {
    bohSignupsLoading = false;
  }
}

// The schedule panel and slot pickers style themselves from a lazy chunk, so
// the Admin route's initial CSS does not carry them.
let competitionScheduleStylesPromise = null;

function renderBohSignupsPanel() {
  competitionScheduleStylesPromise ??= import('../css/competition-schedule-admin.css').catch(() => {
    competitionScheduleStylesPromise = null;
  });
  // The season form and the Competition #12 schedule are superadmin-only
  // surfaces inside an any-admin tab, so resolve the claim here too: nothing
  // else reveals them when this is the first tab a superadmin opens.
  if (dashSuperAdmin === null) void refreshSuperAdminSurfaces();
  bindBohSignupsControls();
  void loadBohSignupsAdmin();
}

function submitBohSignupAdminRequest(payload) {
  return postAdminFunction(BOH_SIGNUP_ADMIN_ENDPOINT, payload, 'signup_failed');
}

async function postAdminFunction(endpoint, payload, fallbackCode) {
  const user = state.adminUser;
  if (!user?.getIdToken)
    throw Object.assign(new Error('admin_required'), { code: 'admin_required' });
  const { getFirebaseAppCheckToken } = await loadFirebaseApi();
  const [idToken, appCheckToken] = await Promise.all([
    user.getIdToken(),
    getFirebaseAppCheckToken(),
  ]);
  const response = await fetch(endpoint, {
    method: 'POST',
    mode: 'cors',
    cache: 'no-store',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${idToken}`,
      'X-Firebase-AppCheck': appCheckToken,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(90000),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw Object.assign(new Error(body?.error || fallbackCode), {
      code: body?.error || 'service_unavailable',
      status: response.status,
    });
  }
  return body;
}

function bindBohSignupsControls() {
  const root = $id('dashBohSignupsRoot');
  if (!root) return;
  bindEdenSignupsControls();
  const refresh = $id('dashBohSignupsRefreshBtn');
  if (refresh && !refresh.dataset.bound) {
    refresh.dataset.bound = '1';
    refresh.addEventListener('click', () => void loadBohSignupsAdmin({ force: true }));
  }

  const seasonForm = $id('dashBohSignupsSeasonForm');
  if (seasonForm && !seasonForm.dataset.bound) {
    seasonForm.dataset.bound = '1';
    seasonForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const view = ensureBohSignupsView();
      try {
        const config = view.readSeasonConfig(root);
        const saved = await saveBohSignupSeasonConfig(
          config,
          await window.getVtsAdminFirestoreContext()
        );
        state.bohSignupsSnapshot = { ...(state.bohSignupsSnapshot || {}), ...saved };
        setBohSignupsStatus(dashT('adminBohSignupSeasonSaved'), 'success');
        await loadBohSignupsAdmin({ force: true });
      } catch (err) {
        setBohSignupsStatus(
          err?.code === 'invalid_season_setting'
            ? dashT('adminBohSignupErrorInvalid')
            : showCloudSyncFailure(err, 'Season settings save failed'),
          'error'
        );
      }
    });
  }

  const boardInput = $id('dashBohSignupGrowthBoardInput');
  if (boardInput && !boardInput.dataset.bound) {
    boardInput.dataset.bound = '1';
    boardInput.addEventListener('change', async () => {
      const visible = boardInput.checked;
      boardInput.disabled = true;
      try {
        const saved = await saveGrowthBoardVisibility(
          visible,
          await window.getVtsAdminFirestoreContext()
        );
        const snapshot = state.bohSignupsSnapshot || {};
        state.bohSignupsSnapshot = {
          ...snapshot,
          config: { ...(snapshot.config || {}), ...saved },
        };
        setBohSignupsStatus(
          dashT(visible ? 'adminBohSignupGrowthBoardShown' : 'adminBohSignupGrowthBoardHidden'),
          'success'
        );
      } catch (err) {
        boardInput.checked = !visible;
        setBohSignupsStatus(showCloudSyncFailure(err, 'Growth board switch failed'), 'error');
      } finally {
        boardInput.disabled = false;
      }
    });
  }

  bindCompetitionScheduleControls(root);

  const signupForm = $id('dashBohSignupForm');
  if (signupForm && !signupForm.dataset.bound) {
    signupForm.dataset.bound = '1';
    // Slot pickers: each tap appends the time to (or removes it from) the
    // hidden ordered list the form reader splits.
    signupForm.addEventListener('click', (event) => {
      const button = event.target.closest('[data-boh-slot]');
      const picker = button?.closest('[data-boh-slot-picker]');
      const input = picker?.querySelector('input[data-boh-list="true"]');
      if (!input) return;
      const catalog = BOH_SIGNUP_SLOT_CATALOGS[picker.dataset.bohSlotPicker] || null;
      input.value = toggleOrderedSlot(input.value, button.dataset.bohSlot, catalog).join(',');
      syncBohSlotPicker(picker);
    });
    signupForm.querySelectorAll('[data-boh-slot-picker]').forEach(syncBohSlotPicker);
    signupForm.addEventListener('change', (event) => {
      const picker = event.target.closest?.('[data-boh-slot-picker]');
      if (picker) syncBohSlotPicker(picker);
    });
    signupForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const view = ensureBohSignupsView();
      const payload = view.collectRequest(root);
      if (!payload.seasonId) {
        setBohSignupsStatus(dashT('adminBohSignupErrorSeason'), 'error');
        return;
      }
      const slotProblem = bohSignupAdminSlotProblem(payload);
      if (slotProblem) {
        setBohSignupsStatus(dashT(slotProblem), 'error');
        return;
      }
      setBohSignupsStatus(dashT('adminBohSignupSaving'), 'info');
      try {
        await submitBohSignupAdminRequest(payload);
        view.fillForm(root, null);
        setBohSignupsStatus(dashT('adminBohSignupSaved'), 'success');
        await loadBohSignupsAdmin({ force: true });
      } catch (err) {
        setBohSignupsStatus(readBohSignupAdminError(err, { t: dashT }), 'error');
      }
    });
  }

  const cancelEdit = $id('dashBohSignupCancelEdit');
  if (cancelEdit && !cancelEdit.dataset.bound) {
    cancelEdit.dataset.bound = '1';
    cancelEdit.addEventListener('click', () => ensureBohSignupsView().fillForm(root, null));
  }

  // The rows are re-rendered on every load, so the row actions are delegated.
  const list = $id('dashBohSignupsList');
  if (list && !list.dataset.bound) {
    list.dataset.bound = '1';
    list.addEventListener('click', async (event) => {
      const signupFor = (uid) =>
        (state.bohSignupsSnapshot?.signups || []).find((entry) => entry.submissionUid === uid) ||
        null;

      const powerButton = event.target.closest('[data-boh-signup-power]');
      if (powerButton) {
        powerButton.disabled = true;
        try {
          const snapshot = await loadVtsScoreSnapshot(state.bohSignupsSnapshot?.season);
          await openAdminPowerEditor({
            root,
            snapshot,
            submissionUid: powerButton.dataset.bohSignupPower,
            mode: 'power-baseline',
          });
        } catch (error) {
          setBohSignupsStatus(error.message, 'error');
        } finally {
          powerButton.disabled = false;
        }
        return;
      }

      const deleteButton = event.target.closest('[data-boh-signup-delete]');
      if (deleteButton) {
        const uid = deleteButton.dataset.bohSignupDelete;
        const signup = signupFor(uid);
        if (!signup) return;
        const name = signup.gameName || uid;
        if (!window.confirm(dashT('adminBohSignupDeleteAsk', { name }))) return;
        deleteButton.disabled = true;
        setBohSignupsStatus(dashT('adminBohSignupSaving'), 'info');
        try {
          await deleteBohSignup(
            { seasonId: state.bohSignupsSnapshot?.season || '', submissionUid: uid },
            await window.getVtsAdminFirestoreContext()
          );
          await loadBohSignupsAdmin({ force: true });
          setBohSignupsStatus(dashT('adminBohSignupDeleted'), 'success');
        } catch (err) {
          setBohSignupsStatus(readBohSignupAdminError(err, { t: dashT }), 'error');
        }
        return;
      }

      const button = event.target.closest('[data-boh-signup-edit]');
      if (!button) return;
      const uid = button.dataset.bohSignupEdit;
      const signup = signupFor(uid);
      if (!signup) return;
      ensureBohSignupsView().fillForm(root, signup);
      setBohSignupsStatus(dashT('adminBohSignupManualTitle'), 'info');
      $id('dashBohSignupName')?.focus();
    });
  }
}

// --- Competition #12 schedule (superadmin) ---------------------------------------
// Seven instants in game time, written to boh_allstar_competition/current. The
// schedule always belongs to the config's activeSeason; while that is still
// season-2026 the panel offers "Start Competition #12 season" first, which goes
// through the same season save as the form below.

function bindCompetitionScheduleControls(root) {
  const form = $id('dashCompScheduleForm');
  if (!form || form.dataset.bound) return;
  form.dataset.bound = '1';
  form.addEventListener('input', () => ensureCompetitionScheduleView().onInput(root));
  // "Fill 2-week default" only fills the inputs; the admin still presses Save.
  $id('dashCompScheduleFillDefault')?.addEventListener('click', () =>
    ensureCompetitionScheduleView().fillDefault(root)
  );
  $id('dashCompScheduleFillMonth')?.addEventListener('click', () =>
    ensureCompetitionScheduleView().fillDefault(root, Date.now(), 'month')
  );
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const view = ensureCompetitionScheduleView();
    setBohSignupsStatus(dashT('adminCompScheduleSaving'), 'info');
    try {
      await saveCompetitionSchedule(
        view.readValues(root),
        await window.getVtsAdminFirestoreContext()
      );
      view.markSaved();
      // The reload clears the status line, so confirm after it.
      await loadBohSignupsAdmin({ force: true });
      setBohSignupsStatus(dashT('adminCompScheduleSaved'), 'success');
    } catch (err) {
      setBohSignupsStatus(
        err?.name === 'CompetitionScheduleError'
          ? describeCompetitionScheduleError(err, (key, vars, fallback) => {
              const translated = dashT(key, vars || {});
              return translated === key ? fallback || key : translated;
            })
          : showCloudSyncFailure(err, 'Competition schedule save failed'),
        'error'
      );
    }
  });

  const start = $id('dashCompScheduleStartSeason');
  start?.addEventListener('click', async () => {
    start.disabled = true;
    setBohSignupsStatus(dashT('adminCompScheduleStartingSeason'), 'info');
    try {
      const next = buildCompetitionSeasonStart(
        state.bohSignupsSnapshot?.config || {},
        ensureBohSignupsView().readSeasonConfig(root)
      );
      await saveBohSignupSeasonConfig(next, await window.getVtsAdminFirestoreContext());
      // The reload clears the status line, so confirm after it.
      await loadBohSignupsAdmin({ force: true });
      setBohSignupsStatus(dashT('adminCompScheduleSeasonStarted'), 'success');
    } catch (err) {
      setBohSignupsStatus(
        err?.code === 'invalid_season_setting'
          ? dashT('adminBohSignupErrorInvalid')
          : showCloudSyncFailure(err, 'Season settings save failed'),
        'error'
      );
    } finally {
      start.disabled = false;
    }
  });
}

function renderBohMatchPanel() {
  bindBohMatchControls();
  renderBohMatchTeamPicker();
  renderBohMatchFixturePicker();
  renderBohMatchEntries();
  renderBohMatchResults();
  const dateInput = $id('dashBohMatchDate');
  if (dateInput && !dateInput.value) dateInput.value = new Date().toISOString().slice(0, 10);
  if (!state._bohMatchResultsLoaded) {
    state._bohMatchResultsLoaded = true;
    void loadBohMatchResultsForAdmin();
  }
}

function bindBohMatchControls() {
  const form = $id('dashBohMatchForm');
  if (!form || form.dataset.bound) return;
  form.dataset.bound = '1';
  renderBohMatchTeamPicker();
  renderBohMatchFixturePicker();

  const fileInput = $id('dashBohMatchFileInput');
  const uploadBtn = $id('dashBohMatchUploadBtn');
  const openPicker = () => {
    if (!fileInput) return;
    fileInput.value = '';
    fileInput.click();
  };
  uploadBtn?.addEventListener('click', (event) => {
    event.preventDefault();
    openPicker();
  });
  uploadBtn?.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    openPicker();
  });
  fileInput?.addEventListener('change', () => {
    const files = Array.from(fileInput.files || []);
    fileInput.value = '';
    if (files.length) void processBohMatchImages(files);
  });
  $id('dashBohMatchPasteBtn')?.addEventListener('click', showBohMatchPasteForm);
  $id('dashBohMatchClearBtn')?.addEventListener('click', () => {
    setBohMatchDraftEntries([]);
    setBohMatchStatus('');
  });

  $id('dashBohMatchCancelEditBtn')?.addEventListener('click', () => {
    resetBohMatchForm();
    setBohMatchStatus('');
  });
  $id('dashBohMatchSummaryBtn')?.addEventListener('click', toggleBohMatchSummary);
  // Picking a fixture fills the date; typing a date afterwards still wins.
  $id('dashBohMatchFixture')?.addEventListener('change', (event) => {
    const fixture = getBohMatchFixture(event.target.value);
    const dateInput = $id('dashBohMatchDate');
    if (fixture && dateInput) dateInput.value = fixture.date;
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = readBohMatchForm();
    // A result with no rows is legitimate: leaders miss the screenshots and
    // file the match with the final score and a note instead. Only a record
    // with nothing in it at all is refused.
    const hasSubstance =
      payload.entries.length ||
      payload.note.trim() ||
      Number(payload.teamScore) ||
      Number(payload.opponentScore);
    if (!hasSubstance) {
      setBohMatchStatus(dashT('adminBohMatchNothingToSave'), 'warn');
      return;
    }
    // Rating every player is the point of filing the result, so it is required
    // whenever there are rows to rate.
    const unrated = unratedBohMatchEntries(payload.entries);
    if (unrated.length) {
      setBohMatchStatus(
        dashT('adminBohMatchRatingRequired', {
          count: unrated.length,
          players: unrated
            .slice(0, 3)
            .map((entry) => entry.playerName)
            .join(', '),
        }),
        'warn'
      );
      $id('dashBohMatchEntries')
        ?.querySelector('.dash-boh-match-rating[data-missing] input')
        ?.focus();
      return;
    }
    const editing = Boolean(payload.id);
    const saveBtn = $id('dashBohMatchSaveBtn');
    if (saveBtn) saveBtn.disabled = true;
    try {
      setBohMatchStatus(dashT('adminBohMatchSaving'), 'info');
      if (state.cloudSyncConfigured === false) saveLocalBohMatchResult(payload);
      else await saveBohMatchResult(payload);
      resetBohMatchForm();
      await loadBohMatchResultsForAdmin();
      setBohMatchStatus(dashT(editing ? 'adminBohMatchUpdated' : 'adminBohMatchSaved'), 'success');
    } catch (err) {
      setBohMatchStatus(showCloudSyncFailure(err, 'BoH match result save failed'), 'error');
    } finally {
      if (saveBtn) saveBtn.disabled = false;
    }
  });
}

function contributionRewardExportLabel(tier) {
  return (
    {
      guild_master: dashT('adminContributionRewardGuildMaster'),
      core: dashT('adminContributionRewardCore'),
      power_house: dashT('adminContributionRewardPowerHouse'),
      members: dashT('adminContributionRewardMembers'),
      premium: dashT('adminContributionRewardPremium'),
      standard: dashT('adminContributionRewardStandard'),
      review: dashT('adminContributionRewardReview'),
      none: dashT('adminContributionRewardNone'),
    }[tier] || dashT('adminContributionRewardAuto')
  );
}

function buildAdminFullBackup() {
  const dashboard = attachAuxiliaryRecords(state.dashData);
  return {
    ...dashboard,
    schema: 'vts-admin-full-export-v1',
    workspace: ACTIVE_EDEN_WORKSPACE_ID,
    label: currentEdenWorkspaceView().label,
    coverage: BACKUP_COVERAGE,
    exportedAt: new Date().toISOString(),
    counts: buildAdminDatasetCounts(),
    dashboard,
    roster: {
      names: Array.isArray(state.rosterNames) ? state.rosterNames : [],
      snapshots: Array.isArray(state.rosterSnapshots) ? state.rosterSnapshots : [],
    },
    banners: Array.isArray(state.bannerRecords) ? state.bannerRecords : [],
    dutyRecords: Array.isArray(state.dutyRecords) ? state.dutyRecords : [],
    contributionRecords: Array.isArray(state.contributionRecords) ? state.contributionRecords : [],
    exGuildContributions: Array.isArray(state.exGuildContributions)
      ? state.exGuildContributions
      : [],
    playerRegistry: normalizePlayerRegistry(state.playerRegistry || readStoredPlayerRegistry()),
    conductAdjustments: Array.isArray(state.r5Adjustments) ? state.r5Adjustments : [],
    r5Season: state.r5Season || getDashboardR5SeasonKey(),
    alliances: Array.isArray(state.allianceList) ? state.allianceList : [],
    logs: listAdminLogEntries({ includeCleared: true, limit: 500 }),
  };
}

function buildAdminDebugBundle() {
  const weightedModel = buildWeightedContributionExportModel();
  return {
    ...buildAdminFullBackup(),
    schema: 'vts-admin-debug-export-v1',
    debug: {
      app: {
        userAgent: navigator.userAgent,
        language: getDashboardLang(),
        location: location.href,
      },
      cloud: {
        configured: state.cloudSyncConfigured === true,
        adminReady: state.cloudAdminReady === true,
        status: state.cloudSyncStatus || '',
        detail: state.cloudSyncStatusDetail || '',
      },
      filters: {
        searchQ: state.searchQ || '',
        attackSearchQ: state.attackSearchQ || '',
        timeFilter: state.timeFilter || '',
        structureFilterKey: state.structureFilterKey || '',
        sortCol: state.sortCol || '',
        sortDir: state.sortDir || '',
        leaderLimit: state.leaderLimit || '',
      },
      rendered: {
        attacks: Array.isArray(state._lastRenderedAttacks) ? state._lastRenderedAttacks : [],
        playerSummary: Array.isArray(state._lastRenderedPlayerSummary)
          ? state._lastRenderedPlayerSummary
          : [],
        adjustedPlayerSummary: Array.isArray(state._lastRenderedAdjustedPlayerSummary)
          ? state._lastRenderedAdjustedPlayerSummary
          : [],
        filterLabel: state._lastRenderedFilterLabel || '',
        timeLabel: state._lastRenderedTimeLabel || '',
      },
      derived: {
        weightedContribution: {
          recordLabel: getWeightedContributionRecordLabel(weightedModel.record),
          premiumCutoff: weightedModel.premiumCutoff,
          weights: weightedModel.weights,
          max: weightedModel.max,
          rows: weightedModel.rows,
        },
      },
      localStorage: readStorageSnapshot(),
    },
  };
}

function buildWeightedContributionCsvRows() {
  const model = buildWeightedContributionExportModel();
  return (model.rows || []).map((row) =>
    roundWeightedCsvRow({
      player: row.playerName,
      currentRank: row.currentRank ? `#${row.currentRank}` : '',
      currentReward: contributionRewardExportLabel(row.currentReward),
      contributionScore: row.contributionScore,
      demolition: row.totalDemolition,
      demolitionPoints: row.demolitionPoints,
      exGuildContribution: row.contributionExGuild || 0,
      shieldWalls: row.shieldWalls,
      pathers: row.pathers,
      banners: row.banners,
      conductBonus: row.conductBonus,
      dutyPoints: row.dutyPoints,
      conductPoints: row.conductPoints,
      weightedScore: row.weightedScore,
      finalRank: `#${row.finalRank}`,
      finalReward: contributionRewardExportLabel(row.finalReward),
      sourceName: row.sourceName,
      playerKey: row.playerKey,
    })
  );
}

function pickScoringSettingsForExport({
  includeDemolitionPoints,
  contributionWeight,
  formPointWeight,
}) {
  return { includeDemolitionPoints, contributionWeight, formPointWeight };
}

// Everything the dashboard holds for the all-data export, read from state.
// `loaded` marks the tab-loaded datasets the export could not include.
function collectAdminExportData() {
  const playerSummary = Array.isArray(state._lastRenderedPlayerSummary)
    ? state._lastRenderedPlayerSummary
    : Array.isArray(state.dashData?.players_summary)
      ? state.dashData.players_summary
      : [];
  const allianceView = allianceViewController?.getState?.() || null;
  let publicVoteResults = null;
  try {
    publicVoteResults = state.edenX1VoteSettings
      ? buildEdenX1PublicVoteResults(state.edenX1VoteSettings)
      : null;
  } catch (e) {
    publicVoteResults = null;
  }
  const votesLoaded =
    state._edenVotesLoaded === true ||
    (Array.isArray(state.edenX1Votes) && state.edenX1Votes.length > 0);
  return {
    attacks: Array.isArray(state.dashData?.attacks) ? state.dashData.attacks : [],
    playerSummary,
    rosterNames: state.rosterNames,
    rosterSnapshots: state.rosterSnapshots,
    bannerRecords: state.bannerRecords,
    dutyRecords: state.dutyRecords,
    contributionRecords: state.contributionRecords,
    exGuildContributions: state.exGuildContributions,
    r5Adjustments: state.r5Adjustments,
    allianceList: state.allianceList,
    weightedRows: buildWeightedContributionCsvRows(),
    playerRegistry: normalizePlayerRegistry(state.playerRegistry || readStoredPlayerRegistry()),
    conductSuggestions: state.conductSuggestions,
    // Read-only copy of the scoring settings for the export, not a scoring site.
    dutySettings: {
      weights: state.dutyPointWeights || {},
      ...pickScoringSettingsForExport(state),
    },
    rewardSettings: state.rewardSettings,
    voteSettings: state.edenX1VoteSettings,
    publicVoteResults,
    votes: state.edenX1Votes,
    voteHistory: state.edenX1VoteHistory,
    bohMatchResults: state.bohMatchResults,
    allianceViewRosters: allianceView?.rosters || null,
    r5Season: state.r5Season,
    competition: state.bohSignupsSnapshot,
    loaded: {
      conductSuggestions: state._conductSuggestionsLoaded === true,
      bohMatchResults: state._bohMatchResultsLoaded === true,
      votes: votesLoaded,
      allianceView: Boolean(allianceView),
      competition: Boolean(state.bohSignupsSnapshot),
    },
  };
}

async function exportData() {
  try {
    const db = await ensureCloudSyncReady();
    if (!db) throw new Error(dashT('adminCloudLocalCache'));
    const cloudSnapshot = await readEdenWorkspaceSnapshot(db, ACTIVE_EDEN_WORKSPACE_ID);
    downloadJson(
      { ...buildAdminFullBackup(), cloudSnapshot },
      `vts_admin_workspace_backup_${exportTimestampForFilename()}.json`
    );
  } catch (err) {
    showCloudSyncFailure(err, 'Backup could not read all cloud datasets');
  }
}

function exportAdminDebugJson() {
  downloadJson(
    buildAdminDebugBundle(),
    `vts_admin_debug_bundle_${exportTimestampForFilename()}.json`
  );
}

function exportWeightedContributionCsv() {
  const rows = buildWeightedContributionCsvRows();
  if (!rows.length) return;
  const columns = [
    ['Player', 'player'],
    ['Current rank', 'currentRank'],
    ['Current reward', 'currentReward'],
    ['Contribution score', 'contributionScore'],
    ['Demolition', 'demolition'],
    ['Demolition points (1/20)', 'demolitionPoints'],
    ['Ex-guild contribution', 'exGuildContribution'],
    ['#Shield Walls', 'shieldWalls'],
    ['#Pathers', 'pathers'],
    ['#Banners', 'banners'],
    ['Bonus Team Effort (R5)', 'conductBonus'],
    ['Duty points', 'dutyPoints'],
    ['Bonus Team Effort points', 'conductPoints'],
    ['Weighted score', 'weightedScore'],
    ['Final rank', 'finalRank'],
    ['Final reward', 'finalReward'],
    ['Source name', 'sourceName'],
    ['Player key', 'playerKey'],
  ];
  downloadCsv(
    rowsToCsv(columns, rows),
    `vts_weighted_contribution_${exportTimestampForFilename()}.csv`
  );
}

const ADMIN_EXPORT_DATASET_LABELS = {
  conduct_suggestion: 'conduct suggestions',
  boh_match_result: 'BoH match results',
  vote: 'votes',
  vote_history: 'vote history',
  public_vote_result: 'public vote results',
  alliance_view_member: 'Alliance View rosters',
  competition_config: 'Competition #13 settings',
  competition_schedule: 'Competition #13 schedule',
  competition_signup: 'Competition #13 signups',
};

// Suggestions and BoH results only load when their tab opens; load them now
// (same loaders, bounded) so the export does not silently skip them. Votes,
// Alliance View and Competition #12 stay as loaded, and the toast names them.
async function loadTabDatasetsForExport() {
  if (state.adminIsAdmin !== true) return;
  const tasks = [];
  if (!state._conductSuggestionsLoaded) {
    tasks.push(
      runDashboardCloudTaskWithTimeout(
        'Conduct suggestions export load',
        async () => {
          await loadConductSuggestionsForSeason();
          state._conductSuggestionsLoaded = true;
        },
        DASHBOARD_CLOUD_BOOT_TIMEOUT_MS,
        { optional: true }
      )
    );
  }
  if (!state._bohMatchResultsLoaded) {
    tasks.push(
      runDashboardCloudTaskWithTimeout(
        'BoH match results export load',
        async () => {
          await loadBohMatchResultsForAdmin();
          state._bohMatchResultsLoaded = true;
        },
        DASHBOARD_CLOUD_BOOT_TIMEOUT_MS,
        { optional: true }
      )
    );
  }
  await Promise.allSettled(tasks);
}

async function exportAdminAllDataCsv() {
  await loadTabDatasetsForExport();
  const data = collectAdminExportData();
  const rows = buildAdminAllDataRowsFromData(data, {
    displayGameTime,
    structureTarget: getDatasetStructureTarget,
    rosterDisplayName: readRosterDisplayName,
  });
  if (!rows.some((row) => row.dataset !== 'export_manifest')) return;
  downloadCsv(
    rowsToCsv(ADMIN_EXPORT_COLUMNS, rows),
    `vts_admin_all_data_${exportTimestampForFilename()}.csv`
  );
  const missing = describeAdminExportCoverage(data).map(
    (dataset) => ADMIN_EXPORT_DATASET_LABELS[dataset] || dataset
  );
  if (missing.length && typeof window.showToast === 'function') {
    window.showToast(
      `Not included (open its tab first to load it): ${[...new Set(missing)].join(', ')}`,
      'info',
      8000
    );
  }
}

function currentTopPerformersSubtitle() {
  const scope = state._lastRenderedFilterLabel || dashT('adminChartTop');
  const timeLabel =
    state._lastRenderedTimeLabel ||
    (state.timeFilter === 'daily'
      ? dashT('adminTimeTodayShort')
      : state.timeFilter === 'weekly'
        ? dashT('adminTimeWeekShort')
        : dashT('adminTimeAll'));
  return `${scope} \u00b7 ${timeLabel}`;
}

function exportToCsv() {
  if (!state.dashData?.players_summary && !state.dashData?.attacks?.length) return;
  const players = Array.isArray(state._lastRenderedPlayerSummary)
    ? state._lastRenderedPlayerSummary
    : state.dashData?.attacks?.length
      ? buildSerializablePlayerSummary(state.dashData.attacks)
      : state.dashData.players_summary;
  let csv = 'Rank,Member Name,Total Demolition,Hits,Avg per Hit\n';
  players.forEach((p, i) => {
    const safeName = p.name.replace(/"/g, '""');
    csv += `${i + 1},"${safeName}",${p.total_demolition},${p.participation_count},${Math.round(p.total_demolition / p.participation_count)}\n`;
  });
  downloadCsv(csv, 'vts_leaderboard.csv');
}

function loadHtml2Canvas() {
  const pageLoader = window.loadHtml2Canvas;
  if (typeof pageLoader === 'function' && pageLoader !== loadHtml2Canvas) return pageLoader();
  if (window._h2cPromise) return window._h2cPromise;
  window._h2cPromise = new Promise((resolve, reject) => {
    if (typeof window.html2canvas === 'function') {
      resolve(window.html2canvas);
      return;
    }
    const existing = document.querySelector('script[data-html2canvas-loader="true"]');
    const script = existing || document.createElement('script');
    script.dataset.html2canvasLoader = 'true';
    script.src = 'https://html2canvas.hertzen.com/dist/html2canvas.min.js';
    script.async = true;
    script.onload = () => {
      if (typeof window.html2canvas === 'function') resolve(window.html2canvas);
      else reject(new Error('html2canvas loaded without exposing window.html2canvas'));
    };
    script.onerror = () => reject(new Error('Could not load html2canvas.'));
    if (!existing) document.head.appendChild(script);
  });
  return window._h2cPromise;
}
if (typeof window.loadHtml2Canvas !== 'function') window.loadHtml2Canvas = loadHtml2Canvas;

async function exportToPng() {
  const html2canvas = await loadHtml2Canvas();
  const target = $id('dashApp')?.querySelector('.dash-container') || $id('dashApp');
  if (!target) return;
  html2canvas(target, { backgroundColor: '#0b0f19', scale: 2, allowTaint: false, useCORS: true })
    .then((c) => {
      const a = document.createElement('a');
      a.href = c.toDataURL('image/png');
      a.download = 'vts_dashboard.png';
      a.click();
    })
    .catch(() => {});
}
async function exportChartPng() {
  const chart = $id('dashChart');
  if (!chart) return;
  const html2canvas = await loadHtml2Canvas();

  const card = chart.closest('.dash-card');
  const clone = card.cloneNode(true);

  // Remove export buttons from clone
  const cloneBtns = clone.querySelectorAll('.dash-btn');
  cloneBtns.forEach((b) => b.remove());

  const subTitle = currentTopPerformersSubtitle();

  const titleH2 = clone.querySelector('h2.dash-card-title');
  if (titleH2) {
    titleH2.innerHTML = `<svg class="dash-export-title-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> <span class="dash-export-title-text">${esc(dashT('adminChartTop'))}</span>`;
    const subDiv = document.createElement('div');
    subDiv.className = 'dash-export-subtitle';
    subDiv.textContent = subTitle;
    titleH2.parentElement.appendChild(subDiv);
    titleH2.parentElement.style.flexDirection = 'column';
    titleH2.parentElement.style.alignItems = 'flex-start';
    titleH2.parentElement.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
    titleH2.parentElement.style.paddingBottom = '1rem';
    titleH2.parentElement.style.marginBottom = '1rem';
  }

  const cloneChart = clone.querySelector('.dash-chart');
  if (cloneChart) cloneChart.style.gap = '0.9rem';

  const items = clone.querySelectorAll('.dash-top-item');
  items.forEach((item) => {
    item.style.overflow = 'visible';
    item.style.borderRadius = '0';
    const bar = item.querySelector('.dash-top-bar');
    if (bar) {
      bar.style.borderRadius = '8px';
      bar.style.background = 'linear-gradient(90deg, rgba(59,130,246,0.1), rgba(59,130,246,0.3))';
    }
    const spans = item.querySelectorAll('span');
    spans.forEach((s) => (s.style.transform = 'translateY(1px)'));
  });

  clone.style.position = 'absolute';
  clone.style.top = '0px';
  clone.style.left = '-9999px';
  clone.style.width = Math.max(card.offsetWidth, 500) + 'px'; // Ensure sufficient width for export
  clone.style.background = '#0b0f19'; // Force explicit background on clone
  clone.style.border = '1px solid rgba(255,255,255,0.05)';

  // Append to the root so CSS applies!
  const root = $id('ocrDashboardRoot') || document.body;
  root.querySelectorAll('[data-ocr-export-clone="true"]').forEach((node) => node.remove());
  clone.dataset.ocrExportClone = 'true';
  root.appendChild(clone);

  html2canvas(clone, { backgroundColor: '#0b0f19', scale: 2 })
    .then((c) => {
      c.toBlob((blob) => {
        const file = new File([blob], 'vts_top_performers.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          // We have a share button now, maybe just download directly here unless explicitly sharing
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'vts_top_performers.png';
          a.click();
        } else {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'vts_top_performers.png';
          a.click();
        }
      });
    })
    .catch(() => {})
    .finally(() => {
      clone.remove();
    });
}
window.shareChartImage = async function () {
  const chart = $id('dashChart');
  if (!chart) return;
  const html2canvas = await loadHtml2Canvas();
  const card = chart.closest('.dash-card');
  const clone = card.cloneNode(true);
  const cloneBtns = clone.querySelectorAll('.dash-btn');
  cloneBtns.forEach((b) => b.remove());
  const subTitle = currentTopPerformersSubtitle();
  const titleH2 = clone.querySelector('h2.dash-card-title');
  if (titleH2) {
    titleH2.innerHTML = `<svg class="dash-export-title-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> <span class="dash-export-title-text">${esc(dashT('adminChartTop'))}</span>`;
    const subDiv = document.createElement('div');
    subDiv.className = 'dash-export-subtitle';
    subDiv.textContent = subTitle;
    titleH2.parentElement.appendChild(subDiv);
    titleH2.parentElement.style.flexDirection = 'column';
    titleH2.parentElement.style.alignItems = 'flex-start';
    titleH2.parentElement.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
    titleH2.parentElement.style.paddingBottom = '1rem';
    titleH2.parentElement.style.marginBottom = '1rem';
  }
  const cloneChart = clone.querySelector('.dash-chart');
  if (cloneChart) cloneChart.style.gap = '0.9rem';

  const items = clone.querySelectorAll('.dash-top-item');
  items.forEach((item) => {
    item.style.overflow = 'visible';
    item.style.borderRadius = '0';
    const bar = item.querySelector('.dash-top-bar');
    if (bar) {
      bar.style.borderRadius = '8px';
      bar.style.background = 'linear-gradient(90deg, rgba(59,130,246,0.1), rgba(59,130,246,0.3))';
    }
    const spans = item.querySelectorAll('span');
    spans.forEach((s) => (s.style.transform = 'translateY(1px)'));
  });
  clone.style.position = 'absolute';
  clone.style.top = '0px';
  clone.style.left = '-9999px';
  clone.style.width = card.offsetWidth + 'px';
  clone.style.background = '#0b0f19';
  clone.style.border = '1px solid rgba(255,255,255,0.05)';
  const root = $id('ocrDashboardRoot') || document.body;
  root.querySelectorAll('[data-ocr-export-clone="true"]').forEach((node) => node.remove());
  clone.dataset.ocrExportClone = 'true';
  root.appendChild(clone);
  html2canvas(clone, { backgroundColor: '#0b0f19', scale: 2 })
    .then((c) => {
      c.toBlob((blob) => {
        const file = new File([blob], 'vts_top_performers.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ title: dashT('adminChartTop'), files: [file] }).catch(() => {});
        } else {
          alert(dashT('adminShareUnsupported'));
        }
      });
    })
    .catch(() => {})
    .finally(() => {
      clone.remove();
    });
};
function exportAttackCsv() {
  if (!state.dashData?.attacks?.length) return;
  const attacks = Array.isArray(state._lastRenderedAttacks)
    ? state._lastRenderedAttacks
    : state.dashData.attacks;
  const lines = [
    csvLine([
      'Start Time (Game Time)',
      'End Time (Game Time)',
      'Structure',
      'Level',
      'Player Name',
      'Rank',
      'Demolition Value',
    ]),
  ];
  attacks.forEach((a) => {
    const date = displayGameTime(a.game_time);
    const target = getDatasetStructureTarget(a);
    attackPlayers(a).forEach((p) => {
      lines.push(
        csvLine([
          a.start_time || '',
          date,
          target.structure_name,
          target.structure_level,
          p?.name ?? '',
          p?.rank,
          p?.value,
        ])
      );
    });
  });
  downloadCsv(lines.join('\n'), 'vts_attack_details.csv');
}

function attackPlayers(attack) {
  return Array.isArray(attack?.players) ? attack.players : [];
}

function buildSerializablePlayerSummary(attacks) {
  return buildPlayerSummary(attacks).map((player) => {
    const uniqueCount = player.unique_structures_count ?? player.unique_structures?.size ?? 0;
    const { unique_structures, ...serializable } = player;
    return {
      ...serializable,
      unique_structures_count: uniqueCount,
    };
  });
}

function refreshDashboardPlayerSummary() {
  if (!state.dashData) return;
  state.dashData.players_summary = buildSerializablePlayerSummary(state.dashData.attacks || []);
}

function downloadCsv(csv, filename) {
  // Admin exports are the alliance's own data: the footer names the tool and
  // the time only, each line one quoted cell so no comma spills a column.
  const branded = withCsvFooter(csv, csvFooterCellLines(getExportBranding()));
  const blob = new Blob([`\uFEFF${branded}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    link.remove();
  }, 0);
}

function safeCsvFilename(name) {
  return (
    String(name || 'player')
      .normalize('NFKD')
      .replace(/[^\p{L}\p{N}]+/gu, '_')
      .replace(/^_+|_+$/g, '') || 'player'
  );
}

function exportDebugCsv() {
  if (!state.dashData?.attacks?.length) return;
  const csv = buildAttackDebugCsv(state.dashData.attacks, {
    displayGameTime,
    structureTarget: getDatasetStructureTarget,
    groupedName: (player, players) => resolvePlayerNameForAttack(player, players) || '',
    // The leaderboard's own aggregation name (buildPlayerSummary).
    scoredAs: (player, players) => canonicalAggregationName(player, players),
  });
  downloadCsv(csv, `vts_debug_export_${new Date().getTime()}.csv`);
}

// Banner/Pather duty-record debug export. Shows Raw -> Cleaned -> Grouped, and
// "Scored As": the names the weighted score actually credits for the row.
function exportDutyDebugCsv() {
  const records = Array.isArray(state.dutyRecords) ? state.dutyRecords : [];
  if (!records.length) return;
  const csv = buildDutyDebugCsv(records, {
    cleanName: cleanDutyRawName,
    resolveName: resolveDutyPlayerName,
    operatorNote: getDutyOperatorNote,
    scoredAs: dutyEntryScoredNames,
    accountLink: dutyEntryAccountLink,
  });
  downloadCsv(csv, `vts_duty_debug_export_${new Date().getTime()}.csv`);
}
function importData(file) {
  const r = new FileReader();
  r.onload = async (e) => {
    try {
      const imp = JSON.parse(e.target.result);
      if (
        imp.schema === 'vts-admin-full-export-v1' ||
        imp.schema === 'vts-eden-workspace-snapshot-v1'
      ) {
        if (!(await refreshSuperAdminSurfaces()))
          throw new Error('Super Admin access is required to restore a workspace.');
        switchDashSubtab('seasonLifecycle');
        await refreshEdenSeasonLifecyclePanel();
        await dryRunEdenSnapshotRecall(file);
        return;
      }
      if (blockEdenArchiveWrite('import attacks')) return;
      if (!imp.attacks) throw 'Invalid';
      const m = {};
      (state.dashData?.attacks || []).forEach((a) => (m[a.id] = a));
      (imp.attacks || []).forEach((a) => (m[a.id] = a));
      const sorted = Object.values(m).sort((a, b) => b.game_time.localeCompare(a.game_time));
      saveData({
        last_updated: fmtDate(new Date()),
        total_attacks: sorted.length,
        attacks: sorted,
        players_summary: buildSerializablePlayerSummary(sorted),
      });
      render();
      logDashboardEvent('adminLogImportSuccessful', 'success', {}, { source: 'import' });
    } catch (err) {
      alert(err?.message || dashT('adminImportFailed'));
    }
  };
  r.readAsText(file);
}

// --- Render ---

// Vote copy is written once for "Eden X1"; the panel belongs to whichever
// workspace is active, so its season name follows that workspace.
function applyEdenSeasonCopy(root = document) {
  const label = ACTIVE_EDEN_WORKSPACE?.label || '';
  if (!label) return;
  root.querySelectorAll?.('[data-eden-season-copy]').forEach((element) => {
    element.textContent = String(element.textContent || '').replace(/Eden[ -]?X\d+/g, label);
  });
}

function scheduleAdminLanguageRefresh() {
  const token = (state._adminLanguageRefreshToken || 0) + 1;
  state._adminLanguageRefreshToken = token;
  applyEdenSeasonCopy();
  refreshRosterSnapshotLabel();
  renderCloudSyncStatus();
  renderAdminActivityTerminal();
  setAdminLogSyncStatus(adminLogSyncState);
  allianceViewController?.refreshLanguage?.(dashT);
  requestAnimationFrame(() => {
    if (state._adminLanguageRefreshToken !== token) return;
    renderDashboardSubtab();
  });
}

export async function bootOcrDashboard() {
  if (state._booted) return;
  state._booted = true;
  bindAdminEditGuard();
  loadRoster();
  if (!state._adminLanguageRefreshBound) {
    state._adminLanguageRefreshBound = true;
    window.addEventListener('vts:admin-language-change', scheduleAdminLanguageRefresh);
  }
  // No admin password form to bind any more: access follows the site account,
  // and the auth listener opens the dashboard as soon as it sees a signed-in
  // account carrying the admin claim.
  $id('dashSignOutBtn')?.addEventListener('click', doSignOut);
  applyEdenSeasonCopy();
  bindSubtabNavigation();
  bindAdminCommandCenter();
  bindEdenWorkspaceStrip();
  bindConductControls();
  bindExGuildControls();
  loadRosterSnapshots();
  loadBannerRecords();
  loadDutyRecords();
  loadContributionRecords();
  loadExGuildContributions();
  loadPlayerRegistry();
  loadAllianceList();
  loadRosterAuth();
  mountStructureUploadPanel();
  // Keep log panel always visible
  const logArea = $id('dashLogArea');
  if (logArea) logArea.classList.remove('hidden');
  restoreLogs();
  bindAdminLogControls();
  bindSubtabNavigation();
  bindConductControls();
  $id('dashRefreshBtn').onclick = async () => {
    if (!prepareForManualDashboardRefresh()) return;
    setRefreshBusy(true);
    try {
      await Promise.allSettled([
        loadData({ preferCloudFirst: state.adminIsAdmin === true }),
        state.adminIsAdmin === true
          ? runDashboardCloudTaskWithTimeout(
              'Bonus team effort points cloud load',
              loadConductAdjustmentsForSeason,
              DASHBOARD_CLOUD_BOOT_TIMEOUT_MS,
              { optional: true }
            )
          : loadConductAdjustmentsForSeason(),
        state.adminIsAdmin === true
          ? runDashboardCloudTaskWithTimeout(
              'Roster snapshot cloud load',
              loadRosterSnapshotsFromFirestore,
              DASHBOARD_CLOUD_BOOT_TIMEOUT_MS,
              { optional: true }
            )
          : Promise.resolve(null),
      ]);
      if (state.adminIsAdmin === true) {
        await runDashboardCloudTaskWithTimeout(
          'Queued cloud sync',
          flushDashboardCloudRetryQueue,
          Math.min(DASHBOARD_CLOUD_BOOT_TIMEOUT_MS, DASHBOARD_CLOUD_WRITE_TIMEOUT_MS)
        );
      }
      // Let the busy state paint before the heavy synchronous dashboard
      // render; without this the page appears frozen with no feedback.
      await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
      render();
    } catch (e) {
      console.error('Refresh failed:', e);
    } finally {
      setRefreshBusy(false);
    }
  };
  logDashboardEvent('adminLogDashboardLoaded', 'info', {}, { source: 'system' });
  const initializeAdminSession = async () => {
    if (isLocalAdminTestBypass()) {
      state.adminUser = { uid: 'local-test-admin' };
      state.adminIsAdmin = false;
      try {
        await openAdminDashboardAfterAuth({ preferCloudFirst: false });
      } catch (e) {
        console.error('Local admin test dashboard load failed during boot', e);
      }
      return;
    }

    showConnecting(dashT('adminConnectingInit'));
    try {
      const configured = await ensureDashboardCloudInitialized();
      if (configured) {
        const { onUserChanged, getCurrentUser, isAdminAuthUser, waitForAuthReady } =
          await loadFirebaseApi();
        await waitForAuthReady();
        if (!state._adminAuthUnsub) {
          state._adminAuthUnsub = onUserChanged(async (user) => {
            // An explicit sign-out is in progress: never try to restore the
            // session or reopen the dashboard (that caused the auto re-login).
            if (state._signingOut) {
              state.adminUser = null;
              state.adminIsAdmin = false;
              showLogin();
              return;
            }
            if (!user) {
              const restoredUser = await waitForAdminAuthUser(1500);
              if (restoredUser && !state._signingOut) {
                state.adminUser = restoredUser;
                state.adminIsAdmin = true;
                await openAdminDashboardAfterAuth({ preferCloudFirst: true });
                return;
              }
              state.adminUser = null;
              state.adminIsAdmin = false;
              showLogin();
              return;
            }
            try {
              const wasAdmin = state.adminIsAdmin === true;
              const candidateIsAdmin = await isAdminAuthUser(user, { forceRefresh: true });
              if (!candidateIsAdmin) {
                const restoredUser = wasAdmin ? await waitForAdminAuthUser(1500) : null;
                if (restoredUser) {
                  state.adminUser = restoredUser;
                  state.adminIsAdmin = true;
                  await openAdminDashboardAfterAuth({ preferCloudFirst: true });
                  return;
                }
                showLogin({ signedIn: true });
                return;
              }
              state.adminUser = user;
              state.adminIsAdmin = true;
              await openAdminDashboardAfterAuth({ preferCloudFirst: true });
            } catch (e) {
              console.error('Admin auth listener failed', e);
              state.adminUser = null;
              state.adminIsAdmin = false;
              setLoginError(describeAdminAuthError(e));
              showLogin();
            }
          });
        }
        const restoredUser = await waitForAdminAuthUser(1500);
        const currentUser = restoredUser || getCurrentUser();
        if (currentUser && (await isAdminAuthUser(currentUser, { forceRefresh: true }))) {
          state.adminUser = currentUser;
          state.adminIsAdmin = true;
          await openAdminDashboardAfterAuth({ preferCloudFirst: true });
        } else {
          // Signed in without the claim, or signed out entirely — showLogin
          // picks which of the two the gate should explain.
          showLogin({ signedIn: Boolean(currentUser) });
        }
      } else {
        setLoginError(dashT('adminLoginFirebaseUnavailable'));
        // setLoginError writes into #dashLoginErr, which lives inside the hidden login
        // card. Without swapping to it the admin watched "Initializing secure session..."
        // for the full watchdog interval before the error became visible.
        showLogin();
      }
    } catch (e) {
      console.error('Admin auth boot failed', e);
      // A stale asset graph looks like an auth failure here: the auth module
      // itself failed to import. Recovery reloads once and returns, so do not
      // paint a misleading credential error over it.
      if (await recoverFromStaleAssetGraph(e)) return;
      setLoginError(describeAdminAuthError(e));
      showLogin();
    }
  };
  const rosterBtn = $id('dashRosterBtn');
  if (rosterBtn) rosterBtn.onclick = showRosterModal;
  const expBtn = $id('dashRosterExportBtn');
  if (expBtn) expBtn.onclick = exportRosterCSV;
  bindSubtabNavigation();
  bindConductControls();

  // Roster: manual snapshot button with dynamic day name
  const newSnapBtn = $id('dashRosterSnapshotBtn');
  if (newSnapBtn) {
    refreshRosterSnapshotLabel();
    newSnapBtn.onclick = () => {
      const prevText = state.rosterSnapshots.length
        ? state.rosterSnapshots[state.rosterSnapshots.length - 1].members.join('\n')
        : '';
      const input = prompt(dashT('adminRosterPastePrompt'), prevText);
      if (input !== null && input.trim()) takeRosterSnapshot(input);
    };
  }

  // ── API status watcher ──────────────────────────────────
  let ocrReady = false;
  let lastLoggedOcrStatusKey = '';
  function summarizeOcrStatusReason(reason) {
    const text = String(reason || '').trim();
    if (!text) return dashT('adminOcrConfigureWorker');
    if (
      /VITE_RECAPTCHA_SITE_KEY|site key is missing|recaptcha enterprise site key is missing/i.test(
        text
      )
    )
      return dashT('adminOcrUnavailable');
    if (/debug token/i.test(text)) return dashT('adminOcrUnavailable');
    if (/app ?check|appcheck|recaptcha/i.test(text)) return dashT('adminOcrUnavailable');
    if (/origin not allowed|allowed_origins|not currently allowed/i.test(text))
      return dashT('adminOcrOriginBlockedError', { origin: window.location.origin });
    if (/deepseek_api_key/i.test(text)) return dashT('adminOcrConfigureWorker');
    if (/worker status\s+40[13]|unauthorized|forbidden/i.test(text))
      return dashT('adminOcrWorkerPermissionError');
    return text.length > 64 ? `${text.slice(0, 61)}...` : text;
  }

  function currentOcrStatusReason() {
    const statusEl =
      $id('dashOcrServiceStatus') || $id('dashApiUploadStatus') || $id('dashRosterApiStatus');
    return (
      statusEl?.dataset?.errorDetail ||
      statusEl?.getAttribute?.('aria-label') ||
      dashT('adminOcrConfigureWorker')
    );
  }

  function setInlineStatus(id, message, type = 'error') {
    const el = $id(id);
    if (!el) return;
    el.className = `dash-upload-status ${type}`;
    el.textContent = message;
    el.classList.remove('hidden');
  }

  function clearInlineStatus(id) {
    const el = $id(id);
    if (!el) return;
    el.classList.add('hidden');
    el.textContent = '';
  }

  function showOcrBlockedFeedback(options = {}) {
    const reason = currentOcrStatusReason();
    const summary = summarizeOcrStatusReason(reason);
    const detail = summary && summary !== reason ? `${summary}: ${reason}` : summary;
    const message = `${dashT('adminOcrUnavailable')} - ${detail}`;
    if (options.statusId) setInlineStatus(options.statusId, message, 'error');
    if (typeof window.showToast === 'function') {
      window.showToast(`${dashT('adminOcrUnavailable')}: ${summary}`, 'error', 5000);
    }
  }

  async function updateApiStatus(options = {}) {
    const result = await checkOcrService(options);
    ocrReady = result.configured === true;
    const els = [
      {
        id: 'dashRosterApiStatus',
        zone: 'dashRosterUploadZone',
        drop: 'dashRosterDropZone',
        input: 'dashRosterFileInput',
      },
      {
        id: 'dashApiUploadStatus',
        zone: 'dashUploadZone',
        drop: 'dashDropZone',
        input: 'dashFileInput',
      },
      { id: 'dashOcrServiceStatus' },
    ];
    els.forEach(({ id, zone, drop, input }) => {
      const statusEl = $id(id);
      const dropEl = $id(drop);
      const inputEl = $id(input);
      if (!statusEl) return;
      if (ocrReady) {
        statusEl.className = 'dash-roster-api-status dash-api-ok';
        statusEl.removeAttribute('title');
        statusEl.setAttribute('aria-label', dashT('adminOcrServiceReady'));
        delete statusEl.dataset.errorDetail;
        statusEl.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7" /></svg> ${esc(dashT('adminOcrServiceReady'))}`;
        if (dropEl) {
          dropEl.style.opacity = '1';
          dropEl.style.pointerEvents = '';
        }
        if (inputEl) inputEl.disabled = false;
      } else {
        statusEl.className = 'dash-roster-api-status dash-api-missing';
        const reason = result.error || dashT('adminOcrConfigureWorker');
        statusEl.removeAttribute('title');
        statusEl.setAttribute('aria-label', `${dashT('adminOcrUnavailable')}: ${reason}`);
        statusEl.dataset.errorDetail = reason;
        statusEl.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> <b>${esc(dashT('adminOcrUnavailable'))}</b><span class="dash-api-reason">${esc(summarizeOcrStatusReason(reason))}</span>`;
        if (dropEl) {
          dropEl.style.opacity = '0.5';
          dropEl.style.pointerEvents = 'none';
        }
        if (inputEl) inputEl.disabled = true;
      }
    });
    const reason = result.error || dashT('adminOcrConfigureWorker');
    const statusKey = ocrReady ? 'ready' : `unavailable:${reason}`;
    if (options.forceLog === true || statusKey !== lastLoggedOcrStatusKey) {
      lastLoggedOcrStatusKey = statusKey;
      if (ocrReady) {
        logDashboardEvent('adminOcrServiceReady', 'success', {}, { source: 'ocr' });
      } else {
        logDashboardEvent(
          'adminOcrUnavailable',
          'warn',
          {},
          {
            source: 'ocr',
            localOnly: true,
          }
        );
      }
    }
    return ocrReady;
  }
  function canUseOcr(options = {}) {
    if (ocrReady) return true;
    showOcrBlockedFeedback(options);
    updateApiStatus({ forceLog: true, verifyAppCheckToken: true }).then((ready) => {
      if (!ready) showOcrBlockedFeedback(options);
    });
    return false;
  }

  function bindExGuildControls() {
    const exGuildPasteBtn = $id('dashExGuildPasteBtn');
    const exGuildUploadBtn = $id('dashExGuildUploadBtn');
    const exGuildInput = $id('dashExGuildFileInput');
    if (exGuildPasteBtn) exGuildPasteBtn.onclick = showExGuildPasteForm;
    if (exGuildUploadBtn && exGuildInput) {
      exGuildUploadBtn.onclick = () => {
        if (!canUseOcr({ statusId: 'dashContributionStatus' })) return;
        exGuildInput.value = '';
        exGuildInput.click();
      };
      exGuildUploadBtn.onkeydown = (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        if (!canUseOcr({ statusId: 'dashContributionStatus' })) return;
        exGuildInput.value = '';
        exGuildInput.click();
      };
      exGuildInput.onchange = () => {
        const files = Array.from(exGuildInput.files || []);
        exGuildInput.value = '';
        if (files.length) processContributionImages(files, 'exguild');
      };
    }
  }

  // OCR readiness is checked after the interactive dashboard/session is ready
  // so App Check and the Worker probe cannot compete with initial controls.
  const apiSaveBtn = $id('dashSaveApiBtn');
  if (apiSaveBtn)
    apiSaveBtn.addEventListener('click', () =>
      updateApiStatus({ verifyAppCheckToken: true, forceLog: true })
    );

  // Roster: image upload
  $id('dashRosterUploadZone');
  const rosterDrop = $id('dashRosterDropZone');
  const rosterInput = $id('dashRosterFileInput');
  if (rosterDrop && rosterInput) {
    rosterDrop.onclick = () => {
      if (!canUseOcr()) return;
      rosterInput.value = '';
      rosterInput.click();
    };
    rosterDrop.ondragover = (e) => {
      e.preventDefault();
      rosterDrop.classList.add('dragover');
    };
    rosterDrop.ondragleave = () => rosterDrop.classList.remove('dragover');
    rosterDrop.ondrop = (e) => {
      e.preventDefault();
      rosterDrop.classList.remove('dragover');
      if (!canUseOcr()) return;
      if (e.dataTransfer.files.length) processRosterImages(e.dataTransfer.files);
    };
    rosterInput.onchange = () => {
      const files = Array.from(rosterInput.files || []);
      rosterInput.value = '';
      if (files.length) processRosterImages(files);
    };
    rosterInput.oninput = rosterInput.onchange;
  }

  const newBannerBtn = $id('dashBannerAddBtn');
  if (newBannerBtn) newBannerBtn.onclick = () => showBannerForm();
  function bindDutyUpload(type, pasteBtnId, uploadBtnId, dropId, inputId) {
    const pasteBtn = $id(pasteBtnId);
    const uploadBtn = uploadBtnId ? $id(uploadBtnId) : null;
    const drop = dropId ? $id(dropId) : null;
    const input = inputId ? $id(inputId) : null;
    if (pasteBtn) pasteBtn.onclick = () => showDutyPasteForm(type);
    const openDutyImagePicker = () => {
      if (!input) return;
      if (!canUseOcr()) return;
      input.value = '';
      input.click();
    };
    if (uploadBtn && input) uploadBtn.onclick = openDutyImagePicker;
    if (drop && input) {
      drop.onclick = (event) => {
        if (event.target?.tagName === 'INPUT') return;
        openDutyImagePicker();
      };
      drop.onkeydown = (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        openDutyImagePicker();
      };
      drop.ondragover = (event) => {
        event.preventDefault();
        drop.classList.add('dragover');
      };
      drop.ondragleave = () => drop.classList.remove('dragover');
      drop.ondrop = (event) => {
        event.preventDefault();
        drop.classList.remove('dragover');
        if (!canUseOcr()) return;
        if (event.dataTransfer.files.length) processDutyImages(type, event.dataTransfer.files);
      };
      input.onchange = () => {
        const files = Array.from(input.files || []);
        input.value = '';
        if (files.length) processDutyImages(type, files);
      };
      input.oninput = input.onchange;
    }
  }
  bindDutyUpload(
    'banner',
    'dashBannerListPasteBtn',
    'dashBannerListUploadBtn',
    'dashBannerListDropZone',
    'dashBannerListFileInput'
  );
  bindDutyUpload(
    'pather',
    'dashPatherListPasteBtn',
    'dashPatherListUploadBtn',
    'dashPatherListDropZone',
    'dashPatherListFileInput'
  );
  bindDutyUpload(
    'shield_wall',
    'dashShieldWallPasteBtn',
    'dashShieldWallUploadBtn',
    'dashShieldWallDropZone',
    'dashShieldWallFileInput'
  );
  const contributionPasteBtn = $id('dashContributionPasteBtn');
  const contributionUploadBtn = $id('dashContributionUploadBtn');
  const contributionExportBtn = $id('dashContributionExportBtn');
  const contributionDrop = $id('dashContributionDropZone');
  const contributionInput = $id('dashContributionFileInput');
  let contributionPickerPending = false;
  let contributionSelectionHandledAt = 0;
  let contributionNoSelectionTimer = 0;
  function clearContributionNoSelectionTimer() {
    if (!contributionNoSelectionTimer) return;
    window.clearTimeout(contributionNoSelectionTimer);
    contributionNoSelectionTimer = 0;
  }
  function showContributionNoSelectionStatus() {
    contributionNoSelectionTimer = 0;
    if (!contributionPickerPending) return;
    const files = Array.from(contributionInput?.files || []);
    if (files.length) {
      contributionPickerPending = false;
      contributionInput.value = '';
      clearInlineStatus('dashContributionStatus');
      processContributionImages(files);
      return;
    }
    contributionPickerPending = false;
    setInlineStatus(
      'dashContributionStatus',
      dashT('adminContributionNoImageSelectedStatus'),
      'warn'
    );
    logDashboardEvent('adminContributionNoImageSelectedStatus', 'warn', {}, { source: 'ocr' });
  }
  function scheduleContributionNoSelectionStatus() {
    clearContributionNoSelectionTimer();
    contributionNoSelectionTimer = window.setTimeout(showContributionNoSelectionStatus, 1500);
  }
  function startContributionImagePicker(event, options = {}) {
    if (!canUseOcr({ statusId: 'dashContributionStatus' })) {
      event?.preventDefault?.();
      contributionPickerPending = false;
      return false;
    }
    clearContributionNoSelectionTimer();
    contributionPickerPending = true;
    contributionInput.value = '';
    setInlineStatus(
      'dashContributionStatus',
      dashT('adminContributionOpeningPickerStatus'),
      'info'
    );
    logDashboardEvent('adminContributionOpeningPickerStatus', 'info', {}, { source: 'ocr' });
    if (options.programmatic === true) contributionInput.click();
    return true;
  }
  if (contributionPasteBtn) contributionPasteBtn.onclick = showContributionPasteForm;
  if (contributionExportBtn) contributionExportBtn.onclick = () => exportContributionRecords();
  if (contributionUploadBtn && contributionInput) {
    contributionUploadBtn.onclick = (event) => {
      const isNativeLabelTrigger = contributionUploadBtn.tagName === 'LABEL';
      startContributionImagePicker(event, { programmatic: !isNativeLabelTrigger });
    };
    contributionUploadBtn.onkeydown = (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      startContributionImagePicker(event, { programmatic: true });
    };
  }
  if (contributionDrop && contributionInput) {
    contributionDrop.onclick = (event) => {
      if (event.target?.tagName === 'INPUT') return;
      startContributionImagePicker(event, { programmatic: true });
    };
    contributionDrop.onkeydown = (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      startContributionImagePicker(event, { programmatic: true });
    };
    contributionDrop.ondragover = (event) => {
      event.preventDefault();
      contributionDrop.classList.add('dragover');
    };
    contributionDrop.ondragleave = () => contributionDrop.classList.remove('dragover');
    contributionDrop.ondrop = (event) => {
      event.preventDefault();
      contributionDrop.classList.remove('dragover');
      if (!canUseOcr({ statusId: 'dashContributionStatus' })) return;
      clearInlineStatus('dashContributionStatus');
      if (event.dataTransfer.files.length) processContributionImages(event.dataTransfer.files);
    };
    function handleContributionFileSelection(event) {
      const files = Array.from(contributionInput.files || []);
      if (!files.length && event?.type === 'input') return;
      const now = Date.now();
      if (!files.length && now - contributionSelectionHandledAt < 1000) return;
      contributionSelectionHandledAt = now;
      if (files.length) {
        clearContributionNoSelectionTimer();
        contributionPickerPending = false;
        contributionInput.value = '';
        clearInlineStatus('dashContributionStatus');
        processContributionImages(files);
      } else {
        scheduleContributionNoSelectionStatus();
      }
    }
    contributionInput.onchange = handleContributionFileSelection;
    contributionInput.oninput = handleContributionFileSelection;
    contributionInput.oncancel = () => {
      if (!contributionPickerPending) return;
      scheduleContributionNoSelectionStatus();
    };
  }
  bindEdenX1VoteAdminControls();
  $id('dashExportMenuBtn').onclick = (e) => {
    e.stopPropagation();
    $id('dashExportMenu').classList.toggle('active');
  };
  window.addEventListener('click', () => $id('dashExportMenu').classList.remove('active'));

  $id('dashExpCsv').onclick = exportToCsv;
  $id('dashExpAttackCsv').onclick = exportAttackCsv;
  const dashExpDebug = $id('dashExpDebugCsv');
  if (dashExpDebug) dashExpDebug.onclick = exportDebugCsv;
  const dashExpDutyDebug = $id('dashExpDutyDebugCsv');
  if (dashExpDutyDebug) dashExpDutyDebug.onclick = exportDutyDebugCsv;
  const dashExpWeighted = $id('dashExpWeightedCsv');
  if (dashExpWeighted) dashExpWeighted.onclick = exportWeightedContributionCsv;
  const dashExpAllData = $id('dashExpAllDataCsv');
  if (dashExpAllData) dashExpAllData.onclick = exportAdminAllDataCsv;
  $id('dashExpPdf').onclick = () => window.print();
  $id('dashExpPng').onclick = exportToPng;
  // Duty list PNGs: the Export menu entries and each duty list's Share PNG.
  document.querySelectorAll('[data-duty-export-png]').forEach((button) => {
    button.onclick = () => {
      $id('dashExportMenu')?.classList.remove('active');
      openDutyListExport(button.dataset.dutyExportPng);
    };
  });
  $id('dashExpJson').onclick = exportData;
  const dashExpDebugJson = $id('dashExpDebugJson');
  if (dashExpDebugJson) dashExpDebugJson.onclick = exportAdminDebugJson;
  const chartBtn = $id('dashExportChartBtn');
  if (chartBtn) chartBtn.onclick = exportChartPng;
  const shareBtn = $id('dashShareChartBtn');
  if (shareBtn) shareBtn.onclick = window.shareChartImage;
  $id('dashImportBtn').onclick = () => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.json';
    inp.onchange = () => {
      if (inp.files.length) importData(inp.files[0]);
    };
    inp.click();
  };

  try {
    localStorage.removeItem('qwen_api_key');
  } catch (e) {}

  $id('dashClearDataBtn').onclick = async () => {
    if (!(await refreshSuperAdminSurfaces())) return;
    if (blockEdenArchiveWrite('clear season data')) return;
    if (!window.confirm('Clear the working data for this season? Download a backup first.')) return;
    if (!(await exportActiveEdenWorkspaceSnapshot())) return;
    clearData();
  };

  $id('dashModalClose').onclick = closeModal;
  $id('dashSearch').oninput = (e) => {
    state.searchQ = e.target.value;
    scheduleDashboardRender();
  };
  $id('dashLeaderFilter').onchange = () => {
    state.structureFilterKey = '';
    state.leaderLimit = 20;
    render();
  };
  const tFilter = $id('dashTimeFilter');
  if (tFilter)
    tFilter.onchange = () => {
      state.timeFilter = tFilter.value || 'all';
      state.structureFilterKey = '';
      state.leaderLimit = 20;
      const leaderFilter = $id('dashLeaderFilter');
      if (leaderFilter) leaderFilter.value = '';
      render();
    };
  if (tFilter) state.timeFilter = tFilter.value || state.timeFilter || 'all';
  $id('dashAttackSearch').oninput = (e) => {
    state.attackSearchQ = e.target.value;
    scheduleDashboardRender();
  };
  $id('ocrDashboardRoot')?.addEventListener('click', (event) => {
    const th = event.target.closest('th[data-sort]');
    if (!th) return;
    const c = th.dataset.sort;
    state.sortDir = state.sortCol === c ? (state.sortDir === 'desc' ? 'asc' : 'desc') : 'desc';
    state.sortCol = c;
    state.leaderLimit = 20;
    render();
  });
  state.leaderPageSize = window.matchMedia?.('(min-width: 1200px)').matches ? 40 : 20;

  const zone = $id('dashUploadZone'),
    drop = $id('dashDropZone'),
    inp = $id('dashFileInput');
  zone.classList.remove('hidden'); // Restore old visibility
  $id('dashUploadBtn').onclick = () => switchDashSubtab('uploadStructures');
  const cancelBtn = $id('dashCancelOcrBtn');
  if (cancelBtn) {
    cancelBtn.onclick = () => {
      state._ocrCancelRequested = true;
      state._ocrAbortController?.abort?.();
      logDashboardEvent('adminLogOcrCancelling', 'warn', {}, { source: 'ocr' });
    };
  }
  const openStructureImagePicker = () => {
    if (!canUseOcr()) return;
    inp.value = '';
    inp.click();
  };
  drop.onclick = openStructureImagePicker;
  drop.onkeydown = (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    openStructureImagePicker();
  };
  drop.ondragover = (e) => {
    e.preventDefault();
    drop.classList.add('dragover');
  };
  drop.ondragleave = () => drop.classList.remove('dragover');
  drop.ondrop = (e) => {
    e.preventDefault();
    drop.classList.remove('dragover');
    if (!canUseOcr()) return;
    if (e.dataTransfer.files.length) processFiles(e.dataTransfer.files);
  };
  inp.onchange = () => {
    const files = Array.from(inp.files || []);
    inp.value = '';
    if (files.length) processFiles(files);
  };
  inp.oninput = inp.onchange;

  // Bind every control before auth/cache restoration can reveal the app. Hidden
  // feature tabs render on first activation through renderDashboardSubtab().
  await initializeAdminSession();
  if (state.adminIsAdmin === true) {
    void loadEdenSeasonRegistry()
      .then((view) => {
        edenSeasonRegistryView = view;
        refreshEdenWorkspaceStrip();
      })
      .catch(() => {});
  }
  bindAdminCommandCenter();
  if (state.adminIsAdmin === true) await refreshSuperAdminSurfaces();
  const requestedTool = new URL(window.location.href).searchParams.get('tool');
  if (
    requestedTool &&
    document.querySelector(`#ocrDashboardRoot [data-subtab="${CSS.escape(requestedTool)}"]`)
  )
    switchDashSubtab(requestedTool);
  void updateApiStatus();
}

window.deleteAttack = async function (attId) {
  if (state.adminIsAdmin !== true || blockEdenArchiveWrite('delete attack')) return;
  if (!window.confirm('Delete this attack?')) return;
  if (!attId || !state._booted || !state.dashData) return;
  const removed = state.dashData.attacks.find((attack) => attack.id === attId);
  if (!removed) return;
  const result = await saveDashboardAttackMutation({
    type: 'delete',
    attackId: attId,
    expectedFingerprint: dashboardAttackFingerprint(removed),
  });
  if (!result.ok) return;
  render();
  closeModal();
  if (result.applied) logDashboardEvent('adminLogAttackDeleted', 'warn');
  else logDashboardEvent('adminLogAttackAlreadyDeleted', 'warn');
};

window.markAttackComplete = async function (attId) {
  if (!attId || !state._booted || !state.dashData) return;
  const att = state.dashData.attacks.find((a) => a.id === attId);
  if (!att) return;
  att.data_complete_override = true;
  att.data_complete_override_at = new Date().toISOString();
  delete att._validation;
  await saveData(state.dashData);
  render();
  window._overlayStack = Math.max(0, (window._overlayStack || 1) - 1);
  showModal('attack', att);
  logDashboardEvent('adminLogAttackMarkedComplete', 'warn');
};

window.editAttack = async function (attId) {
  if (!attId || !state._booted || !state.dashData) return;
  const att = state.dashData.attacks.find((a) => a.id === attId);
  if (!att) return;
  const expectedFingerprint = dashboardAttackFingerprint(att);
  const newName = prompt(dashT('adminEditStructureNamePrompt'), att.structure_name);
  if (newName === null) return;
  let normalizedTarget = normalizeStructureTarget(newName.trim(), '');
  if (!isNameOnlyStructure(normalizedTarget.structure_name) && !normalizedTarget.structure_level) {
    const newLevel = prompt(dashT('adminEditStructureLevelPrompt'), att.structure_level);
    if (newLevel === null) return;
    normalizedTarget = normalizeStructureTarget(normalizedTarget.structure_name, newLevel.trim());
  }
  const newTime = prompt(dashT('adminEditEndTimePrompt'), att.game_time);
  if (newTime === null) return;
  const newStartTime = prompt(dashT('adminEditStartTimePrompt'), att.start_time || '');
  if (newStartTime === null) return;
  const originalId = att.id;
  const timestamp = String(originalId || '').match(/_(\d{10,})$/)?.[1];
  const nextId = timestamp
    ? `${normalizedTarget.structure_name.replace(/\s+/g, '_')}_${normalizedTarget.structure_level}_${timestamp}`
    : originalId;
  const patch = {
    id: nextId,
    structure_name: normalizedTarget.structure_name,
    structure_level: normalizedTarget.structure_level,
    raw_structure_name: normalizedTarget.structure_name,
    raw_structure_level: normalizedTarget.structure_level,
    display_structure_name: normalizedTarget.structure_name,
    display_structure_level: normalizedTarget.structure_level,
    game_time: newTime.trim(),
    start_time: newStartTime.trim(),
  };
  const result = await saveDashboardAttackMutation({
    type: 'edit',
    attackId: originalId,
    expectedFingerprint,
    patch,
  });
  if (!result.ok) return;
  const savedAttack = state.dashData.attacks.find((attack) => attack.id === nextId);
  render();
  if (savedAttack) showModal('attack', savedAttack);
  logDashboardEvent('adminLogAttackUpdated', 'info');
};

window.addPlayer = async function (attId) {
  if (!attId || !state._booted || !state.dashData) return;
  const att = state.dashData.attacks.find((a) => a.id === attId);
  if (!att) return;
  const pName = prompt(dashT('adminNewPlayerNamePrompt'));
  if (!pName) return;
  const pVal = prompt(dashT('adminPlayerDemolitionPrompt', { player: pName }));
  if (!pVal || isNaN(pVal)) return;

  att.players.push({ name: pName.trim(), value: Number(pVal), rank: 0 });
  att.players.sort((a, b) => b.value - a.value);
  att.players.forEach((p, i) => (p.rank = i + 1));
  att.players_count = att.players.length;
  att.total_demolition = att.players.reduce((sum, p) => sum + (p.value || p.val || 0), 0);
  delete att._validation;

  refreshDashboardPlayerSummary();
  await saveData(state.dashData);
  render();
  showModal('attack', att);
  logDashboardEvent('adminLogPlayerAdded', 'info');
};

window.editPlayer = async function (attId, encName) {
  if (!attId || !state._booted || !state.dashData) return;
  const att = state.dashData.attacks.find((a) => a.id === attId);
  if (!att) return;
  const pName = decodeURIComponent(encName);
  const pIdx = att.players.findIndex((p) => p.name === pName);
  if (pIdx === -1) return;

  const action = prompt(
    dashT('adminEditPlayerValuePrompt', { player: pName }),
    att.players[pIdx].value || att.players[pIdx].val
  );
  if (!action) return;

  if (action.trim().toUpperCase() === 'DELETE') {
    att.players.splice(pIdx, 1);
  } else {
    const pVal = Number(action);
    if (isNaN(pVal)) {
      alert(dashT('adminInvalidValue'));
      return;
    }
    const newName = prompt(dashT('adminEditPlayerNamePrompt'), pName);
    if (newName) att.players[pIdx].name = newName.trim();
    att.players[pIdx].value = pVal;
  }

  att.players.sort((a, b) => b.value - a.value);
  att.players.forEach((p, i) => (p.rank = i + 1));
  att.players_count = att.players.length;
  att.total_demolition = att.players.reduce((sum, p) => sum + (p.value || p.val || 0), 0);
  delete att._validation;

  refreshDashboardPlayerSummary();
  await saveData(state.dashData);
  render();
  showModal('attack', att);
  logDashboardEvent('adminLogPlayerEdited', 'info');
};

window.showPlayer = function (pNameEncoded) {
  // Without demolition data the view still shows the player's season score.
  const pName = decodeURIComponent(pNameEncoded);
  const masterName = findBestMatch(pName);
  const playerSummary = buildPlayerSummary(state.dashData?.attacks || []);

  // Exact match first (using master name)
  let p = playerSummary.find((x) => x.name === masterName);
  // Fallback to raw name if master fails
  if (!p) p = playerSummary.find((x) => x.name === pName);
  // Fuzzy fallback: case-insensitive + trimmed
  if (!p) {
    const q = pName.trim().toLowerCase();
    p = playerSummary.find((x) => x.name.trim().toLowerCase() === q);
  }
  // Last resort: partial match (handles OCR name variants)
  if (!p) {
    const q = pName.trim().toLowerCase();
    p = playerSummary.find(
      (x) => x.name.toLowerCase().includes(q) || q.includes(x.name.toLowerCase())
    );
  }
  if (p) {
    showModal('player', p);
  } else {
    // Player exists in attack but not aggregated yet — build a minimal view
    const minimalPlayer = {
      name: pName,
      total_demolition: 0,
      participation_count: 0,
      attacks: [],
      _not_in_summary: true,
    };
    showModal('player', minimalPlayer);
  }
};

window.showAttack = function (attId) {
  if (!state.dashData) return;
  const att = state.dashData.attacks.find((a) => a.id === attId);
  if (att) showModal('attack', att);
  else closeModal();
};

window.exportPlayerReport = function (pNameEncoded) {
  if (!state.dashData) return;
  const pName = decodeURIComponent(pNameEncoded);
  const modalPlayer = window._dashCurrentPlayerReport;
  const playerSummary = buildPlayerSummary(state.dashData.attacks || []);
  const p =
    modalPlayer?.name === pName
      ? modalPlayer
      : playerSummary.find((x) => x.name === pName) ||
        playerSummary.find((x) => x.name === findBestMatch(pName));
  if (!p) {
    logDashboardEvent('adminLogPlayerExportEmpty', 'warn', {}, { source: 'export' });
    return;
  }
  let csv = 'Time,Target,Value,Rank\n';
  const sortedAttacks = [...(p.attacks || [])].sort((a, b) =>
    (b.game_time || '').localeCompare(a.game_time || '')
  );
  sortedAttacks.forEach((att) => {
    const time = String(displayGameTime(att.game_time)).replace(/"/g, '""');
    const target = formatDatasetStructureLabel(att).replace(/"/g, '""');
    csv += `"${time}","${target}",${att.val || att.value || 0},${att.rank || ''}\n`;
  });
  downloadCsv(csv, `VTS_Report_${safeCsvFilename(pName)}.csv`);
};

window.rosterLogin = rosterLogin;
window.rosterLogout = rosterLogout;
window.setRosterStatus = setRosterStatus;
window.setRosterAlliance = setRosterAlliance;
window.toggleBulkCheck = toggleBulkCheck;
window.toggleBulkSelectAll = toggleBulkSelectAll;
window.applyBulkStatus = applyBulkStatus;
window.applyBulkAlliance = applyBulkAlliance;
window.copyRosterNames = copyRosterNames;
window.showRosterSnapshotModal = showRosterSnapshotModal;
window.configureAlliances = configureAlliances;
window.deleteRosterSnapshot = deleteRosterSnapshot;
window.showBannerForm = showBannerForm;
window.deleteBannerRecord = deleteBannerRecord;
window.editDutyRecord = editDutyRecord;
window.deleteDutyRecord = deleteDutyRecord;
window.renderDutyRecords = renderDutyRecords;
window.editContributionRecord = editContributionRecord;
window.deleteContributionRecord = deleteContributionRecord;
window.setContributionReward = setContributionReward;
window.setContributionPrimary = setContributionPrimary;
window.exportContributionRecords = exportContributionRecords;
window.renderContributions = renderContributions;
window.deleteExGuildEntry = deleteExGuildEntry;
window.clearExGuildData = clearExGuildData;
window.setExGuildMatch = setExGuildMatch;
window.closeModal = closeModal;
window.renderRoster = renderRoster;
window.setRosterFilter = function (key, val) {
  if (key === 'alliance') state._rosterFilterAlliance = val;
  else if (key === 'status') state._rosterFilterStatus = val;
  else if (key === 'search') state._rosterSearchQ = val;
  renderRoster();
};

import { cssToken, escapeHtml } from './utils.js';
// js/app-builder.js
import { translations } from './translations.js';
let builderFirestoreUnsub = null;
import { allHeroesData } from './heroes-data.js';
import { importFirestore } from './firebase-sdk.js';
import { celebrate } from './fx/success-feedback.js';
import { renderCountersToggle, getCounterCount } from './combo-counters.js';
import { hasSkin, getHeroSkins, getSkinForHero, SKIN_TYPES } from './skins-db.js';
import {
  currentLanguage,
  heroMatchesFilters,
  seasonColors,
  paidBadgeHtml,
  getTroopColorClass,
  getLocalizedTroop,
  getHeroImageUrl,
  getComboRankInfo,
  getCounterLabels,
  selectedSeasons,
  selectedStates,
  selectedTypes,
  currentCombo,
  getSourceCreditText,
  getManualHeroPool,
  manualSkinsOnly,
  availableHeroesEl,
  loadingSpinner,
  savedCombosEl,
  noCombosMessage,
  getUserId,
  isHeroAlreadyInCombo,
  pushUndoAction,
  savedCombosCache,
} from './state.js';
import { callUi } from './ui-bridge.js';
import { HERO_DRAG_MIME } from './constants.js';
import { comboSkinTypeText, comboToolsText } from './i18n/combo-tools/index.js';

let db = null;
let touchDragHero = null;
let touchDragGhost = null;
let touchDragCandidate = null;
let touchDragTimer = null;
let suppressTouchClickHero = null;
let keyboardSelectedHero = null;
let savedComboRecords = [];
let savedCombosLoaded = false;
let savedComboDeleteContext = null;

const TOUCH_DRAG_HOLD_MS = 180;
const TOUCH_SCROLL_SLOP_PX = 10;

function comboCopy(id, values = {}) {
  return comboToolsText(id, values, currentLanguage);
}

function skinTypeCopy(type) {
  return comboSkinTypeText(type, currentLanguage);
}

function clearTouchDragCandidate() {
  if (touchDragTimer) window.clearTimeout(touchDragTimer);
  touchDragTimer = null;
  touchDragCandidate = null;
}

function resetTouchDrag() {
  clearTouchDragCandidate();
  if (touchDragGhost?.parentNode) touchDragGhost.parentNode.removeChild(touchDragGhost);
  touchDragGhost = null;
  touchDragHero = null;
}

function getKnownHero(name) {
  const activeSkinsOnly = manualSkinsOnly || !!document.getElementById('manualSkinToggle')?.checked;
  return (
    getManualHeroPool(activeSkinsOnly).find((hero) => hero.name === name) ||
    allHeroesData.find((hero) => hero.name === name) ||
    null
  );
}

function getSkinBadgeHtml(hero, activeSkinsOnly) {
  const skin = getSkinForHero(hero.name);
  const hasSkinFlag = activeSkinsOnly && (hero.hasSkin || hasSkin(hero.name)) && skin;
  if (!hasSkinFlag) return '';
  const typeInfo = hero.skinType
    ? SKIN_TYPES[hero.skinType] || SKIN_TYPES.Mythic
    : SKIN_TYPES[skin.type] || SKIN_TYPES.Mythic;
  const skinCount = getHeroSkins(hero.name).length || 1;
  const label = hero.skinTypeIcon || typeInfo.icon || `S${skinCount > 1 ? skinCount : ''}`;
  const color = hero.skinTypeColor || typeInfo.color || '#f59e0b';
  const skinType = hero.skinType || skin.type;
  const title = `${hero.skinName || skin.name || comboCopy('builder.heroSkin')} (${skinType ? skinTypeCopy(skinType) : comboCopy('builder.skin')})`;
  return `<span class="generator-skin-badge generator-skin-badge--priority" title="${escapeHtml(title)}" style="--skin-color:${escapeHtml(color)};--skin-gradient:${escapeHtml(`${color},#fbbf24`)}">${escapeHtml(label)}</span>`;
}

function announceManualCombo(message) {
  let live = document.getElementById('manualComboLiveRegion');
  if (!live) {
    live = document.createElement('div');
    live.id = 'manualComboLiveRegion';
    live.className = 'sr-only';
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-atomic', 'true');
    document.body.appendChild(live);
  }
  live.textContent = message;
}

function restoreComboSlot(idx, heroName) {
  currentCombo[idx] = heroName || null;
  const slot = document.querySelector(`.combo-slot[data-slot-index="${idx}"]`);
  if (slot) updateComboSlotDisplay(slot, currentCombo[idx], idx);
  updateManualComboScore();
  announceManualCombo(
    currentCombo[idx]
      ? comboCopy('builder.restoredHero', { hero: currentCombo[idx], slot: idx + 1 })
      : comboCopy('builder.restoredEmpty', { slot: idx + 1 })
  );
}

export function placeHeroInSlot(slot, heroName, idx) {
  if (!slot || !heroName || Number.isNaN(idx)) return;
  if (isHeroAlreadyInCombo(heroName, idx)) {
    const t = translations[currentLanguage] || translations.en;
    callUi(
      'showAboModal',
      t.manualNoDuplicateHero || 'This hero is already used in your current combo.'
    );
    announceManualCombo(comboCopy('builder.alreadyInCombo', { hero: heroName }));
    return;
  }
  const previousHero = currentCombo[idx] || null;
  if (previousHero && previousHero !== heroName) {
    pushUndoAction({
      label: comboCopy('builder.slotLabel', { slot: idx + 1 }),
      message: comboCopy('builder.slotChanged', { slot: idx + 1 }),
      undo: () => restoreComboSlot(idx, previousHero),
    });
  }
  currentCombo[idx] = heroName;
  updateComboSlotDisplay(slot, heroName, idx);
  updateManualComboScore();
  announceManualCombo(comboCopy('builder.placedHero', { hero: heroName, slot: idx + 1 }));
}

function createTouchGhost(card, touch) {
  if (!card || !touch) return;
  if (touchDragGhost && touchDragGhost.parentNode) {
    touchDragGhost.parentNode.removeChild(touchDragGhost);
  }
  const rect = card.getBoundingClientRect();
  const ghost = card.cloneNode(true);

  ghost.style.position = 'fixed';
  ghost.style.margin = '0';
  ghost.style.left = `${rect.left}px`;
  ghost.style.top = `${rect.top}px`;
  ghost.style.width = `${rect.width}px`;
  ghost.style.height = `${rect.height}px`;
  ghost.style.minWidth = `${rect.width}px`;
  ghost.style.maxWidth = `${rect.width}px`;
  ghost.style.boxSizing = 'border-box';
  ghost.style.opacity = '0.9';
  ghost.style.pointerEvents = 'none';
  ghost.style.zIndex = '9999';
  ghost.style.transform = 'scale(1.05)';
  ghost.style.boxShadow = '0 10px 25px rgba(0,0,0,0.6)';

  document.body.appendChild(ghost);
  touchDragGhost = ghost;
  touchDragGhost._dragW = rect.width;
  touchDragGhost._dragH = rect.height;
}

export function setupTouchDragForManualBuilder() {
  document.addEventListener(
    'touchmove',
    (e) => {
      if (touchDragCandidate && !touchDragHero) {
        const touch = e.touches && e.touches[0];
        if (!touch) return;
        const distance = Math.hypot(
          touch.clientX - touchDragCandidate.x,
          touch.clientY - touchDragCandidate.y
        );
        if (distance > TOUCH_SCROLL_SLOP_PX) clearTouchDragCandidate();
        return;
      }
      if (!touchDragHero || !touchDragGhost) return;
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      e.preventDefault();
      const w = touchDragGhost._dragW || 80;
      const h = touchDragGhost._dragH || 80;
      touchDragGhost.style.left = `${touch.clientX - w / 2}px`;
      touchDragGhost.style.top = `${touch.clientY - h / 2}px`;
    },
    { passive: false }
  );

  document.addEventListener(
    'touchend',
    (e) => {
      clearTouchDragCandidate();
      if (!touchDragHero) return;
      const draggedHero = touchDragHero;
      const touch = e.changedTouches && e.changedTouches[0];
      if (touchDragGhost && touchDragGhost.parentNode) {
        touchDragGhost.parentNode.removeChild(touchDragGhost);
      }
      touchDragGhost = null;
      if (!touch) {
        touchDragHero = null;
        return;
      }
      const targetElement = document.elementFromPoint(touch.clientX, touch.clientY);
      if (!targetElement) {
        touchDragHero = null;
        return;
      }
      const slot = targetElement.closest && targetElement.closest('.combo-slot');
      if (!slot) {
        touchDragHero = null;
        return;
      }
      const idx = parseInt(slot.dataset.slotIndex, 10);
      if (Number.isNaN(idx)) {
        touchDragHero = null;
        return;
      }

      placeHeroInSlot(slot, draggedHero, idx);
      suppressTouchClickHero = draggedHero;
      window.setTimeout(() => {
        if (suppressTouchClickHero === draggedHero) suppressTouchClickHero = null;
      }, 500);
      touchDragHero = null;
    },
    { passive: true }
  );

  document.addEventListener(
    'touchcancel',
    () => {
      resetTouchDrag();
    },
    { passive: true }
  );
}

export function renderAvailableHeroes() {
  if (!availableHeroesEl) return;
  const t = translations[currentLanguage] || translations.en;
  const searchQuery = (document.getElementById('manualHeroSearch')?.value || '')
    .trim()
    .toLowerCase();
  const fragment = document.createDocumentFragment();
  const activeSkinsOnly = manualSkinsOnly || !!document.getElementById('manualSkinToggle')?.checked;
  getManualHeroPool(activeSkinsOnly)
    .filter((h) => heroMatchesFilters(h, selectedSeasons, selectedStates, selectedTypes))
    .filter((h) => !searchQuery || h.name.toLowerCase().includes(searchQuery))
    .forEach((hero, index) => {
      const hasActiveSkin = activeSkinsOnly && Boolean(hero.hasSkin || hasSkin(hero.name));
      const portraitUrl = hasActiveSkin
        ? hero.skinImageUrl || hero.imageUrl || getHeroImageUrl(hero.name)
        : hero.imageUrl || getHeroImageUrl(hero.name);
      const skinBadge = getSkinBadgeHtml(hero, activeSkinsOnly);
      const card = document.createElement('div');
      card.className = `hero-card season-${cssToken(hero.season)}${hasActiveSkin ? ' skin-priority-card skin-animated-portrait has-skin skin-owned' : ''}`;
      card.draggable = true;
      card.dataset.heroName = hero.name;
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-pressed', keyboardSelectedHero === hero.name ? 'true' : 'false');
      card.setAttribute(
        'aria-label',
        (t.manualBuilderSelectHeroAria || 'Select {hero} for a combo slot').replace(
          '{hero}',
          hero.name
        )
      );

      const tagColor = seasonColors[hero.season] || '#f97316';
      const originTag =
        hero.releaseSeason && hero.releaseSeason !== hero.season
          ? `<span class="hero-origin-tag" title="${escapeHtml(comboCopy('builder.originalRelease', { season: hero.releaseSeason }))}">${escapeHtml(hero.releaseSeason)}</span>`
          : '';
      card.innerHTML = `
        <div class="hero-card-badges">
          <span class="hero-tag" style="background:${escapeHtml(tagColor)}">${escapeHtml(hero.season)}</span>
          <span class="hero-card-badge-spacer"></span>
          ${skinBadge}
          ${hero.State === 'Paid' ? paidBadgeHtml('card') : ''}
        </div>
        ${originTag}
        
        <button type="button" class="info-btn" aria-label="${escapeHtml((t.manualBuilderHeroInfoAria || 'View details for {hero}').replace('{hero}', hero.name))}" title="${escapeHtml((t.manualBuilderHeroInfoAria || 'View details for {hero}').replace('{hero}', hero.name))}">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.75" stroke="currentColor" class="info-btn-svg" aria-hidden="true" focusable="false">
                <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
            </svg>
        </button>

        <span class="hero-portrait-frame">
          <img src="${escapeHtml(portraitUrl)}" alt="${escapeHtml(hero.name)}" loading="lazy" draggable="false">
        </span>
        <div class="hero-card-copy">
            <span class="hero-card-name">${escapeHtml(hero.name)}</span>
            <span class="hero-card-type ${escapeHtml(getTroopColorClass(hero.Type))}">${escapeHtml(getLocalizedTroop(hero.Type))}</span>
        </div>
      `;

      card.addEventListener('dragstart', (e) => {
        callUi('forceHideHeroTooltip');
        e.dataTransfer.clearData();
        e.dataTransfer.effectAllowed = 'copy';
        e.dataTransfer.setData(HERO_DRAG_MIME, hero.name);
        e.dataTransfer.setData('text/plain', hero.name);
      });

      card.addEventListener('keydown', (e) => {
        if (e.target !== card) return;
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        keyboardSelectedHero = hero.name;
        availableHeroesEl.querySelectorAll('.hero-card').forEach((heroCard) => {
          heroCard.setAttribute('aria-pressed', heroCard === card ? 'true' : 'false');
        });
        announceManualCombo(
          (
            t.manualBuilderHeroSelectedAnnouncement ||
            '{hero} selected. Focus a combo slot and press Enter to place.'
          ).replace('{hero}', hero.name)
        );
        document.querySelector('.combo-slot')?.focus();
      });

      card.addEventListener('click', (e) => {
        if (e.target.closest('.info-btn')) return;
        if (suppressTouchClickHero === hero.name) {
          suppressTouchClickHero = null;
          return;
        }
        const openSlot = Array.from(document.querySelectorAll('.combo-slot')).find(
          (slot, slotIndex) =>
            !currentCombo[Number.parseInt(slot.dataset.slotIndex, 10) || slotIndex]
        );
        if (!openSlot) {
          keyboardSelectedHero = hero.name;
          availableHeroesEl.querySelectorAll('.hero-card').forEach((heroCard) => {
            heroCard.setAttribute('aria-pressed', heroCard === card ? 'true' : 'false');
          });
          announceManualCombo(
            (
              t.manualBuilderHeroSelectedAnnouncement ||
              '{hero} selected. Focus a combo slot and press Enter to place.'
            ).replace('{hero}', hero.name)
          );
          return;
        }
        placeHeroInSlot(openSlot, hero.name, Number.parseInt(openSlot.dataset.slotIndex, 10));
      });

      card.addEventListener(
        'touchstart',
        (e) => {
          callUi('forceHideHeroTooltip');
          const touch = e.touches && e.touches[0];
          resetTouchDrag();
          if (!touch || e.touches.length !== 1) return;
          touchDragCandidate = { heroName: hero.name, x: touch.clientX, y: touch.clientY };
          touchDragTimer = window.setTimeout(() => {
            if (!touchDragCandidate || touchDragCandidate.heroName !== hero.name) return;
            touchDragHero = hero.name;
            createTouchGhost(card, touch);
            clearTouchDragCandidate();
          }, TOUCH_DRAG_HOLD_MS);
        },
        { passive: true }
      );

      card.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch') return;
        callUi('showHeroTooltip', e, hero.name);
      });
      card.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        callUi('moveHeroTooltip', e);
      });
      card.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'touch') return;
        callUi('hideHeroTooltip');
      });

      const infoBtn = card.querySelector('.info-btn');
      if (infoBtn) {
        infoBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          callUi('showHeroTooltip', e, hero.name);
        });
        infoBtn.addEventListener(
          'touchstart',
          (e) => {
            e.stopPropagation();
          },
          { passive: false }
        );
      }

      card.style.animationDelay = (index + 1) * 0.025 + 's';
      fragment.appendChild(card);
    });

  availableHeroesEl.replaceChildren(fragment);

  let sourceNote = document.getElementById('heroesSourceNote1');
  if (!sourceNote) {
    sourceNote = document.createElement('div');
    sourceNote.id = 'heroesSourceNote1';
    sourceNote.className = 'generator-source-note';
    availableHeroesEl.parentNode.appendChild(sourceNote);
  }
  sourceNote.textContent = getSourceCreditText();

  const countEl = document.getElementById('manualHeroCount');
  if (countEl) {
    const count = availableHeroesEl.querySelectorAll('.hero-card').length;
    const label = count === 1 ? t.heroCountOne || '{n} hero' : t.heroCountMany || '{n} heroes';
    countEl.textContent = label.replace('{n}', count);
  }
  const skinCountEl = document.getElementById('manualSkinCount');
  if (skinCountEl) {
    const visibleSkinCount = activeSkinsOnly
      ? availableHeroesEl.querySelectorAll('.hero-card.has-skin').length
      : getManualHeroPool(true)
          .filter((h) => heroMatchesFilters(h, selectedSeasons, selectedStates, selectedTypes))
          .filter((h) => h.hasSkin || hasSkin(h.name)).length;
    const skinLabel =
      visibleSkinCount === 1 ? t.skinCountOne || '{n} skin' : t.skinCountMany || '{n} skins';
    skinCountEl.textContent = skinLabel.replace('{n}', visibleSkinCount);
    skinCountEl.classList.toggle('hidden', !visibleSkinCount);
  }
}

export function updateComboSlotDisplay(slot, name, idx) {
  const t = translations[currentLanguage] || translations.en;
  const hero = name ? getKnownHero(name) : null;
  if (name && !hero) {
    currentCombo[idx] = null;
    name = null;
  }
  if (name) {
    slot.dataset.heroName = name;
    slot.setAttribute(
      'aria-label',
      comboCopy('builder.filledSlotAria', { slot: idx + 1, hero: name })
    );
    slot.innerHTML = `
      <img src="${escapeHtml(hero.imageUrl || getHeroImageUrl(name))}" alt="${escapeHtml(name)}" crossorigin="anonymous" loading="lazy" draggable="false">
      <span class="slot-name-overlay">
        ${escapeHtml(name)}
      </span>`;
    slot.classList.add('combo-slot--filled');
  } else {
    delete slot.dataset.heroName;
    slot.setAttribute('aria-label', comboCopy('builder.emptySlotAria', { slot: idx + 1 }));
    slot.innerHTML = `
      <div class="combo-slot-placeholder">
        <span class="combo-plus-icon">+</span>
        <span data-i18n="dragHeroHere" class="drag-hint-text">
          ${escapeHtml(t.dragHeroHere)}
        </span>
      </div>`;
    slot.classList.remove('combo-slot--filled');
  }
}

export function updateManualComboScore() {
  const t = translations[currentLanguage] || translations.en;
  const bar = document.getElementById('comboFooterBar');
  if (!bar) return;

  let scoreBox = document.getElementById('manualComboScoreBox');
  if (!scoreBox) {
    scoreBox = document.createElement('div');
    scoreBox.id = 'manualComboScoreBox';
    scoreBox.className = 'gen-score-panel manual-combo-scorebox hidden';
    scoreBox.setAttribute('role', 'status');
    scoreBox.setAttribute('aria-live', 'polite');
    const buttonsRow = document.getElementById('comboButtonsRow');
    if (buttonsRow) bar.insertBefore(scoreBox, buttonsRow);
    else bar.appendChild(scoreBox);
  }

  if (currentCombo.includes(null)) {
    scoreBox.textContent = '';
    scoreBox.classList.add('hidden');
    return;
  }

  const info = getComboRankInfo(currentCombo);
  const counterCount = getCounterCount(currentCombo);
  scoreBox.classList.remove('hidden');

  if (!info && !counterCount) {
    scoreBox.className = 'combo-not-ranked-text';
    scoreBox.textContent = t.manualComboNotRanked || 'This combo is not in the ranked database.';
    announceManualCombo(scoreBox.textContent);
    return;
  }

  scoreBox.className = 'gen-score-panel manual-combo-scorebox';
  const label = t.generatorScoreLabel || 'Score:';
  const scoreHtml = info
    ? `<div class="gen-score-main">
        <span class="gen-score-meta">${escapeHtml(label)}</span>
        <span class="gen-score-value">${info.score}</span>
        <span class="combo-rank-text">(#${info.rank})</span>
      </div>`
    : '';
  scoreBox.innerHTML = `${scoreHtml}${renderCountersToggle(currentCombo, getComboRankInfo, getHeroImageUrl, getCounterLabels())}`;
  if (info)
    announceManualCombo(
      comboCopy('builder.comboScoreRank', { score: info.score, rank: info.rank })
    );
}

export function setupKeyboardComboSlots() {
  document.querySelectorAll('.combo-slot').forEach((slot, idx) => {
    if (slot.dataset.keyboardWired === '1') return;
    slot.dataset.keyboardWired = '1';
    slot.tabIndex = 0;
    slot.setAttribute('role', 'button');
    slot.addEventListener('keydown', (e) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        currentCombo[idx] = null;
        updateComboSlotDisplay(slot, null, idx);
        updateManualComboScore();
        announceManualCombo(comboCopy('builder.slotCleared', { slot: idx + 1 }));
        return;
      }
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (keyboardSelectedHero) {
        placeHeroInSlot(slot, keyboardSelectedHero, idx);
        return;
      }
      announceManualCombo(comboCopy('builder.selectHeroFirst'));
    });
  });
}

function renderSavedComboRows() {
  if (!savedCombosLoaded || !savedCombosEl) return;
  const t = translations[currentLanguage] || translations.en;
  savedCombosCache.length = 0;
  savedCombosEl.replaceChildren();
  noCombosMessage?.classList.toggle('hidden', savedComboRecords.length > 0);

  savedComboRecords.forEach(({ id, heroes }, index) => {
    const deleteContext = savedComboDeleteContext;
    savedCombosCache.push(heroes);
    const row = document.createElement('div');
    row.className = 'saved-combo-display';
    row.innerHTML = `
      <span class="saved-combo-number">${index + 1}</span>
      <div class="saved-combo-slots"></div>
    `;

    const slots = row.querySelector('.saved-combo-slots');
    heroes.forEach((name) => {
      const item = document.createElement('div');
      item.className = 'saved-combo-slot-item';
      item.innerHTML = `
        <img src="${escapeHtml(getHeroImageUrl(name))}" alt="${escapeHtml(name)}" loading="lazy">
        <span>${escapeHtml(name)}</span>
      `;
      slots.appendChild(item);
    });

    const rankInfo = getComboRankInfo(heroes);
    const counterCount = getCounterCount(heroes);
    if (rankInfo || counterCount) {
      const label = t.generatorScoreLabel || 'Score:';
      const scoreBox = document.createElement('div');
      scoreBox.className = 'gen-score-panel saved-combo-scorebox';
      const scoreHtml = rankInfo
        ? `<div class="gen-score-main">
            <span class="gen-score-meta">${escapeHtml(label)}</span>
            <span class="gen-score-value">${rankInfo.score}</span>
          </div>`
        : '';
      scoreBox.innerHTML = `${scoreHtml}${renderCountersToggle(heroes, getComboRankInfo, getHeroImageUrl, getCounterLabels())}`;
      row.appendChild(scoreBox);
    }

    const delBtn = document.createElement('button');
    delBtn.className = 'remove-combo-btn';
    delBtn.type = 'button';
    delBtn.textContent = 'X';
    const deleteLabel = (t.manualBuilderDeleteComboAria || 'Delete saved combo: {heroes}').replace(
      '{heroes}',
      heroes.join(', ')
    );
    delBtn.setAttribute('aria-label', deleteLabel);
    delBtn.title = deleteLabel;
    delBtn.disabled = !deleteContext;
    delBtn.onclick = () => {
      if (!deleteContext) return;
      const activeT = translations[currentLanguage] || translations.en;
      callUi('showAboModal', activeT.messageConfirmRemoveCombo, async () => {
        pushUndoAction({
          label: comboCopy('builder.savedCombo'),
          undo: async () => {
            const { collection, addDoc, serverTimestamp } = await importFirestore();
            await addDoc(collection(deleteContext.db, `users/${deleteContext.userId}/bestCombos`), {
              heroes: [...heroes],
              timestamp: serverTimestamp(),
            });
          },
        });
        await deleteContext.deleteDoc(
          deleteContext.doc(deleteContext.db, `users/${deleteContext.userId}/bestCombos`, id)
        );
      });
    };

    row.appendChild(delBtn);
    savedCombosEl.appendChild(row);
  });
}

export function refreshManualComboLocalization() {
  document
    .querySelectorAll('.combo-slot')
    .forEach((slot, index) => updateComboSlotDisplay(slot, currentCombo[index], index));
  updateManualComboScore();
  renderSavedComboRows();
}

export async function saveCombo() {
  const t = translations[currentLanguage] || translations.en;
  if (currentCombo.includes(null)) {
    callUi('showAboModal', t.messagePleaseDrag3Heroes);
    return;
  }
  loadingSpinner?.classList.remove('hidden');
  try {
    const { collection, addDoc, serverTimestamp } = await importFirestore();
    await addDoc(collection(db, `users/${getUserId()}/bestCombos`), {
      heroes: [...currentCombo],
      timestamp: serverTimestamp(),
    });
    // Reset combo array elements in place
    currentCombo[0] = null;
    currentCombo[1] = null;
    currentCombo[2] = null;
    document
      .querySelectorAll('.combo-slot')
      .forEach((slot, i) => updateComboSlotDisplay(slot, null, i));
    updateManualComboScore();
    if (typeof window.showToast === 'function')
      window.showToast(
        t.toastComboSaved || t.messageComboSavedSuccess || 'Combo saved!',
        'success'
      );
    celebrate(document.getElementById('saveComboBtn'));
  } catch (err) {
    console.error(err);
    if (typeof window.showToast === 'function')
      window.showToast(t.toastComboSaveFailed || 'Could not save combo', 'error');
  } finally {
    loadingSpinner?.classList.add('hidden');
  }
}

export async function setupFirestoreListener() {
  const { getDb } = await import('./firebase.js');
  const _db = getDb();
  const userId = getUserId();
  if (!_db || !userId) return;
  db = _db;

  const { collection, query, orderBy, limit, onSnapshot, deleteDoc, doc } = await importFirestore();
  savedComboDeleteContext = { db: _db, deleteDoc, doc, userId };

  const q = query(
    collection(db, `users/${userId}/bestCombos`),
    orderBy('timestamp', 'desc'),
    limit(100)
  );

  if (builderFirestoreUnsub) builderFirestoreUnsub();
  builderFirestoreUnsub = onSnapshot(
    q,
    (snap) => {
      savedComboRecords = [];
      snap.forEach((d) => {
        const heroes = d.data().heroes || [];
        savedComboRecords.push({ id: d.id, heroes });
      });
      savedCombosLoaded = true;
      renderSavedComboRows();
    },
    (err) => {
      const code = String(err?.code || '');
      const message = err?.message || err;
      if (code === 'permission-denied') {
        console.info('[builder] saved combos unavailable for this session.');
      } else {
        console.warn('[builder] saved combos listener failed:', message);
      }
      savedComboRecords = [];
      savedCombosLoaded = true;
      savedCombosCache.length = 0;
      if (savedCombosEl) savedCombosEl.innerHTML = '';
      noCombosMessage?.classList.remove('hidden');
    }
  );
}

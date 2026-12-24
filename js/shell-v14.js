// The Heroes & Combos sub-tabs and the Research & Towers places are static markup,
// tappable before their lazy controllers load. Remember the last early tap (and
// show it as selected) so the controller opens it when it boots; see
// takeEarlySubtabTap() in js/hub-pdf-tab.js.
(function keepEarlySubtabTaps() {
  var taps = (window.VTS_EARLY_SUBTAB_TAPS = {});
  document.addEventListener(
    'click',
    function (event) {
      var buttons = '[data-hub-subtab], [data-hub-first]';
      var button = event.target && event.target.closest && event.target.closest(buttons);
      var root = button && button.closest('#heroesCombosSection, #researchTowersSection');
      if (!root || root.dataset.hubBooted === '1') return;
      taps[root.id] = button.dataset.hubSubtab || button.dataset.hubFirst;
      root.querySelectorAll(buttons).forEach(function (item) {
        item.classList.toggle('active', item === button);
        if (item.dataset.hubSubtab) item.setAttribute('aria-selected', String(item === button));
      });
    },
    true
  );
})();

(function initV14Shell() {
  'use strict';

  const moreButton = document.getElementById('shellMoreButton');
  const morePanel = document.getElementById('shellMorePanel');
  const moreBackdrop = document.getElementById('shellMoreBackdrop');
  const moreClose = document.getElementById('shellMoreClose');
  const moreTools = document.getElementById('shellMoreTools');
  const tabNavScroll = document.getElementById('tabNavScroll');
  const languageSelect = document.getElementById('languageSelect');
  const languageShell = document.querySelector('.lang-select-shell');
  const languageMenuButton = document.getElementById('languageMenuButton');
  const languageMenu = document.getElementById('languageMenu');
  const languageMenuLabel = document.getElementById('languageMenuLabel');
  const skipCurrentTool = document.getElementById('skipCurrentTool');

  if (!moreButton || !morePanel || !moreBackdrop || !moreClose || !moreTools || !tabNavScroll)
    return;

  const mobileQuery = window.matchMedia('(max-width: 640px)');
  const wideDesktopQuery = window.matchMedia('(min-width: 1440px)');
  const sourceIds = [
    'tabArcade',
    'tabBattleSimulator',
    'tabHeroesCombos',
    'tabResearchTowers',
    'tabMaterials',
    // Profession-reset roadmaps and comparison tools.
    'tabClassDevelopment',
    'tabEdenMap',
    'tabStrife',
    'tabLoyalty',
    'tabEdenX1',
    'tabYouTube',
    'tabOcrDashboard',
  ];
  // Rail order. These arrays are the source of truth for both *which* tools are
  // primary and the order they sit in — layoutNavigation() appends in this
  // sequence. The four hubs lead because each one stands for a group of related
  // decisions; standalone tools follow.
  const hubIds = ['tabHeroesCombos', 'tabResearchTowers', 'tabClassDevelopment', 'tabEdenMap'];
  // VTS Admin sits sixth, straight after the hubs and Materials: it is opened
  // far more often than the standalone tools yet was reachable only through
  // More. All-Star BoH moves the other way, into More, because it runs for a
  // few weeks a season rather than every day.
  const desktopPrimaryIds = [...hubIds, 'tabMaterials', 'tabOcrDashboard'];
  const wideDesktopPrimaryIds = [...desktopPrimaryIds, 'tabStrife', 'tabYouTube'];
  // Phones get three stable destinations with enough room for readable labels.
  // Each is a hub, so secondary tools remain organized inside those destinations.
  const mobilePrimaryIds = ['tabHeroesCombos', 'tabResearchTowers', 'tabEdenMap'];
  const internalHashes = new Map([
    ['tabArcade', 'arcade'],
    ['tabHeroesCombos', 'heroesCombos'],
    ['tabResearchTowers', 'researchTowers'],
    ['tabMaterials', 'materials'],
    ['tabClassDevelopment', 'classDevelopment'],
    // These values double as the section-id prefix in syncSkipDestination
    // (`#${tabName}Section`), so they must stay the internal tab names. The
    // shareable #edenHub hash is handled by tabHashAliases below.
    ['tabEdenMap', 'edenMap'],
    ['tabStrife', 'strife'],
    ['tabYouTube', 'youtube'],
  ]);
  // Legacy hashes that moved inside the VTS Eden Hub keep working: the shell
  // opens the hub tab and hands the sub-tab intent to the hub controller.
  const legacyEdenHubHashes = new Map([
    ['loyalty', 'loyalty'],
    ['bounty', 'bounty'],
    ['royalbounty', 'bounty'],
    ['edenx1', 'previous'],
    // Short links into the season: roc-vts.com/#season and roc-vts.com/#vote
    // (the ballot itself).
    ['season', 'season'],
    ['edenx2', 'season'],
    ['vote', 'vote'],
  ]);
  // The same arrangement for the Research & Towers Hub: #research and
  // #specialization were top-level tabs and stay valid deep links.
  const legacyResearchTowersHashes = new Map([
    ['research', 'research'],
    ['specialization', 'towers'],
    ['towers', 'towers'],
    ['artifact', 'artifact'],
    ['artifacts', 'artifact'],
  ]);
  // Manual Builder, Combo Generator and the Hero Atlas moved into the Heroes &
  // Combos Hub; all four hashes stay valid deep links.
  const legacyHeroesCombosHashes = new Map([
    ['manual', 'manual'],
    ['generator', 'generator'],
    ['heroes', 'heroes'],
    ['skins', 'skins'],
  ]);
  // #edenHub is the canonical share link for the Eden tab; #edenMap is the name
  // it shipped under and stays valid permanently, because it is already live in
  // the toolkit map, Velo's knowledge base and links members have shared.
  const tabHashAliases = new Map([['edenhub', 'edenMap']]);
  const moreHistoryKey = 'vtsShellMoreOpen';

  const supportedShellLanguages = new Set([
    'ar',
    'de',
    'en',
    'es',
    'fr',
    'id',
    'it',
    'kr',
    'pt',
    'ru',
    'tr',
    'zh',
  ]);
  const fallbackShellCopy = Object.freeze({
    more: 'More',
    moreTools: 'More tools',
    downloadsLink: 'PDF downloads',
    competitionLink: 'VTS competition',
    buildingsLink: 'Buildings',
    close: 'Close',
    deckLabel: 'S1097 Deck',
    toolkitLabel: 'VTS 1097 toolkit',
    teamLine: 'VTS · State 1097',
    badges: Object.freeze({ new: 'New', hot: 'Hot', beta: 'Beta', seasonal: 'Seasonal' }),
    accessibility: Object.freeze({
      primaryTools: 'Primary tools',
      scrollTabsLeft: 'Scroll tool tabs left',
      scrollTabsRight: 'Scroll tool tabs right',
      installApp: 'Install app',
      themeToggle: 'Switch light/dark theme',
      seasonalAdmin: 'Open seasonal VTS Admin tools',
      arcadeGames: 'Play VTS mini-games',
      siteInfo: 'Site information',
      quickTools: 'Quick tools',
      notification: 'Notification',
      backToTop: 'Back to top',
      scrollToTop: 'Scroll to top',
      maintenanceStatus: 'Maintenance status',
    }),
  });
  let standaloneI18n = window.VTSStandaloneI18n || null;

  function copyForLanguage(language) {
    return standaloneI18n?.getCopy(language)?.shell || fallbackShellCopy;
  }
  const shortLanguageCodes = {
    ar: 'AR',
    de: 'DE',
    en: 'EN',
    es: 'ES',
    fr: 'FR',
    id: 'ID',
    it: 'IT',
    kr: 'KO',
    pt: 'PT',
    ru: 'RU',
    tr: 'TR',
    zh: 'ZH',
  };

  let returnFocusTarget = null;
  let previousBodyOverflow = '';
  let bodyScrollLocked = false;
  const sourceItems = new Map();
  const languageButtons = new Map();
  const inertedByMore = new Set();

  function currentLanguage() {
    const selected = languageSelect?.value;
    if (selected && supportedShellLanguages.has(selected)) return selected;
    const htmlLanguage = document.documentElement.lang?.toLowerCase().split('-')[0];
    if (htmlLanguage === 'ko') return 'kr';
    return supportedShellLanguages.has(htmlLanguage) ? htmlLanguage : 'en';
  }

  function sourceFor(id) {
    return document.getElementById(id);
  }

  function resolveCanonicalHashTabName(rawHash = window.location.hash) {
    const normalizedHash = String(rawHash || '')
      .replace(/^#/, '')
      .split('?')[0]
      .toLowerCase();
    if (!normalizedHash) return '';
    if (legacyEdenHubHashes.has(normalizedHash)) {
      try {
        document.body.dataset.edenHubSubtab = legacyEdenHubHashes.get(normalizedHash);
      } catch {
        /* dataset unavailable */
      }
      return 'edenMap';
    }
    if (legacyResearchTowersHashes.has(normalizedHash)) {
      try {
        document.body.dataset.researchTowersSubtab = legacyResearchTowersHashes.get(normalizedHash);
      } catch {
        /* dataset unavailable */
      }
      return 'researchTowers';
    }
    if (legacyHeroesCombosHashes.has(normalizedHash)) {
      try {
        document.body.dataset.heroesCombosSubtab = legacyHeroesCombosHashes.get(normalizedHash);
      } catch {
        /* dataset unavailable */
      }
      return 'heroesCombos';
    }
    if (tabHashAliases.has(normalizedHash)) return tabHashAliases.get(normalizedHash);
    return (
      Array.from(internalHashes.values()).find(
        (tabName) => tabName.toLowerCase() === normalizedHash
      ) || ''
    );
  }

  function activeTabName() {
    const validTabNames = new Set(internalHashes.values());
    const hashTabName = resolveCanonicalHashTabName();
    if (hashTabName) return hashTabName;

    const bodyTabName = document.body.dataset.activeTab || '';
    if (validTabNames.has(bodyTabName)) return bodyTabName;

    const activeSource = sourceIds
      .map(sourceFor)
      .find((source) => source?.classList.contains('tab-pill-active'));
    return internalHashes.get(activeSource?.id) || 'heroesCombos';
  }

  function syncSkipDestination() {
    if (!skipCurrentTool) return;
    const tabName = activeTabName();
    skipCurrentTool.setAttribute('href', `#${tabName}Section`);
  }

  function buildLanguageMenu() {
    if (!languageSelect || !languageMenu || languageMenu.childElementCount) return;

    Array.from(languageSelect.options).forEach((option) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'shell-language-option';
      button.dataset.language = option.value;
      button.setAttribute('role', 'option');

      const name = document.createElement('span');
      name.className = 'shell-language-option-name';
      name.textContent = option.textContent?.trim() || option.value.toUpperCase();

      const code = document.createElement('span');
      code.className = 'shell-language-option-code';
      code.textContent = shortLanguageCodes[option.value] || option.value.toUpperCase();

      button.append(name, code);
      button.addEventListener('click', () => selectLanguage(option.value));
      button.addEventListener('keydown', handleLanguageOptionKeydown);
      languageButtons.set(option.value, button);
      languageMenu.appendChild(button);
    });
    document.getElementById('app')?.appendChild(languageMenu);
  }

  function positionLanguageMenu() {
    if (!languageMenu || !languageMenuButton || languageMenu.hidden) return;
    const visualViewport = window.visualViewport;
    const viewportWidth = visualViewport?.width || window.innerWidth;
    const viewportHeight = visualViewport?.height || window.innerHeight;
    const viewportLeft = visualViewport?.offsetLeft || 0;
    const viewportTop = visualViewport?.offsetTop || 0;
    const rootStyles = window.getComputedStyle(document.documentElement);
    const safeLeft = Math.max(
      9,
      Number.parseFloat(rootStyles.getPropertyValue('--ff-safe-left')) || 0
    );
    const safeRight = Math.max(
      9,
      Number.parseFloat(rootStyles.getPropertyValue('--ff-safe-right')) || 0
    );
    const safeTop = Math.max(
      9,
      Number.parseFloat(rootStyles.getPropertyValue('--ff-safe-top')) || 0
    );
    const safeBottom = Math.max(
      9,
      Number.parseFloat(rootStyles.getPropertyValue('--ff-safe-bottom')) || 0
    );
    const rect = languageMenuButton.getBoundingClientRect();
    const viewportRight = viewportLeft + viewportWidth;
    const viewportBottom = viewportTop + viewportHeight;
    const width = Math.min(238, viewportWidth - safeLeft - safeRight);
    const left = Math.min(
      Math.max(viewportLeft + safeLeft, rect.right - width),
      viewportRight - width - safeRight
    );
    const menuHeight = Math.min(
      450,
      languageMenu.scrollHeight,
      viewportHeight - safeTop - safeBottom
    );
    const below = rect.bottom + 8;
    const top =
      below + menuHeight <= viewportBottom - safeBottom
        ? below
        : Math.max(viewportTop + safeTop, rect.top - menuHeight - 8);
    languageMenu.style.width = `${width}px`;
    languageMenu.style.left = `${left}px`;
    languageMenu.style.top = `${top}px`;
    languageMenu.style.right = 'auto';
    languageMenu.style.maxHeight = `${Math.max(180, viewportBottom - top - safeBottom)}px`;
  }

  function visibleLanguageButtons() {
    return Array.from(languageButtons.values()).filter(
      (button) => button.getClientRects().length > 0
    );
  }

  function focusLanguageButton(index) {
    const buttons = visibleLanguageButtons();
    if (!buttons.length) return;
    const targetIndex = (index + buttons.length) % buttons.length;
    buttons[targetIndex].focus({ preventScroll: true });
    buttons[targetIndex].scrollIntoView({ block: 'nearest' });
  }

  function focusAdjacentToLanguageTrigger(backward) {
    const selector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const controls = Array.from(document.querySelectorAll(selector)).filter((element) => {
      return (
        !languageMenu?.contains(element) &&
        element.getAttribute('aria-hidden') !== 'true' &&
        element.tabIndex >= 0 &&
        element.getClientRects().length > 0 &&
        !element.closest('[inert]')
      );
    });
    const triggerIndex = controls.indexOf(languageMenuButton);
    if (triggerIndex < 0) return;
    const targetIndex = triggerIndex + (backward ? -1 : 1);
    (controls[targetIndex] || languageMenuButton)?.focus({ preventScroll: true });
  }

  function setLanguageMenuOpen(open, { focusSelected = true, restoreFocus = true } = {}) {
    if (!languageMenu || !languageMenuButton) return;
    const isOpen = !languageMenu.hidden;
    if (open === isOpen) return;

    languageMenu.hidden = !open;
    languageMenuButton.setAttribute('aria-expanded', String(open));
    languageShell?.classList.toggle('is-open', open);

    if (open) {
      replaceMoreHistoryState();
      setOpen(false, { restoreFocus: false });
      window.requestAnimationFrame(() => {
        positionLanguageMenu();
        if (focusSelected) languageButtons.get(currentLanguage())?.focus({ preventScroll: true });
      });
    } else if (restoreFocus && languageMenu.contains(document.activeElement)) {
      languageMenuButton.focus({ preventScroll: true });
    }
  }

  function selectLanguage(language) {
    if (!languageSelect || !languageButtons.has(language)) return;
    languageSelect.value = language;
    languageSelect.dispatchEvent(new Event('change', { bubbles: true }));
    setLanguageMenuOpen(false);
    window.setTimeout(applyLocale, 0);
  }

  function handleLanguageOptionKeydown(event) {
    const buttons = visibleLanguageButtons();
    const currentIndex = buttons.indexOf(event.currentTarget);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusLanguageButton(currentIndex + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusLanguageButton(currentIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusLanguageButton(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusLanguageButton(buttons.length - 1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setLanguageMenuOpen(false);
    } else if (event.key === 'Tab') {
      event.preventDefault();
      setLanguageMenuOpen(false, { restoreFocus: false });
      focusAdjacentToLanguageTrigger(event.shiftKey);
    }
  }

  function setAttributeIfChanged(element, name, value) {
    if (element.getAttribute(name) !== value) element.setAttribute(name, value);
  }

  function syncSourceSemantics(source) {
    const tabName = internalHashes.get(source.id);
    if (!tabName) return;

    const selected = source.classList.contains('tab-pill-active');
    setAttributeIfChanged(source, 'aria-pressed', String(selected));
    ['role', 'aria-selected'].forEach((attribute) => {
      if (source.hasAttribute(attribute)) source.removeAttribute(attribute);
    });
    const panel = document.getElementById(`${tabName}Section`);
    if (panel) {
      setAttributeIfChanged(source, 'aria-controls', panel.id);
      setAttributeIfChanged(panel, 'role', 'region');
    }
  }

  function syncAllSourceSemantics() {
    for (const id of sourceItems.keys()) {
      const source = sourceFor(id);
      if (source) syncSourceSemantics(source);
    }
  }

  function moveSourceItem(id, container) {
    const source = sourceFor(id);
    const item = sourceItems.get(id);
    if (!source || !item) return;
    const inMore = container === moreTools;

    item.toggleAttribute('data-shell-in-more', inMore);
    source.classList.toggle('shell-more-tool', inMore);
    source.querySelector('svg')?.setAttribute('aria-hidden', 'true');
    container.appendChild(item);
    syncSourceSemantics(source);
  }

  function layoutNavigation({ preserveFocus = document.activeElement } = {}) {
    const focusedSource = sourceIds
      .map(sourceFor)
      .find((source) => source?.contains(preserveFocus));
    const focusWasInMore = morePanel.contains(preserveFocus);
    const primaryIds = mobileQuery.matches
      ? mobilePrimaryIds
      : wideDesktopQuery.matches
        ? wideDesktopPrimaryIds
        : desktopPrimaryIds;
    const primarySet = new Set(primaryIds);

    primaryIds.forEach((id) => moveSourceItem(id, tabNavScroll));
    sourceIds.filter((id) => !primarySet.has(id)).forEach((id) => moveSourceItem(id, moreTools));
    syncActiveState();
    if (focusedSource) {
      const remainsVisible = primarySet.has(focusedSource.id) || !morePanel.hidden;
      (remainsVisible ? focusedSource : moreButton).focus({ preventScroll: true });
    } else if (focusWasInMore && morePanel.hidden) {
      moreButton.focus({ preventScroll: true });
    }
  }

  function syncActiveState() {
    const hiddenActive = Array.from(moreTools.querySelectorAll('.tab-pill')).some((source) => {
      return source.classList.contains('tab-pill-active');
    });
    moreButton.classList.toggle('is-active', hiddenActive);
    syncSkipDestination();
  }

  function applyLocale() {
    const language = currentLanguage();
    const copy = copyForLanguage(language);
    const accessibility = copy.accessibility || fallbackShellCopy.accessibility;
    const moreLabel = moreButton.querySelector('[data-shell-more-label]');
    const moreTitle = morePanel.querySelector('[data-shell-more-title]');

    if (moreLabel) moreLabel.textContent = copy.more;
    if (moreTitle) moreTitle.textContent = copy.moreTools;
    moreLinks.querySelectorAll('[data-shell-more-link]').forEach((link) => {
      const key = link.dataset.shellMoreLink;
      link.textContent = copy[key] || fallbackShellCopy[key];
    });
    moreButton.setAttribute('aria-label', copy.moreTools);
    morePanel.setAttribute('aria-label', copy.moreTools);
    moreClose.setAttribute('aria-label', copy.close);
    moreClose.setAttribute('title', copy.close);

    const commandHeader = document.querySelector('#app .command-header');
    commandHeader?.setAttribute('aria-label', copy.toolkitLabel);
    const maintenanceKicker = document.querySelector('.maintenance-preload .maintenance-kicker');
    if (maintenanceKicker) maintenanceKicker.textContent = copy.toolkitLabel;
    const deckLabel = commandHeader?.querySelector('.command-kicker');
    if (deckLabel) deckLabel.textContent = copy.deckLabel;
    const teamLine = commandHeader?.querySelector('.command-team-line');
    if (teamLine) teamLine.textContent = copy.teamLine;
    const mainLogo = commandHeader?.querySelector('.main-logo');
    const appTitle = document.getElementById('appTitle')?.textContent?.trim();
    if (mainLogo) mainLogo.alt = `${appTitle || 'RoC VTS Toolkit'} - VTS 1097`;
    if (appTitle) document.title = `${appTitle} - VTS 1097`;

    document.querySelectorAll('.tab-badge-new:not([data-i18n])').forEach((badge) => {
      badge.textContent = copy.badges.new;
    });
    document.querySelectorAll('.tab-badge-hot:not([data-i18n])').forEach((badge) => {
      badge.textContent = copy.badges.hot;
    });
    document.querySelectorAll('.tab-badge-beta:not([data-i18n])').forEach((badge) => {
      badge.textContent = badge.closest('.seasonal-admin-wrap')
        ? copy.badges.seasonal
        : copy.badges.beta;
    });

    const ariaLabels = [
      ['.maintenance-preload .maintenance-card', accessibility.maintenanceStatus],
      ['.tool-nav-shell', accessibility.primaryTools],
      ['#tabScrollLeft', accessibility.scrollTabsLeft],
      ['#tabScrollRight', accessibility.scrollTabsRight],
      ['#installAppBtn', accessibility.installApp],
      ['#themeToggle', accessibility.themeToggle],
      ['#tabOcrDashboard', accessibility.seasonalAdmin],
      ['#tabArcade', accessibility.arcadeGames],
      ['.roc-footer.site-footer', accessibility.siteInfo],
      ['.footer-tool-links', accessibility.quickTools],
      ['#messageBox', accessibility.notification],
      ['#scrollTopBtn', accessibility.scrollToTop],
    ];
    ariaLabels.forEach(([selector, value]) => {
      if (value) document.querySelector(selector)?.setAttribute('aria-label', value);
    });

    const titles = [
      ['#installAppBtn', accessibility.installApp],
      ['#themeToggle', accessibility.themeToggle],
      ['#tabOcrDashboard', accessibility.seasonalAdmin],
      ['#tabArcade', accessibility.arcadeGames],
      ['#scrollTopBtn', accessibility.backToTop],
    ];
    titles.forEach(([selector, value]) => {
      if (value) document.querySelector(selector)?.setAttribute('title', value);
    });

    if (languageShell)
      languageShell.dataset.shellLang = shortLanguageCodes[language] || language.toUpperCase();
    const selectedOption = languageSelect?.selectedOptions?.[0];
    if (languageMenuLabel && selectedOption) {
      languageMenuLabel.textContent = selectedOption.textContent?.trim() || language;
      languageMenuLabel.dataset.short = shortLanguageCodes[language] || language.toUpperCase();
    }
    languageButtons.forEach((button, code) => {
      const isSelected = code === language;
      button.classList.toggle('is-selected', isSelected);
      button.setAttribute('aria-selected', String(isSelected));
      button.tabIndex = isSelected ? 0 : -1;
    });
    syncActiveState();
  }

  function hasMoreHistoryState() {
    return Boolean(window.history.state?.[moreHistoryKey]);
  }

  function cleanMoreHistoryState() {
    const nextState = { ...(window.history.state || {}) };
    delete nextState[moreHistoryKey];
    return Object.keys(nextState).length ? nextState : null;
  }

  function pushMoreHistoryState() {
    if (hasMoreHistoryState()) return;
    try {
      window.history.pushState(
        { ...(window.history.state || {}), [moreHistoryKey]: true },
        '',
        window.location.href
      );
    } catch {}
  }

  function replaceMoreHistoryState() {
    if (!hasMoreHistoryState()) return;
    try {
      window.history.replaceState(cleanMoreHistoryState(), '', window.location.href);
    } catch {}
  }

  function setOpen(open, { restoreFocus = true, returnTarget = null } = {}) {
    const isOpen = !morePanel.hidden;
    if (open === isOpen) {
      if (open) morePanel.setAttribute('aria-modal', mobileQuery.matches ? 'true' : 'false');
      return;
    }

    if (open) {
      returnFocusTarget =
        returnTarget ||
        (document.activeElement instanceof HTMLElement ? document.activeElement : moreButton);
      morePanel.hidden = false;
      moreBackdrop.hidden = false;
      moreButton.setAttribute('aria-expanded', 'true');
      morePanel.setAttribute('aria-modal', mobileQuery.matches ? 'true' : 'false');
      document.body.classList.add('shell-more-open');
      if (mobileQuery.matches) {
        setModalBackgroundInert(true);
        previousBodyOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        bodyScrollLocked = true;
      } else {
        setModalBackgroundInert(false);
      }
      window.requestAnimationFrame(() => moreClose.focus({ preventScroll: true }));
      return;
    }

    morePanel.hidden = true;
    moreBackdrop.hidden = true;
    moreButton.setAttribute('aria-expanded', 'false');
    morePanel.setAttribute('aria-modal', 'false');
    document.body.classList.remove('shell-more-open');
    setModalBackgroundInert(false);
    if (bodyScrollLocked) {
      document.body.style.overflow = previousBodyOverflow;
      bodyScrollLocked = false;
    }
    if (restoreFocus && returnFocusTarget?.isConnected) {
      returnFocusTarget.focus({ preventScroll: true });
    }
  }

  function setModalBackgroundInert(inert) {
    if (!inert) {
      inertedByMore.forEach((element) => {
        if (element.isConnected) element.inert = false;
      });
      inertedByMore.clear();
      return;
    }

    const selector = [
      'body > :not(#app):not(script)',
      '#app > :not(#mainContent)',
      '#mainContent > :not(.tool-nav-shell)',
      '.tool-nav-inner > :not(#shellMoreBackdrop):not(#shellMorePanel)',
    ].join(',');
    document.querySelectorAll(selector).forEach((element) => {
      if (element.inert) return;
      element.inert = true;
      inertedByMore.add(element);
    });
  }

  function openMore({ fromHistory = false } = {}) {
    setLanguageMenuOpen(false, { restoreFocus: false });
    setOpen(true, { returnTarget: fromHistory ? moreButton : null });
    if (!fromHistory) pushMoreHistoryState();
  }

  function dismissMore({ restoreFocus = true, consumeHistory = true } = {}) {
    const shouldGoBack = consumeHistory && hasMoreHistoryState();
    setOpen(false, { restoreFocus });
    if (shouldGoBack) window.history.back();
    else if (!consumeHistory) replaceMoreHistoryState();
  }

  function prefersReducedMotion() {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  }

  function focusTabDestination(tabName, { scroll = false } = {}) {
    if (!tabName) return;
    window.requestAnimationFrame(() => {
      const section = document.getElementById(`${tabName}Section`);
      if (!section || section.classList.contains('hidden')) return;
      const target = scroll ? section : section.querySelector('h1, h2, h3') || section;
      const hadTabIndex = target.hasAttribute('tabindex');
      if (!hadTabIndex) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      if (scroll) {
        target.scrollIntoView({
          block: 'start',
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
      }
      if (!hadTabIndex) {
        target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
      }
    });
  }

  function closeMoreForNavigation(source) {
    const tabName = internalHashes.get(source.id);
    const activeHash = resolveCanonicalHashTabName();

    setOpen(false, { restoreFocus: false });
    focusTabDestination(tabName);
    if (!hasMoreHistoryState()) return;
    if (tabName && tabName === activeHash) {
      window.history.back();
      return;
    }
    replaceMoreHistoryState();
  }

  function visiblePanelControls() {
    return Array.from(morePanel.querySelectorAll('button, a[href]')).filter((element) => {
      return !element.disabled && element.getClientRects().length > 0;
    });
  }

  // Two destinations that are not top-level tabs: the PDF downloads page, and
  // the Buildings planner, which is the Research & Towers ▸ Buildings sub-tab.
  // Built here rather than in index.html, which has no byte headroom.
  const moreLinks = document.createElement('div');
  moreLinks.className = 'shell-more-links';
  [
    ['competitionLink', 'vtsscore.html'],
    ['downloadsLink', 'downloads.html'],
    ['buildingsLink', '#researchTowers?subtab=buildings'],
  ].forEach(([key, href]) => {
    const link = document.createElement('a');
    link.className = 'shell-more-link';
    link.href = href;
    link.dataset.shellMoreLink = key;
    link.textContent = fallbackShellCopy[key];
    link.addEventListener('click', () => {
      // Close without history.back(): going back would undo the navigation.
      if (!morePanel.hidden) dismissMore({ restoreFocus: false, consumeHistory: false });
    });
    moreLinks.append(link);
  });
  moreTools.after(moreLinks);

  buildLanguageMenu();

  sourceIds.forEach((id) => {
    const source = sourceFor(id);
    const item = source?.closest('.tab-item');
    if (!source || !item) return;
    sourceItems.set(id, item);
    source.addEventListener('click', () => {
      if (!moreTools.contains(item)) return;
      closeMoreForNavigation(source);
    });
  });
  skipCurrentTool?.addEventListener('click', (event) => {
    event.preventDefault();
    focusTabDestination(activeTabName(), { scroll: true });
  });
  layoutNavigation();

  let sourceSyncQueued = false;
  const sourceObserver = new MutationObserver(() => {
    if (sourceSyncQueued) return;
    sourceSyncQueued = true;
    window.requestAnimationFrame(() => {
      sourceSyncQueued = false;
      syncAllSourceSemantics();
      syncActiveState();
    });
  });
  sourceIds.forEach((id) => {
    const source = sourceFor(id);
    if (source) {
      sourceObserver.observe(source, {
        attributes: true,
        childList: true,
        characterData: true,
        subtree: true,
        attributeFilter: [
          'aria-label',
          'aria-controls',
          'aria-pressed',
          'aria-selected',
          'class',
          'role',
        ],
      });
      const panel = document.getElementById(`${internalHashes.get(id)}Section`);
      if (panel) sourceObserver.observe(panel, { attributes: true, attributeFilter: ['role'] });
    }
  });

  moreButton.addEventListener('click', () => {
    if (morePanel.hidden) openMore();
    else dismissMore();
  });
  moreClose.addEventListener('click', () => dismissMore());
  moreBackdrop.addEventListener('click', () => dismissMore());

  languageMenuButton?.addEventListener('click', () =>
    setLanguageMenuOpen(languageMenu?.hidden ?? false)
  );
  languageMenuButton?.addEventListener('keydown', (event) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    setLanguageMenuOpen(true, { focusSelected: false });
    const selectedIndex = visibleLanguageButtons().indexOf(languageButtons.get(currentLanguage()));
    if (event.key === 'Home') focusLanguageButton(0);
    else if (event.key === 'End') focusLanguageButton(visibleLanguageButtons().length - 1);
    else focusLanguageButton(selectedIndex + (event.key === 'ArrowUp' ? -1 : 1));
  });

  document.addEventListener('pointerdown', (event) => {
    if (
      !languageMenu?.hidden &&
      !languageShell?.contains(event.target) &&
      !languageMenu.contains(event.target)
    ) {
      setLanguageMenuOpen(false, { restoreFocus: false });
    }
  });
  window.addEventListener('resize', positionLanguageMenu);
  window.addEventListener('scroll', positionLanguageMenu, true);

  document.addEventListener('keydown', (event) => {
    if (!languageMenu?.hidden && event.key === 'Escape') {
      event.preventDefault();
      setLanguageMenuOpen(false);
      return;
    }
    if (morePanel.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      dismissMore();
      return;
    }
    if (!mobileQuery.matches || event.key !== 'Tab') return;

    const controls = visiblePanelControls();
    if (!controls.length) return;
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  languageSelect?.addEventListener('change', () => window.setTimeout(applyLocale, 0));
  // The app applies a stored or URL language with `languageSelect.value = x`,
  // which fires no change event, so the button kept the old label. Re-sync on
  // every programmatic set of this element as well.
  if (languageSelect) {
    ['value', 'selectedIndex'].forEach((property) => {
      const native = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, property);
      if (!native?.set || !native.get) return;
      Object.defineProperty(languageSelect, property, {
        configurable: true,
        enumerable: native.enumerable,
        get() {
          return native.get.call(this);
        },
        set(next) {
          native.set.call(this, next);
          window.setTimeout(applyLocale, 0);
        },
      });
    });
  }
  window.addEventListener('edenLanguageUpdate', applyLocale);
  window.addEventListener('hashchange', syncActiveState);
  window.addEventListener('popstate', () => {
    if (hasMoreHistoryState()) openMore({ fromHistory: true });
    else setOpen(false);
    syncActiveState();
  });
  window.addEventListener('pageshow', () => {
    layoutNavigation();
    if (hasMoreHistoryState()) openMore({ fromHistory: true });
    else setOpen(false, { restoreFocus: false });
    syncActiveState();
  });
  mobileQuery.addEventListener('change', () => {
    const preserveFocus = document.activeElement;
    if (!morePanel.hidden) dismissMore({ restoreFocus: false });
    else replaceMoreHistoryState();
    setLanguageMenuOpen(false, { restoreFocus: false });
    layoutNavigation({ preserveFocus });
  });
  wideDesktopQuery.addEventListener('change', () => layoutNavigation());

  window.vtsShellOpenMore = () => openMore();
  window.vtsShellCloseMore = (options) => dismissMore(options);

  applyLocale();
  if (!standaloneI18n) {
    import('./i18n/standalone-copy.js')
      .then(() => {
        standaloneI18n = window.VTSStandaloneI18n || null;
        applyLocale();
      })
      .catch(() => {
        /* English fallback remains usable if the optional domain copy fails. */
      });
  }
  document.documentElement.dataset.shellNavReady = '1';
})();

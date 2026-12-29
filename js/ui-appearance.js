// Appearance panel (16.7.10), modelled on Panelo UI's free Appearance Settings
// pattern: pick the Modern (Panelo) or Classic look, an accent colour and a
// density. Choices live in localStorage and js/theme-prepaint.js applies them
// before first paint; this file only renders the panel and updates them live.
(function installAppearancePanel(global) {
  'use strict';

  var doc = global.document;
  if (!doc || doc.getElementById('uiAppearanceTrigger')) return;

  var STORAGE = { style: 'vts_ui_style', accent: 'vts_ui_accent', density: 'vts_ui_density', hint: 'vts_ui_hint_seen' };
  var DEFAULT_ACCENT = '#38bdf8';
  var SWATCHES = [
    ['sky', '#38bdf8'],
    ['violet', '#a78bfa'],
    ['emerald', '#34d399'],
    ['amber', '#fbbf24'],
    ['rose', '#fb7185'],
  ];

  // Self-contained copy so the panel needs no change to the core catalogs.
  var COPY = {
    en: ['Appearance', 'Choose how the toolkit looks on this device.', 'Look', 'Modern', 'Classic', 'Accent color', 'Custom', 'Density', 'Comfortable', 'Compact', 'Accent and density apply to the Modern look.', 'Sky', 'Violet', 'Emerald', 'Amber', 'Rose'],
    es: ['Apariencia', 'Elige cómo se ve la herramienta en este dispositivo.', 'Estilo', 'Moderno', 'Clásico', 'Color de acento', 'Personalizado', 'Densidad', 'Cómoda', 'Compacta', 'El acento y la densidad se aplican al estilo Moderno.', 'Cielo', 'Violeta', 'Esmeralda', 'Ámbar', 'Rosa'],
    pt: ['Aparência', 'Escolha como a ferramenta aparece neste dispositivo.', 'Estilo', 'Moderno', 'Clássico', 'Cor de destaque', 'Personalizada', 'Densidade', 'Confortável', 'Compacta', 'Destaque e densidade valem para o estilo Moderno.', 'Céu', 'Violeta', 'Esmeralda', 'Âmbar', 'Rosa'],
    de: ['Darstellung', 'Lege fest, wie das Toolkit auf diesem Gerät aussieht.', 'Stil', 'Modern', 'Klassisch', 'Akzentfarbe', 'Eigene', 'Dichte', 'Bequem', 'Kompakt', 'Akzent und Dichte gelten für den modernen Stil.', 'Himmel', 'Violett', 'Smaragd', 'Bernstein', 'Rose'],
    fr: ['Apparence', 'Choisissez l’apparence de l’outil sur cet appareil.', 'Style', 'Moderne', 'Classique', 'Couleur d’accent', 'Personnalisée', 'Densité', 'Confortable', 'Compacte', 'L’accent et la densité s’appliquent au style Moderne.', 'Ciel', 'Violet', 'Émeraude', 'Ambre', 'Rose'],
    hr: ['Izgled', 'Odaberite kako alat izgleda na ovom uređaju.', 'Stil', 'Moderni', 'Klasični', 'Boja naglaska', 'Prilagođena', 'Gustoća', 'Udobna', 'Zbijena', 'Naglasak i gustoća vrijede za moderni stil.', 'Nebo', 'Ljubičasta', 'Smaragdna', 'Jantar', 'Ružičasta'],
    tr: ['Görünüm', 'Aracın bu cihazda nasıl görüneceğini seçin.', 'Stil', 'Modern', 'Klasik', 'Vurgu rengi', 'Özel', 'Yoğunluk', 'Rahat', 'Sıkı', 'Vurgu ve yoğunluk Modern stilde geçerlidir.', 'Gök', 'Mor', 'Zümrüt', 'Kehribar', 'Gül'],
    ru: ['Внешний вид', 'Выберите, как инструмент выглядит на этом устройстве.', 'Стиль', 'Современный', 'Классический', 'Акцентный цвет', 'Свой', 'Плотность', 'Свободная', 'Компактная', 'Акцент и плотность действуют в современном стиле.', 'Небо', 'Фиолетовый', 'Изумруд', 'Янтарь', 'Роза'],
    id: ['Tampilan', 'Pilih tampilan alat ini di perangkat ini.', 'Gaya', 'Modern', 'Klasik', 'Warna aksen', 'Kustom', 'Kepadatan', 'Nyaman', 'Ringkas', 'Aksen dan kepadatan berlaku untuk gaya Modern.', 'Langit', 'Ungu', 'Zamrud', 'Amber', 'Mawar'],
    zh: ['外观', '选择此设备上工具的显示方式。', '风格', '现代', '经典', '强调色', '自定义', '密度', '舒适', '紧凑', '强调色和密度仅适用于现代风格。', '天蓝', '紫罗兰', '翡翠', '琥珀', '玫瑰'],
    ar: ['المظهر', 'اختر شكل الأداة على هذا الجهاز.', 'النمط', 'حديث', 'كلاسيكي', 'لون التمييز', 'مخصص', 'الكثافة', 'مريحة', 'مضغوطة', 'يُطبَّق لون التمييز والكثافة على النمط الحديث.', 'سماوي', 'بنفسجي', 'زمردي', 'كهرماني', 'وردي'],
    kr: ['화면 설정', '이 기기에서 도구가 보이는 방식을 선택하세요.', '스타일', '모던', '클래식', '강조 색상', '사용자 지정', '밀도', '여유', '촘촘', '강조 색상과 밀도는 모던 스타일에 적용됩니다.', '하늘', '보라', '에메랄드', '앰버', '로즈'],
    it: ['Aspetto', 'Scegli come appare lo strumento su questo dispositivo.', 'Stile', 'Moderno', 'Classico', 'Colore di accento', 'Personalizzato', 'Densità', 'Comoda', 'Compatta', 'Accento e densità valgono per lo stile Moderno.', 'Cielo', 'Viola', 'Smeraldo', 'Ambra', 'Rosa'],
  };
  var KEYS = ['title', 'subtitle', 'look', 'modern', 'classic', 'accent', 'custom', 'density', 'comfortable', 'compact', 'note', 'sky', 'violet', 'emerald', 'amber', 'rose'];

  // First-visit pointer: [message, dismiss button].
  var HINT = {
    en: ['Make it yours: change the look, color and spacing here.', 'Got it'],
    es: ['Hazlo tuyo: cambia aquí el estilo, el color y el espaciado.', 'Entendido'],
    pt: ['Deixe do seu jeito: mude aqui o estilo, a cor e o espaçamento.', 'Entendi'],
    de: ['Mach es zu deinem: Stil, Farbe und Abstände änderst du hier.', 'Verstanden'],
    fr: ['À votre goût : changez ici le style, la couleur et l’espacement.', 'Compris'],
    hr: ['Prilagodite po svom: ovdje mijenjate stil, boju i razmake.', 'U redu'],
    tr: ['Kendine göre ayarla: stili, rengi ve aralıkları buradan değiştir.', 'Tamam'],
    ru: ['Настройте под себя: стиль, цвет и отступы меняются здесь.', 'Понятно'],
    id: ['Atur sesukamu: ubah gaya, warna, dan jarak di sini.', 'Mengerti'],
    zh: ['按你的喜好设置：在这里更改风格、颜色和间距。', '知道了'],
    ar: ['خصّصها كما تحب: غيّر النمط واللون والمسافات من هنا.', 'حسنًا'],
    kr: ['내 취향대로: 여기에서 스타일, 색상, 간격을 바꿀 수 있어요.', '확인'],
    it: ['Personalizzalo: cambia qui stile, colore e spaziatura.', 'Ho capito'],
  };

  function currentLanguage() {
    var lang = '';
    try {
      lang = global.localStorage.getItem('vts_hero_lang') || '';
    } catch (e) {
      lang = '';
    }
    if (!COPY[lang]) lang = (doc.documentElement.getAttribute('lang') || 'en').slice(0, 2).toLowerCase();
    if (lang === 'ko') lang = 'kr';
    return COPY[lang] ? lang : 'en';
  }

  function t(key) {
    return COPY[currentLanguage()][KEYS.indexOf(key)] || COPY.en[KEYS.indexOf(key)];
  }

  function read(key) {
    try {
      return global.localStorage.getItem(STORAGE[key]);
    } catch (e) {
      return null;
    }
  }

  function write(key, value) {
    try {
      if (value === null) global.localStorage.removeItem(STORAGE[key]);
      else global.localStorage.setItem(STORAGE[key], value);
    } catch (e) {
      // The choice still applies for this visit.
    }
  }

  function accentForeground(hex) {
    var channel = function (offset) {
      var c = parseInt(hex.slice(offset, offset + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    var luminance = 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
    return luminance > 0.3 ? '#04121f' : '#ffffff';
  }

  function state() {
    var accent = read('accent');
    return {
      style: read('style') === 'classic' ? 'classic' : 'panelo',
      accent: /^#[0-9a-f]{6}$/i.test(accent || '') ? accent.toLowerCase() : DEFAULT_ACCENT,
      density: read('density') === 'compact' ? 'compact' : 'comfortable',
    };
  }

  function apply(next) {
    var root = doc.documentElement;
    root.setAttribute('data-ui-style', next.style);
    if (next.density === 'compact') root.setAttribute('data-ui-density', 'compact');
    else root.removeAttribute('data-ui-density');
    if (next.accent === DEFAULT_ACCENT) {
      root.style.removeProperty('--pn-accent-user');
      root.style.removeProperty('--pn-accent-user-fg');
    } else {
      root.style.setProperty('--pn-accent-user', next.accent);
      root.style.setProperty('--pn-accent-user-fg', accentForeground(next.accent));
    }
  }

  function el(tag, attrs, children) {
    var node = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (name) {
      if (name === 'text') node.textContent = attrs[name];
      else node.setAttribute(name, attrs[name]);
    });
    (children || []).forEach(function (child) {
      node.appendChild(child);
    });
    return node;
  }

  var trigger = el('button', {
    id: 'uiAppearanceTrigger',
    type: 'button',
    class: 'ui-appearance-trigger',
    'aria-haspopup': 'dialog',
    'aria-expanded': 'false',
    'aria-controls': 'uiAppearancePanel',
  });
  trigger.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">' +
    '<path stroke-linecap="round" stroke-linejoin="round" d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.9 1.4-1.8l-.4-1a1.6 1.6 0 0 1 1.5-2.2H17a4 4 0 0 0 4-4c0-5-4-9-9-9Z"/>' +
    '<circle cx="7.5" cy="11" r="1.2" fill="currentColor" stroke="none"/><circle cx="10.5" cy="7.2" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="7.8" r="1.2" fill="currentColor" stroke="none"/></svg>';

  var panel = el('div', {
    id: 'uiAppearancePanel',
    class: 'ui-appearance-panel',
    role: 'dialog',
    'aria-modal': 'false',
    'aria-labelledby': 'uiAppearanceTitle',
    hidden: '',
  });

  function segment(name, options, selected, onPick) {
    var group = el('div', { class: 'ui-appearance-segment', role: 'group', 'data-ui-setting': name });
    options.forEach(function (option) {
      var button = el('button', {
        type: 'button',
        'data-value': option,
        'aria-pressed': String(option === selected),
        text: t(option === 'panelo' ? 'modern' : option),
      });
      button.addEventListener('click', function () {
        onPick(option);
      });
      group.appendChild(button);
    });
    return group;
  }

  function render() {
    var current = state();
    var labelId = function (name) {
      return 'uiAppearance' + name + 'Label';
    };
    panel.textContent = '';
    panel.appendChild(el('p', { id: 'uiAppearanceTitle', class: 'ui-appearance-title', text: t('title') }));
    panel.appendChild(el('p', { class: 'ui-appearance-subtitle', text: t('subtitle') }));

    var lookGroup = el('div', { class: 'ui-appearance-group' }, [
      el('span', { id: labelId('Look'), class: 'ui-appearance-label', text: t('look') }),
    ]);
    var look = segment('style', ['panelo', 'classic'], current.style, function (value) {
      write('style', value === 'classic' ? 'classic' : null);
      update();
    });
    look.setAttribute('aria-labelledby', labelId('Look'));
    lookGroup.appendChild(look);
    panel.appendChild(lookGroup);

    var swatches = el('div', { class: 'ui-appearance-swatches', role: 'group', 'aria-labelledby': labelId('Accent') });
    var matchedPreset = false;
    SWATCHES.forEach(function (swatch) {
      var pressed = swatch[1] === current.accent;
      if (pressed) matchedPreset = true;
      var button = el('button', {
        type: 'button',
        class: 'ui-appearance-swatch',
        'data-accent': swatch[1],
        'aria-label': t(swatch[0]),
        title: t(swatch[0]),
        'aria-pressed': String(pressed),
      });
      // Set through CSSOM, not a style attribute, so pages with a strict
      // style-src Content-Security-Policy accept it.
      button.style.setProperty('--swatch', swatch[1]);
      button.addEventListener('click', function () {
        write('accent', swatch[1] === DEFAULT_ACCENT ? null : swatch[1]);
        update();
      });
      swatches.appendChild(button);
    });
    var picker = el('input', {
      type: 'color',
      value: current.accent,
      'aria-label': t('custom'),
      'data-accent-custom': '',
    });
    picker.addEventListener('change', function () {
      write('accent', picker.value.toLowerCase());
      update();
    });
    var customLabel = el('label', { class: 'ui-appearance-custom' }, [picker]);
    customLabel.appendChild(doc.createTextNode(t('custom')));
    if (!matchedPreset) customLabel.setAttribute('data-active', 'true');
    swatches.appendChild(customLabel);
    panel.appendChild(
      el('div', { class: 'ui-appearance-group' }, [
        el('span', { id: labelId('Accent'), class: 'ui-appearance-label', text: t('accent') }),
        swatches,
      ])
    );

    var densityGroup = el('div', { class: 'ui-appearance-group' }, [
      el('span', { id: labelId('Density'), class: 'ui-appearance-label', text: t('density') }),
    ]);
    var density = segment('density', ['comfortable', 'compact'], current.density, function (value) {
      write('density', value === 'compact' ? 'compact' : null);
      update();
    });
    density.setAttribute('aria-labelledby', labelId('Density'));
    densityGroup.appendChild(density);
    panel.appendChild(densityGroup);
    panel.appendChild(el('p', { class: 'ui-appearance-note', text: t('note') }));

    trigger.setAttribute('aria-label', t('title'));
    trigger.setAttribute('title', t('title'));
  }

  function update() {
    apply(state());
    var focusedValue = doc.activeElement && panel.contains(doc.activeElement)
      ? doc.activeElement.getAttribute('data-value') || doc.activeElement.getAttribute('data-accent')
      : null;
    render();
    if (focusedValue) {
      var again = panel.querySelector('[data-value="' + focusedValue + '"], [data-accent="' + focusedValue + '"]');
      if (again) again.focus();
    }
  }

  function position() {
    var box = trigger.getBoundingClientRect();
    var width = panel.offsetWidth || 320;
    var left = Math.min(Math.max(12, box.right - width), global.innerWidth - width - 12);
    panel.style.top = Math.round(box.bottom + 8) + 'px';
    panel.style.left = Math.round(Math.max(12, left)) + 'px';
  }

  // Shown once, to players who have never changed or opened these settings.
  var hint = null;

  function hintWanted() {
    return (
      !doc.documentElement.classList.contains('is-embedded') &&
      !['style', 'accent', 'density', 'hint'].some(function (key) {
        return read(key) !== null;
      })
    );
  }

  function placeHint() {
    if (!hint) return;
    var box = trigger.getBoundingClientRect();
    var onScreen = box.width > 0 && box.bottom > 0 && box.top < global.innerHeight;
    hint.style.visibility = onScreen ? '' : 'hidden';
    if (!onScreen) return;
    var width = hint.offsetWidth;
    var middle = box.left + box.width / 2;
    var left = Math.max(12, Math.min(middle - width / 2, global.innerWidth - width - 12));
    hint.style.left = Math.round(left) + 'px';
    hint.style.top = Math.round(box.bottom + 12) + 'px';
    hint.style.setProperty('--hint-arrow', Math.round(middle - left) + 'px');
  }

  function hideHint() {
    if (!hint) return;
    hint.remove();
    hint = null;
    trigger.classList.remove('is-hinted');
    global.removeEventListener('scroll', placeHint, true);
    global.removeEventListener('resize', placeHint);
  }

  function showHint(triesLeft) {
    if (hint || !hintWanted() || !panel.hidden) return;
    // Wait until the button is really on screen, not under a loader or dialog.
    var box = trigger.getBoundingClientRect();
    if (trigger.isConnected && (box.bottom <= 0 || box.top >= global.innerHeight)) {
      // Deep links scroll past the header; point at it once it scrolls back in.
      var seen = new IntersectionObserver(function (entries) {
        if (!entries[entries.length - 1].isIntersecting) return;
        seen.disconnect();
        global.setTimeout(function () {
          showHint(8);
        }, 400);
      });
      seen.observe(trigger);
      return;
    }
    var top = trigger.isConnected
      ? doc.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
      : null;
    if (!top || !trigger.contains(top) || trigger.classList.contains('ui-appearance-trigger--floating')) {
      if (triesLeft > 0)
        global.setTimeout(function () {
          showHint(triesLeft - 1);
        }, 1500);
      return;
    }
    var text = HINT[currentLanguage()] || HINT.en;
    var message = el('p', { id: 'uiAppearanceHintText', text: text[0] });
    var dismiss = el('button', { type: 'button', text: text[1] });
    hint = el('div', { id: 'uiAppearanceHint', class: 'ui-appearance-hint', role: 'note' }, [
      message,
      dismiss,
    ]);
    dismiss.addEventListener('click', function () {
      hideHint();
      trigger.focus({ preventScroll: true });
    });
    doc.body.appendChild(hint);
    trigger.classList.add('is-hinted');
    write('hint', '1');
    placeHint();
    global.addEventListener('scroll', placeHint, { capture: true, passive: true });
    global.addEventListener('resize', placeHint);
  }

  function open() {
    hideHint();
    write('hint', '1');
    render();
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    position();
    var first = panel.querySelector('button[aria-pressed="true"]');
    if (first) first.focus();
  }

  function close(returnFocus) {
    if (panel.hidden) return;
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (returnFocus) trigger.focus();
  }

  trigger.addEventListener('click', function () {
    if (panel.hidden) open();
    else close(false);
  });
  doc.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (!panel.hidden) close(true);
    else hideHint();
  });
  doc.addEventListener('pointerdown', function (event) {
    if (!panel.hidden && !panel.contains(event.target) && !trigger.contains(event.target)) close(false);
  });
  global.addEventListener('resize', function () {
    if (!panel.hidden) position();
  });

  // Where the trigger sits on each page: next to the theme toggle when the
  // page has one, else at the start of the page's own header actions. Pages
  // with neither get a small floating button in the corner.
  var ANCHORS = [
    ['#themeToggle', 'after'],
    ['#vtsScoreThemeToggle', 'after'],
    ['[data-specialization-theme-toggle]', 'after'],
    ['.account-topbar-actions', 'prepend'],
    ['.battle-topbar-actions', 'prepend'],
    ['.specialization-toolbar', 'prepend'],
  ];

  function findAnchor() {
    for (var i = 0; i < ANCHORS.length; i++) {
      var el = doc.querySelector(ANCHORS[i][0]);
      if (el && el.parentNode) return { el: el, how: ANCHORS[i][1] };
    }
    return null;
  }

  function place(allowFloating) {
    var anchor = findAnchor();
    if (anchor) {
      trigger.classList.remove('ui-appearance-trigger--floating');
      if (anchor.how === 'after') {
        if (anchor.el.nextSibling !== trigger)
          anchor.el.parentNode.insertBefore(trigger, anchor.el.nextSibling);
      } else if (anchor.el.firstChild !== trigger) {
        anchor.el.insertBefore(trigger, anchor.el.firstChild);
      }
      return;
    }
    if (!allowFloating || (trigger.isConnected && trigger.parentNode === doc.body)) return;
    trigger.classList.add('ui-appearance-trigger--floating');
    doc.body.appendChild(trigger);
  }

  function mount() {
    place(false);
    doc.body.appendChild(panel);
    render();
    new MutationObserver(function () {
      render();
      if (hint) {
        var text = HINT[currentLanguage()] || HINT.en;
        hint.firstChild.textContent = text[0];
        hint.lastChild.textContent = text[1];
        placeHint();
      }
    }).observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });
    // Some tools render their header from script (and re-render it on a
    // language change), so keep the trigger attached as the page changes.
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      global.requestAnimationFrame(function () {
        pending = false;
        if (!trigger.isConnected || trigger.classList.contains('ui-appearance-trigger--floating'))
          place(true);
      });
    }).observe(doc.body, { childList: true, subtree: true });
    // Give script-rendered headers a moment before falling back to the corner.
    global.setTimeout(function () {
      if (!trigger.isConnected) place(true);
    }, 1200);
    global.setTimeout(function () {
      showHint(8);
    }, 2500);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})(window);

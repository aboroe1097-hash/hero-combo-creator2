// The Map Planner's side panels: one is open at a time, so the map keeps its room.
const tabs = () => [...document.querySelectorAll('#edenMapRoot [data-eden-side]')];

/** Show one side panel: structures, layers, mission or plans. */
export function openEdenMapPanel(name, { focus = false } = {}) {
  if (!name || !tabs().some((tab) => tab.dataset.edenSide === name)) return;
  for (const tab of tabs()) {
    const on = tab.dataset.edenSide === name;
    tab.setAttribute('aria-selected', String(on));
    tab.tabIndex = on ? 0 : -1;
    if (on && focus) tab.focus();
  }
  document.querySelectorAll('#edenMapRoot [data-eden-side-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.edenSidePanel !== name;
  });
}

export function setupEdenMapPanels() {
  for (const tab of tabs()) {
    tab.addEventListener('click', () => openEdenMapPanel(tab.dataset.edenSide));
    tab.addEventListener('keydown', (event) => {
      const all = tabs();
      const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
      const at = all.indexOf(tab);
      const to = {
        ArrowRight: at + rtl,
        ArrowLeft: at - rtl,
        Home: 0,
        End: all.length - 1,
      }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      // The map listens for the arrow keys on the whole page; here they move between tabs.
      event.stopPropagation();
      openEdenMapPanel(all.at(to % all.length).dataset.edenSide, { focus: true });
    });
  }
}

/* Admin tool rail (16.7.12).
 *
 * Wraps the two admin tool menus (the season workspace and the alliance
 * tools) in one <aside class="pn-admin-rail">. The wrapper is
 * `display: contents` by default, so the Classic look and phones lay out
 * exactly as before; css/panelo-admin-v16.css turns it into a sticky
 * sidebar for the Modern look on wide screens. Nothing is removed or
 * re-wired: the same buttons move together, keeping their ids and
 * listeners.
 */
(function (global) {
  'use strict';
  var doc = global.document;
  if (!doc || !doc.body) return;

  function wrap() {
    var container = doc.querySelector('#ocrDashboardRoot .dash-container');
    if (!container || container.querySelector(':scope > .pn-admin-rail')) return !!container;
    var season = container.querySelector(':scope > .dash-season-scope');
    var alliance = container.querySelector(':scope > .dash-subtab-nav[data-subtab-scope="global"]');
    if (!season || !alliance) return false;
    var rail = doc.createElement('aside');
    rail.className = 'pn-admin-rail';
    rail.setAttribute('aria-label', 'Admin tools');
    container.insertBefore(rail, season);
    rail.appendChild(season);
    rail.appendChild(alliance);
    return true;
  }

  if (wrap()) return;
  var observer = new MutationObserver(function () {
    if (wrap()) observer.disconnect();
  });
  observer.observe(doc.body, { childList: true, subtree: true });
})(window);

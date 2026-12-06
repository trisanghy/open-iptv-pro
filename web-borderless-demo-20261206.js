/* URL-only Borderless V6 demo. No preference, player or library changes. */
(() => {
  'use strict';
  const query = new URLSearchParams(location.search);
  if (!query.has('demoboderless') && !query.has('demoborderless')) return;
  document.documentElement.dataset.oipBorderless = 'true';
  const css = document.createElement('style');
  css.id = 'oip-borderless-demo';
  css.textContent = `
/* One continuous canvas, in the currently selected palette. */
html[data-oip-borderless="true"][data-theme][data-ui-style] {
  --bl-top: var(--ui-navigation,var(--surface,var(--bg)));
  --bl-bottom: color-mix(in srgb,var(--bl-top) 88%,white);
  --bl-corner: color-mix(in srgb,var(--bl-top) 85%,var(--accent,#9298aa));
  --bl-control: color-mix(in srgb,var(--text) 7%,transparent);
  --bl-active: color-mix(in srgb,var(--accent) 17%,transparent);
}
html[data-oip-borderless="true"][data-theme="light"][data-ui-style] {
  --bl-bottom: color-mix(in srgb,var(--bl-top) 78%,white);
  --bl-corner: color-mix(in srgb,var(--bl-top) 90%,var(--accent));
}
html[data-oip-borderless="true"][data-theme="amoled"][data-ui-style]:not([data-ui-style="softgray"]) {
  --bl-top:#000;--bl-bottom:#111;--bl-corner:#151515;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body {
  background:linear-gradient(165deg,var(--bl-top) 0%,var(--bl-top) 13%,transparent 68%),
    linear-gradient(110deg,var(--bl-bottom),var(--bl-corner)) fixed !important;
  background-attachment:fixed!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell,
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell :is(#appSidebar,.main,.topbar,.content,.footer,.sidebar-bottom,.page,.tv-layout,.watch-panel,.channel-panel,.channel-list,.panel-header,.player-control-card,.control-layout-bottom,.epg-current-card,.compact-tools,.advanced-timebar,.web-hub-main,.web-hub-side-card,.theme-guide-panel,.theme-channel-strip,.settings-card,.source-card,.source-hub-section,.folder-card,.fav-card,.epg-row,.epg-source-card,.epg-day-channel,.settings-accordion-heading,.settings-accordion-content,.source-repair-action-card,.source-repair-log-card,.source-repair-statistics,.source-repair-progress,.folder-manager,.health-table) {
  background:transparent!important;
  border-color:transparent!important;
  box-shadow:none!important;
  backdrop-filter:none!important;
  -webkit-backdrop-filter:none!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell>#appSidebar,
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell .main>.topbar,
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-tv :is(.channel-panel,.watch-panel,.player-control-card,.epg-current-card,.web-hub-main,.web-hub-side-card) {
  background:transparent!important;border-color:transparent!important;box-shadow:none!important;
  border-radius:0!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-tv :is(.folder-header,.folder-actions,.filter-tabs,.channel-item,.web-hub-tile,.web-hub-tab),
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #appSidebar .nav {
  background:transparent!important;border-color:transparent!important;box-shadow:none!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell :is(.filter-box,.btn-subtle,.icon-btn,.quick-btn,.filter-tab,.folder-actions button,.web-hub-chip,.web-hub-view,.web-hub-arrow,.manual-link-picker select,.view-mode select) {
  background:var(--bl-control)!important;border-color:transparent!important;box-shadow:none!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell :is(.filter-box input) {background:transparent!important;border-color:transparent!important}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #appSidebar .nav.active,
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-tv :is(.filter-tab.active,.channel-item.current,.channel-item.selected,.web-hub-tile.current,.web-hub-chip.active,.web-hub-view.active) {
  background:var(--bl-active)!important;border-color:transparent!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-tv :is(.channel-item,.web-hub-tile):hover,
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #appSidebar .nav:not(.active):hover {
  background:var(--bl-control)!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-tv #playerBox:not(:fullscreen) {
  background:#000!important;border-color:transparent!important;box-shadow:none!important;
  border-radius:10px!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell :is(button,a,input,select,summary,[tabindex]):focus-visible {
  outline:2px solid var(--accent)!important;outline-offset:2px;
}
/* Keep the existing thin paint-only channel/right scroll indicators.
   Do not change layout, player aspect ratio, native fullscreen or dialogs. */
`;
  document.head.append(css);
})();

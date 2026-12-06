/* Web Online Borderless (approved V10), default since 2026-12-06. No preference, player or library changes. */
(() => {
  'use strict';
  const query = new URLSearchParams(location.search);
  // Keep the original appearance available for a single visit, without saving preferences.
  if (query.get('borderless') === '0') return;
  document.documentElement.dataset.oipBorderless = 'true';
  const css = document.createElement('style');
  css.id = 'oip-borderless';
  css.textContent = `
/* One continuous canvas, in the currently selected palette. */
html[data-oip-borderless="true"][data-theme][data-ui-style] {
  --bl-top: color-mix(in srgb,var(--ui-navigation,var(--surface,var(--bg))) 95%,black);
  --bl-bottom: color-mix(in srgb,var(--bl-top) 93%,white);
  --bl-corner: color-mix(in srgb,var(--bl-top) 90%,var(--accent,#9298aa));
  --bl-control: color-mix(in srgb,var(--text) 7%,transparent);
  --bl-active: color-mix(in srgb,var(--accent) 17%,transparent);
}
html[data-oip-borderless="true"][data-theme="light"][data-ui-style] {
  --bl-top: color-mix(in srgb,var(--ui-navigation,var(--surface,var(--bg))) 98%,black);
  --bl-bottom: color-mix(in srgb,var(--bl-top) 85%,white);
  --bl-corner: color-mix(in srgb,var(--bl-top) 90%,var(--accent));
}
html[data-oip-borderless="true"][data-theme="amoled"][data-ui-style]:not([data-ui-style="softgray"]) {
  --bl-top:#000;--bl-bottom:#0c0c0c;--bl-corner:#101010;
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
/* V7: keep distinct surfaces, without drawn outlines or blurred seams.
   Each block follows the common canvas and receives only a flat tonal overlay. */
html[data-oip-borderless="true"][data-theme][data-ui-style] {
  --bl-nav-block: color-mix(in srgb,var(--text) 3.5%,transparent);
  --bl-panel-block: color-mix(in srgb,var(--text) 6.5%,transparent);
  --bl-inner-block: color-mix(in srgb,var(--text) 4%,transparent);
  --bl-control: color-mix(in srgb,var(--text) 8%,transparent);
}
html[data-oip-borderless="true"][data-theme="light"][data-ui-style] {
  --bl-nav-block: color-mix(in srgb,var(--text) 3.5%,transparent);
  --bl-panel-block: color-mix(in srgb,var(--text) 5.5%,transparent);
  --bl-inner-block: color-mix(in srgb,var(--text) 4%,transparent);
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell>#appSidebar {
  background:var(--bl-nav-block)!important;
  border-color:transparent!important;
  box-shadow:none!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell .main>.topbar {
  background:transparent!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-tv :is(.channel-panel,.player-control-card,.web-hub-main,.web-hub-side-card,.theme-guide-panel,.theme-channel-strip,.compact-tools,.advanced-timebar),
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell :is(.settings-card,.source-card,.folder-card,.fav-card,.epg-row,.epg-source-card,.epg-day-channel,.source-hub-section,.source-repair-action-card,.source-repair-log-card,.source-repair-statistics,.source-repair-progress,.health-table) {
  background:var(--bl-panel-block)!important;
  border-color:transparent!important;
  border-radius:14px!important;
  box-shadow:none!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-tv :is(.watch-panel,.channel-list,.panel-header,.control-layout-bottom) {
  background:transparent!important;
  border-color:transparent!important;
  box-shadow:none!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-tv .epg-current-card {
  background:var(--bl-inner-block)!important;
  border-color:transparent!important;
  border-radius:10px!important;
  box-shadow:none!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-tv .player-control-card :is(.playing-info,.controls,.control-layout-top,.control-layout-bottom,.control-group) {
  border-color:transparent!important;
  box-shadow:none!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-tv .channel-panel :is(.folder-header,.channel-list,.channel-drag-hint,.filter-tabs,.folder-actions) {
  border-color:transparent!important;
  box-shadow:none!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style][data-iptv-device="mobile"] body #appShell>#appSidebar {
  background:color-mix(in srgb,var(--bl-top) 95%,var(--text))!important;
}
/* V9: tighter desktop seams; preserve the collapsed-channel reopening tab. */
@media (min-width: 721px) {
  html[data-oip-borderless="true"][data-theme][data-ui-style]:not([data-iptv-device="mobile"]) body #appShell .main>.content:has(#page-tv.active-page) {
    padding:6px!important;
  }
  html[data-oip-borderless="true"][data-theme][data-ui-style]:not([data-iptv-device="mobile"]) body #appShell #page-tv .tv-layout,
  html[data-oip-borderless="true"][data-theme][data-ui-style]:not([data-iptv-device="mobile"]) body #appShell #page-tv .watch-panel {
    gap:6px!important;
  }
  html[data-oip-borderless="true"][data-theme][data-ui-style]:not([data-iptv-device="mobile"]):not([data-channel-panel-visible="false"]) body #appShell #page-tv .tv-layout {
    padding-inline:0!important;
  }
  html[data-oip-borderless="true"][data-theme][data-ui-style]:not([data-iptv-device="mobile"]) body #appShell #page-tv :is(.channel-panel,.player-control-card) {
    border-radius:10px!important;
  }
}
/* V10: softly defined channel tiles, quiet favorite affordances. */
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-tv #webChannelHub.web-hub-unified .web-hub-tile:not(.current) {
  background:color-mix(in srgb,var(--text) 5%,transparent)!important;
  border-color:transparent!important;
  box-shadow:none!important;
  border-radius:10px!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-tv #webChannelHub.web-hub-unified .web-hub-tile:not(.current):is(:hover,:focus-within) {
  background:color-mix(in srgb,var(--text) 9%,transparent)!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-tv #webChannelHub.web-hub-unified .web-hub-tile.current {
  background:var(--bl-active)!important;
  border-color:transparent!important;
  box-shadow:none!important;
}
@media (hover:hover) and (pointer:fine) {
  html[data-oip-borderless="true"] #page-tv #webChannelHub.web-hub-unified .web-hub-favorite:not(.marked) {
    opacity:0!important;
    pointer-events:none;
    transition:opacity 120ms ease;
  }
  html[data-oip-borderless="true"] #page-tv #webChannelHub.web-hub-unified .web-hub-tile:is(:hover,:focus-within) .web-hub-favorite:not(.marked),
  html[data-oip-borderless="true"] #page-tv #webChannelHub.web-hub-unified .web-hub-favorite:not(.marked):focus-visible {
    opacity:1!important;
    pointer-events:auto;
  }
}
html[data-oip-borderless="true"] #page-tv #webChannelHub.web-hub-unified .web-hub-favorite.marked {
  opacity:1!important;
  pointer-events:auto;
  color:#e9b75d!important;
}
@media (prefers-reduced-motion:reduce) {
  html[data-oip-borderless="true"] #page-tv #webChannelHub.web-hub-unified .web-hub-favorite {transition:none!important}
}
/* Web-wide Borderless card consistency: individual items, not entire grids. */
html[data-oip-borderless="true"][data-theme][data-ui-style] {
  --bl-item-block: color-mix(in srgb,var(--text) 6.5%,transparent);
  --bl-item-hover: color-mix(in srgb,var(--text) 10%,transparent);
}
html[data-oip-borderless="true"][data-theme="light"][data-ui-style] {
  --bl-item-block: color-mix(in srgb,var(--text) 5.5%,transparent);
  --bl-item-hover: color-mix(in srgb,var(--text) 9%,transparent);
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-folders #folderManager .folder-card,
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-fav #favoriteList .fav-card,
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-epg :is(.epg-row.epg-day-channel,.epg-row,.epg-tools-fold,.epg-summary),
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-settings .settings-grid :is(.settings-card,.settings-accordion) {
  background:var(--bl-item-block)!important;
  border-color:transparent!important;
  border-radius:10px!important;
  box-shadow:none!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-settings .settings-accordion>:is(.settings-accordion-heading,.settings-accordion-content),
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-epg .epg-day-channel>.epg-channel-heading {
  background:transparent!important;
  border-color:transparent!important;
  box-shadow:none!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-settings .settings-accordion[open]>.settings-accordion-heading,
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-epg .epg-day-channel[open]>.epg-channel-heading {
  background:var(--bl-inner-block)!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-folders #folderManager .folder-card:is(.drag-over,.channel-drop-target) {
  background:var(--bl-active)!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-folders #folderManager .folder-card-actions button,
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-fav #favoriteList .fav-card .fav-unstar {
  background:var(--bl-control)!important;
  border-color:transparent!important;
  box-shadow:none!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-tv #channelList .folder-header {
  background:var(--bl-inner-block)!important;
  border-color:transparent!important;
  border-radius:8px!important;
}
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-tv #channelList .folder-header:is(.drag-over,.channel-drop-target) {
  background:var(--bl-active)!important;
}
@media (hover:hover) and (pointer:fine) {
  html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-fav #favoriteList .fav-card:hover,
  html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-epg .epg-row:not([open]):hover,
  html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-settings .settings-accordion:not([open])>.settings-accordion-heading:hover {
    background:var(--bl-item-hover)!important;
    outline:none;
  }
  html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-folders #folderManager .folder-card-actions button:not(:disabled):hover,
  html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell #page-fav #favoriteList .fav-unstar:hover {
    background:var(--bl-active)!important;
  }
}
/* Keyboard focus and drag targets retain their functional outlines. */
html[data-oip-borderless="true"][data-theme][data-ui-style] body #appShell :is(#page-fav,#page-epg,#page-settings,#page-folders) :is(button,a,summary,[tabindex]):focus-visible {
  outline:2px solid var(--accent)!important;
  outline-offset:2px;
}
/* Keep the existing thin paint-only channel/right scroll indicators.
   Do not change layout, player aspect ratio, native fullscreen or dialogs. */
`;
  document.head.append(css);
})();

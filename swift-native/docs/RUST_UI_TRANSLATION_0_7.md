# Swift 0.7 — Rust source translation

Rust baseline: bc3ff4ab505c13f731b9be9e9bd5d68be397c2dc

- renderer/app-icons.js → RustVectorIcon.swift: original SVG paths, circles and rounded rectangles, 24x24; native Canvas, 1.75 stroke.
- renderer/web-player-icons.css → RustVectorIcon.swift: original SVG masks decoded and translated to paths; 1.85 stroke; fill preserved; no browser/JavaScript runtime.
- renderer/sidebar-compact.css → ContentView: collapsed width 72, row height 42, original icon colors.
- renderer/electron-player-parity-v23-8-21.css + rust-player-compact-v23-8-25.css + rust-player-responsive-v23-8-26.css → native two-row control card: 65/59 minimum heights, 44 logo, 51 play, transport and volume row, EPG/fit/link/favorite row, narrow wrapping.
- Manual source switching → PlayerController.selectLink, actual AVPlayer source, not placeholder.
- Capture CI: activate and order the exact running window before capturing.

Not yet ported: Cast, PiP, Live AI, full Rust settings and other feature pages. No visual parity percentage until real screenshots exist.

# From reference to responsive behavior

1. Establish the viewport and any crop or pixel scaling. Measure repeated edges relative to the content width. A 96 px inset in a 1440 px image could be a centered 1248 px container. A second width can distinguish that from a fluid gutter.
2. Group text by role. Compare baselines, line lengths, weight and wrapping. Match available licensed fonts by metrics when the original is unknown. Use relative type units and verify actual line breaks.
3. Infer layout constraints from content. A 280 px sidebar, 24 px gap and 480 px minimum main column need 784 px of usable space. Below that, stack or collapse navigation while preserving access. Do not scale the entire screenshot.
4. Stress the implementation with long unbroken IDs, translated labels, a missing image, an empty result and a server error. At 320 CSS px and with enlarged text, check whether the primary action remains reachable. Keep genuinely wide data tables in labeled scroll regions.
5. Check text contrast against the actual surface, including overlays. For WCAG AA target 4.5:1 for normal text and 3:1 for large text. Test focus visibility under sticky headers. Aim for 44 CSS px touch areas when feasible. Inspect target spacing separately.
6. Tab into a dialog, submit invalid input, correct it, then close. Verify focus lands predictably after each transition. Repeat with reduced motion. A visual match alone cannot prove these behaviors.

## Composition and consistency

GuiltyUI owns visual judgment across the screen. Compare the centered option with alternatives using the actual heading, longest text and primary action. Look for visual balance, readable lines, clear hierarchy, symmetry, optical alignment and obvious interactions as the layout reflows. Keep centering when it works. A dense list, navigation or reading column often benefits from a shared left edge. Mix alignments when groups serve different tasks. Avoid choosing or rejecting an alignment to signal a particular aesthetic.

Check the complete control family, from scrollbars and form fields to menus, overlays, pickers, uploads and loading indicators. Compare focus, hover, active, disabled and error treatments with the application's established states. Respect system-owned surfaces. Introduce custom behavior only for an unmet interaction need and avoid styling-only dependencies.

Use one icon family with consistent strokes, optical weight, dimensions and alignment. Prefer project icons, licensed sets or official brand assets and favicons. Check external sources, license terms and attribution, researching suitable assets online when available. Draw a matching SVG if no verified asset fits. Confirm that arrows, status icons and other actions remain clear at their rendered size.

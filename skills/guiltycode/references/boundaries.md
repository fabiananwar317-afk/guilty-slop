# Choosing a guardrail

## Two requests update one record

Reproduce the race by pausing requests A and B after both read revision 7. Commit B, then resume A. Inspect the stored record, including fields the UI hides.

Give the repository a single conditional write operation that takes an expected revision and returns either the committed revision or a conflict. Apply the comparison in the same database operation as the write. Route conflicts back to a recoverable view that keeps unsaved edits. A disabled button alone leaves API clients exposed.

Exercise both orderings with a controlled barrier. Assert that exactly one write commits and a retry reads the new revision. If retries can charge a customer twice, bind an idempotency key to the account and operation in persistent storage.

## A layer keeps bypassing policy

Map allowed imports first. If views repeatedly import a raw database client, move it behind the authorized service and restrict that import in the affected view directory. Give the lint diagnostic a repair, such as “Use orders.cancel so ownership is checked.” Include an allowed service import and a disallowed view import in the rule tests.

Check the actual misuse before restricting an API. Effects, timers and animation frames can all be appropriate. For a timer surviving unmount, fix lifecycle ownership and test disposal before considering any broader rule.

## Graphical component checks

GuiltyCode owns implementation correctness and control quality. Apply these checks to the graphical UI being changed.

1. Reuse the application's components, colors, typography, spacing and state styles. Check scrollbars, dropdowns and select menus, buttons, inputs and textareas, checkboxes, radio buttons, toggle switches, range sliders, tooltips, context menus, dialogs and modals, date and time inputs, file upload controls and loading indicators. Style each visible part the platform safely exposes, including focus, hover, active, disabled and error states.
2. Start with semantic elements and CSS. For example, use `accent-color` for native choices, `::file-selector-button` for uploads and `scrollbar-color` where supported. Preserve system pickers, forced colors and other OS behavior that cannot safely be styled. Add custom behavior only for a required interaction the native control cannot provide. Avoid dependencies for styling alone.
3. Check functional icons in navigation, settings, notifications, search, editing, deletion, downloads, uploads, close and back controls, arrows and status indicators. Prefer project assets, licensed icon sets and official brand assets or favicons. Research alternatives online when available. Verify the source, license and attribution terms of every external asset. If a suitable asset cannot be obtained or verified, draw an original SVG. Match stroke, optical weight, size, alignment and style. Give the control an accessible action name and hide redundant artwork from assistive technology.
4. For a new composition, compare a centered arrangement against the real content. Check symmetry, optical alignment, reading order and action visibility at narrow and wide widths. Left-align text, navigation or dense controls when that improves scanning. Use mixed or asymmetric alignment when the structure warrants it. A centered container can hold left-aligned fields.
5. Within the existing verification budget, exercise the changed controls with keyboard, pointer and touch where available. Check focus visibility and return, accessible names, disabled behavior, invalid input, error recovery and responsiveness. Preserve scrolling, native form behavior and performance. Report unverified paths.

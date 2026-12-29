# ox_lib interface contract

Base: ox_lib 3.43.2, read from its Lua files and its compiled UI on 2026-12-22.
Every item here must behave the same in the new UI. New options are optional and additive.

## Transport

- Lua to UI: `SendNUIMessage({ action, data })`. UI to Lua: `POST https://ox_lib/<callback>` with a JSON body.
- On load the UI posts `getConfig` (answers `primaryColor`, `primaryShade` from `ox:primaryColor` / `ox:primaryShade`) and `init` (Lua answers with a `setLocale` message).
- `setLocale` uses `ui.cancel`, `ui.close`, `ui.confirm`, `ui.more`.
- `setClipboard` receives a string and copies it with `execCommand("copy")`.
- Color names are the Mantine v6 palette (`blue`, `teal.6`, `dark.3`); any CSS color also works.

## Icons

Font Awesome Free 6.7.2, solid by default. Accepted: `car`, `fa-car`, `fas fa-car`, `fa-solid fa-car`, `{ 'far', 'star' }`.
Context, list and radial menus treat a string with `://`, `.png` or `.webp` as an image.
`iconAnimation`: spin, spinPulse, spinReverse, pulse, beat, fade, beatFade, bounce, shake.

## Messages and callbacks

| Component | Messages in | Callbacks out |
| --- | --- | --- |
| Notification | `notify` | none |
| Text UI | `textUi`, `textUiHide` | none |
| Progress bar | `progress`, `progressCancel` | `progressComplete` |
| Progress circle | `circleProgress`, `progressCancel` | `progressComplete` |
| Alert dialog | `sendAlert`, `closeAlertDialog` | `closeAlert` ("confirm" or "cancel") |
| Input dialog | `openDialog`, `closeInputDialog` | `inputData` (values, or no body when cancelled) |
| Context menu | `showContext`, `hideContext` | `openContext` {id, back}, `clickContext` key, `closeContext` |
| List menu | `setMenu`, `closeMenu` | `confirmSelected`, `changeIndex`, `changeSelected`, `changeChecked`, `closeMenu` |
| Radial menu | `openRadialMenu`, `refreshItems` | `radialClick`, `radialBack`, `radialClose`, `radialTransition` |
| Skill check | `startSkillCheck`, `skillCheckCancel` | `skillCheckOver` (boolean) |

## Behaviour to keep

### Notification
- Ignored without `title` and `description`. Default 3000 ms, `top-right`, `showDuration` true.
- Repeating an `id` replaces the notification in place and restarts its timer.
- Default icons: circle-info, circle-check, circle-exclamation, circle-xmark. `iconColor` wins over the type color.
- `style` is a CSS-in-JS table with nested selectors. `['.description'] = { color = ... }` must work. Numbers are px.
- `description` is markdown. `alignIcon` is `center` or `top`. Width 300.

### Text UI
- Default `right-center`; also `left-center`, `top-center`, `bottom-center`. Markdown with GFM. Two spaces and a newline break the line.
- `style` is an inline style table.

### Progress
- The UI owns the clock. `progressComplete` is posted about 100 ms after the bar ends; Lua counts anything shorter than `duration` as cancelled. Never post it early, reduced motion included.
- Circle `position`: `middle` (default) or `bottom`. The circle shows a percentage.

### Alert dialog
- `header` and `content` are markdown. Escape sends "cancel", even without a cancel button. Clicking outside does nothing.
- `size` xs to xl (default md), `centered`, `overflow`, `labels.confirm`, `labels.cancel`.

### Input dialog
- Types: input (`password`), number, checkbox, select, multi-select, slider, date, date-range, time, textarea, color.
- Values return in row order after a 200 ms close. Untouched text returns `""`, checkbox `false`, slider `default`, `min` or 0, others nil.
- Dates and times return milliseconds; `returnString` returns the `format` (default DD/MM/YYYY).
- Select options without a label show their value. `allowCancel = false` blocks Escape and disables Cancel. Clicking outside does nothing.

### Context menu
- `options` is an array or a keyed table. Array keys go back 0-based; Lua adds 1. A keyed option without `title` shows its key.
- An option with `menu` posts `openContext`; otherwise `clickContext`. `readOnly` and `disabled` do nothing.
- `arrow = false` hides the arrow of a submenu. `metadata` is a list of strings, a list of {label, value, progress, colorScheme}, or a table.
- Escape closes unless `canClose` is false. Position 25% from the side and 15% from the top or bottom. Width 320.

### List menu
- Up and down wrap around. Left and right change `values` and wrap. Enter toggles a checkbox, otherwise posts `confirmSelected`.
- Escape and Backspace close and send the key name, unless `canClose` is false. `close = false` keeps the menu open on Enter.
- Indexes go 0-based. `changeSelected`, `changeIndex` and `changeChecked` wait 100 ms and `changeIndex` / `changeChecked` do not fire on open.
- `description` on the item, or on the selected value, shows beside the menu.

### Radial menu
- Six items per page; more adds a "More..." slice. The index sent back counts every page.
- Right click and the center go back a page, then a submenu; the center closes the root.
- `iconWidth` and `iconHeight` apply to image icons, 0 to 100, default 50.

### Skill check
- One turn takes 2000 ms divided by the speed: easy 50 / 1, medium 40 / 1.5, hard 25 / 1.75 (area / speed), or a custom table.
- The key defaults to `e`. With `inputs`, only listed keys count; without them any key counts. A full turn without a press fails.
- Non-Latin keyboards fall back to the physical key.

## New optional fields

These only add to the contract. A call without them looks and works as before.

| Component | Field | Reaches the UI today |
| --- | --- | --- |
| Text UI | `description`, `options` {label, keybind, icon, iconColor}, `keybind` | yes |
| Progress | `description`, `icon`, `iconColor`, `color`, cancel key from `canCancel` | needs `progress.lua` |
| Progress steps | `steps`, `onStep`, or a plain list of bars; `title`, `step` and `steps` (durations) in the message. The panel stays open between steps and `progressComplete` is posted once per step | needs `progress.lua` |
| Text UI hold | `hold = { duration, control, onComplete, canHold }`; messages `textUi.hold` (ms) and `textUiHold` with `start`, `stop` or `done` | needs `textui.lua` and `keylabel.lua` |
| Alert dialog | `icon`, `iconColor`, `danger`, callouts `> [!NOTE]`, `[!TIP]`, `[!WARNING]`, `[!CAUTION]` | yes |
| Input dialog | `subtitle` in the third parameter | yes |
| List menu | `subtitle` | needs `menu.lua` |
| Radial menu | `badge` | yes |
| Skill check | `title`, `description` | needs `skillcheck.lua` |

| Context menu | `search` | needs `context.lua` |

The same messages were sent to the original 3.43.2 build and to this one, and the 18 compared cases gave the same callbacks.

Different on purpose in the input dialog: dates can be typed, `min` length of a text shows a message instead of the browser bubble, and `subtitle` goes in the third parameter, so `input.lua` stays as it is.

## New messages

| Message | Sent by |
| --- | --- |
| `showObjectives`, `setObjective` {index, step}, `hideObjectives` | `objectives.lua` |
| `showCountdown`, `hideCountdown` | `countdown.lua` |
| `showMeter`, `setMeter`, `hideMeter` {id} | `meter.lua` |
| `showInfoPanel`, `setInfoPanel` {id, changes}, `hideInfoPanel` {id} | `infopanel.lua` |
| `showWorkPanel` {panel, run}, `setWorkPanel` {id, changes}, `hideWorkPanel`, `workPanelCursor` {x, y, click, scroll}, {out} or {next} | `workpanel.lua` |
| `showRequest`, `hideRequest` {answer} | `request.lua` |

Only the work panel has a callback, `workPanelArea` {id, area}, posted when it opens and when its rectangle changes. Everything else is handled in Lua.

The position of a `sweep` is part of the contract: `phase = seconds * pace % 2`, `position = phase <= 1 and phase or 2 - phase`. Scripts judge a press by time with it.

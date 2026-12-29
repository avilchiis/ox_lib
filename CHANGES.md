# Changes from the original

This is a modified version of [ox_lib](https://github.com/overextended/ox_lib) 3.43.2 (tag `v3.43.2`). The changes were made by [avilchiis](https://github.com/avilchiis) between 2026-12-22 and 2026-12-28, under LGPL-3.0-or-later.

## Interface

`web` was rewritten with HeroUI, React 19 and Tailwind CSS. It replaces the original Mantine interface and answers the same messages. [`web/CONTRACT.md`](web/CONTRACT.md) lists them. The font files in `web/public` are the original ones.

## Modified Lua files

In `resource/interface/client`:

| File | Change |
| --- | --- |
| `progress.lua` | Description, icon, color, cancel key and steps |
| `textui.lua` | Hold a key to confirm |
| `context.lua` | `search` |
| `menu.lua` | `subtitle` |
| `skillcheck.lua` | Title and description |

## New Lua files

In `resource/interface/client`: `objectives.lua`, `countdown.lua`, `request.lua`, `meter.lua`, `infopanel.lua`, `workpanel.lua`, `keylabel.lua` and `features.lua`.

## Other files

- `locales/en.json` and `locales/es.json`: seven new words under `ui`.
- `package.json`: version set to 3.43.2, and the interface is built with npm.
- `.github/workflows/release.yml`: removed, because it publishes to the accounts of the original project.
- `docs`, `README.md`, `CHANGES.md` and `THIRD_PARTY_LICENSES.md`: added or changed for this version.

## Not included

The npm package in `package` has no types for the new functions.

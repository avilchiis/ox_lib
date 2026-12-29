# Install and restore

`fxmanifest.lua` does not change.

## Files

| File in ox_lib | Change |
| --- | --- |
| `dist/web/index.html`, `dist/web/assets/*` | Replaced by the new interface |
| `resource/interface/client/progress.lua` | Sends the new progress options and plays the steps |
| `resource/interface/client/textui.lua` | Adds `hold` |
| `resource/interface/client/context.lua` | Sends `search` |
| `resource/interface/client/menu.lua` | Sends `subtitle` |
| `resource/interface/client/skillcheck.lua` | Optional third parameter |
| `resource/interface/client/objectives.lua` | New |
| `resource/interface/client/countdown.lua` | New |
| `resource/interface/client/request.lua` | New |
| `resource/interface/client/meter.lua` | New |
| `resource/interface/client/infopanel.lua` | New |
| `resource/interface/client/workpanel.lua` | New |
| `resource/interface/client/features.lua` | New. Adds `lib.getInterfaceFeatures()` |
| `resource/interface/client/keylabel.lua` | New. Adds `lib.getKeyLabel(command)` |
| `locales/en.json`, `locales/es.json` | Seven new words under `ui` |

Other languages show those seven words in English until you add them: `required`, `search`, `noResults`, `moreSteps`, `accept`, `decline` and `hold`.

## Install

1. Stop the server.
2. Copy the whole `ox_lib` folder somewhere outside `resources`. This is your way back.
3. Replace the files above.
4. Start the server. Every resource that uses ox_lib has to start again, so don't do this with players online.

## Restore

Stop the server, put the copied folder back and start it again.

## Updating ox_lib

An official update replaces these files. Check the Lua files against the new version before you copy them again.

## License

ox_lib is licensed under LGPL-3.0-or-later and so are these changes. If you share this version, keep the license and the notices, say what you changed and share the interface source too. Icons are Font Awesome Free (CC BY 4.0). Geist is under the SIL Open Font License 1.1.

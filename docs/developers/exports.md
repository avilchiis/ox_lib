# All exports

Everything here runs on the client. Each one also exists as `lib.name`. Functions marked with **Waits** stop your code until there is an answer.

## Components

| Export | Returns |
| --- | --- |
| `exports.ox_lib:notify(data)` | |
| `exports.ox_lib:showTextUI(text, options)` | |
| `exports.ox_lib:hideTextUI()` | |
| `exports.ox_lib:isTextUIOpen()` | boolean, text |
| `exports.ox_lib:progressBar(data)` **Waits** | boolean or `nil`. With `steps`, also the step where it stopped |
| `exports.ox_lib:progressCircle(data)` **Waits** | boolean or `nil`. With `steps`, also the step where it stopped |
| `exports.ox_lib:cancelProgress()` | |
| `exports.ox_lib:progressActive()` | `true` or `nil` |
| `exports.ox_lib:registerContext(menu)` | |
| `exports.ox_lib:showContext(id)` | |
| `exports.ox_lib:hideContext(onExit)` | |
| `exports.ox_lib:getOpenContextMenu()` | string or `nil` |
| `exports.ox_lib:registerMenu(menu, cb)` | |
| `exports.ox_lib:showMenu(id, startIndex)` | |
| `exports.ox_lib:hideMenu(onExit)` | |
| `exports.ox_lib:setMenuOptions(id, options, index)` | |
| `exports.ox_lib:getOpenMenu()` | string or `nil` |
| `exports.ox_lib:inputDialog(heading, rows, options)` **Waits** | table or `nil` |
| `exports.ox_lib:closeInputDialog()` | |
| `exports.ox_lib:alertDialog(data, timeout)` **Waits** | `'confirm'`, `'cancel'` or `nil` |
| `exports.ox_lib:closeAlertDialog(reason)` | |
| `exports.ox_lib:addRadialItem(items, menuId)` | |
| `exports.ox_lib:removeRadialItem(id, menuId)` | |
| `exports.ox_lib:clearRadialItems()` | |
| `exports.ox_lib:registerRadial(menu)` | |
| `exports.ox_lib:showRadialMenu(id)` | |
| `exports.ox_lib:hideRadial()` | |
| `exports.ox_lib:disableRadial(state)` | |
| `exports.ox_lib:getCurrentRadialId()` | string or `nil` |
| `exports.ox_lib:skillCheck(difficulty, inputs, options)` **Waits** | boolean or `nil` |
| `exports.ox_lib:cancelSkillCheck()` | |
| `exports.ox_lib:skillCheckActive()` | boolean |
| `exports.ox_lib:setClipboard(text)` | |

## New

| Export | Returns |
| --- | --- |
| `exports.ox_lib:showObjectives(data)` | |
| `exports.ox_lib:setObjective(index, changes)` | boolean |
| `exports.ox_lib:completeObjective()` | number or `nil` |
| `exports.ox_lib:hideObjectives()` | |
| `exports.ox_lib:isObjectivesOpen()` | boolean |
| `exports.ox_lib:showCountdown(data)` | |
| `exports.ox_lib:hideCountdown()` | |
| `exports.ox_lib:getCountdown()` | number or `nil` |
| `exports.ox_lib:quickRequest(data)` **Waits** | boolean or `nil` |
| `exports.ox_lib:cancelQuickRequest()` | |
| `exports.ox_lib:quickRequestActive()` | boolean |
| `exports.ox_lib:showMeter(data)` | |
| `exports.ox_lib:setMeter(id, value)` | boolean |
| `exports.ox_lib:hideMeter(id)` | |
| `exports.ox_lib:showInfoPanel(data)` | |
| `exports.ox_lib:setInfoPanel(id, changes)` | boolean |
| `exports.ox_lib:hideInfoPanel(id)` | |
| `exports.ox_lib:isInfoPanelOpen(id)` | boolean |
| `exports.ox_lib:showWorkPanel(data)` | |
| `exports.ox_lib:setWorkPanel(id, changes)` | boolean |
| `exports.ox_lib:hideWorkPanel(id)` | |
| `exports.ox_lib:isWorkPanelOpen(id)` | boolean |
| `exports.ox_lib:setWorkPanelCursor(cursor)` | |
| `exports.ox_lib:nextWorkPanelTab()` | |
| `exports.ox_lib:getWorkPanelArea(id)` | table or `nil` |
| `exports.ox_lib:getInterfaceFeatures()` | table |
| `exports.ox_lib:getKeyLabel(command)` | string or `nil` |

`cancelProgress` and `cancelSkillCheck` raise an error if there is nothing to cancel. Check with `progressActive` or `skillCheckActive` first.

### getInterfaceFeatures

Tells which parts this copy of ox_lib has. Use it when your script can also run with the original ox_lib, which doesn't have this export.

```lua
local ok, features = pcall(function() return exports.ox_lib:getInterfaceFeatures() end)
local hasWorkPanel = ok and (features.workPanel or 0) >= 1
```

| Name | Number | What it means |
| --- | --- | --- |
| `infoPanel` | `2` | `1` was the first version. `2` adds tracks, segments and the request box |
| `workPanel` | `1` | |
| `objectives`, `countdown`, `meter`, `quickRequest` | `1` | |
| `progressSteps`, `textUiHold` | `1` | |

The number goes up when that part gets new options.

### getKeyLabel

Returns the key a player has set for a command, so you can show the right one. FiveM only.

```lua
RegisterCommand('+whistle', function() TriggerEvent('pets:call') end, false)
RegisterCommand('-whistle', function() end, false)
RegisterKeyMapping('+whistle', 'Call your pet', 'keyboard', 'h')

local key = lib.getKeyLabel('+whistle') or 'H'
lib.showTextUI(('[%s] Call your pet'):format(key))

-- A game control works too, 38 is E
local use = lib.getKeyLabel(38)
```

## Events

Send these from the server with `TriggerClientEvent`.

| Event | Data |
| --- | --- |
| `ox_lib:notify` | The options of [Notifications](../components/notifications.md#options) |
| `ox_lib:alertDialog` | The options of [Alert dialog](../components/alert-dialog.md#options). The answer is not sent back |

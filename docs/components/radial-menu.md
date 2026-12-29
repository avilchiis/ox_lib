# Radial menu

A wheel of actions. The player opens it with Z and can change the key in the game settings.

![Radial menu](../images/radial-menu.png)

**Exports**

| Function | Export | What it does |
| --- | --- | --- |
| `lib.addRadialItem(items, menuId)` | `exports.ox_lib:addRadialItem(items, menuId)` | Adds one item or a list. With `menuId`, adds them to that submenu |
| `lib.removeRadialItem(id, menuId)` | `exports.ox_lib:removeRadialItem(id, menuId)` | Removes an item |
| `lib.clearRadialItems()` | `exports.ox_lib:clearRadialItems()` | Removes every item of the main wheel |
| `lib.registerRadial(menu)` | `exports.ox_lib:registerRadial(menu)` | Creates a submenu |
| `lib.showRadialMenu(id)` | `exports.ox_lib:showRadialMenu(id)` | Opens a submenu on its own |
| `lib.hideRadial()` | `exports.ox_lib:hideRadial()` | Closes the wheel |
| `lib.disableRadial(state)` | `exports.ox_lib:disableRadial(state)` | With `true`, the wheel can't be opened |
| `lib.getCurrentRadialId()` | `exports.ox_lib:getCurrentRadialId()` | Returns the `id` of the open submenu, or `nil` |

```lua
lib.addRadialItem({
    {
        id = 'backpack',
        label = 'Backpack',
        icon = 'suitcase',
        onSelect = function()
            ExecuteCommand('backpack')
        end
    },
    { id = 'radio', label = 'Radio', icon = 'walkie-talkie', onSelect = function() ExecuteCommand('radio') end },
    { id = 'camera', label = 'Camera', icon = 'camera', onSelect = function() ExecuteCommand('camera') end },
    { id = 'map', label = 'Map', icon = 'map', onSelect = function() ExecuteCommand('map') end },
    { id = 'pets', label = 'Pets', icon = 'paw', menu = 'pets' },
    { id = 'friends', label = 'Friends', icon = 'user-group', badge = 2, onSelect = function() ExecuteCommand('friends') end }
})
```

## Submenu

![Radial submenu with a back button](../images/radial-menu-submenu.png)

```lua
lib.registerRadial({
    id = 'pets',
    items = {
        { label = 'Call', icon = 'bullhorn', onSelect = function() TriggerEvent('pets:call') end },
        { label = 'Feed', icon = 'bone', onSelect = function() TriggerEvent('pets:feed') end },
        { label = 'Sit', icon = 'chair', keepOpen = true, onSelect = function() TriggerEvent('pets:sit') end },
        { label = 'Take a walk', icon = 'shoe-prints', onSelect = function() TriggerEvent('pets:walk') end }
    }
})
```

The center of the wheel and the right mouse button go back.

## Item options

| Option | Type | What it does |
| --- | --- | --- |
| `id` | string | Required in the main wheel. Adding the same `id` replaces the item |
| `label`, `icon` | string | Required |
| `menu` | string | `id` of the submenu it opens |
| `onSelect` | function | Runs on click: `(currentMenu, itemIndex)` |
| `keepOpen` | boolean | The wheel stays open after a click |
| `iconWidth`, `iconHeight` | number, 0 to 100 | Size of an icon that is an image |
| `badge` **New** | number or string | Small red mark on the item |

`onSelect` can also be the name of an export in your script.

Six items fit on the wheel. With more, the last one takes the player to the next page. When your script stops, its items in the main wheel are removed.

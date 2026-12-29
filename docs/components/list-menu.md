# List menu

A menu the player uses with the arrow keys. They can keep walking if you allow it.

![List menu](../images/list-menu.png)

**Exports**

| Function | Export | Returns |
| --- | --- | --- |
| `lib.registerMenu(menu, cb)` | `exports.ox_lib:registerMenu(menu, cb)` | |
| `lib.showMenu(id, startIndex)` | `exports.ox_lib:showMenu(id, startIndex)` | `startIndex` is the item selected at first |
| `lib.hideMenu(onExit)` | `exports.ox_lib:hideMenu(onExit)` | Use `true` to also run `onClose` |
| `lib.setMenuOptions(id, options, index)` | `exports.ox_lib:setMenuOptions(id, options, index)` | With `index` it changes one item, without it all of them |
| `lib.getOpenMenu()` | `exports.ox_lib:getOpenMenu()` | `id` of the open menu, or `nil` |

```lua
lib.registerMenu({
    id = 'taco_truck',
    title = 'Taco truck',
    subtitle = 'Order for table 6',
    position = 'top-left',
    options = {
        {
            label = 'Taco',
            icon = 'utensils',
            values = {
                { label = 'Grilled fish', description = 'Cabbage, lime and chipotle' },
                { label = 'Mushroom', description = 'Corn, cheese and epazote' }
            }
        },
        { label = 'Heat', icon = 'pepper-hot', values = { 'Mild', 'Medium', 'Hot' }, defaultIndex = 2 },
        { label = 'Extra guacamole', icon = 'bowl-food', checked = true, description = 'Adds $2' },
        { label = 'Loyalty card', icon = 'star', progress = 70, colorScheme = 'yellow', close = false },
        { label = 'Place the order', icon = 'check', args = { table = 6 } }
    },
    onSideScroll = function(selected, scrollIndex, args)
        lib.print.debug('Option', selected, 'is now on value', scrollIndex)
    end,
    onCheck = function(selected, checked, args)
        lib.print.debug('Option', selected, 'is', checked)
    end,
    onClose = function(key)
        lib.print.debug('Closed with', key)
    end
}, function(selected, scrollIndex, args)
    if selected == 5 then
        TriggerServerEvent('tacos:order', args.table)
    end
end)

lib.showMenu('taco_truck')
```

## Keys

| Key | What it does |
| --- | --- |
| Up, Down | Move |
| Left, Right | Change the value |
| Enter | Choose, or tick a box |
| Escape, Backspace | Close |

## Menu options

| Option | Type | Default |
| --- | --- | --- |
| `id`, `title` | string | Required |
| `options` | table | Required |
| `position` | string | `top-left`. Also `top-right`, `bottom-left` and `bottom-right` |
| `disableInput` | boolean | Leave it out and the player can walk but not shoot. `false` lets them shoot, `true` blocks every control |
| `canClose` | boolean | `true` |
| `onSelected` | function | `(selected, scrollIndex, args)` when the player moves to another item |
| `onSideScroll` | function | `(selected, scrollIndex, args)` when a value changes |
| `onCheck` | function | `(selected, checked, args)` when a box is ticked |
| `onClose` | function | `(key)`, `Escape` or `Backspace` |
| `subtitle` **New** | string | Small line under the title |

The second parameter of `registerMenu` runs when the player presses Enter: `(selected, scrollIndex, args)`.

## Item options

| Option | Type | What it does |
| --- | --- | --- |
| `label` | string | Required |
| `description` | string | Shown at the bottom while the item is selected |
| `icon`, `iconColor` | string | |
| `values` | table | Values to switch between. Text, or `{ label, description }` |
| `defaultIndex` | number | Value selected at first |
| `checked` | boolean | Turns the item into a check box |
| `progress` | number, 0 to 100 | Shows a bar |
| `colorScheme` | string | Color of the bar |
| `args` | table | Data for your functions |
| `close` | boolean | `false` keeps the menu open after Enter |

## Change an item

```lua
lib.setMenuOptions('taco_truck', { label = 'Extra guacamole', description = 'Sold out', close = false }, 3)
```

The change is visible the next time you show the menu.

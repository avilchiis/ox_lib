# Context menu

A menu the player uses with the mouse. You register it once and show it when you need it.

![Context menu](../images/context-menu.png)

**Exports**

| Function | Export | Returns |
| --- | --- | --- |
| `lib.registerContext(menu)` | `exports.ox_lib:registerContext(menu)` | Accepts one menu or a list |
| `lib.showContext(id)` | `exports.ox_lib:showContext(id)` | |
| `lib.hideContext(onExit)` | `exports.ox_lib:hideContext(onExit)` | Use `true` to also run the menu's `onExit` |
| `lib.getOpenContextMenu()` | `exports.ox_lib:getOpenContextMenu()` | `id` of the open menu, or `nil` |

```lua
lib.registerContext({
    id = 'marina',
    title = 'Saltmere Marina',
    options = {
        {
            title = 'Harbor tour',
            description = 'Two hours with a guide',
            icon = 'sailboat',
            arrow = true,
            onSelect = function()
                TriggerServerEvent('marina:tour')
            end
        },
        {
            title = 'Rent a boat',
            description = '4 boats at the dock',
            icon = 'ship',
            menu = 'marina_boats'
        },
        {
            title = 'Fuel reserve',
            icon = 'gas-pump',
            progress = 64,
            colorScheme = 'teal',
            readOnly = true
        },
        {
            title = 'Night fishing',
            description = 'Opens at 20:00',
            icon = 'fish',
            disabled = true
        },
        {
            title = 'Cancel my booking',
            description = 'You get half of the money back',
            icon = 'ban',
            iconColor = 'red',
            serverEvent = 'marina:cancel',
            args = { booking = 218 }
        }
    }
})

lib.showContext('marina')
```

## Menu options

| Option | Type | Default |
| --- | --- | --- |
| `id` | string | Required |
| `title` | string | Required |
| `options` | table | Required |
| `position` | string | `top-right`. Also `top-left`, `bottom-left` and `bottom-right` |
| `menu` | string | `id` of the previous menu. Adds a back button |
| `canClose` | boolean | `true`. With `false`, Escape doesn't close it |
| `onExit` | function | Runs when the player closes it |
| `onBack` | function | Runs when the player goes back |
| `search` **New** | boolean or string | Adds a search box. A string changes its hint |

## Item options

| Option | Type | What it does |
| --- | --- | --- |
| `title`, `description` | string | |
| `icon`, `iconColor`, `iconAnimation` | string | |
| `onSelect` | function | Runs on click and receives `args` |
| `event`, `serverEvent` | string | Triggers a client or server event with `args` |
| `args` | any | Data for the function or event |
| `menu` | string | `id` of the menu it opens |
| `arrow` | boolean | Shows or hides the arrow |
| `progress` | number, 0 to 100 | Shows a bar |
| `colorScheme` | string | Color of the bar |
| `metadata` | table | Details shown next to the menu, see below |
| `image` | string | Link of an image shown with the details |
| `disabled` | boolean | Greyed out, can't be used |
| `readOnly` | boolean | Looks normal, can't be used |

## Details

Details appear when the player points at an item.

![Details next to the menu](../images/context-menu-details.png)

```lua
lib.registerContext({
    id = 'marina_boats',
    title = 'Rent a boat',
    menu = 'marina',
    options = {
        {
            title = 'Tidewater 24',
            description = '$180 per hour',
            icon = 'ship',
            metadata = {
                { label = 'Seats', value = 6 },
                { label = 'Fuel', value = '92%', progress = 92, colorScheme = 'teal' },
                { label = 'Hull', value = '58%', progress = 58, colorScheme = 'yellow' }
            },
            serverEvent = 'marina:rent',
            args = { boat = 'tidewater' }
        },
        {
            title = 'Pelican Skiff',
            description = '$90 per hour',
            icon = 'sailboat',
            metadata = { 'Seats 3', 'Good for fishing' },
            serverEvent = 'marina:rent',
            args = { boat = 'pelican' }
        },
        {
            title = 'Mistral 40',
            description = '$420 per hour',
            icon = 'ship',
            metadata = { 'Seats 10' },
            serverEvent = 'marina:rent',
            args = { boat = 'mistral' }
        }
    }
})
```

## Search

{% hint style="success" %}
New
{% endhint %}

Useful for long lists. It looks at the title, the description and the details. Enter picks the first result and the arrow keys move through the list.

![Context menu with a search box](../images/context-menu-search.png)

```lua
local plants = {
    { name = 'Dwarf lemon tree', price = 48, icon = 'tree' },
    { name = 'Lemon thyme', price = 9, icon = 'leaf' },
    { name = 'Lavender', price = 12, icon = 'spa' },
    { name = 'Snake plant', price = 26, icon = 'seedling' },
    { name = 'Bonsai pine', price = 130, icon = 'tree' },
    { name = 'Lemon balm', price = 8, icon = 'leaf' }
}

local options = {}

for i = 1, #plants do
    local plant = plants[i]

    options[i] = {
        title = plant.name,
        description = ('$%s'):format(plant.price),
        icon = plant.icon,
        serverEvent = 'plants:buy',
        args = i
    }
end

lib.registerContext({
    id = 'plant_shop',
    title = 'Fern & Clay plant shop',
    search = 'Find a plant',
    options = options
})

lib.showContext('plant_shop')
```

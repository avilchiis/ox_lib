# Work panel

A tall panel with everything a player needs while working in a 3D scene: progress, a guide, the keys and what can be done right now.

![Work panel with the guide open](../images/work-panel.png)

**Exports**

| Function | Export | Returns |
| --- | --- | --- |
| `lib.showWorkPanel(data)` | `exports.ox_lib:showWorkPanel(data)` | |
| `lib.setWorkPanel(id, changes)` | `exports.ox_lib:setWorkPanel(id, changes)` | `true` if that panel is open |
| `lib.hideWorkPanel(id)` | `exports.ox_lib:hideWorkPanel(id)` | `id` is optional |
| `lib.isWorkPanelOpen(id)` | `exports.ox_lib:isWorkPanelOpen(id)` | boolean. `id` is optional |
| `lib.setWorkPanelCursor(cursor)` | `exports.ox_lib:setWorkPanelCursor(cursor)` | |
| `lib.nextWorkPanelTab()` | `exports.ox_lib:nextWorkPanelTab()` | |
| `lib.getWorkPanelArea(id)` | `exports.ox_lib:getWorkPanelArea(id)` | `{ x, y, w, h }` or `nil` |

```lua
lib.showWorkPanel({
    id = 'bakery',
    title = 'Bake the bread',
    subtitle = 'Step 2 of 4',
    tabs = { progress = 'Progress', guide = 'Guide', controls = 'Controls' },
    bars = {
        { id = 'fire', label = 'Fire', value = 2, max = 3, segments = 3, text = '2 / 3', color = 'yellow' },
        { id = 'heat', label = 'Oven', value = 72, text = '220 °C', color = 'green' },
        { id = 'crust', label = 'Crust', value = 46, unit = '%' }
    },
    note = 'Next: let it cool',
    stages = {
        { id = 'knead', label = 'Knead', status = 'done' },
        { id = 'bake', label = 'Bake', status = 'active' },
        { id = 'cool', label = 'Cool' },
        { id = 'slice', label = 'Slice' }
    },
    guide = {
        { id = 'dough', label = 'Put the dough on the paddle and slide it into the oven', status = 'done' },
        { id = 'light', label = 'Light the fire and open the vent', status = 'done' },
        { id = 'wait', label = 'Keep the heat until the crust is brown', status = 'active', bars = { 'heat', 'crust' } },
        { id = 'out', label = 'Take the bread out and leave it on the rack' }
    },
    controls = {
        { keybind = 'Click', label = 'Take something' },
        { keybind = 'Backspace', label = 'Leave' }
    },
    foot = {
        status = 'hint',
        lines = { { keybind = 'Hold', label = 'Fan the fire' }, { keybind = 'E', label = 'Close the vent' } }
    }
})
```

Only one work panel can be open. Showing another `id` takes its place.

## How it behaves

- The size never changes. What doesn't fit scrolls inside the tab.
- Each `id` remembers the last tab the player used, also after a restart. The first time it opens on `tab`, or on the guide without it.
- **Guide** and **Controls** disappear when their list is empty.
- The current step of the guide scrolls into view by itself.
- The foot is in view in every tab.
- Notifications and other parts on the right move beside the panel while it is open.
- It never takes the focus. Your script reads the keys.

## The foot

| `status` | Use it for |
| --- | --- |
| `hint` | What the player can do now |
| `warning` | Something is going wrong |
| `ready` | The step can be finished |

![Foot with status ready](../images/work-panel-ready.png)

When the player tries something that can't be done yet, raise `pulse` by one. The foot flashes once with the same text:

```lua
lib.setWorkPanel('bakery', {
    foot = { status = 'hint', lines = { { keybind = 'Hold', label = 'Fan the fire' } }, pulse = 1 }
})
```

The first number doesn't flash, and neither does the first one of a new stage.

It holds up to three lines, and one of them can take two rows. A line can go without `keybind`. Use `foot = false` to empty it, its place stays.

```lua
lib.setWorkPanel('bakery', {
    foot = { status = 'ready', lines = { { keybind = 'F', label = 'Take the bread out' } } }
})
```

## Change it live

`setWorkPanel` works like [setInfoPanel](info-panel.md#change-it-live). A number or text changes `value` in bars, `status` in `stages` and `guide`, and `progress` in controls. `foot` and `tabs` are replaced whole.

```lua
lib.setWorkPanel('bakery', {
    bars = { heat = { value = 80, text = '240 °C' } },
    stages = { bake = 'done', cool = 'active' }
})
```

## Go to the next stage

Call `showWorkPanel` again with the same `id` and a new `title` or `subtitle`. The panel stays open on the same tab, and the bars start at their new value instead of moving from the old one.

Don't put a value that changes all the time in `title` or `subtitle`. Use a bar or a row for that.

## Fill up to a mark

`mark` draws a tick on a bar. The bar can go past it.

![Cups with a mark](../images/work-panel-marks.png)

```lua
lib.showWorkPanel({
    id = 'lemonade',
    title = 'Lemonade',
    tab = 'progress',
    bars = {
        { id = 'jar_1', label = 'Jar 1', value = 80, mark = 80, text = 'On the mark' },
        { id = 'jar_2', label = 'Jar 2', value = 97, mark = 80, text = 'Too much', color = 'yellow' },
        { id = 'jar_3', label = 'Jar 3', value = 36, mark = 80, text = 'Not yet' }
    },
    rows = { { label = 'Also has', value = 'Ice, mint leaves and a slice of lime' } },
    guide = { { label = 'Fill each jar up to the mark', status = 'active' }, { label = 'Close the lids' } },
    foot = { lines = { { keybind = 'Hold', label = 'Fill jar 3 up to the mark' } } }
})
```

## Use the cursor of your scene

If your scene draws its own cursor, tell the panel where it is. Values go from `0` to `1` over the screen.

```lua
AddEventHandler('ox_lib:workPanelArea', function(id, area)
    if id == 'bakery' then PanelArea = area end
end)

function MoveCursor(x, y, clicked, wheel)
    local area = PanelArea
    local over = area and x >= area.x and x <= area.x + area.w and y >= area.y and y <= area.y + area.h

    if over then
        lib.setWorkPanelCursor({ x = x, y = y, click = clicked, scroll = wheel })
    else
        lib.setWorkPanelCursor()
    end

    return over
end
```

| Field | |
| --- | --- |
| `x`, `y` | Position of the cursor |
| `click` | `true` in the frame of the click. It picks the tab under the cursor |
| `scroll` | Steps of the wheel. Above `0` goes up |

The panel draws the pointer on top of itself. Call it without data when the cursor leaves.

`ox_lib:workPanelArea` is a local event. It runs when the panel opens and when its place or the size of the screen changes. `getWorkPanelArea` returns the last one.

## Options

Everything is optional except `id` and `title`.

| Option | Type | |
| --- | --- | --- |
| `id`, `title` | string | Required |
| `subtitle` | string | On the right of the title |
| `tabs` | table | Names of the tabs: `progress`, `guide` and `controls` |
| `tab` | string | Tab for the first time: `progress`, `guide` or `controls` |
| `bars` | list | Same as in the [Info panel](info-panel.md#bars). Up to 8 fit without scrolling at 1080p |
| `rows` | list | `id`, `label`, `value`, `color`. The value can take two rows |
| `note` | string | Under the bars and rows |
| `stages` | list | `id`, `label`, `status` |
| `guide` | list | `id`, `label`, `status`, and `bars`: ids of the bars shown inside the active step |
| `controls` | list | `id`, `keybind`, `label`, `progress`, `disabled` |
| `foot` | table | `status`, `pulse`, and `lines` with `keybind` and `label` |

`status` in `stages` and `guide` is `pending`, `active`, `done` or `failed`.

The panel closes by itself if your script stops.

# Info panel

A panel with live bars, facts and keys about one thing, such as a plant, a machine or an animal.

![Panel of a greenhouse plant](../images/info-panel.png)

**Exports**

| Function | Export | Returns |
| --- | --- | --- |
| `lib.showInfoPanel(data)` | `exports.ox_lib:showInfoPanel(data)` | |
| `lib.setInfoPanel(id, changes)` | `exports.ox_lib:setInfoPanel(id, changes)` | `true` if the panel exists |
| `lib.hideInfoPanel(id)` | `exports.ox_lib:hideInfoPanel(id)` | Without `id` it hides them all |
| `lib.isInfoPanelOpen(id)` | `exports.ox_lib:isInfoPanelOpen(id)` | boolean |

```lua
lib.showInfoPanel({
    id = 'tomato',
    title = 'Cherry tomato',
    subtitle = 'Flowering',
    bars = {
        { id = 'water', label = 'Water', value = 64, text = 'Good', zone = { 55, 90 }, color = 'green' },
        { id = 'light', label = 'Light', value = 38, unit = '%', warn = 40, danger = 15, reverse = true }
    },
    rows = {
        { id = 'left', label = 'Ready in', value = '12 min' },
        { id = 'can', label = 'Watering can', value = '50%' }
    },
    controls = {
        { id = 'water', keybind = 'E', label = 'Hold to water' },
        { id = 'food', keybind = 'Wheel', label = 'Other food' },
        { id = 'pull', keybind = 'H', label = 'Hold to pull it out' }
    }
})
```

The panel only shows the keys. Your script reads them.

## Change it live

`setInfoPanel` changes only what you send. In `bars`, `rows`, `controls` and `steps`, use the `id` of each item:

```lua
lib.setInfoPanel('tomato', {
    subtitle = 'Ready',
    bars = { water = 72, light = { value = 20, label = 'Lamp' } },
    rows = { left = '4 min', can = false },
    controls = { pull = 0.5, food = { disabled = true } }
})
```

| You send | What happens |
| --- | --- |
| A table | Changes those fields |
| A number or text | Changes `value` in tracks, bars and rows, `progress` in controls and `status` in steps |
| `false` | Hides the item. `true` shows it again |
| A list instead of ids | Replaces the whole list. An empty list removes it |

Use `false` to remove `subtitle`, `description` or `note`.

You can also call `showInfoPanel` again with the same `id` and all the data. If nothing changed, nothing is sent.

## Fill a key while it is held

`progress` goes from `0` to `1` and draws a line under the text of the key.

```lua
local startedAt = GetGameTimer()

while IsControlPressed(0, 74) do
    local progress = math.min((GetGameTimer() - startedAt) / 900, 1.0)
    lib.setInfoPanel('tomato', { controls = { pull = progress } })
    if progress >= 1.0 then break end
    Wait(50)
end

lib.setInfoPanel('tomato', { controls = { pull = 0 } })
```

## Show the steps of a job

![Panel with steps](../images/info-panel-steps.png)

```lua
lib.showInfoPanel({
    id = 'pot',
    title = 'Planting',
    description = 'Hold the mouse to work',
    steps = {
        { id = 'dig', label = 'Make a hole', status = 'done' },
        { id = 'seed', label = 'Drop a seed', status = 'active' },
        { id = 'cover', label = 'Cover it' }
    },
    bars = { { id = 'work', label = 'Progress', value = 40, unit = '%' } },
    controls = { { keybind = 'Backspace', label = 'Leave' } }
})

lib.setInfoPanel('pot', { steps = { seed = 'done', cover = 'active' }, bars = { work = 0 } })
```

## Needle and zone

A track where the player keeps or stops a needle inside a zone.

![Machine with a needle, a zone and a request](../images/info-panel-machine.png)

**Your script moves the needle.** `value` and `zone` go from `0` to `1`. The zone gets stronger while the needle is inside. This can be updated up to 20 times per second.

```lua
lib.showInfoPanel({
    id = 'kiln',
    title = 'Pottery kiln',
    subtitle = 'Terracotta',
    tracks = { { id = 'heat', label = 'Heat', zone = { 0.4, 0.6 }, value = 0.55 } },
    bars = { { id = 'batch', label = 'Vases', value = 42, unit = '%' } },
    request = { keybind = 'E', text = 'Add more wood', status = 'active' },
    controls = { { keybind = 'Space', label = 'Hold to raise the heat' } }
})

lib.setInfoPanel('kiln', { tracks = { heat = { value = 0.5, zone = { 0.45, 0.65 } } } })
```

**The interface moves the needle.** It goes from side to side and the player stops it.

![Needle that moves by itself](../images/info-panel-sweep.png)

```lua
local startedAt = GetGameTimer()

lib.showInfoPanel({
    id = 'drill',
    title = 'Ice drill',
    tracks = {
        {
            id = 'depth',
            label = 'Depth',
            zone = { 0.55, 0.69 },
            sweep = { id = 1, pace = 0.8, elapsed = GetGameTimer() - startedAt },
            segments = 4,
            done = 2,
            result = 'Perfect'
        }
    },
    controls = { { keybind = 'E', label = 'Stop the needle' } }
})
```

The position is exact, so your script can judge a press by time:

```lua
local function needleAt(milliseconds, pace)
    local phase = milliseconds / 1000 * pace % 2
    return phase <= 1 and phase or 2 - phase
end
```

Send the same `sweep.id` to go on and a new one to start again. `elapsed` is how many milliseconds ago it started.

## Ask for something

`request` is a box that stands out more than the rest of the panel.

| `status` | Look |
| --- | --- |
| `idle` | Quiet, without the key |
| `active` | Highlighted |
| `done` | Green |

```lua
lib.setInfoPanel('kiln', { request = { status = 'idle', text = 'Nothing to do now' } })
lib.setInfoPanel('kiln', { request = { status = 'done', text = 'Finish', keybind = 'E' } })
```

Keep it in the panel as `idle` so the size doesn't change.

## Options

Everything is optional except `id` and `title`. Parts you leave out are not drawn.

| Option | Type | |
| --- | --- | --- |
| `id`, `title` | string | Required |
| `subtitle` | string | On the right of the title |
| `icon`, `iconColor` | string | |
| `description` | string | Under the title |
| `steps` | list | `label`, `description`, `status`: `pending`, `active`, `done` or `failed` |
| `tracks` | list | See below |
| `bars` | list | See below |
| `rows` | list | `label`, `value`, `color` |
| `note` | string | Above the keys |
| `request` | table | `text`, `keybind`, `status`: `idle`, `active` or `done` |
| `controls` | list | `keybind`, `label`, `progress`, `disabled` |
| `position` | string | `right-center`. Same list as [Objectives](objectives.md#options) |

### Bars

| Option | Type | Default |
| --- | --- | --- |
| `label` | string | Required |
| `value` | number | `0` |
| `min`, `max` | number | `0`, `100` |
| `unit` | string | Text after the number |
| `text` | string | Shown instead of the number |
| `zone` | list | Two values that mark the best range, such as `{ 55, 90 }` |
| `mark` | number | A value marked with a tick |
| `segments` | number | Draws the bar in that many parts |
| `color` | string | Main color |
| `warn`, `danger`, `reverse` | | Same as [Live meter](live-meter.md#options) |

### Tracks

| Option | Type | Default |
| --- | --- | --- |
| `label` | string | |
| `value` | number | `0`. From `0` to `1` |
| `zone` | list | Start and end, from `0` to `1` |
| `sweep` | table | `id`, `pace` (`1`: one side to the other in a second) and `elapsed` |
| `color` | string | Color of the zone. Green |
| `segments`, `done` | number | Marks under the track, and how many are lit |
| `result` | string | Short text under the track. Its place is kept when there are segments |

The panel closes by itself if your script stops.

{% hint style="info" %}
Send changes a few times per second, not every frame. The bars move smoothly between values.
{% endhint %}

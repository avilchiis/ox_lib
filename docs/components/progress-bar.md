# Progress bar

Makes an action take time. Your code waits until it ends.

![Progress bar with an icon and a cancel key](../images/progress-bar.png)

**Exports**

| Function | Export | Returns |
| --- | --- | --- |
| `lib.progressBar(data)` | `exports.ox_lib:progressBar(data)` | `true` if it finished, `false` if it was cancelled. With steps, also the step where it stopped |
| `lib.cancelProgress()` | `exports.ox_lib:cancelProgress()` | |
| `lib.progressActive()` | `exports.ox_lib:progressActive()` | `true` while one is running |

```lua
local finished = lib.progressBar({
    label = 'Roasting coffee',
    description = 'Keep an eye on the smoke',
    icon = 'mug-hot',
    duration = 6000,
    canCancel = true,
    disable = { move = true, combat = true },
    anim = {
        dict = 'amb@prop_human_bbq@male@base',
        clip = 'base'
    }
})

if finished then
    TriggerServerEvent('coffee:roasted')
end
```

## Options

| Option | Type | What it does |
| --- | --- | --- |
| `duration` | number, in ms | Required |
| `label` | string | Text over the bar |
| `canCancel` | boolean | The player can stop it. The key is X unless they changed it |
| `disable` | table | Blocks controls: `move`, `sprint`, `car`, `combat` and `mouse` |
| `anim` | table | Animation, see below |
| `prop` | table | Object in the hand, or a list of them |
| `useWhileDead`, `allowRagdoll`, `allowCuffed`, `allowFalling`, `allowSwimming` | boolean | Keep going in that state. Without them, it is cancelled |
| `description` **New** | string | Small line under the bar |
| `icon`, `iconColor` **New** | string | Icon next to the label |
| `color` **New** | string | Color of the bar |
| `steps` **New** | table | Several bars in a row, see [Steps](#steps) |

### anim

Use `dict` and `clip`, or `scenario`.

| Field | Type | Default |
| --- | --- | --- |
| `dict`, `clip` | string | |
| `flag` | number | `49` |
| `blendIn`, `blendOut` | number | `3.0`, `1.0` |
| `duration` | number | `-1` |
| `playbackRate` | number | `0` |
| `lockX`, `lockY`, `lockZ` | boolean | |
| `scenario` | string | |
| `playEnter` | boolean | `true` |

### prop

| Field | Type | Default |
| --- | --- | --- |
| `model` | string or hash | Required |
| `pos`, `rot` | vector3 | Required |
| `bone` | number | `60309` |
| `rotOrder` | number | `0` |

At most two objects are shown. Change it with `setr ox:progressPropLimit 3`.

## Steps

**New.** Plays several bars one after another as a single action. It returns `true` only when all of them finish.

![Progress bar on the second of three steps](../images/progress-bar-steps.png)

```lua
local finished, stoppedAt = lib.progressBar({
    label = 'Building a kite',
    icon = 'scissors',
    canCancel = true,
    disable = { move = true, combat = true },
    steps = {
        {
            label = 'Cutting the paper',
            duration = 4000,
            anim = { dict = 'amb@prop_human_bbq@male@base', clip = 'base' }
        },
        {
            label = 'Gluing the sticks',
            duration = 2500,
            anim = { scenario = 'PROP_HUMAN_BUM_BIN' }
        },
        {
            label = 'Tying the string',
            duration = 6000,
            canCancel = false
        }
    }
})

if finished then
    TriggerServerEvent('kites:built')
else
    lib.notify({ title = ('Stopped at step %s'):format(stoppedAt), type = 'error' })
end
```

| Option | Type | What it does |
| --- | --- | --- |
| `steps` | table | List of steps, in order. Each one needs its own `duration` |
| `label` | string | Title that stays during all the steps. The label of each step goes under the bar |
| `onStep` | function | Runs when each step starts and receives its number |

Each step takes the same options as a normal bar, such as `anim`, `prop`, `disable` and `icon`. What you write next to `steps` is used by every step that doesn't set its own.

Without a general title, you can send only the list:

```lua
local finished = lib.progressBar({
    { label = 'Opening the envelope', duration = 1500 },
    { label = 'Reading the letter', duration = 4000 }
})
```

If the player cancels, dies or falls, the remaining steps don't run.

{% hint style="warning" %}
Give or take items on the server after `finished`, not in `onStep`.
{% endhint %}

## Only a label

![Progress bar with only a label](../images/progress-bar-simple.png)

```lua
if lib.progressBar({ label = 'Sorting the mail', duration = 5000 }) then
    lib.notify({ title = 'All sorted', type = 'success' })
end
```

If another progress is running, the new one waits for it to end. It returns `nil` if the player couldn't start it, for example because they are dead.

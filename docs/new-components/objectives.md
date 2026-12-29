# Objectives

The steps of a job. It stays on screen and doesn't take the mouse or the keyboard.

![Objectives, second step active](../images/objectives.png)

**Exports**

| Function | Export | Returns |
| --- | --- | --- |
| `lib.showObjectives(data)` | `exports.ox_lib:showObjectives(data)` | |
| `lib.completeObjective()` | `exports.ox_lib:completeObjective()` | Number of the next step, or `nil` when none is left |
| `lib.setObjective(index, changes)` | `exports.ox_lib:setObjective(index, changes)` | `true` if the step exists |
| `lib.hideObjectives()` | `exports.ox_lib:hideObjectives()` | |
| `lib.isObjectivesOpen()` | `exports.ox_lib:isObjectivesOpen()` | boolean |

```lua
lib.showObjectives({
    title = 'Lighthouse repair',
    subtitle = 'Saltmere coast',
    icon = 'screwdriver-wrench',
    steps = {
        'Collect the tools',
        { label = 'Climb to the lamp room', description = 'The lift is out of order' },
        { label = 'Replace the broken lenses', current = 0, max = 4 },
        'Turn the light on'
    }
})

lib.completeObjective()
```

The first step starts active. `completeObjective` ticks it and moves to the next one.

## Update a step

![Objectives, third step at 3 of 4](../images/objectives-progress.png)

```lua
lib.setObjective(3, { current = 3 })
lib.setObjective(4, 'failed')
```

`changes` is a status or a table with any field of the step.

## Options

| Option | Type | Default |
| --- | --- | --- |
| `title` | string | Required |
| `steps` | table | Required. Text, or a table with the fields below |
| `subtitle` | string | |
| `icon`, `iconColor` | string | |
| `position` | string | `right-center` |

| Step field | Type | What it does |
| --- | --- | --- |
| `label` | string | Required |
| `description` | string | Shown only while the step is active |
| `status` | string | `pending`, `active`, `done` or `failed` |
| `current`, `max` | number | Counter, such as 3/4 |

Positions: `top-left`, `top-center`, `top-right`, `left-center`, `right-center`, `bottom-left`, `bottom-center` and `bottom-right`.

Only one list is shown at a time. In long lists, the player sees six steps around the active one. The list closes by itself if your script stops.

# Skill check

The player presses a key when the line reaches the zone.

![Skill check](../images/skill-check.png)

**Exports**

| Function | Export | Returns |
| --- | --- | --- |
| `lib.skillCheck(difficulty, inputs, options)` | `exports.ox_lib:skillCheck(difficulty, inputs, options)` | `true` if every round was right, `false` if not |
| `lib.cancelSkillCheck()` | `exports.ox_lib:cancelSkillCheck()` | |
| `lib.skillCheckActive()` | `exports.ox_lib:skillCheckActive()` | `true` while one is running |

```lua
local tuned = lib.skillCheck({ 'easy', 'easy', 'medium' }, { 'e' }, {
    title = 'Tuning the piano',
    description = 'Press the key when the line is in the zone'
})

if tuned then
    TriggerServerEvent('piano:tuned')
end
```

## Parameters

| Parameter | Type | What it does |
| --- | --- | --- |
| `difficulty` | string or table | One round, or a list with one entry per round |
| `inputs` | table | Keys to use. One is picked for each round. Without it, the key is E |
| `options` **New** | table | `title` and `description`, shown over the circle |

## Difficulty

| Name | Size of the zone | Speed |
| --- | --- | --- |
| `easy` | 50 | 1 |
| `medium` | 40 | 1.5 |
| `hard` | 25 | 1.75 |

Or make your own. At speed 1, the line takes two seconds to go around:

```lua
lib.skillCheck({ 'easy', { areaSize = 60, speedMultiplier = 2 }, 'hard' }, { 'w', 'a', 's', 'd' })
```

One mistake ends the check, and so does letting the line go all the way around.

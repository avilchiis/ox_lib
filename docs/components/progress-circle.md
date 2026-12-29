# Progress circle

The same as the [progress bar](progress-bar.md), shown as a circle.

![Progress circle](../images/progress-circle.png)

**Export:** `exports.ox_lib:progressCircle(data)`

```lua
local finished = lib.progressCircle({
    label = 'Scanning fingerprints',
    duration = 7000,
    position = 'middle',
    canCancel = true,
    disable = { move = true, car = true }
})
```

It returns `true` if it finished and `false` if it was cancelled.

## Options

| Option | Type | Default |
| --- | --- | --- |
| `position` | string | `middle`. Also `bottom` |

The rest are the ones from the [progress bar](progress-bar.md#options). `description` is not shown in the circle.

It also takes [steps](progress-bar.md#steps). The circle fills once per step and shows which one it is on.

Stop it with `lib.cancelProgress()`.

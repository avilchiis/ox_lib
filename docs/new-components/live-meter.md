# Live meter

A value that goes up and down, such as oxygen, noise or temperature.

![Two live meters](../images/live-meter.png)

**Exports**

| Function | Export | Returns |
| --- | --- | --- |
| `lib.showMeter(data)` | `exports.ox_lib:showMeter(data)` | |
| `lib.setMeter(id, value)` | `exports.ox_lib:setMeter(id, value)` | `true` if the meter exists |
| `lib.hideMeter(id)` | `exports.ox_lib:hideMeter(id)` | Without `id` it hides them all |

```lua
lib.showMeter({
    id = 'oxygen',
    label = 'Oxygen',
    icon = 'lungs',
    value = 100,
    unit = '%',
    warn = 40,
    danger = 15,
    reverse = true
})

lib.showMeter({
    id = 'depth',
    label = 'Depth',
    icon = 'anchor',
    max = 40,
    unit = ' m'
})

lib.setMeter('oxygen', 34)
lib.setMeter('depth', 18)
```

`setMeter` also accepts a table to change more than the value:

```lua
lib.setMeter('oxygen', { value = 5, label = 'Almost out of air' })
```

## Options

| Option | Type | Default |
| --- | --- | --- |
| `id`, `label` | string | Required |
| `value` | number | `min` |
| `min`, `max` | number | `0`, `100` |
| `unit` | string | Text after the number |
| `text` | string | Shown instead of the number |
| `icon`, `iconColor`, `color` | string | |
| `warn`, `danger` | number | Values where the bar turns yellow and red |
| `reverse` | boolean | `true` when low is bad, such as oxygen |
| `position` | string | `right-center`. Same list as [Objectives](objectives.md#options) |

`setMeter` can change `value`, `label`, `text` and `color`.

Meters stack below objectives and the countdown when they share a side. They close by themselves if your script stops.

{% hint style="info" %}
Update it a few times per second at most, not every frame. The bar moves smoothly between values.
{% endhint %}

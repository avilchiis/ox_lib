# Countdown

How much time is left. It closes by itself at zero.

![Countdown](../images/countdown.png)

**Exports**

| Function | Export | Returns |
| --- | --- | --- |
| `lib.showCountdown(data)` | `exports.ox_lib:showCountdown(data)` | |
| `lib.hideCountdown()` | `exports.ox_lib:hideCountdown()` | |
| `lib.getCountdown()` | `exports.ox_lib:getCountdown()` | Milliseconds left, or `nil` |

```lua
lib.showCountdown({
    title = 'High tide',
    description = 'Leave the cave before the water rises',
    icon = 'water',
    duration = 150000,
    options = {
        { label = 'Call the boat', keybind = 'G' }
    },
    onFinish = function()
        TriggerEvent('cave:flood')
    end
})
```

It turns red for the last 10 seconds:

![Countdown with eight seconds left](../images/countdown-late.png)

## Options

| Option | Type | Default |
| --- | --- | --- |
| `title` | string | Required |
| `duration` | number, in ms | Required |
| `description` | string | |
| `icon`, `iconColor`, `color` | string | |
| `position` | string | `right-center`. Same list as [Objectives](objectives.md#options) |
| `warn` | number, in seconds | `10`. When it turns red |
| `options` | table | Keys shown at the bottom: `{ label, keybind }`. Your script has to listen for them |
| `onFinish` | function | Runs at zero, not when you hide it |

A new countdown replaces the current one. It closes by itself if your script stops.

{% hint style="warning" %}
This is only what the player sees. Keep the real time limit on the server.
{% endhint %}

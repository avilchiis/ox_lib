# Text UI

A small sign that stays on screen until you hide it. Use it to show which key to press.

![A key and what it does](../images/text-ui.png)

**Exports**

| Function | Export | Returns |
| --- | --- | --- |
| `lib.showTextUI(text, options)` | `exports.ox_lib:showTextUI(text, options)` | |
| `lib.hideTextUI()` | `exports.ox_lib:hideTextUI()` | |
| `lib.isTextUIOpen()` | `exports.ox_lib:isTextUIOpen()` | `boolean`, and the text that is showing |

```lua
lib.showTextUI('[E] Open the greenhouse')
```

Text that starts with `[E]` is shown with the key on its own.

## Options

| Option | Type | Default |
| --- | --- | --- |
| `position` | string | `right-center`. Also `left-center`, `top-center` and `bottom-center` |
| `icon`, `iconColor` | string | |
| `iconAnimation` | string | Same as [notifications](notifications.md#options) |
| `alignIcon` | string | `center`. Also `top` |
| `style` | table | CSS |
| `description` **New** | string | Small line under the text |
| `keybind` **New** | string | Key shown before the text |
| `options` **New** | table | List of controls: `label`, `keybind`, `icon` and `iconColor` |
| `hold` **New** | table | The player has to hold the key, see [Hold the key](#hold-the-key) |

## With a description

![Text UI with a key, an icon and a description](../images/text-ui-details.png)

```lua
lib.showTextUI('Ferry to Saltmere', {
    description = 'Leaves in 3 minutes, $15 per person',
    keybind = 'E',
    icon = 'ferry',
    position = 'left-center'
})
```

## List of controls

![Text UI with several controls](../images/text-ui-controls.png)

```lua
lib.showTextUI('Placing a fence', {
    description = '12 pieces left',
    icon = 'hammer',
    options = {
        { label = 'Turn', keybind = 'Q / R', icon = 'rotate' },
        { label = 'Snap to the last piece', keybind = 'ALT', icon = 'magnet' },
        { label = 'Place', keybind = 'ENTER', icon = 'check' },
        { label = 'Stop', keybind = 'BACK', icon = 'xmark' }
    }
})
```

The text UI only shows the keys. Your script has to listen for them, except with `hold`.

## Hold the key

**New.** A line fills while the player holds the key, and your function runs when it is full. Use it for things that shouldn't happen by accident.

![Text UI with the line half full](../images/text-ui-hold.png)

```lua
lib.showTextUI('Sell the boat', {
    description = "You can't get it back",
    icon = 'ship',
    hold = {
        duration = 1500,
        canHold = function()
            return not cache.vehicle
        end,
        onComplete = function()
            lib.hideTextUI()
            TriggerServerEvent('marina:sellBoat')
        end
    }
})
```

| Field | Type | Default |
| --- | --- | --- |
| `onComplete` | function | Required |
| `duration` | number, in ms | `1000` |
| `control` | number | `38`, the E key. In RedM you have to set it |
| `canHold` | function | Return `false` and the line doesn't start |

- ox_lib listens for the key, so you don't need a loop.
- The sign shows the key the player has set for that control. Use `keybind` to write another text.
- Letting go, opening a menu or pausing the game starts over.
- It runs once per press. To repeat, the player lets go and holds again.
- The sign stays until you call `lib.hideTextUI()`. If your script stops, it hides by itself.

{% hint style="warning" %}
Check the distance and the money again on the server. The line only runs on the player's side.
{% endhint %}

## Near a place

```lua
local greenhouse = lib.points.new({
    coords = vec3(2221.4, 5614.8, 54.9),
    distance = 2
})

function greenhouse:onEnter()
    lib.showTextUI('[E] Open the greenhouse')
end

function greenhouse:onExit()
    lib.hideTextUI()
end

function greenhouse:nearby()
    if IsControlJustPressed(0, 38) then
        TriggerServerEvent('greenhouse:open')
    end
end
```

{% hint style="info" %}
Showing the same text again does nothing. To change only the options, call `lib.hideTextUI()` first.
{% endhint %}

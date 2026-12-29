# Alert dialog

A message in the middle of the screen. Your code waits for the answer.

![Alert dialog](../images/alert-dialog.png)

**Exports**

| Function | Export | Returns |
| --- | --- | --- |
| `lib.alertDialog(data, timeout)` | `exports.ox_lib:alertDialog(data, timeout)` | `'confirm'` or `'cancel'` |
| `lib.closeAlertDialog(reason)` | `exports.ox_lib:closeAlertDialog(reason)` | |

```lua
local answer = lib.alertDialog({
    header = 'Ferry to Saltmere',
    content = 'The next ferry leaves at **18:40** and takes 25 minutes.\n\nDo you want to board now?',
    icon = 'ferry',
    centered = true,
    cancel = true,
    labels = { confirm = 'Board', cancel = 'Wait' }
})

if answer == 'confirm' then
    TriggerServerEvent('ferry:board')
end
```

## Options

| Option | Type | Default |
| --- | --- | --- |
| `header`, `content` | string | |
| `centered` | boolean | `false` |
| `size` | string | `md`. Also `xs`, `sm`, `lg` and `xl` |
| `cancel` | boolean | `false`. Adds a cancel button |
| `labels` | table | `{ confirm, cancel }` |
| `overflow` | boolean | `false`. With very long text, only the text scrolls and the buttons stay in view |
| `icon`, `iconColor` **New** | string | Icon next to the header |
| `danger` **New** | boolean | Red confirm button, for things that can't be undone |

Escape answers `'cancel'`, even without a cancel button.

## Dangerous actions

![Alert dialog for something that can't be undone](../images/alert-dialog-danger.png)

```lua
local answer = lib.alertDialog({
    header = 'Close the bakery',
    content = [[
Close **Fern & Clay Bakery** for good?

> [!CAUTION] This can't be undone
> The recipes and the staff list are deleted.
]],
    icon = 'store-slash',
    danger = true,
    centered = true,
    cancel = true,
    labels = { confirm = 'Close it', cancel = 'Keep it' }
})
```

## Notes

{% hint style="success" %}
New
{% endhint %}

Highlight part of the text with `NOTE`, `TIP`, `WARNING` or `CAUTION`.

![Alert dialog with three notes](../images/alert-dialog-notes.png)

```lua
lib.alertDialog({
    header = 'Before you dive',
    centered = true,
    content = [[
> [!NOTE] Depth
> The wreck is 18 meters down.

> [!TIP] Light
> Take a torch, it gets dark fast.

> [!WARNING] Air
> One tank lasts about 12 minutes.
]]
})
```

## Close it from code

`lib.closeAlertDialog()` closes it and the answer is `nil`.

With a `timeout` in milliseconds it closes by itself. That raises an error in the code that was waiting, so use `pcall`:

```lua
local answered, answer = pcall(lib.alertDialog, {
    header = 'Join the crew?',
    content = 'You have 10 seconds.',
    cancel = true
}, 10000)

if answered and answer == 'confirm' then
    TriggerServerEvent('crew:join')
end
```

For a question with a time limit, [Quick request](../new-components/quick-request.md) is easier.

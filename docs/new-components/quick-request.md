# Quick request

A yes or no question the player answers with one key, without a cursor. They can keep driving or walking.

![Quick request](../images/quick-request.png)

**Exports**

| Function | Export | Returns |
| --- | --- | --- |
| `lib.quickRequest(data)` | `exports.ox_lib:quickRequest(data)` | `true`, `false`, or `nil` if time ran out |
| `lib.cancelQuickRequest()` | `exports.ox_lib:cancelQuickRequest()` | |
| `lib.quickRequestActive()` | `exports.ox_lib:quickRequestActive()` | boolean |

```lua
local accepted = lib.quickRequest({
    title = 'Ride request',
    description = '**Theo Lindqvist** needs a lift to the ferry terminal.',
    icon = 'taxi',
    duration = 15000,
    acceptLabel = 'Pick up',
    declineLabel = 'Ignore'
})

if accepted then
    TriggerServerEvent('taxi:accept')
end
```

## Options

| Option | Type | Default |
| --- | --- | --- |
| `title` | string | Required |
| `description` | string | |
| `icon`, `iconColor` | string | |
| `duration` | number, in ms | `15000` |
| `position` | string | `top-center`. Same list as [Objectives](objectives.md#options) |
| `acceptLabel`, `declineLabel` | string | Accept, Decline |

## Keys

U accepts and J declines. Each player can change them in the game settings, under key bindings, FiveM. The card always shows the player's own keys.

## Good to know

* Requests that arrive together are shown one after another.
* The keys don't work while a menu has the mouse.
* It only works on FiveM. On RedM it returns `nil`.

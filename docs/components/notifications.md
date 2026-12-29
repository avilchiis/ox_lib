# Notifications

A short message that goes away by itself.

![The four types of notification](../images/notifications.png)

**Export:** `exports.ox_lib:notify(data)`

```lua
lib.notify({
    title = 'Delivery complete',
    description = '**14 crates** reached the Pier 9 warehouse.',
    type = 'success'
})

lib.notify({
    title = 'Storm warning',
    description = 'Strong wind on the coast road until 21:30.',
    type = 'warning'
})

lib.notify({
    title = 'Card declined',
    description = 'Your Northbank card has expired.',
    type = 'error'
})

lib.notify({
    title = 'New shift',
    description = 'Blue Lantern Diner opens in **10 minutes**.',
    type = 'info',
    icon = 'mug-hot'
})
```

## Options

Use `title`, `description` or both.

| Option | Type | Default |
| --- | --- | --- |
| `title` | string | |
| `description` | string | |
| `type` | string | `info`. Also `success`, `warning` and `error` |
| `duration` | number, in ms | `3000` |
| `position` | string | The player's setting, `top-right` at first |
| `id` | string | Sending the same `id` replaces the message instead of adding another |
| `icon`, `iconColor` | string | Depends on `type` |
| `iconAnimation` | string | `spin`, `spinPulse`, `spinReverse`, `pulse`, `beat`, `fade`, `beatFade`, `bounce` or `shake` |
| `alignIcon` | string | `center`. Also `top` |
| `showDuration` | boolean | `true`. Shows the ring around the icon |
| `sound` | table | `{ bank?, set, name }`. Only heard if the player turned sounds on |
| `style` | table | CSS, see below |

Positions: `top`, `top-left`, `top-right`, `center-left`, `center-right`, `bottom`, `bottom-left` and `bottom-right`.

## Your own look

![Notifications with their own icon and color](../images/notifications-custom.png)

```lua
lib.notify({
    title = 'Nadia Voss',
    description = 'Meet me at the marina, dock 4.',
    icon = 'comment-dots',
    iconColor = '#e8a13c',
    position = 'top',
    duration = 8000
})

lib.notify({
    title = 'Greenhouse',
    description = 'The tomatoes are ready to pick.',
    icon = 'seedling',
    iconColor = 'teal',
    position = 'top',
    duration = 8000,
    style = {
        backgroundColor = '#13251f',
        ['.description'] = { color = '#a7d7c5' }
    }
})
```

## From the server

```lua
lib.notify(source, {
    title = 'Delivery complete',
    type = 'success'
})
```

Or with the event, where `-1` sends it to everyone:

```lua
TriggerClientEvent('ox_lib:notify', -1, {
    title = 'Storm warning',
    type = 'warning'
})
```

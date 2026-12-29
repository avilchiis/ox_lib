# Clipboard

Copies text so the player can paste it outside the game.

**Export:** `exports.ox_lib:setClipboard(text)`

```lua
lib.setClipboard('SALT-4471')

lib.notify({
    title = 'Code copied',
    description = 'Paste it anywhere with Ctrl + V.',
    icon = 'copy'
})
```

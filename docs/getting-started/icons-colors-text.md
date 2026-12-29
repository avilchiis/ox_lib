# Icons, colors and text

## Icons

Icons are from [Font Awesome Free](https://fontawesome.com/search?o=r&m=free). Write the name without `fa-`:

```lua
icon = 'mug-hot'
```

To choose the style, use a table. The free styles are `fas` (solid), `far` (outline) and `fab` (brands):

```lua
icon = { 'far', 'envelope' }
```

Notifications, quick requests and the three menus also accept an image link.

## Colors

`iconColor`, `color` and `colorScheme` accept a name or any CSS color:

```lua
iconColor = 'teal'
iconColor = '#e8a13c'
```

Names: `dark`, `gray`, `red`, `pink`, `grape`, `violet`, `indigo`, `blue`, `cyan`, `teal`, `green`, `lime`, `yellow` and `orange`. Add a shade from 0 to 9 if you need it, such as `teal.3`.

The main color of the interface is set in `server.cfg`:

```cfg
setr ox:primaryColor blue
setr ox:primaryShade 8
```

## Text

Titles of dialogs and context menus, descriptions and the text UI accept simple formatting:

| Write | Result |
| --- | --- |
| `**14 crates**` | Bold |
| `*soon*` | Italic |
| `\n\n` | New paragraph |

## Player settings

Each player can type `/ox_lib` to change their language, where notifications appear and whether they make a sound.

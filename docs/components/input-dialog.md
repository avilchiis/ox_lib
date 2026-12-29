# Input dialog

A form. Your code waits until the player confirms or cancels.

![Input dialog](../images/input-dialog.png)

**Exports**

| Function | Export | Returns |
| --- | --- | --- |
| `lib.inputDialog(heading, rows, options)` | `exports.ox_lib:inputDialog(heading, rows, options)` | The values in the same order as the rows, or `nil` if cancelled |
| `lib.closeInputDialog()` | `exports.ox_lib:closeInputDialog()` | |

```lua
local answer = lib.inputDialog('New reservation', {
    { type = 'input', label = 'Name', icon = 'user', required = true, default = 'Theo Lindqvist' },
    { type = 'number', label = 'Guests', icon = 'users', min = 1, max = 12, default = 4 },
    {
        type = 'select',
        label = 'Area',
        default = 'terrace',
        options = {
            { value = 'terrace', label = 'Terrace' },
            { value = 'bar', label = 'Bar' }
        }
    },
    { type = 'checkbox', label = 'Send a reminder one hour before', checked = true }
}, { subtitle = 'Blue Lantern Diner' })

if not answer then return end

local name, guests, area, reminder = table.unpack(answer, 1, 4)
TriggerServerEvent('diner:reserve', name, guests, area, reminder)
```

If you only need text fields, send their names:

```lua
local answer = lib.inputDialog('Name your boat', { 'Name', 'Home port' })
```

## Dialog options

| Option | Type | Default |
| --- | --- | --- |
| `allowCancel` | boolean | `true` |
| `size` | string | `xs`. Also `sm`, `md`, `lg` and `xl` |
| `subtitle` **New** | string | Small line under the heading |

## Every field

| Option | Type | What it does |
| --- | --- | --- |
| `type` | string | Required, see the types below |
| `label` | string | Required |
| `description` | string | Help text under the field |
| `required` | boolean | Can't be left empty. A check box has to be ticked |
| `disabled` | boolean | Can't be changed |
| `default` | | Value at first. Check boxes use `checked` |
| `icon`, `iconColor`, `placeholder` | string | Not used by check boxes and sliders |

## Text and numbers

![Text, password, number and long text fields](../images/input-dialog-text.png)

```lua
lib.inputDialog('Open a mailbox', {
    { type = 'input', label = 'Address', icon = 'at', placeholder = 'name@saltmere.post', required = true, default = 'nadia@saltmere.post' },
    { type = 'input', label = 'Password', icon = 'lock', password = true, min = 6, description = 'At least 6 characters' },
    { type = 'number', label = 'Storage in GB', min = 5, max = 100, step = 5, default = 25 },
    { type = 'textarea', label = 'Signature', autosize = true, min = 2, max = 5, maxLength = 120, default = 'Nadia Voss\nSaltmere Marina, dock 4' }
})
```

| Type | Options | Returns |
| --- | --- | --- |
| `input` | `password`, `min` and `max` characters | string, empty if left blank |
| `number` | `min`, `max`, `step`, `precision` decimals | number or `nil` |
| `textarea` | `min` and `max` lines, `autosize`, `minLength`, `maxLength` | string, empty if left blank |

## Choices

![Select, multi-select, slider and check box](../images/input-dialog-choices.png)

```lua
lib.inputDialog('Build a picnic basket', {
    {
        type = 'select',
        label = 'Pick-up point',
        icon = 'location-dot',
        searchable = true,
        clearable = true,
        default = 'lighthouse',
        options = {
            { value = 'lighthouse', label = 'Lighthouse' },
            { value = 'mill', label = 'Old mill' },
            { value = 'garden', label = 'Botanic garden' },
            { value = 'ferry', label = 'Ferry terminal' }
        }
    },
    {
        type = 'multi-select',
        label = 'Food',
        maxSelectedValues = 3,
        default = { 'bread', 'olives' },
        options = {
            { value = 'bread', label = 'Bread' },
            { value = 'olives', label = 'Olives' },
            { value = 'cheese', label = 'Cheese' },
            { value = 'fruit', label = 'Fruit' }
        }
    },
    { type = 'slider', label = 'People', min = 1, max = 8, default = 3 },
    { type = 'checkbox', label = 'Add a blanket', description = '$4, you can keep it', checked = true }
})
```

| Type | Options | Returns |
| --- | --- | --- |
| `select` | `options`, `searchable`, `clearable` | The `value`, or `nil` |
| `multi-select` | The same, and `maxSelectedValues` | A list of values, or `nil` |
| `slider` | `min`, `max`, `step` | number |
| `checkbox` | `checked` | boolean |

With `searchable`, the player can type to find an option:

![Select with a search box](../images/input-dialog-search.png)

## Dates and time

![Date, date range and time](../images/input-dialog-dates.png)

```lua
lib.inputDialog('Book the observatory', {
    { type = 'date', label = 'Night', icon = 'moon', format = 'DD/MM/YYYY', default = '2027/03/18', clearable = true },
    { type = 'date-range', label = 'Cabin stay', format = 'DD/MM/YYYY', default = { '2027/03/17', '2027/03/20' } },
    { type = 'time', label = 'Arrival', icon = 'clock', format = '24' }
})
```

| Type | Options | Returns |
| --- | --- | --- |
| `date` | `format`, `min`, `max`, `clearable`, `returnString` | number in ms, or text with `returnString` |
| `date-range` | The same | A list with the first and last day |
| `time` | `format`, `12` or `24`, and `clearable` | number in ms |

Use `default = true` for today or the current time. Write `min`, `max` and `default` as `YYYY/MM/DD`. Dates can be typed or picked:

![Date field with the calendar open](../images/input-dialog-calendar.png)

The number is in milliseconds. For `os.date` on the server, divide it by 1000:

```lua
local day = os.date('%d/%m/%Y', math.floor(timestamp / 1000))
```

## Color

![Color field](../images/input-dialog-color.png)

```lua
lib.inputDialog('Paint the front door', {
    { type = 'color', label = 'Color', default = '#2f7f79', format = 'hex' },
    {
        type = 'select',
        label = 'Finish',
        default = 'matte',
        options = {
            { value = 'matte', label = 'Matte' },
            { value = 'gloss', label = 'Gloss' }
        }
    }
})
```

`format` can be `hex`, `hexa`, `rgb`, `rgba`, `hsl` or `hsla`. It returns text in that format.

## When something is missing

The dialog stays open and marks the fields that need attention.

![Fields with errors](../images/input-dialog-errors.png)

```lua
lib.inputDialog('Enter the race', {
    { type = 'input', label = 'Boat name', required = true },
    { type = 'input', label = 'Crew code', min = 4, max = 8 },
    { type = 'checkbox', label = 'I have read the rules', required = true }
})
```

# Full example

A small dive that uses several components together. Copy it into a client file and type `/dive` to try it.

![The dive on screen](../images/overview.png)

```lua
local diving = false

local function finishDive(message, kind)
    if not diving then return end
    diving = false

    lib.hideObjectives()
    lib.hideMeter('oxygen')
    lib.hideCountdown()
    lib.notify({ title = message, type = kind })
end

local function useOxygen()
    local oxygen = 100

    while diving and oxygen > 0 do
        Wait(1000)
        oxygen -= 1
        lib.setMeter('oxygen', oxygen)
    end

    finishDive('You ran out of air', 'error')
end

RegisterCommand('dive', function()
    if diving then return end

    local answer = lib.alertDialog({
        header = 'Wreck of the Meridian',
        content = 'The wreck is **18 meters** down.\n\n> [!WARNING] Air\n> One tank lasts 100 seconds.',
        icon = 'anchor',
        centered = true,
        cancel = true,
        labels = { confirm = 'Dive', cancel = 'Not now' }
    })

    if answer ~= 'confirm' then return end

    diving = true

    lib.showObjectives({
        title = 'Wreck of the Meridian',
        subtitle = '18 meters down',
        icon = 'anchor',
        steps = {
            'Reach the wreck',
            { label = 'Search the cabins', current = 0, max = 2 },
            'Go back to the boat'
        }
    })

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

    CreateThread(useOxygen)

    Wait(3000)
    if not diving then return end
    lib.completeObjective()

    for cabin = 1, 2 do
        local opened = lib.progressBar({
            label = "Opening the captain's chest",
            icon = 'box-open',
            duration = 5000,
            canCancel = true,
            allowSwimming = true
        })

        if not diving then return end
        if not opened then return finishDive('You gave up', 'warning') end

        lib.setObjective(2, { current = cabin })
    end

    lib.completeObjective()

    local share = lib.quickRequest({
        title = 'Dive partner',
        description = '**Nadia Voss** wants to share the haul.',
        icon = 'handshake'
    })

    if not diving then return end

    lib.completeObjective()
    finishDive(share and 'You split the haul' or 'You kept everything', 'success')
end, false)
```

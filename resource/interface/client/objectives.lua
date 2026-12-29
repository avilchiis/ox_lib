--[[
    Added to ox_lib for the HeroUI interface.

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>
]]

---@alias ObjectiveStatus 'pending' | 'active' | 'done' | 'failed'

---@class Objective
---@field label string
---@field description? string
---@field status? ObjectiveStatus
---@field current? number
---@field max? number

---@class ObjectivesProps
---@field title string
---@field subtitle? string
---@field icon? string
---@field iconColor? string
---@field position? string
---@field steps (string | Objective)[]

local steps
local owner

-- Moves the highlight to the first step that is still pending
local function activateNext()
    for i = 1, #steps do
        if steps[i].status == 'active' then return i end
    end

    for i = 1, #steps do
        if steps[i].status == 'pending' then
            steps[i].status = 'active'
            return i
        end
    end
end

local function sendStep(index)
    SendNUIMessage({ action = 'setObjective', data = { index = index - 1, step = steps[index] } })
end

---@param data ObjectivesProps
function lib.showObjectives(data)
    steps = {}
    owner = GetInvokingResource()

    for i = 1, #data.steps do
        local step = data.steps[i]
        if type(step) == 'string' then step = { label = step } end

        steps[i] = {
            label = step.label,
            description = step.description,
            status = step.status or 'pending',
            current = step.current,
            max = step.max,
        }
    end

    activateNext()

    SendNUIMessage({
        action = 'showObjectives',
        data = {
            title = data.title,
            subtitle = data.subtitle,
            icon = data.icon,
            iconColor = data.iconColor,
            position = data.position,
            steps = steps
        }
    })
end

---@param index number
---@param changes ObjectiveStatus | Objective
---@return boolean
function lib.setObjective(index, changes)
    local step = steps and steps[index]
    if not step then return false end

    if type(changes) == 'string' then changes = { status = changes } end

    for key, value in pairs(changes) do step[key] = value end

    sendStep(index)

    return true
end

---Finishes the active step and starts the next one.
---@return number? index of the new active step, nil when nothing is left
function lib.completeObjective()
    if not steps then return end

    for i = 1, #steps do
        if steps[i].status == 'active' then
            steps[i].status = 'done'
            sendStep(i)
        end
    end

    local index = activateNext()
    if index then sendStep(index) end

    return index
end

function lib.hideObjectives()
    if not steps then return end

    steps = nil
    owner = nil
    SendNUIMessage({ action = 'hideObjectives' })
end

---@return boolean
function lib.isObjectivesOpen()
    return steps ~= nil
end

-- A stopped script can't close its own list, so close it here
AddEventHandler('onClientResourceStop', function(resource)
    if owner and resource == owner then lib.hideObjectives() end
end)

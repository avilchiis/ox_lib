--[[
    Added to ox_lib for the HeroUI interface.

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>
]]

---@class MeterProps
---@field id string
---@field label string
---@field value? number
---@field min? number
---@field max? number
---@field unit? string
---@field text? string
---@field icon? string
---@field iconColor? string
---@field color? string
---@field warn? number
---@field danger? number
---@field reverse? boolean
---@field position? string

local meters = {}

---@param data MeterProps
function lib.showMeter(data)
    if not data.id then error('A meter needs an id') end

    data.value = data.value or data.min or 0
    meters[data.id] = { owner = GetInvokingResource(), value = data.value }

    SendNUIMessage({ action = 'showMeter', data = data })
end

---@param id string
---@param value number | { value?: number, label?: string, text?: string, color?: string }
---@return boolean
function lib.setMeter(id, value)
    local meter = meters[id]
    if not meter then return false end

    if type(value) == 'number' then
        -- Skip changes the player could not see
        if math.abs(value - meter.value) < 0.05 then return true end
        value = { value = value }
    end

    meter.value = value.value or meter.value

    SendNUIMessage({
        action = 'setMeter',
        data = {
            id = id,
            value = value.value,
            label = value.label,
            text = value.text,
            color = value.color
        }
    })

    return true
end

---@param id? string hides every meter when empty
function lib.hideMeter(id)
    if id then
        if not meters[id] then return end
        meters[id] = nil
    else
        meters = {}
    end

    SendNUIMessage({ action = 'hideMeter', data = { id = id } })
end

AddEventHandler('onClientResourceStop', function(resource)
    for id, meter in pairs(meters) do
        if meter.owner == resource then lib.hideMeter(id) end
    end
end)

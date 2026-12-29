--[[
    Added to ox_lib for the HeroUI interface.

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>
]]

---@class CountdownProps
---@field title string
---@field duration number
---@field description? string
---@field icon? string
---@field iconColor? string
---@field color? string
---@field position? string
---@field warn? number
---@field options? { label: string, keybind?: string }[]
---@field onFinish? fun()

local countdown

---@param data CountdownProps
function lib.showCountdown(data)
    local current = {
        ends = GetGameTimer() + data.duration,
        owner = GetInvokingResource(),
        onFinish = data.onFinish
    }

    countdown = current

    SendNUIMessage({
        action = 'showCountdown',
        data = {
            title = data.title,
            description = data.description,
            icon = data.icon,
            iconColor = data.iconColor,
            color = data.color,
            position = data.position,
            duration = data.duration,
            warn = data.warn,
            options = data.options
        }
    })

    SetTimeout(data.duration, function()
        -- A newer countdown or a manual hide already replaced this one
        if countdown ~= current then return end

        countdown = nil
        if current.onFinish then current.onFinish() end
    end)
end

function lib.hideCountdown()
    if not countdown then return end

    countdown = nil
    SendNUIMessage({ action = 'hideCountdown' })
end

---@return number? milliseconds left, nil when there is no countdown
function lib.getCountdown()
    return countdown and math.max(0, countdown.ends - GetGameTimer()) or nil
end

AddEventHandler('onClientResourceStop', function(resource)
    if countdown and countdown.owner == resource then lib.hideCountdown() end
end)

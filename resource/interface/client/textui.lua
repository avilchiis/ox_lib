--[[
    https://github.com/overextended/ox_lib

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>

    Copyright © 2025 Linden <https://github.com/thelindat>
]]

---@class TextUIOptions
---@field position? 'right-center' | 'left-center' | 'top-center' | 'bottom-center';
---@field icon? string | {[1]: IconProp, [2]: string};
---@field iconColor? string;
---@field style? string | table;
---@field alignIcon? 'top' | 'center';
---@field description? string
---@field keybind? string
---@field options? { label: string, keybind?: string, icon?: string, iconColor?: string }[]
---@field hold? TextUIHold

---@class TextUIHold
---@field duration? number
---@field control? number
---@field onComplete fun()
---@field canHold? fun(): boolean

local isOpen = false
local currentText
---@type { owner?: string }?
local holding

local function sendHold(state)
    SendNUIMessage({ action = 'textUiHold', data = state })
end

-- Fills while the key is down, letting go starts over and it only runs once per press
local function watchHold(hold, duration, control)
    local current = { owner = GetInvokingResource() }
    holding = current

    CreateThread(function()
        local startedAt
        local released = not IsControlPressed(0, control)

        while holding == current do
            local pressed = IsControlPressed(0, control) and not IsNuiFocused() and not IsPauseMenuActive()

            if not pressed then
                released = true
                if startedAt then
                    startedAt = nil
                    sendHold('stop')
                end
            elseif released and not startedAt then
                if not hold.canHold or hold.canHold() then
                    startedAt = GetGameTimer()
                    sendHold('start')
                else
                    released = false
                end
            elseif startedAt and GetGameTimer() - startedAt >= duration then
                startedAt = nil
                released = false
                sendHold('done')
                CreateThread(hold.onComplete)
            end

            Wait(0)
        end
    end)
end

---@param text string
---@param options? TextUIOptions
function lib.showTextUI(text, options)
    if currentText == text then return end

    if not options then options = {} end

    local hold = options.hold
    holding = nil

    if hold then
        if not hold.onComplete then error('A text UI with hold needs onComplete') end

        local duration = hold.duration or 1000
        local control = hold.control or cache.game == 'fivem' and 38
        if not control then error('A text UI with hold needs a control on RedM') end

        -- Functions can't travel to the interface
        options = table.clone(options)
        options.hold = duration
        options.keybind = options.keybind or lib.getKeyLabel(control)

        watchHold(hold, duration, control)
    end

    options.text = text
    currentText = text

    SendNUIMessage({
        action = 'textUi',
        data = options
    })

    isOpen = true
end

function lib.hideTextUI()
    SendNUIMessage({
        action = 'textUiHide'
    })

    isOpen = false
    currentText = nil
    holding = nil
end

---@return boolean, string | nil
function lib.isTextUIOpen()
    return isOpen, currentText
end

-- The function to run is gone with its script, so the sign goes too
AddEventHandler('onClientResourceStop', function(resource)
    if holding and holding.owner == resource then lib.hideTextUI() end
end)

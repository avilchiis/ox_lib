--[[
    Added to ox_lib for the HeroUI interface.

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>
]]

---@class QuickRequestProps
---@field title string
---@field description? string
---@field duration? number
---@field icon? string
---@field iconColor? string
---@field position? string
---@field acceptLabel? string
---@field declineLabel? string

local waiting = {}
local request

local function finish(answer)
    local current = request
    if not current then return end

    request = nil

    SendNUIMessage({
        action = 'hideRequest',
        data = { answer = answer == true and 'accept' or answer == false and 'decline' or nil }
    })

    current.promise:resolve(answer)

    -- Give the card time to leave before the next one enters
    SetTimeout(350, function()
        local nextInLine = not request and table.remove(waiting, 1)
        if nextInLine then nextInLine.start() end
    end)
end

---Asks the player to accept or decline with a key, without a cursor.
---@param data QuickRequestProps
---@return boolean? answer nil when the player did not answer in time
function lib.quickRequest(data)
    if cache.game ~= 'fivem' then return end

    local current = { promise = promise.new(), owner = GetInvokingResource() }
    local duration = data.duration or 15000

    local function start()
        request = current

        SendNUIMessage({
            action = 'showRequest',
            data = {
                title = data.title,
                description = data.description,
                icon = data.icon,
                iconColor = data.iconColor,
                position = data.position,
                duration = duration,
                acceptLabel = data.acceptLabel,
                declineLabel = data.declineLabel,
                acceptKey = lib.getKeyLabel('acceptrequest') or 'U',
                declineKey = lib.getKeyLabel('declinerequest') or 'J'
            }
        })

        SetTimeout(duration, function()
            if request == current then finish() end
        end)
    end

    if request or #waiting > 0 then
        waiting[#waiting + 1] = { start = start, owner = current.owner }
    else
        start()
    end

    return Citizen.Await(current.promise)
end

---Closes the open request, the script that asked gets nil.
function lib.cancelQuickRequest()
    finish()
end

---@return boolean
function lib.quickRequestActive()
    return request ~= nil
end

AddEventHandler('onClientResourceStop', function(resource)
    for i = #waiting, 1, -1 do
        if waiting[i].owner == resource then table.remove(waiting, i) end
    end

    if request and request.owner == resource then finish() end
end)

if cache.game ~= 'fivem' then return end

RegisterCommand('acceptrequest', function() finish(true) end)
RegisterCommand('declinerequest', function() finish(false) end)

RegisterKeyMapping('acceptrequest', 'Accept a request', 'keyboard', 'u')
RegisterKeyMapping('declinerequest', 'Decline a request', 'keyboard', 'j')

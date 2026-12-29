--[[
    Added to ox_lib for the HeroUI interface.

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>
]]

---@class InfoPanelBar
---@field id? string
---@field label string
---@field value? number
---@field min? number
---@field max? number
---@field unit? string
---@field text? string
---@field zone? { [1]: number, [2]: number }
---@field color? string
---@field warn? number
---@field danger? number
---@field reverse? boolean
---@field segments? number
---@field mark? number

---@class InfoPanelTrack
---@field id? string
---@field label? string
---@field value? number from 0 to 1, moved by your script
---@field zone? { [1]: number, [2]: number } from 0 to 1
---@field sweep? { id?: string | number, pace?: number, elapsed?: number } moved by the interface
---@field color? string
---@field segments? number
---@field done? number
---@field result? string

---@class InfoPanelRequest
---@field text string
---@field keybind? string
---@field status? 'idle' | 'active' | 'done'

---@class InfoPanelRow
---@field id? string
---@field label string
---@field value string | number
---@field color? string

---@class InfoPanelStep
---@field id? string
---@field label string
---@field description? string
---@field status? 'pending' | 'active' | 'done' | 'failed'

---@class InfoPanelControl
---@field id? string
---@field keybind string
---@field label string
---@field progress? number
---@field disabled? boolean

---@class InfoPanelProps
---@field id string
---@field title string
---@field subtitle? string
---@field icon? string
---@field iconColor? string
---@field description? string
---@field steps? InfoPanelStep[]
---@field tracks? InfoPanelTrack[]
---@field bars? InfoPanelBar[]
---@field rows? InfoPanelRow[]
---@field note? string
---@field request? InfoPanelRequest
---@field controls? InfoPanelControl[]
---@field position? string

local panels = {}

---@param data InfoPanelProps
function lib.showInfoPanel(data)
    if not data.id then error('An info panel needs an id') end

    -- Scripts can call this in a loop, only real changes reach the interface
    local text = json.encode(data)
    local panel = panels[data.id]
    if panel and panel.text == text then return end

    panels[data.id] = { owner = GetInvokingResource(), text = text }

    SendNUIMessage({ action = 'showInfoPanel', data = data })
end

---Changes only what you send. Lists take a table by id, or a new list to replace them.
---@param id string
---@param changes table
---@return boolean
function lib.setInfoPanel(id, changes)
    local panel = panels[id]
    if not panel then return false end

    panel.text = nil

    SendNUIMessage({ action = 'setInfoPanel', data = { id = id, changes = changes } })

    return true
end

---@param id? string hides every panel when empty
function lib.hideInfoPanel(id)
    if id then
        if not panels[id] then return end
        panels[id] = nil
    else
        if not next(panels) then return end
        panels = {}
    end

    SendNUIMessage({ action = 'hideInfoPanel', data = { id = id } })
end

---@param id string
---@return boolean
function lib.isInfoPanelOpen(id)
    return panels[id] ~= nil
end

AddEventHandler('onClientResourceStop', function(resource)
    for id, panel in pairs(panels) do
        if panel.owner == resource then lib.hideInfoPanel(id) end
    end
end)

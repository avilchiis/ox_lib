--[[
    Added to ox_lib for the HeroUI interface.

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>
]]

---@class WorkPanelLine
---@field id? string
---@field label string
---@field status? 'pending' | 'active' | 'done' | 'failed'
---@field bars? string[] ids of the bars shown inside the active line of the guide

---@class WorkPanelFoot
---@field status? 'hint' | 'warning' | 'ready'
---@field lines? { keybind?: string, label: string }[]
---@field pulse? number the foot flashes once when it goes up

---@class WorkPanelProps
---@field id string
---@field title string
---@field subtitle? string
---@field tabs? { progress?: string, guide?: string, controls?: string }
---@field tab? 'progress' | 'guide' | 'controls' the first tab a player sees
---@field bars? InfoPanelBar[]
---@field rows? InfoPanelRow[]
---@field note? string
---@field stages? WorkPanelLine[]
---@field guide? WorkPanelLine[]
---@field controls? InfoPanelControl[]
---@field foot? WorkPanelFoot

---@class WorkPanelArea
---@field x number
---@field y number
---@field w number
---@field h number

---@type { id: string, owner?: string, text?: string, run: number, area?: WorkPanelArea }?
local panel
local runs = 0
local cursorOver = false

---Shows the panel. Only one can be open, a different id takes its place.
---@param data WorkPanelProps
function lib.showWorkPanel(data)
    if not data.id then error('A work panel needs an id') end

    local text = json.encode(data)

    if not panel or panel.id ~= data.id then
        runs = runs + 1
        panel = { id = data.id, run = runs }
    elseif panel.text == text then
        return
    end

    panel.owner = GetInvokingResource()
    panel.text = text

    SendNUIMessage({ action = 'showWorkPanel', data = { panel = data, run = panel.run } })
end

---Changes only what you send, the same way as lib.setInfoPanel.
---@param id string
---@param changes table
---@return boolean
function lib.setWorkPanel(id, changes)
    if not panel or panel.id ~= id then return false end

    panel.text = nil

    SendNUIMessage({ action = 'setWorkPanel', data = { id = id, changes = changes } })

    return true
end

---@param id? string
function lib.hideWorkPanel(id)
    if not panel or id and panel.id ~= id then return end

    panel = nil
    cursorOver = false

    SendNUIMessage({ action = 'hideWorkPanel' })
end

---@param id? string
---@return boolean
function lib.isWorkPanelOpen(id)
    return panel ~= nil and (not id or panel.id == id)
end

---Where the panel is on the screen, from 0 to 1. Nil until the interface has drawn it.
---@param id? string
---@return WorkPanelArea?
function lib.getWorkPanelArea(id)
    if panel and (not id or panel.id == id) then return panel.area end
end

---Tells the panel where the cursor of your scene is. Without data the cursor leaves the panel.
---@param cursor? { x: number, y: number, click?: boolean, scroll?: number }
function lib.setWorkPanelCursor(cursor)
    if not panel then return end

    if not cursor then
        if not cursorOver then return end
        cursorOver = false
        return SendNUIMessage({ action = 'workPanelCursor', data = { out = true } })
    end

    cursorOver = true

    SendNUIMessage({
        action = 'workPanelCursor',
        data = { x = cursor.x, y = cursor.y, click = cursor.click, scroll = cursor.scroll }
    })
end

function lib.nextWorkPanelTab()
    if panel then SendNUIMessage({ action = 'workPanelCursor', data = { next = true } }) end
end

RegisterNUICallback('workPanelArea', function(data, cb)
    cb(1)

    -- The panel may have been closed while the answer was on its way
    if not panel or panel.id ~= data.id then return end

    panel.area = data.area
    TriggerEvent('ox_lib:workPanelArea', data.id, data.area)
end)

AddEventHandler('onClientResourceStop', function(resource)
    if panel and panel.owner == resource then lib.hideWorkPanel() end
end)

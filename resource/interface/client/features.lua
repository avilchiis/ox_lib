--[[
    Added to ox_lib for the HeroUI interface.

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>
]]

-- A number goes up when that part gets new options
local features = {
    objectives = 1,
    countdown = 1,
    meter = 1,
    quickRequest = 1,
    infoPanel = 2,
    workPanel = 1,
    progressSteps = 1,
    textUiHold = 1,
}

---Which parts this copy of ox_lib has, so a script can use its own when one is missing.
---@return table<string, number>
function lib.getInterfaceFeatures()
    return table.clone(features)
end

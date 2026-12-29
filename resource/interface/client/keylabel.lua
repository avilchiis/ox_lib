--[[
    Added to ox_lib for the HeroUI interface.

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>
]]

local special = {
    b_100 = 'LMB', b_101 = 'RMB', b_102 = 'MMB',
    b_1000 = 'Shift', b_1002 = 'Tab', b_1003 = 'Enter', b_1004 = 'Back',
    b_1012 = 'Caps', b_1013 = 'Ctrl', b_1014 = 'Ctrl', b_1015 = 'Alt', b_1016 = 'Alt',
    b_2000 = 'Space',
}

---Returns the key a player has set for a command or a game control, or nil when it can't be read.
---@param command string | number
---@return string?
function lib.getKeyLabel(command)
    if cache.game ~= 'fivem' then return end

    local button = GetControlInstructionalButton(0, type(command) == 'number' and command or joaat(command) | 0x80000000, true)

    if button:sub(1, 2) == 't_' then return button:sub(3) end

    return special[button]
end

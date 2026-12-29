const keys = (rows: string[][]) => rows.map(([keybind, label]) => ({ keybind, label }));

export const heat = {
  id: "machine", title: "Machines", subtitle: "Meth", description: "Keep the needle in the green zone. The steadier the heat, the purer the batch.",
  tracks: [{ id: "heat", label: "Heat", zone: [0.39, 0.61], value: 0.55 }],
  bars: [{ id: "batch", label: "Batch", value: 42, unit: " %" }],
  request: { keybind: "E", text: "Add the bag of lithium", status: "active" },
  controls: keys([["Space", "Hold to raise the heat"], ["E", "Do what the machine asks"], ["Backspace", "Leave"]]),
};

export const mixer = {
  id: "mixer", title: "Cutting table", subtitle: "Meth", description: "Stop the needle on the green mark. A bad stop spills product.",
  tracks: [{ id: "mixer", label: "Mixer", zone: [0.55, 0.69], sweep: { id: 2, pace: 0.8, elapsed: 130 }, segments: 4, done: 2, result: "Perfect" }],
  controls: keys([["E", "Stop the needle"], ["Backspace", "Leave"]]),
};

export const work = {
  id: "work", title: "Cook", subtitle: "Step 2 of 7",
  bars: [
    { id: "flame", label: "Flame", value: 2, max: 3, segments: 3, text: "2 / 3", color: "yellow" },
    { id: "liquid", label: "Liquid", value: 65, unit: " %" },
    { id: "temp", label: "Temperature", value: 59, text: "88 °C · Good", color: "green" },
    { id: "stir", label: "Stirring, mix 2 of 3", value: 60, unit: " %" },
  ],
  note: "Next: the ammonia",
  stages: ["Prepare", "Cook", "Filter", "Pour into the tray", "Break", "Cut and weigh", "Pack"].map((label, index) => ({ id: `s${index + 1}`, label, status: index < 1 ? "done" : index === 1 ? "active" : "pending" })),
  guide: [
    "Click the acetone to take it to the pot, then hold the click to pour. The amount matters",
    "Click the mortar with the ground pills to take it to the pot, then click it again to empty it",
    "Turn on the burner and stir until the bar is full. Purity drops if you stir it too cold or too hot",
    "Add the bag of lithium, then stir until the bar is full again",
    "Add the ammonia, then stir until the bar is full again",
    "Press F to take it off the heat",
  ].map((label, index) => ({ id: `g${index + 1}`, label, status: index < 3 ? "done" : index === 3 ? "active" : "pending", bars: ["temp", "stir"] })),
  controls: keys([["Click", "Take a container to the pot"], ["Hold click", "Pour"], ["Hold click", "Stir, in circles inside the pot"], ["Click", "Click or wheel on the burner: flame"], ["Drag", "Move something on the table"], ["E", "Put it back"], ["F", "Finish the step"], ["Right click", "Turn the camera"], ["Wheel", "Zoom"], ["C", "See it from above"], ["Tab", "Next tab of this panel"], ["Backspace", "Leave"]]),
  foot: { status: "hint", lines: keys([["Hold", "Circle the pot"], ["E", "Put the paddle back"]]) },
};

export const grill = {
  id: "kitchen", title: "Bleeder Burger", subtitle: "Stage 2 of 3", tab: "progress",
  bars: [
    { id: "heat", label: "Heat", value: 2, max: 3, segments: 3, text: "Medium", color: "yellow" },
    { id: "patty_1", label: "Patty 1", value: 90, text: "Done, with cheese" },
    { id: "patty_2", label: "Patty 2", value: 100, text: "Getting dark", color: "yellow" },
    { id: "patty_3", label: "Patty 3", value: 44, text: "Ready to flip" },
    { id: "patty_4", label: "Patty 4", value: 12, text: "Raw" },
    { id: "added", label: "Added", value: 43, text: "3 of 7" },
  ],
  rows: [{ id: "others", label: "Also has", value: "Bacon, pickles, fried egg" }],
  stages: [{ label: "Prepare", status: "done" }, { label: "Grill and build", status: "active" }, { label: "Serve" }],
  guide: ["Light the griddle. Medium cooks best", "Set down the bottom bun", "Flip each patty when it is brown", "Put the cheese on the flipped patties", "Take each patty to its bun when it is done", "Add lettuce, tomato, onion, white sauce, ketchup, mustard, in any order", "Close it with the top bun"].map((label, index) => ({ label, status: index < 2 ? "done" : index === 2 ? "active" : "pending" })),
  controls: keys([["Click", "Flip, add a layer or turn the knob"], ["Hold", "Squeeze a sauce"], ["Right click", "Look around"], ["Wheel", "Zoom"], ["C", "View from above"], ["Tab", "Next tab"], ["Backspace", "Leave"]]),
  foot: { status: "hint", lines: keys([["Click", "Flip patty 3"]]), pulse: 0 },
};

export const cups = {
  id: "kitchen", title: "E-Cola",
  bars: [
    { id: "cup_1", label: "Cup 1", value: 80, mark: 80, text: "On the mark" },
    { id: "cup_2", label: "Cup 2", value: 97, mark: 80, text: "Too much", color: "yellow" },
    { id: "cup_3", label: "Cup 3", value: 36, mark: 80, text: "Not yet" },
    { id: "cup_4", label: "Cup 4", value: 0, mark: 80, text: "Empty" },
  ],
  guide: [{ label: "Fill each cup up to the mark", status: "active" }, { label: "Put on the lids and straws" }],
  foot: { status: "hint", lines: keys([["Hold", "Fill cup 3 up to the mark"]]) },
};

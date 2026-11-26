if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const roll = await new Roll("2d20kh1").evaluate();
await roll.toMessage({flavor: "Бросок d20 с преимуществом (без модификатора)"});

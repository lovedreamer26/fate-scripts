if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");

const {hp,death} = actor.system.attributes ?? {};
if (hp?.value !== 0 || !death || death.success>=3 || death.failure>=3 || typeof actor.rollDeathSave!=="function")
  return ui.notifications.warn("Сейчас персонажу не требуется спасбросок от смерти.");
await actor.rollDeathSave();

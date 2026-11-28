if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const resource=actor.system.resources?.legact;
if (!Number.isFinite(resource?.max) || resource.max<=0 || !(resource.spent>0))
  return ui.notifications.info("В этом счётчике нечего восстанавливать.");
if (!await dialog.confirm({window:{title:"Восстановить легендарные действия?"},
  content:`<p>${escape(actor.name)}. Потрачено: ${escape(resource.spent)}.</p>`,rejectClose:false})) return;
await actor.update({"system.resources.legact.spent":0});

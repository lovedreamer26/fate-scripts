if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const resource=actor.system.resources?.legres;
if (!Number.isSafeInteger(resource?.spent) || resource.spent<0 || !Number.isFinite(resource.value) || resource.value<1)
  return ui.notifications.warn("Нет доступных легендарных сопротивлений.");
if (!await dialog.confirm({window:{title:"Списать легендарное сопротивление?"},
  content:`<p>${escape(actor.name)}. Сейчас доступно: ${resource.value}.</p>`,rejectClose:false})) return;
const live=actor.system.resources?.legres;
if (!Number.isSafeInteger(live?.spent) || live.spent<0 || live.value<1)
  return ui.notifications.warn("Запас уже изменился.");
await actor.update({"system.resources.legres.spent":live.spent+1});

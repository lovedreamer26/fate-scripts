if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

function canStabilize() {
  const {hp,death}=actor.system.attributes ?? {};
  return hp?.value===0 && death && Number.isInteger(death.success) && Number.isInteger(death.failure) &&
    death.success<3 && death.failure<3;
}
if (!canStabilize()) return ui.notifications.warn("Персонаж не подходит для стабилизации этим макросом.");
if (!await dialog.confirm({window:{title:"Стабилизировать персонажа?"},content:`<p>${escape(actor.name)}. Хиты останутся 0.</p>`,rejectClose:false})) return;
if (!canStabilize()) return ui.notifications.warn("Состояние персонажа уже изменилось.");
await actor.update({"system.attributes.death.success":3,"system.attributes.death.failure":0});

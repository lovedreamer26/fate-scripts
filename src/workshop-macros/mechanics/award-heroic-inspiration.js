if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const dialog = foundry.applications.api.DialogV2;

const recipients=actors.filter(actor=>actor.type==="character" && actor.system.attributes?.inspiration===false);
if (!recipients.length) return ui.notifications.info("Нет получателей без вдохновения.");
if (!await dialog.confirm({window:{title:"Выдать вдохновение?"},content:`<p>Получателей: ${recipients.length}.</p>`,rejectClose:false})) return;
let updated=0;
for (const actor of recipients) {
  try {await actor.update({"system.attributes.inspiration":true});updated++;}
  catch {ui.notifications.warn("Не удалось обновить одного персонажа.");}
}
ui.notifications.info(`Вдохновение выдано персонажам: ${updated}.`);

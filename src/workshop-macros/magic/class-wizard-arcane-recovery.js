if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

const level = actor.classes?.wizard?.system.levels;
if (!Number.isInteger(level) || level < 1) return ui.notifications.warn("На листе не найден класс волшебника.");
const cap = Math.ceil(level / 2);
const slots = [];
for (let n=1; n<=5; n++) {
  const slot = actor.system.spells?.["spell"+n];
  if (!Number.isInteger(slot?.max) || !Number.isInteger(slot.value) || slot.max<=slot.value) continue;
  slots.push([n,slot.max-slot.value]);
}
if (!slots.length) return ui.notifications.warn("Нет израсходованных ячеек допустимых уровней.");
const fields = slots.map(([n,max])=>`<label>Ячейки ${n} уровня <input name="slot${n}" type="number" min="0" max="${max}" step="1" value="0" required></label>`).join("");
const data = await dialog.input({window:{title:"План магического восстановления"},content:`<p>Доступный бюджет: ${cap}</p>${fields}`,ok:{label:"Проверить план"},rejectClose:false});
if (!data) return;
let cost=0;
for (const [n,max] of slots) {
  const amount=Number(data["slot"+n]);
  if (!Number.isSafeInteger(amount)||amount<0||amount>max) return ui.notifications.warn("Неверное количество ячеек.");
  cost+=n*amount;
}
if (!cost) return ui.notifications.info("Ячейки не выбраны.");
if (cost>cap) return ui.notifications.warn(`План превышает бюджет: ${cost} из ${cap} уровней.`);
ui.notifications.info(`План допустим: ${cost} из ${cap} уровней. Примените восстановление через лист.`);

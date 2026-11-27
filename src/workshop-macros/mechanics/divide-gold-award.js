if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const dialog = foundry.applications.api.DialogV2;

const recipients = actors.filter(actor=>Number.isSafeInteger(actor.system.currency?.gp));
if (!recipients.length) return ui.notifications.warn("У выбранных нет поля золотых монет.");
const amount = await dialog.prompt({
  window:{title:"Разделить золото"},
  content:'<label>Золотых всего <input name="amount" type="number" min="1" step="1" required></label>',
  ok:{label:"Рассчитать долю",callback:(_event,button)=>button.form.elements.amount.valueAsNumber},rejectClose:false
});
if (!Number.isSafeInteger(amount)||amount<1) return;
const share = Math.floor(amount/recipients.length);
if (!share) return ui.notifications.info("Каждому достаётся 0 золотых.");
const rest = amount % recipients.length;
if (!await dialog.confirm({window:{title:"Начислить золото?"},content:`<p>Получателей: ${recipients.length}. На каждого: ${share}. Остаток: ${rest}.</p>`,rejectClose:false})) return;
let updated=0;
for (const actor of recipients) {
  const next=actor.system.currency.gp+share;
  if (!Number.isSafeInteger(next)) continue;
  try { await actor.update({"system.currency.gp":next}); updated++; }
  catch { ui.notifications.warn("Один из персонажей не обновлён."); }
}
ui.notifications.info(`Персонажей обновлено: ${updated}. Остаток для распределения: ${rest}.`);

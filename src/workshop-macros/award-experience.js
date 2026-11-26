if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Этот отчёт доступен мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor)
  .map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const dialog = foundry.applications.api.DialogV2;
const amount = await dialog.prompt({
  window: {title: "Выдать опыт"},
  content: '<label>Опыт каждому выбранному персонажу <input name="amount" type="number" min="1" step="1" required></label>',
  ok: {label: "Выдать опыт", callback: (_event, button) => button.form.elements.amount.valueAsNumber},
  rejectClose: false,
});
if (!Number.isSafeInteger(amount) || amount < 1) return;
let changed = 0;
let failed = 0;
for (const actor of actors) {
  const current = actor.system.details?.xp?.value;
  if (actor.type !== "character" || !Number.isSafeInteger(current) || current < 0 || !Number.isSafeInteger(current + amount)) continue;
  try {
    await actor.update({"system.details.xp.value": current + amount});
    changed++;
  } catch (error) {
    failed++;
    console.warn("Не удалось выдать опыт персонажу", actor.id, error);
  }
}
if (failed) ui.notifications.warn(`Опыт выдан: ${changed}. Ошибок записи: ${failed}.`);
else ui.notifications.info(`Опыт выдан персонажам: ${changed}.`);

if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Этот отчёт доступен мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor)
  .map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const dialog = foundry.applications.api.DialogV2;
const amount = await dialog.prompt({
  window: {title: "Лечение выбранных персонажей"},
  content: '<label>Восстановить ОЗ каждому <input name="amount" type="number" min="1" step="1" required></label>',
  ok: {label: "Применить лечение", callback: (_event, button) => button.form.elements.amount.valueAsNumber},
  rejectClose: false,
});
if (!Number.isSafeInteger(amount) || amount < 1) return;
let changed = 0;
let failed = 0;
for (const actor of actors) {
  const hp = actor.system.attributes?.hp;
  if (!Number.isFinite(hp?.value) || !Number.isFinite(hp?.max) || hp.value >= hp.max) continue;
  try {
    await actor.update({"system.attributes.hp.value": Math.min(hp.max, hp.value + amount)});
    changed++;
  } catch (error) {
    failed++;
    console.warn("Не удалось восстановить ОЗ персонажа", actor.id, error);
  }
}
if (failed) ui.notifications.warn(`Обновлено персонажей: ${changed}. Ошибок записи: ${failed}.`);
else ui.notifications.info(`Обновлено персонажей: ${changed}.`);

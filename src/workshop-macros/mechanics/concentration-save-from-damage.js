if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;

const input = await dialog.prompt({
  window:{title:"Концентрация после урона"},
  content:'<label>Полученный урон <input name="damage" type="number" min="1" step="1" required></label><label><input name="modern" type="checkbox" checked> Правила 2024</label>',
  ok:{label:"Открыть спасбросок",callback:(_event,button)=>({damage:button.form.elements.damage.valueAsNumber,modern:button.form.elements.modern.checked})},rejectClose:false
});
const {damage,modern} = input ?? {};
if (!Number.isSafeInteger(damage) || damage < 1) return;
const base = Math.max(10, Math.floor(damage / 2));
const dc = modern ? Math.min(30, base) : base;
ui.notifications.info(`Спасбросок Телосложения · СЛ ${dc}`);
await actor.rollSavingThrow({ability:"con",target:dc});

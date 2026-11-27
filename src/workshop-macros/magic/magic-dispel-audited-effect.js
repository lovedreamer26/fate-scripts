if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const effects = actor.effects.filter(effect=>!effect.disabled && !effect.isSuppressed);
if (!effects.length) return ui.notifications.warn("Нет активных прямых эффектов персонажа.");
const rows = effects.map(effect=>`<option value="${escape(effect.id)}">${escape(effect.name)}</option>`).join("");
const values = await dialog.input({window:{title:"Выбрать эффект для рассеивания"},content:`<label>Эффект <select name="effect">${rows}</select></label>`,ok:{label:"Проверить"},rejectClose:false});
const effect = actor.effects.get(values?.effect);
if (!effect || effect.disabled || effect.isSuppressed) return;
if (!await dialog.confirm({window:{title:"Подтверждение GM"},content:`<p>Удалить «${escape(effect.name)}» у ${escape(actor.name)}?</p>`,rejectClose:false})) return;
if (actor.effects.get(effect.id)===effect) await effect.delete();

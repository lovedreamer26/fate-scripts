if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const source = token.document;
const [target] = game.user.targets;
if (!target || game.user.targets.size!==1 || target.document.id===source.id || target.document.parent?.id!==source.parent?.id) {
  return ui.notifications.warn("Назначьте целью один другой токен текущей сцены.");
}
const destination = target.document;
const ok = await dialog.confirm({window:{title:"Телепортация"},content:`<p>Переместить ${escape(source.name)} к отметке ${escape(destination.name)}? Токены могут наложиться.</p>`,rejectClose:false});
if (!ok || canvas.scene?.id!==source.parent?.id) return;
await source.update({x:destination.x,y:destination.y,elevation:destination.elevation});

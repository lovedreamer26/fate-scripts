if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const combat=game.combat;
const selected=(canvas.tokens?.controlled ?? []).filter(token=>token.actor);
if (!combat || combat.scene?.id!==canvas.scene?.id || !selected.length)
  return ui.notifications.warn("Откройте бой текущей сцены и выделите токены.");
const action=await dialog.prompt({
  window:{title:"Участие токенов в бою"},
  content:'<label>Действие <select name="mode"><option value="add">Добавить в бой</option><option value="remove">Вывести из боя</option></select></label>',
  ok:{label:"Продолжить",callback:(_e,button)=>button.form.elements.mode.value},rejectClose:false
});
if (game.combat?.id!==combat.id || canvas.scene?.id!==combat.scene?.id)
  return ui.notifications.warn("Активный бой изменился.");
const byToken=new Map([...combat.combatants].filter(c=>c.sceneId===combat.scene.id).map(c=>[c.tokenId,c]));
if (action==="add") {
  const data=selected.filter(t=>!byToken.has(t.id)).map(t=>({tokenId:t.id,sceneId:combat.scene.id,actorId:t.actor.id,hidden:t.document.hidden}));
  if (data.length) await combat.createEmbeddedDocuments("Combatant",data);
} else if (action==="remove") {
  const matches=selected.map(token=>byToken.get(token.id)).filter(Boolean);
  if (!matches.length) return ui.notifications.info("Выбранных токенов нет в бою.");
  const approved=await dialog.confirm({window:{title:"Удалить записи участников?"},content:`<p>Будет потеряна инициатива: ${escape(matches.map(c=>c.name).join(", "))}.</p>`,rejectClose:false});
  if (approved && game.combat?.id===combat.id) {
    const ids=matches.filter(c=>combat.combatants.get(c.id)?.tokenId===c.tokenId).map(c=>c.id);
    if (ids.length) await combat.deleteEmbeddedDocuments("Combatant",ids);
  }
}

if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog=foundry.applications.api.DialogV2;
const escape=value=>foundry.utils.escapeHTML(String(value));
const methods=CONFIG.DND5E.spellcasting;
const states=CONFIG.DND5E.spellPreparationStates;
const prepared=states.prepared.value;
const unprepared=states.unprepared.value;
const spells=actor.items.filter(item=>item.type==="spell" && item.system.level>0 && methods[item.system.method]?.prepares &&
  [prepared,unprepared].includes(item.system.prepared)).sort((a,b)=>a.system.level-b.system.level||a.name.localeCompare(b.name,"ru"));
if(!spells.length) return ui.notifications.warn("На листе нет заклинаний с изменяемой подготовкой.");
const before=new Map(spells.map(i=>[i.id,i.system.prepared]));
const fields=spells.map(i=>`<label><input type="checkbox" name="slot${escape(i.id)}" ${before.get(i.id)===prepared?"checked":""}> ${escape(i.system.level)} · ${escape(i.name)}</label><br>`).join("");
const form=await dialog.input({window:{title:"Подготовка заклинаний"},content:fields,ok:{label:"Проверить изменения"},rejectClose:false});
if(!form) return;
const changes=spells.map(i=>({_id:i.id,"system.prepared":form["slot"+i.id]?prepared:unprepared})).filter(i=>before.get(i._id)!==i["system.prepared"]);
if(!changes.length) return ui.notifications.info("Список подготовки не изменён.");
const preview=changes.map(change=>`<li>${change["system.prepared"]===prepared?"Подготовить":"Снять подготовку"}: ${escape(actor.items.get(change._id)?.name??"")}</li>`).join("");
if(!await dialog.confirm({window:{title:"Изменить подготовку"},content:`<ul>${preview}</ul>`,rejectClose:false})) return;
for(const change of changes) {
  const item=actor.items.get(change._id);
  if(item?.system.prepared!==before.get(change._id)||!methods[item.system.method]?.prepares) return ui.notifications.warn("Подготовка уже изменилась. Откройте макрос заново.");
}
await actor.updateEmbeddedDocuments("Item",changes);

if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const weapons=actor.items.filter(item=>item.type==="weapon"&&typeof item.system.equipped==="boolean");
if(!weapons.length) return ui.notifications.info("Подходящего оружия нет.");
if(weapons.length>40) return ui.notifications.warn("Макрос рассчитан на список до 40 вариантов оружия.");
const snapshots=weapons.map(item=>({item,equipped:item.system.equipped}));
const chosen=await dialog.prompt({window:{title:"Подготовить оружие"},
  content:snapshots.map(({item,equipped})=>`<label><input type="checkbox" name="weapon" value="${escape(item.id)}"${equipped?" checked":""}> ${escape(item.name)}</label>`).join(""),
  ok:{label:"Установить набор",callback:(_e,b)=>new FormData(b.form).getAll("weapon")},rejectClose:false});
if(!Array.isArray(chosen))return;
const chosenWeapons=new Set(chosen);
const updates=snapshots.flatMap(({item,equipped})=>actor.items.get(item.id)?.system.equipped===equipped&&chosenWeapons.has(item.id)!==equipped
  ?[{_id:item.id,"system.equipped":chosenWeapons.has(item.id)}]:[]);
if(updates.length) await actor.updateEmbeddedDocuments("Item",updates);

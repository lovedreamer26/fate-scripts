if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

if (actor.type!=="npc") return ui.notifications.warn("Выделите одного NPC.");
const choices=actor.items.filter(item=>item.system.uses?.spent>0 && typeof item.system.uses.rollRecharge==="function" &&
  item.system.uses.recovery?.some(rule=>rule.period==="recharge"&&/^[1-6]$/.test(String(rule.formula))));
if (!choices.length) return ui.notifications.info("Нет потраченных способностей с настроенной перезарядкой.");
const id=await dialog.prompt({window:{title:"Перезарядка способности"},
  content:`<select name="item">${choices.map(item=>`<option value="${escape(item.id)}">${escape(item.name)}</option>`).join("")}</select>`,
  ok:{label:"Бросить перезарядку",callback:(_e,b)=>b.form.elements.item.value},rejectClose:false});
const item=actor.items.get(id);
if (item && choices.includes(item) && item.system.uses?.spent>0)
  await item.system.uses.rollRecharge({apply:true});

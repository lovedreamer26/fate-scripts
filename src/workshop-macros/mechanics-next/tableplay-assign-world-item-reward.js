if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const query=await dialog.prompt({
  window:{title:"Найти предмет мира"},
  content:'<label>Часть названия <input name="query" maxlength="80" required></label>',
  ok:{label:"Найти",callback:(_e,b)=>b.form.elements.query.value.trim().toLocaleLowerCase()},rejectClose:false
});
if (typeof query!=="string"||!query||query.length>80) return;
const choices=[...game.items].filter(item=>item.type!=="container"&&item.name.toLocaleLowerCase().includes(query)).sort((a,b)=>a.name.localeCompare(b.name));
if (!choices.length) return ui.notifications.info("Предметы с таким названием не найдены.");
if (choices.length>30) return ui.notifications.info("Уточните запрос: найдено больше 30 предметов.");
const id=await dialog.prompt({window:{title:"Выдать предмет"},
  content:`<p>Получатель: ${escape(actor.name)}</p><select name="item">${choices.map(item=>`<option value="${escape(item.id)}">${escape(item.name)} · ${escape(item.type)}</option>`).join("")}</select>`,
  ok:{label:"Выдать копию",callback:(_e,b)=>b.form.elements.item.value},rejectClose:false});
const item=game.items.get(id);
if (!item||!choices.includes(item)) return;
const data=item.toObject();
delete data._id;
delete data.folder;
delete data.sort;
delete data.ownership;
if ("container" in data.system) data.system.container=null;
await actor.createEmbeddedDocuments("Item",[data]);

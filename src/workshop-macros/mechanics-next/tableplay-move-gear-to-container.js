if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const eligible=actor.items.filter(item=>item.type!=="container" && ("container" in item.system));
const containers=actor.items.filter(item=>item.type==="container");
if (!eligible.length) return ui.notifications.info("Нет предметов, которые можно переложить.");
const choice=await dialog.prompt({
  window:{title:"Переложить предмет"},
  content:`<label>Предмет <select name="item">${eligible.map(item=>`<option value="${escape(item.id)}">${escape(item.name)}</option>`).join("")}</select></label><label>Назначение <select name="container"><option value="">Основной инвентарь</option>${containers.map(item=>`<option value="${escape(item.id)}">${escape(item.name)}</option>`).join("")}</select></label>`,
  ok:{label:"Переложить",callback:(_e,b)=>({item:b.form.elements.item.value,container:b.form.elements.container.value||null})},
  rejectClose:false
});
if (!choice) return;
const item=actor.items.get(choice.item);
if (!item || !eligible.includes(item)) return;
if (choice.container!==null && actor.items.get(choice.container)?.type!=="container")
  return ui.notifications.warn("Контейнер больше недоступен.");
if (item.system.container!==choice.container) await item.update({"system.container":choice.container});

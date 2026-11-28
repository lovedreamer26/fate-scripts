if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const containers=actor.items.filter(item=>item.type==="container");
if (!containers.length) return ui.notifications.info("В инвентаре нет контейнеров.");
const id=await dialog.prompt({
  window:{title:"Сверить содержимое контейнера"},
  content:`<select name="container">${containers.map(item=>`<option value="${escape(item.id)}">${escape(item.name)}</option>`).join("")}</select>`,
  ok:{label:"Показать",callback:(_e,b)=>b.form.elements.container.value},rejectClose:false
});
const container=actor.items.get(id);
if (!container||!containers.includes(container)) return;
const rows=actor.items.filter(item=>item.system.container===id).sort((a,b)=>a.name.localeCompare(b.name))
  .map(item=>`<li>${escape(item.name)} · ${item.type==="container"?"вложенный контейнер":`количество: ${escape(item.system.quantity??"не указано")}`}</li>`);
await dialog.prompt({window:{title:"Содержимое контейнера"},content:`<h3>${escape(container.name)}</h3>${rows.length?`<ul>${rows.join("")}</ul>`:"<p>Контейнер пуст.</p>"}`,ok:{label:"Закрыть"},rejectClose:false});

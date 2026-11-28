if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const query=await dialog.prompt({window:{title:"Найти персонажа на сценах"},
  content:'<label>Часть имени <input name="name" maxlength="80" required></label>',
  ok:{label:"Найти",callback:(_e,b)=>b.form.elements.name.value.trim().toLocaleLowerCase()},rejectClose:false});
if (!query || query.length>80) return;
const actors=[...game.actors].filter(actor=>actor.name.toLocaleLowerCase().includes(query)).sort((a,b)=>a.name.localeCompare(b.name));
if (!actors.length) return ui.notifications.info("Персонажи не найдены.");
if (actors.length>30) return ui.notifications.info("Уточните запрос.");
const id=await dialog.prompt({window:{title:"Выбрать персонажа"},
  content:`<select name="actor">${actors.map(actor=>`<option value="${escape(actor.id)}">${escape(actor.name)} · ${escape(actor.type)}</option>`).join("")}</select>`,
  ok:{label:"Показать сцены",callback:(_e,b)=>b.form.elements.actor.value},rejectClose:false});
if (!actors.some(actor=>actor.id===id)) return;
const rows=[...game.scenes].flatMap(scene=>[...scene.tokens].filter(token=>token.actorId===id)
  .map(token=>`<li>${escape(scene.name)} — ${escape(token.name)} · ${token.actorLink?"связан":"отдельный лист токена"}</li>`));
await dialog.prompt({window:{title:"Размещение персонажа"},content:rows.length?`<ul>${rows.join("")}</ul>`:"<p>Токены не найдены.</p>",ok:{label:"Закрыть"},rejectClose:false});

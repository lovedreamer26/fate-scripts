if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const escape = value=>foundry.utils.escapeHTML(String(value));
const notes = canvas.notes.placeables.filter(note=>note.visible);
if (!notes.length) return ui.notifications.warn("На текущем уровне нет видимых заметок.");
const choices = notes.map(note=>`<option value="${note.id}">${escape(note.document.text || note.document.entry?.name || note.id)}</option>`).join("");
const result = await foundry.applications.api.DialogV2.input({
  window:{title:"Подвести камеру к заметке"},
  content:`<label>Заметка <select name="note">${choices}</select></label>`,
  ok:{label:"Показать"},rejectClose:false
});
if (!result || canvas.scene?.id !== scene.id) return;
const note = canvas.notes.get(result.note);
if (note) await canvas.animatePan({x:note.document.x,y:note.document.y,duration:500});

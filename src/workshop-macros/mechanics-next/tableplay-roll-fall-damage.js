if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const dialog = foundry.applications.api.DialogV2;

const feet=await dialog.prompt({
  window:{title:"Урон от падения"},
  content:'<label>Высота падения (футы) <input name="feet" type="number" min="0" step="any" required></label>',
  ok:{label:"Рассчитать",callback:(_e,b)=>b.form.elements.feet.valueAsNumber},rejectClose:false
});
if (!Number.isFinite(feet)||feet<0) return;
const amount=Math.min(20,Math.floor(feet/10));
if (!amount) return ui.notifications.info("При такой высоте базовый урон не бросается.");
await (await new Roll(`${amount}d6`).evaluate()).toMessage({flavor:"Урон от падения · дробящий"});

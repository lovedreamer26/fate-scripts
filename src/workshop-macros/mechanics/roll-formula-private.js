const dialog = foundry.applications.api.DialogV2;

const formula = await dialog.prompt({
  window:{title:"Личный бросок"},
  content:'<label>Формула <input name="formula" placeholder="3d8 + 2" required></label>',
  ok:{label:"Бросить",callback:(_event,button)=>button.form.elements.formula.value},rejectClose:false
});
if (typeof formula!=="string") return;
const match=/^([1-9]\d?)\s*d\s*([1-9]\d{0,2})(?:\s*([+-])\s*(\d{1,3}))?$/i.exec(formula.trim());
if (!match) return ui.notifications.warn("Введите, например, 3d8+2. Допустим один набор кубиков.");
const [,count,sides,sign,modifier]=match;
const roll=await new Roll(`${count}d${sides}${sign ? sign+modifier : ""}`).evaluate();
await roll.toMessage({whisper:[game.user.id]},{messageMode:"selfroll"});

if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const dialog = foundry.applications.api.DialogV2;

const normal=await dialog.prompt({
  window:{title:"Кости критического урона"},
  content:'<label>Обычная формула <input name="formula" placeholder="1d8 + 4" required></label>',
  ok:{label:"Бросить критический урон",callback:(_e,b)=>b.form.elements.formula.value.trim()},rejectClose:false
});
if (!normal) return;
const part=/^([1-9]|1\d|20)\s*d\s*([2-9]|[1-9]\d)(?:\s*([+-])\s*(\d{1,3}))?$/i.exec(normal);
if (!part) return ui.notifications.warn("Введите один набор костей с необязательной постоянной поправкой.");
const [,count,sides,sign,flat]=part;
const formula=`${2*Number(count)}d${sides}${sign?sign+flat:""}`;
await (await new Roll(formula).evaluate()).toMessage({flavor:"Критический урон · простой бросок"});

const dialog = foundry.applications.api.DialogV2;

const input=await dialog.prompt({
  window:{title:"Встречный бросок"},
  content:'<label>Первая сторона <input name="one" type="number" step="1" value="0" required></label><label>Вторая сторона <input name="two" type="number" step="1" value="0" required></label>',
  ok:{label:"Бросить",callback:(_event,button)=>["one","two"].map(key=>button.form.elements[key].valueAsNumber)},rejectClose:false
});
if (!input || !input.every(value=>Number.isSafeInteger(value)&&Math.abs(value)<=999)) return;
const [a,b]=await Promise.all(input.map(mod=>new Roll("1d20 + @mod",{mod}).evaluate()));
const delta=a.total-b.total;
const outcome=delta===0 ? "Ничья." : `Выше результат стороны ${delta>0 ? "1" : "2"} на ${Math.abs(delta)}.`;
await ChatMessage.create({rolls:[a,b],content:`<h3>Встречный бросок</h3><p>Сторона 1: ${a.total}. Сторона 2: ${b.total}. ${outcome}</p>`});

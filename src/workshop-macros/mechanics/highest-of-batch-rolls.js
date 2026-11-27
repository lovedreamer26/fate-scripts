const dialog = foundry.applications.api.DialogV2;

const count = await dialog.prompt({
  window:{title:"Серия d20"},
  content:'<label>Число бросков <input name="count" type="number" min="2" max="10" value="3" step="1" required></label>',
  ok:{label:"Бросить",callback:(_event,button)=>button.form.elements.count.valueAsNumber},rejectClose:false
});
if (!Number.isSafeInteger(count)||count<2||count>10) return;
const rolls=await Promise.all(Array.from({length:count},()=>new Roll("1d20").evaluate()));
const results=rolls.map(roll=>roll.total);
await ChatMessage.create({rolls,content:`<h3>Серия d20</h3><p>${results.join(", ")}. Лучший результат: <strong>${Math.max(...results)}</strong>.</p>`});

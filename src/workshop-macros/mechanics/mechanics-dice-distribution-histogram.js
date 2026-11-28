const dialog = foundry.applications.api.DialogV2;

const input=await dialog.prompt({
  window:{title:"Распределение серии бросков"},
  content:'<label>Число бросков <input name="count" type="number" min="2" max="20" value="5" required></label><label>Количество граней <input name="sides" type="number" min="2" max="100" value="6" required></label>',
  ok:{label:"Бросить",callback:(_e,button)=>({count:button.form.elements.count.valueAsNumber,sides:button.form.elements.sides.valueAsNumber})},rejectClose:false
});
if (!input || !Number.isInteger(input.count) || input.count<2 || input.count>20
  || !Number.isInteger(input.sides) || input.sides<2 || input.sides>100) return;
const rolls=await Promise.all(Array.from({length:input.count},()=>new Roll(`1d${input.sides}`).evaluate()));
const values=rolls.map(roll=>roll.total);
const counts=new Map();
for(const value of values) counts.set(value,(counts.get(value)??0)+1);
const rows=[...counts].sort(([a],[b])=>a-b).map(([face,count])=>`<li>${face}: ${count}</li>`);
const mean=new Intl.NumberFormat("ru",{maximumFractionDigits:2}).format(values.reduce((sum,value)=>sum+value,0)/values.length);
await ChatMessage.create({rolls,content:`<h3>Распределение ${input.count} × d${input.sides}</h3><ul>${rows.join("")}</ul><p>Среднее: ${mean}</p>`});

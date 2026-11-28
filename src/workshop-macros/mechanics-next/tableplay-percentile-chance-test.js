const dialog = foundry.applications.api.DialogV2;

const input=await dialog.prompt({
  window:{title:"Вероятность события"},
  content:'<label>Шанс (%) <input name="chance" type="number" min="0" max="100" value="50" required></label><label><input type="checkbox" name="private"> Только мне</label>',
  ok:{label:"Проверить",callback:(_e,b)=>({chance:b.form.elements.chance.valueAsNumber,hidden:b.form.elements.private.checked})},rejectClose:false
});
if (!input || !Number.isInteger(input.chance) || input.chance<0 || input.chance>100) return;
const roll=await new Roll("1d100").evaluate();
const info=`Шанс ${input.chance}% · ${roll.total<=input.chance?"событие наступило":"событие не наступило"}`;
await roll.toMessage({flavor:info},{messageMode:input.hidden?"self":"public"});

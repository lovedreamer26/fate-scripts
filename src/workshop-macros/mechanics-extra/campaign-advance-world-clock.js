if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;

const start=game.time.worldTime;
const input=await dialog.prompt({
  window:{title:"Продвинуть часы мира"},
  content:'<label>Число <input name="interval" type="number" min="1" max="1440" required></label><label>Единица <select name="unit"><option value="60">Минуты</option><option value="3600">Часы</option></select></label>',
  ok:{label:"Рассчитать переход",callback:(_e,b)=>({amount:b.form.elements.interval.valueAsNumber,unit:Number(b.form.elements.unit.value)})},rejectClose:false
});
if(!input||!Number.isSafeInteger(input.amount)||input.amount<1||input.amount>1440 || ![60,3600].includes(input.unit)) return;
const delta=input.amount*input.unit;
if (!await dialog.confirm({window:{title:"Применить новый момент времени?"},content:`<p>Добавить ${delta/60} мин. Временные эффекты могут истечь.</p>`,rejectClose:false})) return;
if (game.time.worldTime!==start) return ui.notifications.warn("Часы мира уже изменились.");
await game.time.advance(delta);

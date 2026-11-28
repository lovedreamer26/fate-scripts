if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;

const input=await dialog.prompt({window:{title:"Оценить время пути"},
  content:'<label>Миль <input name="miles" type="number" min="0.1" max="100000" step="0.1" required></label><label>Миль в час <input name="speed" type="number" min="0.1" max="1000" step="0.1" value="3" required></label><label>Ходовых часов в день <input name="day" type="number" min="1" max="24" value="8" required></label>',
  ok:{label:"Рассчитать",callback:(_e,b)=>Object.fromEntries(["miles","speed","day"].map(key=>[key,b.form.elements[key].valueAsNumber]))},rejectClose:false});
if (!input || !Number.isFinite(input.miles) || !Number.isFinite(input.speed) || !Number.isInteger(input.day) ||
  input.miles<0.1||input.miles>100000||input.speed<0.1||input.speed>1000||input.day<1||input.day>24) return;
const minutes=Math.ceil(input.miles/input.speed*60);
const days=Math.ceil(minutes/(input.day*60));
await ChatMessage.create({content:`<h3>Расчёт пути</h3><p>${Math.floor(minutes/60)} ч ${minutes%60} мин движения; ходовых дней: ${days}.</p>`,whisper:[game.user.id]});

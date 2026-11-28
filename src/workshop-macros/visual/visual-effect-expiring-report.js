if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Скоро закончатся"},
  content: '<label>Порог в секундах <input name="seconds" type="number" min="1" max="3600" value="60" required></label>',
  ok: {label: "Сформировать отчёт"},
  rejectClose: false
});
if (!options) return;

const seconds=Number(options.seconds);
if(!Number.isFinite(seconds)||seconds<1||seconds>3600||canvas.scene?.id!==scene.id) return;
const actors=[...new Map(tokens.filter(token=>token.actor).map(token=>[token.actor.uuid,token.actor])).values()];
const escape=value=>foundry.utils.escapeHTML(String(value));
const rows=[];
for(const actor of actors){
  for(const effect of actor.appliedEffects){
    const {units,remaining}=effect.duration;
    if(units==="seconds"&&Number.isFinite(remaining)&&remaining>=0&&remaining<=seconds)
      rows.push(`<li>${escape(actor.name)} — ${escape(effect.name)}: ${Math.ceil(remaining)} с</li>`);
  }
}
if(!rows.length) return ui.notifications.info("Эффектов с подходящей длительностью нет.");
await ChatMessage.create({content:`<h3>Скоро закончатся</h3><ul>${rows.join("")}</ul>`,whisper:[game.user.id]});

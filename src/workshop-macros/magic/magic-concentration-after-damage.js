if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog=foundry.applications.api.DialogV2;
const effects=actor.concentration?.effects;
if(!effects?.size) return ui.notifications.warn("На листе нет действующей концентрации.");
const data=await dialog.input({
  window:{title:"Концентрация после урона"},
  content:'<label>Полученный урон <input type="number" name="damage" step="1" min="1" max="5000" required></label><label>Редакция <select name="rules"><option value="2024">2024</option><option value="2014">2014</option></select></label>',
  ok:{label:"Перейти к спасброску"},rejectClose:false,
});
const damage=Number(data?.damage);
if(!Number.isInteger(damage)||damage<1||damage>5000||!["2024","2014"].includes(data.rules)) return;
const dc=Math.max(10,Math.floor(damage/2));
const target=data.rules==="2024"?Math.min(30,dc):dc;
await actor.rollConcentration({legacy:false,target});

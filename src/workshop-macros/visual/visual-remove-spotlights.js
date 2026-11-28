if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const selected=new Set(canvas.tokens.controlled.map(token=>token.id));
const lightIds=Array.from(scene.lights).filter(light=>{
  const origin=light.getFlag("world","fateRollSpotlight");
  return typeof origin==="string" && (selected.size===0 || selected.has(origin));
}).map(light=>light.id);
if(!lightIds.length) return ui.notifications.info("Подходящих акцентов нет.");
const approved = await foundry.applications.api.DialogV2.confirm({
  window: {title: "Убрать световые акценты"}, content: `<p>Удалить световые акценты Fate &amp; Roll: ${lightIds.length}?</p>`, rejectClose: false
});
if (!approved) return;

if(canvas.scene?.id!==scene.id) return;
const valid=lightIds.filter(id=>typeof scene.lights.get(id)?.getFlag("world","fateRollSpotlight")==="string");
if(valid.length) await scene.deleteEmbeddedDocuments("AmbientLight",valid);

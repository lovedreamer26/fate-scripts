if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");

const scenes=game.scenes.contents.filter(scene=>scene.navigation).sort((a,b)=>
  (a.navName||a.name).localeCompare(b.navName||b.name,"ru",{numeric:true})||a.id.localeCompare(b.id));
if(scenes.length<2) return ui.notifications.info("Сортировка не нужна: в навигации меньше двух сцен.");
const approved = await foundry.applications.api.DialogV2.confirm({
  window: {title: "Сортировать навигацию"}, content: `<p>Переставить по алфавиту сцены в навигации: ${scenes.length}?</p>`, rejectClose: false
});
if (!approved) return;

for(const [index,scene] of scenes.entries()){
  const navOrder=(index+1)*10;
  if(scene.navOrder!==navOrder) await scene.update({navOrder});
}

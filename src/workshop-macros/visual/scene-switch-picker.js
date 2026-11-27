if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");

const escape = value => foundry.utils.escapeHTML(String(value));
const scenes = game.scenes.contents.slice().sort((a,b)=>a.name.localeCompare(b.name));
if (!scenes.length) return ui.notifications.warn("В мире нет сцен.");
const choices = scenes.map(scene=>`<option value="${scene.id}">${escape(scene.name)}</option>`).join("");
const result = await foundry.applications.api.DialogV2.input({
  window:{title:"Переход между сценами"},
  content:`<label>Сцена <select name="scene">${choices}</select></label><label>Действие <select name="mode"><option value="view">Открыть только мне</option><option value="activate">Активировать для группы</option></select></label>`,
  ok:{label:"Перейти"},rejectClose:false
});
if (!result) return;
const target = game.scenes.get(result.scene);
if (!target) return ui.notifications.warn("Сцена больше недоступна.");
if (result.mode === "activate") await target.activate();
else if (result.mode === "view") await target.view();

if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const skills = Object.entries(CONFIG.DND5E.skills);
const skill = await dialog.prompt({
  window:{title:"Скрытая проверка отряда"},
  content:`<select name="skill">${skills.map(([id,item])=>`<option value="${escape(id)}">${escape(game.i18n.localize(item.label))}</option>`).join("")}</select>`,
  ok:{label:"Бросить",callback:(_event,button)=>button.form.elements.skill.value},rejectClose:false
});
if (!Object.hasOwn(CONFIG.DND5E.skills,skill)) return;
for (const actor of actors) if (actor.system.skills?.[skill])
  await actor.rollSkill({skill},{configure:false},{rollMode:"selfroll"});

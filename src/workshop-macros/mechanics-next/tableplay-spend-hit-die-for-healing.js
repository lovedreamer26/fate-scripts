if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");

const hp=actor.system.attributes?.hp;
if (actor.type!=="character" || !hp || !(hp.value<hp.max)) return ui.notifications.warn("Выберите раненого игрового персонажа.");
if (!actor.system.attributes?.hd?.classes?.some(cls=>cls.system.hd.value>0))
  return ui.notifications.info("Нет доступных костей хитов.");
const confirmed=await foundry.applications.api.DialogV2.confirm({
  window:{title:"Потратить одну кость хитов?"},content:"<p>Бросок сразу расходует кость хитов и применяет восстановление.</p>",rejectClose:false
});
if (confirmed && actor.system.attributes?.hd?.classes?.some(cls=>cls.system.hd.value>0))
  await actor.rollHitDie();

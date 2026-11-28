if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog=foundry.applications.api.DialogV2;
const escape=value=>foundry.utils.escapeHTML(String(value));
if(!game.user.isGM) return ui.notifications.warn("Выдача партии доступна GM.");
const [target]=game.user.targets;
const recipient=target?.actor;
if(game.user.targets.size!==1||!recipient||!["character","npc"].includes(recipient.type)) return ui.notifications.warn("Назначьте целью одного получателя с инвентарём.");
const now=game.time.worldTime;
if(!Number.isFinite(now)) return ui.notifications.warn("Недоступно игровое время.");
const expires=now+86400;
if(!await dialog.confirm({window:{title:"Выдать Добрые ягоды"},content:`<p>Создать 10 ягод в инвентаре ${escape(recipient.name)}? Подтвердите, что заклинание уже сотворено.</p>`,rejectClose:false})) return;
await recipient.createEmbeddedDocuments("Item",[{
  name:"Добрая ягода · партия",
  type:"consumable",
  system:{quantity:10,description:{value:`<p>Одна ягода восстанавливает 1 ОЗ. Ведите расход вручную.</p><p>Партия действует 24 часа, до отметки мирового времени ${expires} с. В конце этого срока мастер удаляет оставшиеся ягоды.</p>`}},
  flags:{world:{fateRollGoodberryExpiration:expires}},
}]);

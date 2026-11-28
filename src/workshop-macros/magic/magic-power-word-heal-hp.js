if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
if(!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog=foundry.applications.api.DialogV2;
const escape=value=>foundry.utils.escapeHTML(String(value));
const [target]=game.user.targets;
const subject=target?.actor;
if(game.user.targets.size!==1 || !subject) return ui.notifications.warn("Назначьте одну цель.");
const hp=subject.system.attributes?.hp;
if(!Number.isSafeInteger(hp?.value)||!Number.isSafeInteger(hp?.max)||hp.max<=0||hp.value>=hp.max||subject.statuses?.has(CONFIG.specialStatusEffects.DEFEATED)) {
  return ui.notifications.warn("Цель уже полностью здорова, побеждена или не имеет доступных значений ОЗ.");
}
const {value,max}=hp;
if(!await dialog.confirm({window:{title:"Слово силы: исцеление"},content:`<p>Подтвердите, что цель «${escape(subject.name)}» жива и допустима. Восстановить ОЗ с ${value} до ${max}?</p>`,rejectClose:false})) return;
if(subject.system.attributes.hp.value!==value||subject.system.attributes.hp.max!==max) return ui.notifications.warn("ОЗ цели изменились. Повторите проверку.");
await subject.update({"system.attributes.hp.value":max});

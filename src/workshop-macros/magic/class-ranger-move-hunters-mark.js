if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

if (!actor.classes?.ranger) return ui.notifications.warn("На листе не найден класс следопыта.");
const [target]=game.user.targets;
if(!target?.actor || game.user.targets.size!==1) return ui.notifications.warn("Назначьте ровно одну цель.");
const previous=actor.getFlag("world","fateRollHuntersMarkReminder");
const chosen={uuid:target.document.uuid,name:target.name};
if(previous?.uuid===chosen.uuid) return ui.notifications.info("Эта цель уже отмечена в напоминании.");
const escape=value=>foundry.utils.escapeHTML(String(value));
const ok=await dialog.confirm({window:{title:"Метка охотника"},content:`<p>${previous?.name?escape(previous.name)+" → ":"Отметить "}${escape(chosen.name)}?</p>`,rejectClose:false});
if(!ok) return;
await actor.setFlag("world","fateRollHuntersMarkReminder",chosen);
await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor,token}),whisper:[game.user.id],content:`<p>Напоминание о Метке охотника: ${escape(chosen.name)}.</p>`});

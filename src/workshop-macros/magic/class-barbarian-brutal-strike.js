if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

const level=actor.classes?.barbarian?.system.levels;
if (!Number.isInteger(level)||level<9) return ui.notifications.warn("Нужен варвар не ниже 9-го уровня.");
const options=[
  ["force","Мощный удар · оттолкнуть цель"],
  ["hamstring","Подсечь · снизить скорость цели"],
];
if(level>=13) options.push(["stagger","Ошеломить · помеха к следующему спасброску и ограничение провоцированных атак"],["sunder","Пробить защиту · бонус к следующей атаке союзника"]);
const choices=options.map(([id,label])=>`<option value="${id}">${label}</option>`).join("");
const data=await dialog.input({window:{title:"Жестокий удар"},content:`<label>Эффект <select name="effect">${choices}</select></label>`,ok:{label:"Бросить после попадания"},rejectClose:false});
const effect=options.find(([id])=>id===data?.effect);
if (!effect) return;
const roll=await new Roll(level>=17?"2d10":"1d10").evaluate();
await roll.toMessage({speaker:ChatMessage.getSpeaker({actor,token}),flavor:effect[1]});

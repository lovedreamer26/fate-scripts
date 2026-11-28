if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token]=canvas.tokens?.controlled ?? [];
const actor=token?.actor;
if(!actor?.isOwner||canvas.tokens.controlled.length!==1) return ui.notifications.warn("Выделите один свой токен.");
const level=actor.classes?.monk?.system.levels;
const prof=actor.system.attributes?.prof;
if(!Number.isInteger(level)||level<1||!Number.isInteger(prof)) return ui.notifications.warn("Нужен монах с данными о мастерстве.");
if(actor.system.attributes?.ac?.equippedArmor||actor.shield) return ui.notifications.warn("Боевые искусства не применяются с надетым доспехом или щитом.");
const dialog=foundry.applications.api.DialogV2;
const form=await dialog.input({window:{title:"Боевые искусства монаха 2024"},
 content:'<label>Характеристика <select name="ability"><option value="dex">Ловкость</option><option value="str">Сила</option></select></label><label>Режим <select name="mode"><option value="normal">Обычный</option><option value="adv">С преимуществом</option><option value="dis">С помехой</option></select></label><label>Известный КД цели <input name="ac" type="number" min="0" max="99" step="1" required></label>',
 ok:{label:"Бросить безоружную атаку"},rejectClose:false});
if(!form||!["dex","str"].includes(form.ability)||!["normal","adv","dis"].includes(form.mode)) return;
const ac=Number(form.ac),modifier=actor.system.abilities?.[form.ability]?.mod;
if(!Number.isInteger(ac)||ac<0||ac>99||!Number.isInteger(modifier)) return;
const term=(value)=>` ${value<0?"-":"+"} ${Math.abs(value)}`;
const dice=form.mode==="adv"?"2d20kh":form.mode==="dis"?"2d20kl":"1d20";
const attack=await new Roll(dice+term(modifier+prof)).evaluate();
const face=attack.dice[0]?.results.find(result=>result.active)?.result;
if(!Number.isInteger(face)) return ui.notifications.warn("Не удалось прочитать результат к20.");
const hit=face===20||(face!==1&&attack.total>=ac);
const speaker=ChatMessage.getSpeaker({actor,token});
await attack.toMessage({speaker,flavor:`Безоружная атака · ${hit?"попадание":"промах"} против КД ${ac}`});
if(!hit) return;
const die=level>=17?12:level>=11?10:level>=5?8:6;
const damage=await new Roll((face===20?"2d":"1d")+die+term(modifier)).evaluate();
await damage.toMessage({speaker,flavor:face===20?"Критический безоружный удар · дробящий урон":"Безоружный удар · дробящий урон"});

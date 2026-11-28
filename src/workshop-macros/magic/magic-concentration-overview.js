if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const escape=value=>foundry.utils.escapeHTML(String(value));
const dialog=foundry.applications.api.DialogV2;
const selected=(canvas.tokens?.controlled ?? []).map(token=>token.actor).filter(Boolean);
const combatants=Array.from(game.combat?.combatants ?? [], combatant=>combatant.actor).filter(Boolean);
if (!selected.length && !combatants.length) return ui.notifications.warn("Выделите токены или откройте бой.");
const options=[selected.length?'<option value="selection">Выделенные токены</option>':"",combatants.length?'<option value="combat">Участники активного боя</option>':""].join("");
const form=await dialog.input({window:{title:"Концентрация группы"},content:`<label>Кого проверить <select name="scope">${options}</select></label>`,ok:{label:"Сформировать отчёт"},rejectClose:false});
if(!form || !["selection","combat"].includes(form.scope)) return;
const actors=[...new Map((form.scope==="combat"?combatants:selected).map(actor=>[actor.uuid,actor])).values()];
const rows=actors.map(actor=>{
  const effects=[...(actor.concentration?.effects ?? [])].filter(effect=>!effect.disabled&&!effect.isSuppressed);
  const details=effects.map(effect=>{
    const itemId=effect.getFlag("dnd5e","item")?.id;
    const item=actor.items?.get(itemId) ?? actor.items?.find(candidate=>candidate.uuid===effect.origin);
    const {units,remaining}=effect.duration ?? {};
    const time=Number.isFinite(remaining)&&remaining>=0
      ? units==="seconds" ? ` · осталось ${Math.ceil(remaining)} с` : units==="rounds" ? ` · осталось ${Math.ceil(remaining)} раунд.` : ""
      : "";
    return escape(item?.name ?? effect.name)+time;
  });
  return `<li>${escape(actor.name)}: ${details.join("; ")||"нет активной концентрации"}</li>`;
});
await ChatMessage.create({content:`<h3>Концентрация группы</h3><ul>${rows.join("")}</ul>`,whisper:[game.user.id]});

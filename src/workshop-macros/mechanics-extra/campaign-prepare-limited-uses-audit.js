if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const items=actor.items.filter(item=>{
  const uses=item.system.uses;
  return Number.isFinite(uses?.max) && uses.max>0 && Number.isFinite(uses.value) && uses.value<=0;
});
const rows=items.map(item=>{
  const recover=Array.from(item.system.uses.recovery ?? []).map(entry=>
    game.i18n.localize(CONFIG.DND5E.limitedUsePeriods[entry.period]?.label ?? entry.period));
  return `<li>${escape(item.name)} · 0/${item.system.uses.max} · ${escape(recover.join(", ")||"условие восстановления не задано")}</li>`;
});
await dialog.prompt({window:{title:"Исчерпанные использования"},content:rows.length?`<ul>${rows.join("")}</ul>`:"<p>Исчерпанных счётчиков нет.</p>",ok:{label:"Закрыть"},rejectClose:false});

if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const effects=[...actor.appliedEffects].filter(effect=>effect.active&&effect.statuses?.size);
const statuses=new Set(effects.flatMap(effect=>[...effect.statuses]));
if (!statuses.size) return ui.notifications.info("Действующих состояний нет.");
const label=id=>game.i18n.localize(CONFIG.statusEffects.find(effect=>effect.id===id)?.name ?? id);
const choice=await dialog.prompt({
  window:{title:"Отследить состояние"},
  content:`<select name="status">${[...statuses].map(id=>`<option value="${escape(id)}">${escape(label(id))}</option>`).join("")}</select>`,
  ok:{label:"Показать источники",callback:(_e,b)=>b.form.elements.status.value},rejectClose:false
});
if (!statuses.has(choice)) return;
const rows=effects.filter(effect=>effect.statuses.has(choice)).map(effect=>
  `<li>${escape(effect.name)} · ${escape(effect.parent===actor?actor.name:effect.parent?.name??"источник не указан")}</li>`);
await dialog.prompt({window:{title:"Источники состояния"},content:`<h3>${escape(label(choice))}</h3><ul>${rows.join("")}</ul>`,ok:{label:"Закрыть"},rejectClose:false});

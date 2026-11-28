/**
 * Adapted from Foundry VTT Community Macros, select_token_in_stack.js.
 * Source: https://github.com/foundry-vtt-community/macros/blob/f6bf3ea2e42b8d0510d313bee8cecdc80a68fb2e/token/select_token_in_stack.js
 * CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/
 * Changes by Fate & Roll: DialogV2, escaped labels, scene and ownership checks.
 */
if (!canvas.ready || !canvas.scene) return ui.notifications.warn("Откройте сцену.");
const scene = canvas.scene;
const tokens = canvas.tokens.controlled.filter(token => token.isOwner && token.visible);
if (tokens.length < 2) return ui.notifications.warn("Выделите рамкой хотя бы два доступных токена.");
const escape = value => foundry.utils.escapeHTML(String(value));
const choice = await foundry.applications.api.DialogV2.input({window:{title:"Выбрать токен в стопке"},content:`<p>Оставить выделенным только один токен из текущей группы.</p><label>Токен <select name="token">${tokens.map(token => `<option value="${escape(token.id)}">${escape(token.name)} · ${escape(token.id)}</option>`).join("")}</select></label>`,ok:{label:"Выделить"},rejectClose:false});
if (!choice) return;
if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите выбор.");
const token = tokens.some(token => token.id === choice.token) ? canvas.tokens.get(choice.token) : null;
if (!token?.isOwner || !token.visible) return ui.notifications.warn("Токен удалён или больше недоступен.");
canvas.tokens.activate();
token.control({releaseOthers:true});

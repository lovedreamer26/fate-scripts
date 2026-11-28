/**
 * Adapted from Foundry VTT Community Macros, average_roll_results.js.
 * Source: https://github.com/foundry-vtt-community/macros/blob/f6bf3ea2e42b8d0510d313bee8cecdc80a68fb2e/roll/average_roll_results.js
 * CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/
 * Changes by Fate & Roll: DialogV2, v14 message.rolls, visibility checks,
 * active individual dice, bounded history, empty-sample handling and min/max.
 */
const dialog = foundry.applications.api.DialogV2;
const options = await dialog.input({window:{title:"Статистика кубиков в чате"},content:'<p>Анализирует уже загруженные доступные сообщения, не делает новых бросков.</p><label>Граней <input name="faces" type="number" value="20" min="2" max="1000" step="1" required></label><label>Последних сообщений <input name="limit" type="number" value="100" min="1" max="500" step="1" required></label>',ok:{label:"Посчитать"},rejectClose:false});
if (!options) return;
const faces = Number(options.faces), limit = Number(options.limit);
if (!Number.isInteger(faces) || faces < 2 || faces > 1000 || !Number.isInteger(limit) || limit < 1 || limit > 500) return ui.notifications.warn("Укажите целые значения в допустимом диапазоне.");
const values = [];
let messages = 0;
for (const message of game.messages.contents.slice(-limit)) {
  if (!message.visible || !message.isContentVisible) continue;
  let matches = false;
  for (const roll of message.rolls ?? []) {
    for (const die of roll.dice) {
      if (die.faces !== faces) continue;
      for (const result of die.results) {
        if (result.active === false || result.discarded || result.rerolled || !Number.isFinite(result.result)) continue;
        values.push(result.result);
        matches = true;
      }
    }
  }
  if (matches) messages++;
}
if (!values.length) return ui.notifications.info(`В выбранных доступных сообщениях нет активных результатов d${faces}.`);
const total = values.reduce((sum,value) => sum+value,0);
const average = (total/values.length).toLocaleString("ru-RU",{maximumFractionDigits:2});
const minimum = values.reduce((min,value) => Math.min(min,value),Infinity);
const maximum = values.reduce((max,value) => Math.max(max,value),-Infinity);
await dialog.prompt({window:{title:`Статистика d${faces}`},content:`<p>Сообщений с подходящими результатами: ${messages}. Активных кубиков: ${values.length}.</p><p>Среднее: ${average}; минимум: ${minimum}; максимум: ${maximum}; сумма: ${total}.</p><p>Отброшенные и переброшенные результаты исключены. Учитываются только загруженные и доступные вам сообщения. Этот отчёт не является проверкой качества генератора случайных чисел.</p>`,ok:{label:"Закрыть"},rejectClose:false});

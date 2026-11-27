if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");

if (scene.grid.type !== CONST.GRID_TYPES.SQUARE || tokens.length<2) return ui.notifications.warn("Нужно несколько токенов на квадратной сетке.");
if (tokens.some(token=>token.document.locked) || new Set(tokens.map(token=>token.document.level)).size!==1) return ui.notifications.warn("Токены должны быть разблокированы и находиться на одном уровне.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Выстроить в линию"},
  content: '<label>Промежуток в клетках <input name="gap" type="number" value="1" min="0" max="10" step="1" required></label>',
  ok: {label: "Переместить токены"},
  rejectClose: false
});
if (!options) return;

const gap=Number(options.gap);
if (!Number.isInteger(gap)||gap<0||gap>10||canvas.scene?.id!==scene.id) return;
const sorted=[...tokens].sort((a,b)=>a.document.x-b.document.x||a.document.y-b.document.y||a.id.localeCompare(b.id));
const rect=canvas.dimensions.sceneRect;
const y=sorted[0].document.y;
let x=sorted[0].document.x;
const moves={};
for(const token of sorted){
  if (token.document.locked || x<rect.left || y<rect.top || x+token.w>rect.right || y+token.h>rect.bottom)
    return ui.notifications.warn("Линия не помещается на карте или токен заблокирован.");
  moves[token.id]={destination:{x,y,action:"displace"}};
  x=Math.ceil(x+token.w+gap*scene.grid.size);
}
const result=await scene.moveTokens(moves);
const completed=Object.values(result).filter(Boolean).length;
ui.notifications.info(`Foundry завершил перемещение для ${completed} из ${sorted.length} токенов.`);

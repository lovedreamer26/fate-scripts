/**
 * Polygon drawing to walls, adapted for Fate & Roll / Foundry v14.
 * Original author: cole#9640, Foundry VTT Community Macros.
 * Source: https://github.com/foundry-vtt-community/macros/blob/f6bf3ea2e42b8d0510d313bee8cecdc80a68fb2e/misc/polygon_drawing_to_walls.js
 * License: CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/
 * Changes: GM gate, DialogV2, local variables, integer coordinates, optional
 * closing segment, levels, duplicate suppression and stale-document checks.
 */
if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const drawings = canvas.drawings.controlled.filter(drawing => drawing.isPolygon);
if (!drawings.length) return ui.notifications.warn("Выделите многоугольные рисунки инструментом рисования.");
const snapshots = drawings.map(drawing => ({id:drawing.id,data:drawing.document.toObject()}));
const signature = data => JSON.stringify([data.x,data.y,data.rotation,data.shape,data.levels]);
const escape = value => foundry.utils.escapeHTML(String(value));
const options = await foundry.applications.api.DialogV2.input({window:{title:"Стены по многоугольным рисункам"},content:`<p>Создать обычные стены по границам рисунков: ${drawings.map(drawing => escape(drawing.document.text || drawing.id)).join(", ")}? Рисунки сохранятся. Существующие совпадающие отрезки будут пропущены.</p><label><input name="close" type="checkbox" checked> Замкнуть контуры</label>`,ok:{label:"Создать стены"},rejectClose:false});
if (!options) return;
if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
if (snapshots.some(({id,data}) => {
  const current = scene.drawings.get(id);
  return !current || signature(current.toObject()) !== signature(data);
})) return ui.notifications.warn("Рисунок изменился во время подтверждения. Повторите действие.");
const key = (c,levels) => {
  const a = `${c[0]},${c[1]}`, b = `${c[2]},${c[3]}`;
  return JSON.stringify([a < b ? [a,b] : [b,a], [...levels].sort()]);
};
const seen = new Set([...scene.walls].map(wall => key(wall.c,wall.levels)));
const updates = [];
for (const {data} of snapshots) {
  const {x,y,rotation=0,shape,levels=[]} = data;
  if (shape.points.length < 6 || shape.points.length % 2 || !shape.points.every(Number.isFinite)) return ui.notifications.warn("Некорректные точки многоугольника.");
  const radians = rotation * Math.PI / 180, cos = Math.cos(radians), sin = Math.sin(radians);
  const points = [];
  for (let i=0;i<shape.points.length;i+=2) {
    const dx = shape.points[i] - shape.width/2, dy = shape.points[i+1] - shape.height/2;
    points.push([Math.round(x+shape.width/2+dx*cos-dy*sin),Math.round(y+shape.height/2+dx*sin+dy*cos)]);
  }
  if (options.close && points.at(-1).some((value,index) => value !== points[0][index])) points.push(points[0]);
  for (let i=1;i<points.length;i++) {
    if (points[i].every((value,index) => value === points[i-1][index])) continue;
    const c = [...points[i-1],...points[i]], identity = key(c,levels);
    if (seen.has(identity)) continue;
    seen.add(identity);
    updates.push({c,levels});
  }
}
if (!updates.length) return ui.notifications.info("Все отрезки уже существуют или имеют нулевую длину.");
if (updates.length > 500) return ui.notifications.warn("За один запуск можно создать не более 500 стен.");
const created = await scene.createEmbeddedDocuments("Wall",updates);
ui.notifications.info(`Создано стен: ${created.length}. Проверьте геометрию и ограничения обзора.`);

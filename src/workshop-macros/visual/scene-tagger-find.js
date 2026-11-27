if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("tagger")?.active || typeof Tagger === "undefined") return ui.notifications.warn("Активируйте Tagger.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Найти тег на карте"},
  content: '<label>Тег <input name="tag" maxlength="64" required></label>',
  ok: {label: "Найти"},
  rejectClose: false
});
if (!options) return;

const tag=String(options.tag??"").trim();
if (!tag||tag.length>64||tag.includes(",")||canvas.scene?.id!==scene.id) return;
const found=(await Tagger.getByTag(tag,{sceneId:scene.id})).filter(doc=>
  doc.parent?.id===scene.id && (Number.isFinite(doc.x)&&Number.isFinite(doc.y)
    || Array.isArray(doc.c)&&doc.c.length===4&&doc.c.every(Number.isFinite)));
if(!found.length) return ui.notifications.info("Подходящих объектов с координатами нет.");
const escape=value=>foundry.utils.escapeHTML(String(value));
const choices=found.slice(0,100).map((doc,index)=>`<option value="${index}">${escape(doc.name || doc.documentName || doc.id)}</option>`).join("");
const result=await foundry.applications.api.DialogV2.input({
  window:{title:"Объекты с тегом"},content:`<label>Объект <select name="index">${choices}</select></label>`,
  ok:{label:"Показать на карте"},rejectClose:false
});
if(!result||canvas.scene?.id!==scene.id) return;
const doc=found[Number(result.index)];
if(!doc) return;
const point=doc.object?.center ?? (Array.isArray(doc.c)
  ? {x:(doc.c[0]+doc.c[2])/2,y:(doc.c[1]+doc.c[3])/2}
  : {x:doc.x,y:doc.y});
await canvas.animatePan({x:point.x,y:point.y,duration:500});

if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog=foundry.applications.api.DialogV2;
const escape=value=>foundry.utils.escapeHTML(String(value));
if(!game.user.isGM||!canvas.ready||typeof canvas.regions?.placeRegion!=="function") return ui.notifications.warn("Откройте сцену в Foundry v14 от имени GM.");
const scene=canvas.scene;
const placements={
 fog:{name:"Туманное облако",radius:20,min:1,color:"#9eaeba"},
 darkness:{name:"Тьма",radius:15,min:2,color:"#7050a8"},
 silence:{name:"Тишина",radius:20,min:2,color:"#518484"},
};
const form=await dialog.input({window:{title:"Зона заклинания"},
 content:'<label>Заклинание <select name="spell"><option value="fog">Туманное облако</option><option value="darkness">Тьма</option><option value="silence">Тишина</option></select></label><label>Уровень ячейки <input name="level" type="number" min="1" max="9" step="1" value="2" required></label>',
 ok:{label:"Разместить область"},rejectClose:false});
if(!form||!Object.hasOwn(placements,form.spell)||canvas.scene?.id!==scene.id) return;
const setup=placements[form.spell], level=Number(form.level);
if(!Number.isInteger(level)||level<setup.min||level>9) return ui.notifications.warn("Ячейка не подходит для этого заклинания.");
const units=String(scene.grid.units??"").trim().toLowerCase();
const foot=["ft","feet","фут","футы","футов"].includes(units);
const metric=["m","метр","метры","м","метров"].includes(units);
if(!foot&&!metric) return ui.notifications.warn("Укажите для сцены футы или метры, чтобы корректно рассчитать радиус.");
const feet=setup.radius*(form.spell==="fog"?level:1);
const sceneDistance=metric?feet*0.3:feet;
const radius=sceneDistance*canvas.dimensions.distancePixels;
if(!Number.isFinite(radius)||radius<=0) return ui.notifications.warn("Невозможно вычислить масштаб сцены.");
await canvas.regions.placeRegion({
 name:setup.name+" · "+actor.name,color:setup.color,
 shapes:[{type:"circle",x:0,y:0,radius}],
 levels:canvas.level?.id?[canvas.level.id]:[],
 flags:{world:{fateRollSpellArea:{spell:form.spell,actor:actor.uuid,level,radiusFeet:feet}}}
});

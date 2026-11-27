const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const {x,y,scale}=scene.initial ?? {};
if ([x,y,scale].every(Number.isFinite)&&scale>0) await canvas.animatePan({x,y,scale,duration:500});
else {
  const rect=canvas.dimensions.sceneRect;
  await canvas.animatePan({x:rect.x+rect.width/2,y:rect.y+rect.height/2,duration:500});
}

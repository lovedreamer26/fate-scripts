const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");

const left=Math.min(...tokens.map(token=>token.bounds.left));
const right=Math.max(...tokens.map(token=>token.bounds.right));
const top=Math.min(...tokens.map(token=>token.bounds.top));
const bottom=Math.max(...tokens.map(token=>token.bounds.bottom));
if(![left,right,top,bottom].every(Number.isFinite)||right<=left||bottom<=top) return;
const width=Math.max(right-left,canvas.grid.size);
const height=Math.max(bottom-top,canvas.grid.size);
const scale=Math.min(1.5,0.64*window.innerWidth/width,0.64*window.innerHeight/height);
await canvas.animatePan({x:(left+right)/2,y:(top+bottom)/2,scale,duration:450});

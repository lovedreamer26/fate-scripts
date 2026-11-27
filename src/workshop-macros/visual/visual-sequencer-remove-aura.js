if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("sequencer")?.active || typeof Sequence !== "function") return ui.notifications.warn("Активируйте Sequencer.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");

if (!Sequencer.EffectManager) return ui.notifications.warn("Не найден Effect Manager.");
for(const token of tokens){
  await Sequencer.EffectManager.endEffects({name:`fate-roll-aura-${scene.id}-${token.id}`});
}

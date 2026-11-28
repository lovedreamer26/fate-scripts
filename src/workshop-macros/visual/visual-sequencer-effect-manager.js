if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");

if(!game.modules.get("sequencer")?.active||typeof Sequencer==="undefined"||
   typeof Sequencer.EffectManager?.show!=="function") return ui.notifications.warn("Диспетчер Sequencer недоступен.");
await Sequencer.EffectManager.show();

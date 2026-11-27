if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");

const playing = game.playlists.contents.filter(playlist=>playlist.playing);
if (!playing.length) return ui.notifications.info("Активных плейлистов нет.");
const escape = value=>foundry.utils.escapeHTML(String(value));
const names = playing.map(playlist=>escape(playlist.name)).join(", ");
const approved = await foundry.applications.api.DialogV2.confirm({
  window: {title: "Остановить плейлисты"}, content: `<p>Остановить воспроизведение: ${names}?</p>`, rejectClose: false
});
if (!approved) return;

for (const playlist of playing) if (game.playlists.get(playlist.id)?.playing) await playlist.stopAll();

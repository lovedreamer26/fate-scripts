if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");

const playlists=game.playlists.contents.filter(playlist=>playlist.sounds.size);
if(!playlists.length) return ui.notifications.warn("Нет плейлистов с треками.");
const escape=value=>foundry.utils.escapeHTML(String(value));
const options=playlists.map(playlist=>`<optgroup label="${escape(playlist.name)}">${Array.from(playlist.sounds).map(sound=>`<option value="${playlist.id}:${sound.id}">${escape(sound.name)}</option>`).join("")}</optgroup>`).join("");
const selection=await foundry.applications.api.DialogV2.input({
  window:{title:"Включить саундтрек"},content:`<label>Трек <select name="track">${options}</select></label>`,
  ok:{label:"Включить"},rejectClose:false
});
if (!selection) return;
const [playlistId,soundId]=String(selection.track).split(":");
const playlist=game.playlists.get(playlistId);
const sound=playlist?.sounds.get(soundId);
if (sound) await playlist.playSound(sound);

if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");

const copperPerCoin = {pp:1000,gp:100,ep:50,sp:10,cp:1};
const counts = Object.fromEntries(Object.keys(copperPerCoin).map(key=>[key,0]));
for (const actor of actors) for (const key of Object.keys(counts)) {
  const quantity = actor.system.currency?.[key];
  if (Number.isSafeInteger(quantity)&&quantity>=0) counts[key]+=quantity;
}
const formatter=new Intl.NumberFormat("ru");
const total=Object.entries(counts).reduce((sum,[key,count])=>sum+count*copperPerCoin[key],0)/100;
await ChatMessage.create({content:`<h3>Монеты отряда</h3><p>${Object.entries(counts).map(([key,value])=>`${key}: ${formatter.format(value)}`).join(", ")}</p><p>Эквивалент: ${formatter.format(total)} зм</p>`,whisper:[game.user.id]});

import {useEffect,useState} from "react";
import {ContextSettings} from "./ExecutionContext";
import {invoke} from "@tauri-apps/api/core";

type Report = {status?: string; error?: string; stack?: string; result?:unknown; durationMs?:number};
type LiveStatus = {
  status:string; origin?:string; worldId?:string; worldTitle?:string;
  pairingIssue?: "worldMismatch" | "profileMismatch" | "bridgeVersion";
  operation?: {scriptId:string;snapshot:{status:string;result?:Report;persistence_error?:string}};
};

export const stateLabel:Record<string,string> = {
  idle:"Не сопряжён", pairing:"Ожидание GM", connected:"Подключён", offline:"Нет связи с GM",
  expired:"Срок истёк", waiting:"В очереди", claimed:"Выполняется",
  unknown:"Исход неизвестен", returned:"Вызов завершился", error:"Ошибка", cancelled:"Отменён",
};

export function useLiveBridge(){
  const [session,setSession]=useState<LiveStatus>({status:"idle"});
  useEffect(()=>{
    let active=true, busy=false;
    async function refresh(){
      if(busy)return;
      busy=true;
      try {
        const next=await invoke<LiveStatus>("live_status");
        if(active)setSession(next);
      } catch { if(active)setSession({status:"offline"}); }
      finally{busy=false;}
    }
    void refresh();
    const timer=window.setInterval(()=>void refresh(),750);
    return ()=>{active=false;window.clearInterval(timer);};
  },[]);
  return session;
}

const pairingLifetimeMs = 120_000;
let pendingCode: {value:string; expiresAt:number} | undefined;

export function LiveBridge({inline=false}:{inline?:boolean} = {}){
  const session=useLiveBridge();
  const [origin,setOrigin]=useState("http://localhost:30000");
  const [world,setWorld]=useState("");
  const [code,setCode]=useState(pendingCode);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const [now,setNow]=useState(Date.now);
  const activeCode = code && code.expiresAt > now && session.status==="pairing" ? code.value : "";
  const remaining = activeCode && code ? Math.ceil((code.expiresAt-now)/1000) : 0;
  useEffect(()=>{
    if (!code) return;
    const timer=window.setInterval(()=>setNow(Date.now()),250);
    return ()=>window.clearInterval(timer);
  },[code]);
  useEffect(()=>{
    if (!code || code.expiresAt>now && session.status!=="connected") return;
    if (pendingCode===code) pendingCode=undefined;
    setCode(undefined);
  },[code,now,session.status]);
  function clearCode(){
    pendingCode=undefined;
    setCode(undefined);
  }
  async function action(command:()=>Promise<void>){
    setBusy(true);setError("");setNotice("");
    try{await command();}catch(error){setError(String(error).replace(/\b\d{1,5}:[a-f0-9]{64}\b/gi,"[скрыто]"));}finally{setBusy(false);}
  }
  function issue(replace: boolean){
    void action(async()=>{
      const current=await invoke<LiveStatus>("live_status");
      if (!replace && !["idle","expired"].includes(current.status)) return;
      if (["connected","offline"].includes(current.status) && !confirm("Завершить прежнюю сессию GM и получить новый токен?")) return;
      if(current.status!=="idle") await invoke("live_revoke");
      clearCode();
      const issuedAt=Date.now();
      const value=await invoke<string>("live_pair",{origin:origin.trim(),world:(world.trim()||current.worldId)});
      pendingCode={value,expiresAt:issuedAt+pairingLifetimeMs};
      setNow(Date.now());
      setCode(pendingCode);
      setNotice("Токен выдан.");
    });
  }
  const content=<>
    <p role="status">Статус: {activeCode ? "Ожидание GM" : stateLabel[session.status]??session.status}
      {session.worldId&&` · Мир: ${session.worldTitle || session.worldId}`}</p>
    <input aria-label="Адрес Foundry для сопряжения" value={origin} disabled={busy} onChange={event=>setOrigin(event.target.value)}/>
    <input aria-label="ID мира для сопряжения" placeholder={session.worldId ?? "ID мира"} value={world} disabled={busy} onChange={event=>setWorld(event.target.value)}/>
    <button disabled={busy||!(world.trim()||session.worldId)||Boolean(activeCode)||!["idle","expired"].includes(session.status)} onClick={()=>issue(false)}>Начать сопряжение</button>
    {inline ? <section className="bridge-token" aria-labelledby="bridge-token-title">
      <h3 id="bridge-token-title">Временный токен сопряжения</h3>
      <div className="bridge-token-controls">
        <input aria-label="Одноразовый код сопряжения" readOnly autoComplete="off" spellCheck={false}
          value={busy ? "" : activeCode} placeholder="Токен не выдан"/>
        <button disabled={busy||!activeCode} onClick={()=>void action(async()=>{
          const current=await invoke<LiveStatus>("live_status");
          if(current.status!=="pairing"||!code||Date.now()>=code.expiresAt) return;
          await navigator.clipboard.writeText(code.value);
          setNotice("Токен скопирован.");
        })}>Копировать</button>
        <button disabled={busy||!(world.trim()||session.worldId)} onClick={()=>issue(true)}>Получить новый токен</button>
      </div>
      <p>{activeCode ? `Токен действует ещё ${remaining} с.` : session.status==="expired" ? "Срок действия истёк. Получите новый токен." : "Одноразовый токен действует до 2 минут."}</p>
      <p>Войдите в нужный мир Foundry как GM. В каталоге макросов откройте «Fate Scripts → Сопряжение GM», вставьте токен и нажмите «Разрешить запуск».</p>
      {notice && <p role="status">{notice}</p>}
    </section> : activeCode && <>
      <input aria-label="Одноразовый код сопряжения" readOnly value={busy ? "" : activeCode}/>
      <button disabled={busy} onClick={()=>void action(()=>navigator.clipboard.writeText(activeCode))}>Копировать</button>
      <p>В настройках Foundry выберите «Fate Scripts — сопряжение GM».</p>
    </>}
    {session.status!=="idle"&&<button disabled={busy} onClick={()=>void action(async()=>{
      await invoke("live_revoke");clearCode();
    })}>Отозвать сессию</button>}
    {session.status==="idle"&&<button disabled={busy||!origin} onClick={()=>void action(async()=>{
      if(confirm("Забыть идентификаторы миров Foundry для этого адреса?"))await invoke("live_forget_identity",{origin});
    })}>Забыть идентификатор</button>}
    {session.status==="pairing"&&session.pairingIssue&&<p role="status">
      {session.pairingIssue==="bridgeVersion"
        ? "Обновите Fate Scripts Bridge и перезагрузите клиент Foundry."
        : session.pairingIssue==="worldMismatch"
        ? "Foundry прислал другой ID мира. Проверьте открытый мир."
        : "Этот адрес закреплён за другой идентичностью Foundry. Чтобы сменить привязку, сначала отзовите сессию и забудьте идентификатор."}
    </p>}
    {inline&&["connected","offline"].includes(session.status)&&<ContextSettings identityKey={JSON.stringify([session.origin,session.worldId,session.status])}/>}
    <p role="status">{error}</p>
  </>;
  return inline ? content : <details><summary>Foundry — сессия GM</summary>{content}</details>;
}

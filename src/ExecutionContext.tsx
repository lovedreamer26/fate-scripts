import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {invoke} from '@tauri-apps/api/core';
import {validateExecution,type ExecutionInput,type ExecutionValues} from '../bridge/fate-scripts-bridge/context.mjs';

type Settings={values?:ExecutionValues;bindings?:Record<string,string>;prompts?:string[];uuids?:Record<string,string>};
type Saved={revision:number;payload:Settings};
type Snapshot={identity:{worldKey:string;worldId:string;contextVersion:number};global:Saved;individual:Saved;script?:{id:string;name:string;provenance?:{executionInputs?:ExecutionInput[];requiresCanvas?:boolean}}};
type Summary={valid:boolean;fields:{id:string;name?:string;type:string;status:string;error?:string}[];errors:Record<string,string>;worldId:string};
const Launcher=createContext<(id:string)=>Promise<void>>(async()=>{throw Error('Панель запуска не готова');});
export const useExecutionLauncher=()=>useContext(Launcher);
const slot=(field:ExecutionInput)=>({Scene:'scene',Actor:'actor',Token:'token'}[field.documentType??'Scene']);
function prepare(inputs:ExecutionInput[],settings:Settings,global:Settings){
 const values:ExecutionValues={},modes:Record<string,string>={};let prompt=false;
 for(const field of inputs){
  if(field.type==='uuid'){
   const mode=settings.bindings?.[field.id]??'global';modes[field.id]=['active','selected'].includes(mode)?mode:'uuid';
   const value=mode==='global'?global.uuids?.[slot(field)]:settings.values?.[field.id];
   if(value!==undefined)values[field.id]=value;
   if(mode==='prompt')prompt=true;
  }else{const value=settings.values?.[field.id]??field.default??(field.type==='boolean'?false:undefined);if(value!==undefined)values[field.id]=value;if(settings.prompts?.includes(field.id))prompt=true;}
 }
 return {values,modes,prompt};
}
async function inspect(worldKey:string,inputs:ExecutionInput[],values:ExecutionValues,modes:Record<string,string>,requiresCanvas=false):Promise<Summary>{
 const runId=crypto.randomUUID();
 await invoke('live_inspect_context',{runId,execution:{worldKey,inputs,values,modes,requiresCanvas}});
 for(let i=0;i<80;i++){
  const live=await invoke<{status:string;operation?:{snapshot:{runId?:string;status:string;result?:{status:string;result?:string;error?:string}}}}>('live_status');
  const op=live.operation?.snapshot;
  if(op?.runId===runId){
   if(op.result){if(op.result.status!=='returned')throw Error(op.result.error??'Проверка UUID завершилась ошибкой');return JSON.parse(op.result.result??'{}') as Summary;}
   if(['unknown','expired'].includes(op.status))throw Error('Результат проверки UUID не подтверждён. Запуск не отправлен.');
  }
  if(['idle','expired'].includes(live.status))throw Error('Сопряжение закрыто. Запуск не отправлен.');
  await new Promise(resolve=>setTimeout(resolve,200));
 }
 throw Error('Bridge не подтвердил проверку UUID. Макрос не отправлен.');
}

function ValueField({field,value,onChange}:{field:ExecutionInput;value:ExecutionValues[string]|undefined;onChange:(value:ExecutionValues[string]|undefined)=>void}){
 if(field.type==='boolean')return <input type="checkbox" aria-label={field.label} checked={value===true} onChange={e=>onChange(e.target.checked)}/>;
 if(field.type==='select')return <select aria-label={field.label} value={String(value??'')} onChange={e=>onChange(e.target.value)}><option value="">Выберите…</option>{field.options?.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>;
 return <input aria-label={field.label} type={field.type==='number'?'number':'text'} min={field.min} max={field.max} step="any" value={value===undefined?'':String(value)} placeholder={field.type==='uuid'?`${field.documentType}.…`:undefined} onChange={e=>onChange(e.target.value===''?undefined:field.type==='number'?Number(e.target.value):e.target.value)}/>;
}
type Draft={snapshot:Snapshot;inputs:ExecutionInput[];values:ExecutionValues;modes:Record<string,string>;settings:Settings;errors:Record<string,string>;resolve:(value:Draft|null)=>void;save:boolean};
export function ExecutionProvider({children}:{children:ReactNode}){
 const [draft,setDraft]=useState<Draft|null>(null),[checking,setChecking]=useState(false),busy=useRef(false);
 async function launch(scriptId:string){
  if(busy.current)throw Error('Уже открыта форма запуска');busy.current=true;
  try{
   // The authoritative script/declaration is loaded from SQLite, never from editor text.
   const scripts=await invoke<{id:string;provenance?:{executionInputs?:ExecutionInput[]}}[]>('list_scripts');
   const declared=scripts.find(s=>s.id===scriptId)?.provenance?.executionInputs;
   if(!declared?.length){await invoke('live_enqueue',{scriptId,runId:crypto.randomUUID(),write:null,execution:null});return;}
   const snapshot=await invoke<Snapshot>('load_execution_context',{scriptId});
   if(snapshot.identity.contextVersion!==1)throw Error('Обновите Bridge для контекста выполнения');
   const inputs=snapshot.script?.provenance?.executionInputs??[];
   let settings:Settings=structuredClone(snapshot.individual.payload);
   let prepared=prepare(inputs,settings,snapshot.global.payload),errors=validateExecution(inputs,prepared.values,prepared.modes).errors;
   let show=prepared.prompt||Object.keys(errors).length>0,confirmed=false,save=false;
   for(;;){
    if(show){
     const answer=await new Promise<Draft|null>(resolve=>setDraft({snapshot,inputs,values:prepared.values,modes:prepared.modes,settings,errors,resolve,save:true}));
     if(!answer)return;
     settings=answer.settings;prepared={values:answer.values,modes:answer.modes,prompt:false};save=answer.save;confirmed=true;
    }
    setChecking(true);
    let result:Summary;
    try{result=await inspect(snapshot.identity.worldKey,inputs,prepared.values,prepared.modes,!!snapshot.script?.provenance?.requiresCanvas);}finally{setChecking(false);}
    if(result.valid)break;
    errors=result.errors;show=true;
   }
   if(confirmed&&save){
    await invoke('save_execution_context',{worldKey:snapshot.identity.worldKey,scriptId,revision:snapshot.individual.revision,payload:{...settings,values:prepared.values}});
   }
   await invoke('live_enqueue',{scriptId,runId:crypto.randomUUID(),write:null,execution:{worldKey:snapshot.identity.worldKey,values:prepared.values,modes:prepared.modes}});
  }finally{setDraft(null);setChecking(false);busy.current=false;}
 }
 function change(field:ExecutionInput,value:ExecutionValues[string]|undefined){setDraft(d=>{
  if(!d)return d;const values={...d.values};if(value===undefined)delete values[field.id];else values[field.id]=value;
  const settings={...d.settings,bindings:{...d.settings.bindings}};
  if(field.type==='uuid')settings.bindings[field.id]='uuid';
  return {...d,values,modes:field.type==='uuid'?{...d.modes,[field.id]:'uuid'}:d.modes,settings};
 });}
 return <Launcher.Provider value={launch}>{children}{checking&&<div className="context-check-status" role="status">Проверка контекста в Foundry…</div>}{draft&&<div className="context-overlay"><section className="context-dialog" role="dialog" aria-modal="true" aria-label="Параметры запуска"><h2>{draft.snapshot.script?.name} · параметры</h2><p>Мир: {draft.snapshot.identity.worldId}. Выделение Foundry не изменяется.</p>
 {draft.inputs.map(field=><label key={field.id}>{field.label}{field.required?' *':''}
 {field.type==='uuid'&&<select aria-label={`Источник: ${field.label}`} value={draft.modes[field.id]??'uuid'} onChange={e=>{const mode=e.target.value;setDraft(d=>d?{...d,modes:{...d.modes,[field.id]:mode},settings:{...d.settings,bindings:{...d.settings.bindings,[field.id]:mode}}}:d);}}><option value="uuid">UUID</option>{field.documentType==='Scene'?<option value="active">Активная сцена</option>:<option value="selected">Текущие выделенные токены</option>}</select>}
 {field.type!=='uuid'||!['active','selected'].includes(draft.modes[field.id])?<ValueField field={field} value={draft.values[field.id]} onChange={v=>change(field,v)}/>:null}
 {draft.errors[field.id]&&<small role="alert">{draft.errors[field.id]}</small>}</label>)}
 <label><input type="checkbox" checked={draft.save} onChange={e=>setDraft(d=>d?{...d,save:e.target.checked}:d)}/>Сохранить значения для этого макроса и мира</label>
 <footer><button onClick={()=>{const pending=draft;setDraft(null);pending.resolve(null);}}>Отмена</button><button className="primary" onClick={()=>{const errors=validateExecution(draft.inputs,draft.values,draft.modes).errors;if(Object.keys(errors).length){setDraft({...draft,errors});return;}const pending=draft;setDraft(null);pending.resolve(pending);}}>Запустить</button></footer></section></div>}</Launcher.Provider>;
}

export function ContextSettings({scriptId,identityKey}:{scriptId?:string;identityKey?:string}){
 const [snapshot,setSnapshot]=useState<Snapshot>(),[settings,setSettings]=useState<Settings>({}),[error,setError]=useState(''),[status,setStatus]=useState<Summary>(),[busy,setBusy]=useState(false);
 async function refresh(){try{const next=await invoke<Snapshot>('load_execution_context',{scriptId:scriptId??null});setSnapshot(next);setSettings(structuredClone(scriptId?next.individual.payload:next.global.payload));setStatus(undefined);setError('');}catch(e){setSnapshot(undefined);setError(String(e));}}
 useEffect(()=>{void refresh();},[scriptId,identityKey]);
 const inputs:ExecutionInput[]=scriptId?snapshot?.script?.provenance?.executionInputs??[]:[{id:'scene',label:'UUID сцены',type:'uuid',documentType:'Scene',required:false},{id:'actor',label:'UUID актёра',type:'uuid',documentType:'Actor',required:false},{id:'token',label:'UUID токена',type:'uuid',documentType:'Token',required:false}];
 async function check(){if(!snapshot)return;setBusy(true);try{const prepared=scriptId?prepare(inputs,settings,snapshot.global.payload):{values:settings.uuids??{},modes:{}};setStatus(await inspect(snapshot.identity.worldKey,inputs,prepared.values,prepared.modes));setError('');}catch(e){setError(String(e));}finally{setBusy(false);}}
 return <details className="execution-context"><summary>Контекст выполнения{scriptId?' макроса':''}</summary>{!snapshot?<p>{error||'Сначала сопрягите Foundry под GM.'}</p>:<>
 {snapshot.identity.contextVersion!==1&&<p role="alert">Требуется обновлённый Bridge с поддержкой Fate Context Lite.</p>}
 {scriptId&&!inputs.length&&<p>У макроса нет декларации входных параметров. Он запускается прежним способом.</p>}
 {inputs.map(field=>{const mode=settings.bindings?.[field.id]??'global';return <label key={field.id}>{field.label}
 {scriptId&&field.type==='uuid'&&<select aria-label={`Привязка: ${field.label}`} value={mode} onChange={e=>setSettings(s=>({...s,bindings:{...s.bindings,[field.id]:e.target.value}}))}><option value="global">Общая привязка</option><option value="uuid">Индивидуальный UUID</option><option value="prompt">Запрашивать перед запуском</option>{field.documentType==='Scene'?<option value="active">Активная сцена</option>:<option value="selected">Текущие выделенные токены</option>}</select>}
 {!scriptId?<input aria-label={field.label} value={settings.uuids?.[field.id]??''} onChange={e=>setSettings(s=>({...s,uuids:{...s.uuids,[field.id]:e.target.value}}))} onBlur={()=>void check()}/>:field.type==='uuid'&&mode==='global'?<small>Общий UUID: {snapshot.global.payload.uuids?.[slot(field)]||'не задан'}</small>:field.type==='uuid'&&['active','selected'].includes(mode)?null:<ValueField field={field} value={settings.values?.[field.id]??field.default} onChange={value=>setSettings(s=>{const values={...s.values};if(value===undefined)delete values[field.id];else values[field.id]=value;return {...s,values};})}/>}
 {scriptId&&field.type!=='uuid'&&<span><input type="checkbox" checked={settings.prompts?.includes(field.id)??false} onChange={e=>setSettings(s=>({...s,prompts:e.target.checked?[...new Set([...(s.prompts??[]),field.id])]:(s.prompts??[]).filter(id=>id!==field.id)}))}/>Запрашивать каждый раз</span>}</label>;})}
 {status?.fields.map(f=><p key={f.id}>{inputs.find(i=>i.id===f.id)?.label}: {f.name?`${f.name} · ${f.type} · доступен`:f.error??'Не задан (необязательно)'}</p>)}
 {error&&<p role="alert">{error}</p>}
 <div className="toolbar"><button disabled={busy||!inputs.length||snapshot.identity.contextVersion!==1} onClick={()=>void check()}>Проверить объекты</button><button disabled={busy||!inputs.length} onClick={()=>void (async()=>{setBusy(true);try{const saved=await invoke<Saved>('save_execution_context',{worldKey:snapshot.identity.worldKey,scriptId:scriptId??null,revision:scriptId?snapshot.individual.revision:snapshot.global.revision,payload:settings});setSnapshot({...snapshot,[scriptId?'individual':'global']:saved});setError('Привязка сохранена для этого мира.');}catch(e){setError(String(e));}finally{setBusy(false);}})()}>Сохранить привязку</button><button onClick={()=>void refresh()}>Обновить</button></div></>}</details>;
}

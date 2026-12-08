// Shared declaration/value validation. Never evaluates macro code or changes selection.
const types=new Set(['text','number','uuid','boolean','select']);
const documentTypes=new Set(['Scene','Actor','Token']);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
export function validateExecution(inputs,values={},modes={}) {
  if(!Array.isArray(inputs)||inputs.length>16||!values||Array.isArray(values)||typeof values!=='object'||!modes||Array.isArray(modes)||typeof modes!=='object')throw Error('Некорректная декларация параметров');
  const ids=new Set(),errors={},normalized={};
  for(const field of inputs){
    if(!field||!/^[a-z][a-zA-Z0-9_]{0,47}$/.test(field.id)||['constructor','prototype'].includes(field.id)||ids.has(field.id)||typeof field.label!=='string'||!/[А-Яа-яЁё]/.test(field.label)||field.label.length>120||!types.has(field.type)||typeof field.required!=='boolean')throw Error('Некорректное поле параметров');
    ids.add(field.id);
    if(field.type==='number'&&([field.min,field.max].some(v=>v!==undefined&&(typeof v!=='number'||!Number.isFinite(v)))||field.min!==undefined&&field.max!==undefined&&field.min>field.max))throw Error('Некорректный диапазон числа');
    if(field.type==='uuid'&&!documentTypes.has(field.documentType))throw Error('Неизвестный тип документа');
    if(field.type==='select'&&(!Array.isArray(field.options)||!field.options.length||field.options.length>32||field.options.some(o=>typeof o.value!=='string'||o.value.length>128||typeof o.label!=='string'||o.label.length>120)||new Set(field.options.map(o=>o.value)).size!==field.options.length))throw Error('Некорректный список вариантов');
    const mode=modes[field.id]??'uuid';
    if(field.type==='uuid'&&mode!=='uuid'){
      if(mode==='active'&&field.documentType==='Scene'||mode==='selected'&&['Actor','Token'].includes(field.documentType))continue;
      errors[field.id]='Недопустимый источник документа';continue;
    }
    let value=own(values,field.id)?values[field.id]:field.default;
    if(value===undefined||value===null||typeof value==='string'&&!value.trim()){
      if(field.required)errors[field.id]='Обязательное значение';
      continue;
    }
    if(field.type==='number'&&(typeof value!=='number'||!Number.isFinite(value)||field.min!==undefined&&value<field.min||field.max!==undefined&&value>field.max))errors[field.id]='Число вне допустимого диапазона';
    else if(field.type==='boolean'&&typeof value!=='boolean')errors[field.id]='Нужен переключатель';
    else if(['text','select','uuid'].includes(field.type)&&(typeof value!=='string'||value.length>2000))errors[field.id]='Нужно текстовое значение до 2000 символов';
    else if(field.type==='select'&&!field.options.some(o=>o.value===value))errors[field.id]='Выберите значение из списка';
    else if(field.type==='uuid'&&!/^(?:Scene|Actor)\.[A-Za-z0-9_-]+(?:\.(?:Token|Actor)\.[A-Za-z0-9_-]+)*$/.test(value.trim()))errors[field.id]='Некорректный UUID документа мира';
    else normalized[field.id]=field.type==='uuid'?value.trim():value;
  }
  if(Object.keys(values).some(id=>!ids.has(id))||Object.keys(modes).some(id=>!ids.has(id)))throw Error('Переданы незаявленные параметры');
  return {values:normalized,errors};
}

export async function resolveExecution({game,canvas,fromUuid},execution){
  if(!game.ready||!game.user?.isGM)throw Error('Требуется активная сессия GM');
  const checked=validateExecution(execution.inputs,execution.values,execution.modes);
  const errors={...checked.errors},values={...checked.values},documents={},fields=[],warnings=[];
  const owner=doc=>typeof doc?.testUserPermission==='function'&&doc.testUserPermission(game.user,3);
  const controlled=()=>canvas?.ready?[...(canvas.tokens?.controlled??[])]:[];
  for(const input of execution.inputs.filter(f=>f.type==='uuid')){
    if(errors[input.id]){fields.push({id:input.id,status:'invalid',type:input.documentType,error:errors[input.id]});continue;}
    const mode=execution.modes?.[input.id]??'uuid';
    try{
      let document;
      if(mode==='active')document=canvas?.ready?canvas.scene:undefined;
      else if(mode==='selected'){
        const selected=controlled().map(t=>input.documentType==='Actor'?t.actor:t.document).filter(Boolean);
        const unique=[...new Map(selected.map(d=>[d.uuid,d])).values()];
        if(unique.length!==1)throw Error('Выделите один подходящий токен');
        document=unique[0];
      }else if(values[input.id])document=await fromUuid(values[input.id]);
      else if(!input.required){fields.push({id:input.id,status:'optional',type:input.documentType});continue;}
      if(!document)throw Error('Объект не найден или удалён: укажите новый UUID');
      if(document.documentName!==input.documentType)throw Error('UUID указывает на другой тип документа');
      let root=document;
      for(let depth=0;root.parent&&depth<8;depth++)root=root.parent;
      if(document.pack||root.pack||!['Actor','Scene'].includes(root.documentName)||({Actor:game.actors,Scene:game.scenes}[root.documentName]?.get(root.id)!==root))throw Error('Документ не принадлежит текущему игровому миру');
      if(!owner(document))throw Error('Недостаточно прав на документ');
      if(mode==='uuid'&&document.uuid!==values[input.id])throw Error('UUID не совпадает с найденным документом');
      if(execution.requiresCanvas&&(!canvas?.ready||root.documentName==='Scene'&&canvas.scene?.id!==root.id))throw Error('Операция требует активного canvas этой сцены; откройте её вручную');
      documents[input.id]=document;values[input.id]=document.uuid;
      fields.push({id:input.id,status:'available',name:document.name??document.id,type:document.documentName,uuid:document.uuid});
    }catch(error){errors[input.id]=String(error.message);fields.push({id:input.id,status:'unavailable',type:input.documentType,error:errors[input.id]});}
  }
  const selectedTokens=controlled().map(t=>t.document).filter(owner);
  const scope=Object.freeze({values:Object.freeze(values),documents:Object.freeze(documents),selectedTokens:Object.freeze(selectedTokens),worldId:game.world.id});
  return {scope,summary:{valid:Object.keys(errors).length===0,fields,errors,warnings,worldId:game.world.id}};
}

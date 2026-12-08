use super::{Library,Result,db_error};
use super::bridge::live::{Live,execution_identity};
use rusqlite::{OptionalExtension,params};
use serde_json::{Value,json};
use tauri::State;

#[tauri::command]
pub fn load_execution_context(live:State<Live>,library:State<Library>,script_id:Option<String>)->Result<Value>{
    let identity=execution_identity(&live)?;
    let key=identity["worldKey"].as_str().ok_or("Нет идентификатора мира")?;
    let db=library.0.lock().map_err(|e|e.to_string())?;
    let read=|id:&str|->Result<Value>{
        let row:Option<(i64,String)>=db.query_row("SELECT revision,payload FROM execution_context WHERE world_key=?1 AND script_id=?2",params![key,id],|r|Ok((r.get(0)?,r.get(1)?))).optional().map_err(db_error)?;
        row.map(|(revision,raw)|Ok(json!({"revision":revision,"payload":serde_json::from_str::<Value>(&raw).map_err(|e|e.to_string())?}))).unwrap_or_else(||Ok(json!({"revision":0,"payload":{}})))
    };
    let script=if let Some(id)=script_id.as_ref(){
        let raw:String=db.query_row("SELECT payload FROM scripts WHERE id=?1",[id],|r|r.get(0)).map_err(db_error)?;
        {
            let script=serde_json::from_str::<Value>(&raw).map_err(|e|e.to_string())?;
            check_script_world(&script,&identity)?;
            Some(script)
        }
    }else{None};
    Ok(json!({"identity":identity,"global":read("")?,"individual":read(script_id.as_deref().unwrap_or(""))?,"script":script}))
}

fn check_script_world(script:&Value,identity:&Value)->Result<()> {
    let bound=script["world"].as_str().unwrap_or("");
    let current=format!("{}#{}",identity["origin"].as_str().unwrap_or(""),identity["worldId"].as_str().unwrap_or(""));
    if !bound.is_empty() && bound!=current {return Err("Скрипт принадлежит другому миру".into());}
    Ok(())
}

fn store(db:&rusqlite::Connection,key:&str,id:&str,revision:i64,payload:Value)->Result<Value>{
    if !payload.is_object()||payload.to_string().len()>16384{return Err("Некорректные настройки контекста".into());}
    let raw=payload.to_string();
    let changed=if revision==0{db.execute("INSERT OR IGNORE INTO execution_context VALUES(?1,?2,1,?3)",params![key,id,raw])}
    else{db.execute("UPDATE execution_context SET revision=revision+1,payload=?1 WHERE world_key=?2 AND script_id=?3 AND revision=?4",params![raw,key,id,revision])}.map_err(db_error)?;
    if changed!=1{return Err("Контекст изменён в другом окне. Обновите настройки и повторите сохранение.".into());}
    Ok(json!({"revision":revision+1,"payload":payload}))
}

#[tauri::command]
pub fn save_execution_context(live:State<Live>,library:State<Library>,world_key:String,script_id:Option<String>,revision:i64,payload:Value)->Result<Value>{
    let identity=execution_identity(&live)?;
    if identity["worldKey"]!=world_key{return Err("Контекст игрового мира изменился".into());}
    let db=library.0.lock().map_err(|e|e.to_string())?;
    if let Some(id)=script_id.as_ref(){
        let raw:String=db.query_row("SELECT payload FROM scripts WHERE id=?1",[id],|r|r.get(0)).map_err(db_error)?;
        let script=serde_json::from_str::<Value>(&raw).map_err(|e|e.to_string())?;
        check_script_world(&script,&identity)?;
    }
    store(&db,&world_key,script_id.as_deref().unwrap_or(""),revision,payload)
}

#[cfg(test)]mod tests{
    use super::*;
    #[test]fn rejects_script_bound_to_another_world(){
        let identity=json!({"origin":"http://localhost:30000","worldId":"test"});
        assert!(check_script_world(&json!({"world":""}),&identity).is_ok());
        assert!(check_script_world(&json!({"world":"http://localhost:30000#test"}),&identity).is_ok());
        assert!(check_script_world(&json!({"world":"http://localhost:30000#other"}),&identity).is_err());
    }
    #[test]fn world_isolation_and_stale_window_protection(){
        let db=rusqlite::Connection::open_in_memory().unwrap();db.execute_batch(include_str!("migration10.sql")).unwrap();
        store(&db,"worldA","s",0,json!({"values":{"actor":"Actor.a"}})).unwrap();
        store(&db,"worldB","s",0,json!({"values":{"actor":"Actor.b"}})).unwrap();
        assert!(store(&db,"worldA","s",0,json!({})).is_err());
        store(&db,"worldA","s",1,json!({"values":{"actor":"Actor.updated"}})).unwrap();
        assert!(store(&db,"worldA","s",1,json!({})).is_err());
        let b:String=db.query_row("SELECT payload FROM execution_context WHERE world_key='worldB'",[],|r|r.get(0)).unwrap();assert!(b.contains("Actor.b"));
    }
}

import test from 'node:test';
import assert from 'node:assert/strict';
import Database from 'better-sqlite3';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {initialSettings} from '../lib/content';

test('15-minute release preserves existing appointments and applies to December and January availability',async(t)=>{
 t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-21T07:00:00Z')});
 process.env.DATA_DIR=mkdtempSync(path.join(tmpdir(),'sk-buffer-'));
 const seed=new Database(path.join(process.env.DATA_DIR,'skinstinct.db'));
 seed.exec(`CREATE TABLE content(key TEXT PRIMARY KEY,value TEXT NOT NULL);
 CREATE TABLE bookings(id TEXT PRIMARY KEY,customer_id TEXT NOT NULL,code_hash TEXT NOT NULL UNIQUE,service_id TEXT NOT NULL,service_title TEXT NOT NULL,date TEXT NOT NULL,start_min INTEGER NOT NULL,end_min INTEGER NOT NULL,name TEXT NOT NULL,phone TEXT NOT NULL DEFAULT '',email TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'pending',lang TEXT NOT NULL DEFAULT 'lv',created_at TEXT NOT NULL);`);
 seed.prepare("INSERT INTO content VALUES ('settings',?)").run(JSON.stringify({...initialSettings,bufferMinutes:30}));
 for(const marker of ['price-release-2026-11-23','thirty-minute-buffer-release-2026-12-04'])seed.prepare('INSERT INTO content VALUES (?,?)').run(marker,'true');
 const insert=seed.prepare("INSERT INTO bookings(id,customer_id,code_hash,service_id,service_title,date,start_min,end_min,name,status,created_at) VALUES (?,?,?,'youth-facial','Test',?,?,?,'Test','confirmed','2026-12-03T07:00:00Z')");
 for(const date of ['2026-12-22','2027-01-08']){
  insert.run(date+'-a','test',date+'-a',date,540,600);
  insert.run(date+'-b','test',date+'-b',date,615,675);
 }
 const columns='id,date,start_min,end_min,status';
 const before=seed.prepare(`SELECT ${columns} FROM bookings ORDER BY id`).all();seed.close();
 const {db,getSettings,setContent}=await import('../lib/db');
 const {getSlots}=await import('../lib/booking');
 try{
  assert.equal(getSettings().bufferMinutes,15);
  assert.deepEqual(db().prepare(`SELECT ${columns} FROM bookings ORDER BY id`).all(),before);
  for(const date of ['2026-12-22','2027-01-08'])for(const admin of [false,true]){
   const slots=getSlots(date,'youth-facial',{admin});
   assert.equal(slots.find(slot=>slot.time==='11:15')?.available,false,'An appointment cannot start with no buffer');
   assert.equal(slots.find(slot=>slot.time==='11:30')?.available,true,`A 15-minute gap is available (${date}, admin=${admin})`);
  }
  assert.ok(db().prepare("SELECT 1 FROM content WHERE key='fifteen-minute-buffer-release-2026-12-21'").get());
  setContent('settings',{...getSettings(),bufferMinutes:20});
  assert.equal(getSettings().bufferMinutes,20,'later owner changes remain editable');
 }finally{db().close()}
});

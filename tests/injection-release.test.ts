import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import Database from 'better-sqlite3';
import {bookingCatalogue,priceCatalogue} from '../lib/price-catalogue';
import {initialSettings} from '../lib/content';

test('injection copy release refreshes descriptions and client images without resetting owner prices or other procedures',async()=>{
 const directory=mkdtempSync(path.join(tmpdir(),'sk-injection-copy-'));process.env.DATA_DIR=directory;
 const saved=bookingCatalogue.map(service=>service.group==='injections'
  ?{...service,price:service.price!+1,description:{lv:'Old',en:'Old',ru:'Old'},image:'/images/journal-details.webp'}
  :service.id==='youth-facial'?{...service,price:77,image:'/api/media/owner.webp'}:service);
 const seed=new Database(path.join(directory,'skinstinct.db'));
 seed.exec('CREATE TABLE content (key TEXT PRIMARY KEY,value TEXT NOT NULL)');
 const insert=seed.prepare('INSERT INTO content VALUES (?,?)');
 insert.run('services',JSON.stringify(saved));insert.run('settings',JSON.stringify(initialSettings));
 for(const marker of ['price-release-2026-11-23','introductory-treatment-release-2026-11-23','injection-catalogue-release-2026-12-15'])insert.run(marker,'true');
 seed.close();
 const {db,getServices,setContent}=await import('../lib/db');
 try{
  const updated=getServices();
  for(const old of saved.filter(service=>service.group==='injections')){
   const current=updated.find(service=>service.id===old.id)!;
   const expected=priceCatalogue.find(service=>service.id===old.id)!;
   assert.equal(current.price,old.price);assert.deepEqual(current.description,expected.description);assert.equal(current.image,expected.image);
  }
  assert.equal(updated.find(service=>service.id==='youth-facial')?.price,77);
  assert.equal(updated.find(service=>service.id==='youth-facial')?.image,'/api/media/owner.webp');
  assert.ok(db().prepare('SELECT 1 FROM content WHERE key=?').get('injection-copy-and-clients-release-2026-12-15'));
  assert.ok(db().prepare('SELECT 1 FROM content WHERE key=?').get('plinest-mechanism-description-release-2026-12-15'));
  assert.ok(db().prepare('SELECT 1 FROM content WHERE key=?').get('biorevitalisation-sterile-syringe-copy-release-2026-12-15'));
  const ownerEdit=updated.map(service=>['plinest-polynucleotides','biorevitalisation'].includes(service.id)?{...service,description:{lv:'Owner edit',en:'Owner edit',ru:'Owner edit'}}:service);
  setContent('services',ownerEdit);assert.deepEqual(getServices(),ownerEdit);
 }finally{db().close()}
});

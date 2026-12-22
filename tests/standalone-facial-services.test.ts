import test from 'node:test';
import assert from 'node:assert/strict';
import Database from 'better-sqlite3';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {bookingCatalogue,standaloneFacialServices} from '../lib/price-catalogue';
import {initialSettings} from '../lib/content';
import {priceForDate,openingDiscountApplies} from '../lib/opening-offer';
import {serviceDuration} from '../lib/service-display';
import {serviceSchema} from '../lib/validation';

test('standalone facial prices remain full ranges in December and January and survive admin validation',()=>{
 assert.deepEqual(standaloneFacialServices.map(service=>[service.id,service.duration,service.price,service.priceMax]),[['milia-comedone-extraction',30,10,20],['facial-waxing',45,10,15]]);
 for(const service of standaloneFacialServices){
  const saved=serviceSchema.parse(service);
  if(service.id==='facial-waxing')assert.equal(serviceDuration(saved),'30–45 min');
  assert.equal(saved.openingOfferEligible,false);
  for(const date of ['2026-12-22','2027-01-03']){
   assert.deepEqual(priceForDate(saved,date),{price:service.price,priceMax:service.priceMax});
   assert.equal(openingDiscountApplies(saved,date),false);
  }
 }
 assert.equal(openingDiscountApplies(bookingCatalogue.find(service=>service.id==='youth-facial')!,'2026-12-22'),true);
});

test('standalone service release adds missing entries once without resetting existing owner edits',async()=>{
 const directory=mkdtempSync(path.join(tmpdir(),'sk-standalone-facials-'));process.env.DATA_DIR=directory;
 const saved=bookingCatalogue.filter(service=>service.id!=='milia-comedone-extraction').map(service=>service.id==='facial-waxing'?{...service,price:12,priceMax:18,duration:20}:service.id==='youth-facial'?{...service,price:75}:service);
 const seed=new Database(path.join(directory,'skinstinct.db'));seed.exec('CREATE TABLE content(key TEXT PRIMARY KEY,value TEXT NOT NULL)');
 const insert=seed.prepare('INSERT INTO content VALUES (?,?)');insert.run('services',JSON.stringify(saved));insert.run('settings',JSON.stringify(initialSettings));
 for(const marker of ['price-release-2026-11-23','introductory-treatment-release-2026-11-23','injection-catalogue-release-2026-12-15'])insert.run(marker,'true');seed.close();
 const {db,getServices,setContent}=await import('../lib/db');
 try{
  const services=getServices();assert.equal(services.filter(service=>service.id==='milia-comedone-extraction').length,1);
  assert.equal(services.find(service=>service.id==='facial-waxing')?.price,12);assert.equal(services.find(service=>service.id==='facial-waxing')?.duration,45);assert.equal(services.find(service=>service.id==='facial-waxing')?.durationMin,30);
  assert.equal(services.find(service=>service.id==='youth-facial')?.price,75);
  assert.ok(db().prepare('SELECT 1 FROM content WHERE key=?').get('standalone-facial-services-release-2026-12-22'));
  const ownerDeleted=services.filter(service=>service.id!=='milia-comedone-extraction');setContent('services',ownerDeleted);assert.deepEqual(getServices(),ownerDeleted);
 }finally{db().close()}
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {priceCatalogue} from '../lib/price-catalogue';
import {injectionChoice,withInjectionChoice,INJECTION_CHOICE_ID} from '../lib/injection-choice';
import {priceForDate} from '../lib/opening-offer';

test('generic injection booking derives its range and longest reservation from available products',()=>{
  const choice=injectionChoice(priceCatalogue)!;
  assert.equal(choice.id,INJECTION_CHOICE_ID);
  assert.equal(choice.duration,60);
  assert.deepEqual(priceForDate(choice,'2026-12-22'),{price:130,priceMax:230});
  assert.deepEqual(priceForDate(choice,'2027-01-03'),{price:140,priceMax:240});
  const changed=priceCatalogue.map(service=>service.id==='mesotherapy'?{...service,price:150,duration:90}:service.id==='plinest-polynucleotides'?{...service,bookable:false}:service);
  const updated=injectionChoice(changed)!;
  assert.equal(updated.price,150);assert.equal(updated.priceMax,190);assert.equal(updated.duration,90);
  assert.equal(withInjectionChoice(priceCatalogue).length,priceCatalogue.length+1);
  assert.equal(priceCatalogue.some(service=>service.id===INJECTION_CHOICE_ID),false);
  assert.equal(injectionChoice(priceCatalogue.filter(service=>service.group!=='injections')),null);
});

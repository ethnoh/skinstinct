import test from 'node:test';
import assert from 'node:assert/strict';
import {renderClinicalForms} from '../lib/clinical-forms';
import {emptyClientCard} from '../lib/clinical-schema';

test('injection passport imposes four A5 pages on one duplex A4 sheet in folding order',()=>{
  const html=renderClinicalForms({section:'injection-passport'});
  assert.equal((html.match(/class="passport-sheet"/g)||[]).length,2);
  assert.deepEqual([...html.matchAll(/data-page="(\d+)"/g)].map(match=>Number(match[1])),[4,1,2,3]);
  assert.equal((html.match(/class="passport-sticker"/g)||[]).length,8);
  assert.deepEqual([...html.matchAll(/data-record="(\d+)"/g)].map(match=>Number(match[1])),[7,8,1,2,3,4,5,6]);
  assert.equal((html.match(/Informācija par injicējamo preparātu/g)||[]).length,8);
  assert.ok(html.includes('@page{size:A4 landscape;margin:0}'));
  assert.ok(!renderClinicalForms().includes('passport-sheet'),'The passport is a separate print choice');
});

test('passport optionally fills identity safely and never copies clinical health notes',()=>{
  const html=renderClinicalForms({section:'injection-passport',client:{...emptyClientCard(),name:'<script>Client</script>',birthDate:'1990-01-01',phone:'+37120000000',notes:'Private health sentinel',homeMorning:'Private routine sentinel'}});
  assert.ok(html.includes('&lt;script&gt;Client&lt;/script&gt;'));
  assert.ok(html.includes('1990-01-01'));
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('Private health sentinel'));
  assert.ok(!html.includes('Private routine sentinel'));
});

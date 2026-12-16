import test from "node:test";
import assert from "node:assert/strict";
import { renderClinicalForms } from "../lib/clinical-forms";
import { emptyClientCard } from "../lib/clinical-schema";
test("printable consent templates separate initial intake from visit consent and escape client data", () => {
  const blank = renderClinicalForms();
  assert.equal((blank.match(/class="sheet(?: client-copy)?"/g) || []).length, 4);
  assert.equal((blank.match(/<section\b/g) || []).length, 4, 'The complete pack contains no blank spacer sheets');
  assert.ok(!blank.includes('break-before:right'), 'Copies start on the next page without forcing a blank reverse side');
  assert.equal((renderClinicalForms({section:'agreement'}).match(/<section\b/g)||[]).length,2,'The two agreement copies print consecutively');
  const pages=blank.match(/<section class="sheet(?: client-copy)?">[\s\S]*?<\/section>/g)!;
  for(let i=0;i<pages.length;i++){
    const identified=i===0||i===3;
    assert.equal(pages[i].includes('<b>Dzimšanas datums</b>'),identified,`Identity on page ${i+1}`);
    assert.ok(pages[i].includes('class="signatures"'),`Signature on first-visit document ${i+1}`);
  }
  assert.equal(pages[3].replace('sheet client-copy','sheet'),pages[0],'The client receives a matching agreement copy on the final sheet');
  assert.ok(!blank.includes('Ādas un mājas kopšanas karte'));
  assert.ok(!blank.includes('Konkrētās vizītes plāns un piekrišana'));
  assert.ok(!blank.includes('Pēckopšanas norādījumi klientam'));
  const risks=renderClinicalForms({section:'risks'});
  assert.equal((risks.match(/class="sheet"/g)||[]).length,1);
  assert.ok(risks.includes('Vienošanās pielikums'));
  assert.ok(risks.includes('class="signatures"'));
  const skincare=renderClinicalForms({section:'skin'});
  assert.ok(skincare.includes('Ādas un mājas kopšanas karte'));
  assert.ok(!skincare.includes('class="signatures"'));
  assert.ok(blank.includes('Apsārtums, jutīgums vai pārmērīgs kairinājums.'));
  assert.ok(!blank.includes('nobrāzums'));
  assert.ok(blank.includes('Siltuma diskomforts termiskas iedarbības gadījumā, apsārtums, tūska, nepanesamība.'));
  assert.ok(!blank.includes('granulomas'));
  assert.ok(!blank.includes('reta asinsvadu komplikācija'));
  assert.ok(!blank.includes('redzes traucējumu risks'));
  assert.ok(blank.includes('Pigmentācijas izmaiņu risku var palielināt pēckopšanas un saules aizsardzības norādījumu neievērošana.'));
  const plan=renderClinicalForms({section:'visit-plan'});
  assert.equal((plan.match(/class="sheet"/g)||[]).length,1);
  assert.ok(plan.includes('Konkrētās vizītes plāns un piekrišana'));
  assert.ok(plan.includes('<b>Dzimšanas datums</b>'));
  assert.ok(plan.includes('class="signatures"'));
  assert.ok(plan.includes('<b>Pacienta vārds, uzvārds</b>'));
  assert.ok(!plan.includes('<b>Tālrunis</b>'));
  assert.ok(!plan.includes('<b>E-pasts</b>'));
  assert.ok(plan.includes('<b>Klienta vai likumiskā pārstāvja paraksts</b>'));
  assert.ok(!plan.includes('<b>Speciālists: Valērija Razujeva</b>'));
  assert.equal((renderClinicalForms({section:'base'}).match(/class="signatures"/g)||[]).length,4);
  const aftercare=renderClinicalForms({section:'aftercare'});
  for(const removed of ['Datums un procedūra','Dzimšanas datums','E-pasts','paraksts','113','112','Norādījumi izskaidroti un kopija izsniegta']) assert.ok(!aftercare.includes(removed),`Generic aftercare omits ${removed}`);
  assert.ok(aftercare.includes('Papildu norādījumi'));
  assert.ok(aftercare.includes('sazinieties ar speciālistu vai konsultējieties ar ārstējošo ārstu'));
  assert.equal(aftercare,renderClinicalForms({section:'aftercare',client:{...emptyClientCard(),name:'Private test name'}}),'Aftercare is the same handout for every client');
  assert.ok(blank.includes("piekrišanu tai fiksējam vizītes pielikumā"));
  assert.ok(!blank.includes("Pamatanketu aizpilda sākumā"));
  assert.ok(!blank.includes("Pirms katras vizītes informēju par izmaiņām"));
  assert.ok(!blank.includes("Būtiskās izmaiņas pārskata katrā vizītē"));
  assert.ok(blank.includes("Valērija Razujeva, ārstniecības persona Nr. 65120058811"));
  assert.ok(blank.includes("Pļaviņu iela 51, Jēkabpils, Latvija"));
  assert.ok(
    blank.includes("Fotogrāfiju izmantošana reklāmā: □ Piekrītu &nbsp; □ Nepiekrītu"),
  );
  const declinedImages = renderClinicalForms({
    client: { ...emptyClientCard(), imageConsent: "no" },
  });
  assert.ok(declinedImages.includes("Fotogrāfiju izmantošana reklāmā: □ Nepiekrītu"));
  assert.ok(blank.includes("tikai pilngadīgām personām"));
  assert.ok(blank.includes("Datums un laiks"));
  assert.ok(!blank.includes("atsakos no jebkādām pretenzijām"));
  const client = {
    ...emptyClientCard(),
    name: "<img src=x onerror=alert(1)>",
    notes: "</style><script>alert(1)</script>",
  };
  const result = renderClinicalForms({ client });
  assert.ok(!result.includes("<script>"));
  assert.ok(!result.includes("<img"));
  assert.ok(result.includes("&lt;img"));
  assert.equal((renderClinicalForms({ section: "visit" }).match(/class="sheet"/g) || []).length, 1);
  assert.equal(
    (renderClinicalForms({ section: "aftercare" }).match(/class="sheet"/g) || []).length,
    1,
  );
});

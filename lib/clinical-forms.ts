import { healthQuestions, type ClientCard, type ClinicalVisit } from "./clinical-schema";
const esc = (value: unknown) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
const line = (label: string, value = "", size = "") =>
  `<div class="line ${size}"><b>${esc(label)}</b><span>${esc(value) || " "}</span></div>`;
const sign = () =>
  `<div class="signatures">${line("Klients / pacients: vārds, paraksts")}${line("Likumiskais pārstāvis, ja nepieciešams: vārds, paraksts")}${line("Speciālists: Valērija Razujeva")}${line("Datums un laiks")}</div>`;
const head = (title: string, number: string) =>
  `<header><div><b>SKINSTINCT</b><small>Rūpes, kas paliek.</small></div><span>Klienta dokumentācija · ${number}<br>Veidlapas versija 04.12.2026.</span></header><h1>${title}</h1>`;
const foot =
  "<footer>SKINSTINCT · Pļaviņu iela 51, Jēkabpils · +371 26054744 · Valērija Razujeva, ārstniecības personas Nr. 65120058811</footer>";
export const clinicalFormStyles = `@page{size:A4;margin:14mm 15mm}*{box-sizing:border-box}body{margin:0;background:white;color:#222;font:9pt Arial,sans-serif;line-height:1.28}.sheet{break-before:page;page-break-before:always}.sheet:first-child{break-before:auto;page-break-before:auto}.sheet.client-copy{break-before:right;page-break-before:right}header{display:flex;justify-content:space-between;border-bottom:1.5pt solid #727d61;padding:0 0 4mm;margin-bottom:4mm;color:#414e34}header b{font:22pt Georgia,serif;letter-spacing:3px}header small{display:block;font:italic 11pt Georgia,serif;margin-top:2mm}header span{font-size:8pt;text-align:right}h1{font:20pt Georgia,serif;margin:0 0 4mm;color:#414e34}h2{font-size:11pt;margin:3mm 0 2mm;color:#414e34}p{margin:2mm 0}ul,ol{padding-left:5mm;margin:2mm 0}li{margin-bottom:1.5mm}.line{display:flex;gap:3mm;align-items:baseline;min-height:7mm;font-size:9pt}.line b{font-weight:500;flex-shrink:0}.line span{flex:1;min-width:20mm;border-bottom:.5pt solid #777;min-height:5mm;white-space:pre-wrap}.line.tall span{min-height:12mm}.grid{display:grid;grid-template-columns:1fr 1fr;gap:2mm 6mm}.box{border:.5pt solid #afb5a5;padding:3mm;margin:3mm 0}.muted{font-size:8.5pt;color:#555}.signatures{display:grid;grid-template-columns:1fr 1fr;gap:2mm 8mm;margin-top:4mm;break-inside:avoid;page-break-inside:avoid}table{width:100%;border-collapse:collapse;font-size:8pt;margin:3mm 0}th,td{border:.5pt solid #b5baaf;padding:1.2mm;text-align:left;vertical-align:top}tr{break-inside:avoid;page-break-inside:avoid}.signatures .line{display:block}.signatures .line b{display:block;font-size:8pt}.signatures .line span{display:block;min-height:5mm}.health{line-height:1.15}.health td:first-child{width:37%}.health td:nth-child(2){width:28%;font-size:8pt}.health td:last-child{width:35%;min-height:10mm}footer{margin-top:2mm;padding-top:2mm;border-top:.5pt solid #bbb;font-size:7pt;color:#555}.check{font-family:Arial,sans-serif}.warning{border-left:2pt solid #7c5f46;padding-left:3mm}h2,h1{break-after:avoid;page-break-after:avoid}a{color:inherit}.blank{min-height:12mm;border-bottom:.5pt solid #aaa}.summary{font-size:9pt}`;
export type ClinicalFormSection = 'all'|'base'|'agreement'|'anamnesis'|'risks'|'skin'|'visit'|'visit-plan'|'aftercare';
export function renderClinicalForms(
  options: {
    client?: ClientCard;
    visit?: ClinicalVisit;
    section?: ClinicalFormSection;
  } = {},
) {
  const c = options.client,
    v = options.visit,
    section = options.section || "all";
  const identity = () =>
    `<div class="grid">${line("Klients / pacients", c?.name)}${line("Dzimšanas datums", c?.birthDate)}${line("Tālrunis", c?.phone)}${line("E-pasts", c?.email)}</div>`;
  const visitIdentity = () =>
    `<div class="grid">${line("Pacienta vārds, uzvārds", c?.name)}${line("Dzimšanas datums", c?.birthDate)}</div>`;
  const visitSignature = () =>
    `<div class="signatures">${line("Klienta vai likumiskā pārstāvja paraksts")}</div>`;
  const sheets: string[] = [];
  {
    sheets.push(`<section class="sheet">${head("Vienošanās par pakalpojumiem un informēšanu", "1")}
 ${line("Pakalpojuma sniedzēja", "Valērija Razujeva, ārstniecības persona Nr. 65120058811")}${line("Adrese", "Pļaviņu iela 51, Jēkabpils, Latvija")}${line("Saziņas informācija", "+371 26054744; vrskinstinct@gmail.com")}${identity()}
 <h2>1. Pakalpojuma izvēle</h2><p>Procedūras izvēlamies pēc individuālas sarunas un ādas / veselības stāvokļa izvērtējuma. Konkrēto metodi, zonu, izmantoto preparātu vai ierīci, sagaidāmo ieguvumu, ierobežojumus, alternatīvas (arī neveikt procedūru), cenu un iespējamos riskus izrunājam pirms procedūras un fiksējam vizītes pielikumā. Rezultāts un panesamība katram cilvēkam var atšķirties; konkrēts rezultāts netiek garantēts.</p>
 <h2>2. Informācija par veselību</h2><p>Sniedzu man zināmo būtisko informāciju par veselību, alerģijām, medikamentiem, grūtniecību / zīdīšanu, sauļošanos, iepriekšējām procedūrām un reakcijām. Neskaidras piemērotības gadījumā procedūru atliek vai iesaka papildu medicīnisku izvērtējumu.</p>
 <h2>3. Brīva izvēle</h2><p>Varu uzdot jautājumus, atteikties no ieteiktās metodes un lūgt procedūru pārtraukt. Konkrētās vizītes procedūru pārrunājam atsevišķi un piekrišanu tai fiksējam vizītes pielikumā. Īpašie riski un norādījumi ir atkarīgi no konkrētās metodes, preparāta un ierīces instrukcijas.</p>
 <h2>4. Privātums</h2><p>Klienta karte tiek veidota konsultācijas, drošas procedūru plānošanas, norises un pēcaprūpes dokumentēšanai. Piekrišana procedūrai nav automātiska piekrišana fotogrāfiju publicēšanai vai reklāmai. Šādiem nolūkiem vajadzīga atsevišķa, brīva izvēle.</p>
 <p class="check">Fotogrāfiju izmantošana reklāmā: ${c?.imageConsent === "yes" ? "□ Piekrītu" : c?.imageConsent === "no" ? "□ Nepiekrītu" : "□ Piekrītu &nbsp; □ Nepiekrītu"}</p>
 <p class="check">□ Informācija izskaidrota saprotami, saņēmu atbildes un dokumenta kopiju vai iespēju to saņemt.</p>
 <div class="box"><b>SIA “VR SKINSTINCT”</b><br>Reģistrācijas Nr. 40203790715 · PVN Nr. LV40203790715<br>Juridiskā adrese: “Ceriņi”, Salas pagasts, Jēkabpils novads, LV-5214<br>Banka: Swedbank AS · SWIFT/BIC HABALV22 · IBAN LV73HABA0551066773503</div>${sign()}${foot}</section>`);
    sheets.push(
      `<section class="sheet">${head("Pirmreizējā veselības anamnēze", "2")}<p class="muted">Atzīmē atbildi un precizē detaļas. Tukšs lauks nenozīmē “Nē”. Norādi tikai procedūru drošībai būtisko informāciju.</p><table class="health"><thead><tr><th>Jautājums</th><th>Atbilde</th><th>Detaļas, datums, reakcija</th></tr></thead><tbody>${healthQuestions.map(([key, title]) => `<tr><td>${esc(title)}</td><td>□ Jā &nbsp; □ Nē<br>□ Neattiecas<br>□ Nav noskaidrots</td><td>${c?.health[key]?.details ? esc(c.health[key].details) : "&nbsp;<br>&nbsp;"}</td></tr>`).join("")}</tbody></table>${line("Cita būtiska informācija", c?.notes, "tall")}<p class="muted">Piemērotību izvērtē speciālists saskaņā ar metodes / preparāta instrukciju un savu kompetenci.</p>${visitSignature()}${foot}</section>`,
    );
    sheets.push(`<section class="sheet">${head("Ādas un mājas kopšanas karte", "3")}${line("Sūdzības, vēlmes un mērķi", c?.concerns, "tall")}${line("Ādas stāvoklis un jutīgums", c?.skinAssessment, "tall")}${line("Rīta kopšana un SPF", c?.homeMorning, "tall")}${line("Vakara kopšana un aktīvās vielas", c?.homeEvening, "tall")}${line("Papildu kopšana un reakcijas", c?.homeOther, "tall")}
 <h2>Nepilngadīgs klients / pacients</h2>${line("Likumiskais pārstāvis, kontaktinformācija, pārstāvības pamats", c?.guardian, "tall")}${foot}</section>`);
  }
  {
    sheets.push(`<section class="sheet">${head("Vienošanās pielikums: informācija par metodēm un iespējamiem riskiem", "Pielikums")}<p class="muted">Šī lapa palīdz sarunai; pirms procedūras atzīmē tikai plānotās metodes. Tā nav visu kontrindikāciju vai visu iespējamo komplikāciju pilns saraksts. Konkrētā preparāta / ierīces aktuālajai instrukcijai ir noteicoša nozīme.</p>
 <table><thead><tr><th>Atzīmē izvēlēto metodi un mērķi</th><th>Kas jāizvērtē / kad atliek</th><th>Iespējamās reakcijas un riski</th></tr></thead><tbody>
 <tr><td>□ Sejas kopšana, kosmētika, maskas<br>Komforts, attīrīšana, mitrināšana atbilstoši ādas stāvoklim.</td><td>Alerģija sastāvdaļām, aktīva infekcija, brūces, izteikts kairinājums; iepriekšējās reakcijas.</td><td>Pārejošs apsārtums, kņudēšana, sausums vai jutīgums; kontaktreakcija / alerģija.</td></tr>
 <tr><td>□ HydroDiamond / dermabrāzija<br>□ Ultraskaņas lāpstiņa<br>Ādas virsmas attīrīšana / eksfoliācija.</td><td>Ādas bojājumi, infekcija, aktīvs iekaisums, izteikts jutīgums, nesena intensīva procedūra vai sauļošanās; lietotie medikamenti. Izvērtē pēc ierīces instrukcijas.</td><td>Apsārtums, jutīgums vai pārmērīgs kairinājums.</td></tr>
 <tr><td>□ Cita aparātmetode: __________<br>Mērķis / ierīce: ______________</td><td>Konkrēti jāizvērtē grūtniecība, implanti / elektrokardiostimulators un citi ierīces ierobežojumi. Nedrīkst attiecināt vienas ierīces noteikumus uz visām metodēm.</td><td>Siltuma diskomforts termiskas iedarbības gadījumā, apsārtums, tūska, nepanesamība.</td></tr>
 <tr><td>□ Manuālā sejas / ķermeņa masāža<br>□ Limfodrenāža<br>Relaksācija un individuāli noteikts kopšanas mērķis.</td><td>Akūta infekcija / drudzis, aizdomas par trombozi, brūces; limfodrenāžai arī dekompensēta sirds vai nieru slimība un neizskaidrota tūska prasa medicīnisku izvērtējumu.</td><td>Pārejošs jutīgums, muskuļu diskomforts, alerģiska reakcija uz masāžas līdzekli, īslaicīgs reibonis.</td></tr>
 <tr><td>□ Mezoterapija<br>□ Biorevitalizācija<br>Preparāts un mērķis jānorāda vizītes pielikumā.</td><td>Jāizvērtē konkrētā preparāta instrukcija, vecums, grūtniecība / zīdīšana, alerģijas, infekcija / herpes, asinsreces un dzīšanas traucējumi, medikamenti un iepriekšējās injekcijas. Veic tikai atbilstošas kompetences speciālists.</td><td>Sāpes, punktveida asiņošana, apsārtums, tūska, zilumi, papulas / mezgliņi, nieze; infekcija, herpes aktivizācija, aizkavēta iekaisuma vai alerģiska reakcija, pigmentācijas izmaiņas, rēta. Pigmentācijas izmaiņu risku var palielināt pēckopšanas un saules aizsardzības norādījumu neievērošana.</td></tr>
 <tr><td>□ Ādas aparātdiagnostika<br>Stāvokļa fiksēšana un salīdzināšana.</td><td>Konkrētās ierīces lietošanas noteikumi, diskomforts, gaismas jutīgums, ja attiecināms; datu un attēlu apstrāde.</td><td>Iespējams īslaicīgs diskomforts. Rādītāji neaizstāj dermatologa diagnozi; nozīmi izvērtē kopā ar speciālistu.</td></tr>
 </tbody></table><p class="warning">SKINSTINCT injekciju procedūras paredzētas tikai pilngadīgām personām. Tām vajadzīga individuāla piemērotības izvērtēšana un konkrētā preparāta aktuālajai instrukcijai atbilstošs plāns. Vecāka piekrišana neatceļ preparāta vai ierīces vecuma ierobežojumus.</p>${line("Papildu riski un individuāli būtiskie apstākļi", "", "tall")}${line("Pārrunāts ar klientu: datums, speciālists")}${visitSignature()}${foot}</section>`);
  }
  {
    sheets.push(`<section class="sheet">${head("Konkrētās vizītes plāns un piekrišana", "5")}${visitIdentity()}<div class="grid">${line("Vizītes datums", v?.date)}${line("Laiks")}${line("Procedūra", v?.service)}${line("Zona", v?.area)}</div>${line("Indikācija / individuālais mērķis", v?.assessment, "tall")}${line("Preparāts, ierīce, paredzētie soļi", v?.protocol, "tall")}${line("Preparāta nosaukums, REF / partija, derīgums, daudzums", v?.products, "tall")}${line("Individuāli būtiskie riski / kontrindikāciju izvērtējums", "", "tall")}${line("Alternatīvas, arī procedūras neveikšana")}${line("Cena, EUR; atlaide un pamatojums", v?.price == null ? "" : v.price.toFixed(2) + " EUR; " + v.discountNotes)}
 <p class="check">□ Informēju par veselības, medikamentu, sauļošanās un citu procedūru izmaiņām kopš iepriekšējās vizītes.<br>□ Saprotami izskaidrots mērķis, norise, iespējamais ieguvums, būtiskie riski un alternatīvas; varēju uzdot jautājumus.<br>□ Cena un pēckopšana ir saskaņota. Zinu, kā sazināties nevēlamas reakcijas gadījumā.<br>□ Brīvi piekrītu tieši šajā lapā norādītajai procedūrai.<br>□ Atsakos no norādītās procedūras / metodes (precizēt): __________________________</p>
 <p class="muted">Atzīmē tikai patiesi izrunāto. Paraksta pirms procedūras. Piekrišana neatceļ speciālista pienākumu izvērtēt procedūras piemērotību un ievērot profesionālās kompetences robežas.</p>${visitSignature()}${line("Procedūras norise / reakcija un turpmākie norādījumi", v?.reaction, "tall")}${foot}</section>`);
  }
    sheets.push(`<section class="sheet">${head("Pēckopšanas norādījumi klientam", "6")}
 <h2>Saudzīga kopšana</h2><p>Lieto individuāli ieteiktu attīrīšanu un mitrināšanu. Neberzē ādu un nenoplēs lobīšanos vai kreveles. Atjauno aktīvos līdzekļus, pīlingus un kosmētiku pēc speciālista norādītā laika. Sargā ādu no tiešas saules; lieto piemērotu plaša spektra SPF 30 vai augstāku, ja ādas stāvoklis un saņemtās instrukcijas to pieļauj.</p>
 <h2>Pēc injekcijām</h2><p>Neaiztiec punkciju vietas ar netīrām rokām, nespied papulas un neveic pašmasāžu, ja tā nav īpaši norādīta. Kosmētikas, sporta, saunas, karstuma, baseina un citu procedūru atsākšanas laiku nosaka konkrētais preparāts un speciālista norādījumi. Nelieto zāles un nepārtrauc ārsta izrakstītu terapiju bez saskaņošanas.</p>
 <h2>Papildu norādījumi</h2><div class="blank"></div><div class="blank"></div><div class="blank"></div>
 <h2>Kad sazināties nekavējoties</h2><p>Par pieaugošām sāpēm, strauji pieaugošu tūsku, izteiktu karstumu / apsārtumu, strutām, drudzi vai citu negaidītu pasliktināšanos nekavējoties sazinies ar speciālistu vai ārstu. Pēc injekcijas neparasti stipras sāpes, ādas bālums vai tīklveida krāsas pārmaiņas prasa tūlītēju medicīnisku izvērtējumu — negaidi nākamo vizīti.</p>
 ${foot}</section>`);
  const sections:Record<ClinicalFormSection,number[]>={all:[0,1,3,0],base:[0,1,3,0],agreement:[0,0],anamnesis:[1],risks:[3],skin:[2],visit:[4], 'visit-plan':[4],aftercare:[5]};
  const indexes=sections[section];
  const selectedSheets=indexes.flatMap((index,position)=>{
    if(index!==0||position===0)return [sheets[index]];
    const copy=sheets[index].replace('class="sheet"','class="sheet client-copy"');
    return position%2===1?['<section class="sheet duplex-spacer" aria-hidden="true"><div style="height:1px"></div></section>',copy]:[copy];
  });
  return `<!doctype html><html lang="lv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>SKINSTINCT — klienta dokumenti</title><style>${clinicalFormStyles}</style></head><body>${selectedSheets.join("")}</body></html>`;
}

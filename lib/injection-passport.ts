import type { ClientCard } from './clinical-schema';

const escape = (value: string = '') => value.replace(/[&<>"']/g, character =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[character]!,
);
const field = (label: string, value = '') =>
  `<div class="passport-field"><span>${label}</span><div class="writing-line">${escape(value) || '&nbsp;'}</div></div>`;
const record = (number:number) => `<article class="passport-record" data-record="${number}">
  <div class="record-heading"><b>${number}. procedūra</b><div class="record-date">Datums <span></span></div></div>
  <div class="passport-row">${field('Procedūra')}${field('Apstrādātā zona')}</div>
  <div class="record-product"><b>Informācija par injicējamo preparātu</b><small>Nosaukums, ražotājs, partija / sērija (LOT), derīgums</small>
    <div class="product-contents"><div class="product-notes"><div class="writing-line">&nbsp;</div><div class="writing-line">&nbsp;</div><div class="writing-line">&nbsp;</div></div><div class="passport-sticker">Vieta uzlīmei</div></div>
  </div>
  <div class="passport-row record-signature">${field('Ievadītais daudzums (ml / vienības)')}${field('Speciālists / iestāde / paraksts')}</div>
</article>`;

export const injectionPassportStyles = `
@page{size:A4 landscape;margin:0}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#fff;color:#283125;font:8.5pt Arial,sans-serif;line-height:1.25}
.passport-sheet{display:grid;grid-template-columns:1fr 1fr;width:297mm;height:210mm;break-after:page;page-break-after:always;break-inside:avoid;page-break-inside:avoid}
.passport-sheet:last-child{break-after:auto;page-break-after:auto}
.passport-page{display:flex;flex-direction:column;gap:3mm;min-width:0;height:210mm;padding:10mm;background:white}
.passport-page+.passport-page{border-left:.25pt dashed #c9cdbf}
.passport-brand{font:12pt Georgia,serif;letter-spacing:2pt;border-bottom:.8pt solid #79816d;padding-bottom:2mm;margin-bottom:2mm}
.passport-brand span{float:right;font:7pt Arial,sans-serif;letter-spacing:0;padding-top:1mm}
h1{font:22pt Georgia,serif;line-height:1.1;margin:0 0 2mm;font-weight:400}
h2{font:15pt Georgia,serif;margin:0 0 2mm;font-weight:400}
p{margin:0}
.passport-field{min-width:0}
.passport-field>span{display:block;font-size:7.2pt;color:#48523e}
.writing-line{min-height:5mm;border-bottom:.4pt solid #aeb5a5;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.25}
.passport-row{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.passport-identity{grid-template-columns:2fr 1fr;margin-bottom:2mm}
.passport-note{font-size:7pt;color:#535d49;line-height:1.3}
.passport-records{display:flex;flex-direction:column;gap:3mm;flex:1;min-height:0}
.passport-record{display:flex;flex-direction:column;gap:1.5mm;flex:1;min-height:0;padding:2mm;border:.6pt solid #aeb5a5;border-radius:1.5mm;break-inside:avoid}
.record-heading{display:flex;align-items:baseline;gap:3mm;justify-content:space-between;font-size:8pt}
.record-date{display:flex;align-items:baseline;gap:2mm;width:60%;font-size:7.2pt}
.record-date span{flex:1;border-bottom:.4pt solid #aeb5a5;min-height:5mm}
.record-product{display:flex;flex-direction:column;gap:1mm;flex:1;min-height:0}
.record-product>b{font-size:7.5pt;font-weight:500}
.record-product>small{font-size:7pt;color:#535d49}
.product-contents{display:grid;grid-template-columns:1fr 1fr;align-items:start;gap:3mm;flex:1;padding-top:1mm}
.product-notes .writing-line{min-height:6mm}
.passport-sticker{border:.6pt dashed #9ca68f;min-height:21mm;padding:2mm;font-size:7pt;color:#535d49}
.record-signature{grid-template-columns:1fr 1.4fr}
.passport-footer{display:flex;justify-content:space-between;align-items:end;gap:3mm;border-top:.4pt solid #aeb5a5;padding-top:2mm;font-size:7pt;color:#535d49;line-height:1.3}
.passport-footer span{white-space:nowrap}
`;

export function renderInjectionPassport({client}: {client?: Pick<ClientCard,'name'|'birthDate'>} = {}) {
  const pages=Array.from({length:4},(_,index)=>{
    const number=index+1,first=index*2+1;
    const header=index===0
      ?`<div class="passport-brand">SKINSTINCT <span>8 procedūrām</span></div><h1>Injekciju pase</h1><div class="passport-row passport-identity">${field('Vārds, uzvārds',client?.name)}${field('Dzimšanas datums',client?.birthDate)}</div><p class="passport-note">Ņem līdzi arī pie cita speciālista. Ja dati salasāmi uz uzlīmes, tos atkārtoti neraksta.</p>`
      :`<div class="passport-brand">SKINSTINCT <span>INJEKCIJU PASE</span></div><h2>Procedūru ieraksti ${first} un ${first+1}</h2><p class="passport-note">Preparāta datus ieraksta vai ielīmē salasāmu uzlīmi.</p>`;
    return `<section class="passport-page" data-page="${number}"><header>${header}</header><div class="passport-records">${record(first)}${record(first+1)}</div><footer class="passport-footer"><div>Valērija Razujeva · +371 26054744<br>Pļaviņu iela 51, Jēkabpils · skinstinct.lv</div><span>${number} / 4</span></footer></section>`;
  });
  // One folded A4 sheet: outside [back, cover], inside [left, right].
  const spreads = [[4,1],[2,3]];
  const sheets=spreads.map((spread,index)=>`<div class="passport-sheet" data-side="${index+1}">${spread.map(number=>pages[number-1]).join('')}</div>`).join('');
  return `<!doctype html><html lang="lv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>SKINSTINCT Injekciju pase</title><style>${injectionPassportStyles}</style></head><body>${sheets}</body></html>`;
}

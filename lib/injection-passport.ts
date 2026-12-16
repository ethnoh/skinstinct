import type { ClientCard } from './clinical-schema';

const escape = (value: string = '') => value.replace(/[&<>"']/g, character =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[character]!,
);
const field = (label: string, value = '', lines = 1) =>
  `<div class="passport-field"><span>${label}</span><div class="writing-line">${escape(value) || '&nbsp;'}</div>${'<div class="writing-line">&nbsp;</div>'.repeat(lines - 1)}</div>`;
const heading = (title: string, subtitle: string) =>
  `<div class="passport-brand">SKINSTINCT <span>INJEKCIJU PASE</span></div><h2>${title}</h2><p class="passport-subtitle">${subtitle}</p>`;
const page = (number: number, content: string, extraClass = '') =>
  `<section class="passport-page ${extraClass}" data-page="${number}">${content}<div class="passport-page-number">${number}</div></section>`;

export const injectionPassportStyles = `
@page{size:A4 landscape;margin:0}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#fff;color:#283125;font:9pt Arial,sans-serif;line-height:1.3}
.passport-sheet{display:grid;grid-template-columns:1fr 1fr;width:297mm;height:210mm;break-after:page;page-break-after:always;break-inside:avoid;page-break-inside:avoid}
.passport-sheet:last-child{break-after:auto;page-break-after:auto}
.passport-page{position:relative;min-width:0;height:210mm;padding:12mm 12mm 14mm;background:white}
.passport-page+.passport-page{border-left:.25pt dashed #c9cdbf}
.passport-brand{font:12pt Georgia,serif;letter-spacing:2pt;border-bottom:.8pt solid #79816d;padding-bottom:3mm;margin-bottom:4mm}
.passport-brand span{float:right;font:6.5pt Arial,sans-serif;letter-spacing:.5pt;padding-top:1.5mm}
h1{font:30pt Georgia,serif;font-weight:400;line-height:1.15;margin:6mm 0}
h2{font:17pt Georgia,serif;font-weight:400;margin:0 0 2mm}
h3{font-size:9pt;margin:5mm 0 2mm}
p{margin:2mm 0}
.passport-subtitle{font-size:8pt;color:#59614f;margin:0 0 4mm}
.passport-field{margin:0 0 2mm;min-width:0;break-inside:avoid}
.passport-field>span{display:block;font-size:7.5pt;color:#535d49}
.writing-line{min-height:5.5mm;border-bottom:.4pt solid #aeb5a5;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.3}
.passport-row{display:grid;grid-template-columns:1fr 1fr;gap:5mm}
.passport-sticker{border:.6pt dashed #9ca68f;height:29mm;margin:3mm 0;padding:2mm;font-size:7.5pt;color:#535d49}
.passport-sticker small{display:block;font-size:6.5pt;margin-top:1mm}
.passport-page-number{position:absolute;bottom:7mm;left:12mm;right:12mm;text-align:center;font-size:7pt;color:#7a8270}
.passport-cover{display:flex;flex-direction:column;justify-content:space-between;padding-top:19mm;padding-bottom:20mm}
.passport-cover .cover-brand{font:19pt Georgia,serif;letter-spacing:4pt;border-top:1pt solid #68735b;padding-top:5mm}
.passport-cover .cover-caption{font-size:10pt;line-height:1.7;max-width:95mm}
.passport-cover .cover-footer{border-top:.5pt solid #aeb5a5;padding-top:4mm;font-size:8pt;line-height:1.7}
.passport-cover .passport-page-number{display:none}
.passport-guidance{font-size:8.5pt;line-height:1.5;margin:5mm 0}
.passport-guidance p{margin:3mm 0}
.passport-contact{font-size:9pt;line-height:1.7;border-top:.7pt solid #79816d;padding-top:4mm;margin-top:7mm}
`;

export function renderInjectionPassport({client}: {client?: Pick<ClientCard,'name'|'birthDate'|'phone'>} = {}) {
  const pages = [
    page(1, `<div class="cover-brand">SKINSTINCT</div><div><h1>Injekciju<br>pase</h1><p class="cover-caption">Tavu procedūru un izmantoto preparātu pieraksti.</p></div><div class="cover-footer">Ņem līdzi uz katru injekciju procedūru.<br>Parādi arī citam speciālistam pirms procedūras.<br><br>Pļaviņu iela 51, Jēkabpils<br>+371 26054744 · skinstinct.lv</div>`, 'passport-cover'),
    page(2, `${heading('Klienta informācija','Šī pase glabājas pie klienta.')}${field('Vārds, uzvārds',client?.name)}<div class="passport-row">${field('Dzimšanas datums',client?.birthDate)}${field('Tālrunis, ja vēlies norādīt',client?.phone)}</div><h3>Kā lietot pasi</h3><div class="passport-guidance"><p>Ņem pasi līdzi uz katru injekciju procedūru, arī dodoties pie cita speciālista.</p><p>Pēc procedūras lūdz speciālistam aizpildīt ierakstu un ielīmēt izmantotā preparāta uzlīmi. Ja vienā vizītē izmantoti vairāki preparāti vai dažādas partijas, katram veido atsevišķu ierakstu.</p><p>Pirms nākamās procedūras parādi iepriekšējos ierakstus un informē par novērotām reakcijām.</p><p>Glabā pasi drošā vietā. Pēckopšanas norādījumus saņem no procedūras veicēja.</p></div>${field('Būtiska informācija nākamajam speciālistam','',4)}`),
    ...Array.from({length:2},(_,index)=>page(index+3, `${heading(`Procedūras ieraksts ${index+1}`,'Aizpilda procedūras veicējs pēc katras procedūras.')}<div class="passport-row">${field('Procedūras datums')}${field('Procedūra')}</div>${field('Apstrādātā zona / puses')}${field('Preparāta nosaukums un koncentrācija')}${field('Ražotājs')}${field('Partijas / sērijas numurs (LOT / SN)')}<div class="passport-row">${field('Derīguma termiņš')}${field('Ievadītais daudzums (ml / vienības)')}</div>${field('REF / UDI, ja norādīts uz iepakojuma')}<div class="passport-sticker">Preparāta uzlīmei<small>Ielīmē uzlīmi tā, lai nosaukums un partijas numurs būtu salasāms.</small></div>${field('Papildu informācija, reakcijas / turpmākie norādījumi','',2)}${field('Speciālists, iestāde, adrese un tālrunis','',2)}${field('Speciālista paraksts / zīmogs')}`)),
  ];
  // One folded A4 sheet: outside [back, cover], inside [left, right].
  const spreads = [[4,1],[2,3]];
  const sheets=spreads.map((spread,index)=>`<div class="passport-sheet" data-side="${index+1}">${spread.map(number=>pages[number-1]).join('')}</div>`).join('');
  return `<!doctype html><html lang="lv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>SKINSTINCT Injekciju pase</title><style>${injectionPassportStyles}</style></head><body>${sheets}</body></html>`;
}

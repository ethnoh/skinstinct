import type {Lang} from '@/lib/types';
export function OpeningOffer({lang}:{lang:Lang}){
 const copy={
  lv:{label:'PIERAKSTS ATVĒRTS',subtitle:'−10 € no procedūras cenas visu decembri',detail:'Vizītēs 2026. gada 1.–31. decembrī. Atlaide attiecas uz cenrādī atzīmētajām procedūrām. No janvāra spēkā pamatcenas.'},
  en:{label:'BOOKING IS OPEN',subtitle:'−€10 off the treatment price throughout December',detail:'For visits from 1–31 December 2026. The discount applies to treatments marked in the price list. Standard prices apply from January.'},
  ru:{label:'ЗАПИСЬ ОТКРЫТА',subtitle:'−10 € от стоимости процедуры весь декабрь',detail:'При посещении 1–31 декабря 2026 года. Скидка действует на процедуры, отмеченные в прайс-листе. С января действуют базовые цены.'},
 }[lang];
 return <aside className="price-offer-notice" aria-label={copy.subtitle}><span className="opening-offer-amount" aria-hidden="true">−10 €</span><div><span className="opening-offer-label">{copy.label}</span><strong className="opening-offer-title">{copy.subtitle}</strong><p>{copy.detail}</p></div></aside>;
}

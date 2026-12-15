import Image from 'next/image';
import {Clock3} from 'lucide-react';
import type {Lang,Service} from '@/lib/types';
import {ChooseTreatment} from './price-list';
import {TreatmentPrice} from './treatment-price';
import {cataloguePriceDate} from '@/lib/opening-offer';
import {serviceDuration} from '@/lib/service-display';

const productImages:Record<string,string>={mesotherapy:'/images/injection-oxelle-product-v5.webp',biorevitalisation:'/images/injection-neauvia-product-v4.webp','plinest-polynucleotides':'/images/injection-plinest-product-v6.webp'};
const productDescriptions:Record<string,Record<Lang,string>>={
 mesotherapy:{lv:'OXELLE kastīte un flakoni',en:'OXELLE carton and vials',ru:'Упаковка и флаконы OXELLE'},
 biorevitalisation:{lv:'NEAUVIA Hydro Deluxe kastīte un sterila pilnšļirce',en:'NEAUVIA Hydro Deluxe carton and sterile pre-filled syringe',ru:'Упаковка и стерильный предварительно заполненный шприц NEAUVIA Hydro Deluxe'},
 'plinest-polynucleotides':{lv:'PLINEST kastīte un šļirce',en:'PLINEST carton and syringe',ru:'Упаковка и шприц PLINEST'},
};
function TreatmentDescription({description}:{description:string}) {
 return <>{description.split('\n\n').map((block,index)=>{
  const [heading,...lines]=block.split('\n');
  return lines.length>0&&lines.every(line=>line.startsWith('- '))
   ?<details className="injection-details" key={index}><summary>{heading}</summary><ul>{lines.map(line=><li key={line}>{line.slice(2)}</li>)}</ul></details>
   :<p key={index}>{block}</p>;
 })}</>;
}

export function InjectionTreatments({services,lang,today}:{services:Service[];lang:Lang;today:string}) {
 const entries=services.filter(service=>service.active&&service.group==='injections').sort((a,b)=>Number(b.id==='biorevitalisation')-Number(a.id==='biorevitalisation'));
 if(!entries.length)return null;
 return <section className="injection-treatments" aria-labelledby="injection-heading">
  <div className="home-price-heading"><h2 id="injection-heading">{{lv:'Injekciju procedūras',en:'Injectable treatments',ru:'Инъекционные процедуры'}[lang]}</h2></div>
  <div className="services-grid injection-services-grid">{entries.map(service=><article className="service-card" data-service-id={service.id} key={service.id}>
   {productImages[service.id]?<div className="injection-image-pair">
    <div className="service-image injection-treatment-image"><Image src={service.image} alt={service.title[lang]} fill sizes="(max-width:760px) 100vw, (max-width:1150px) 50vw, 25vw"/></div>
    <div className="service-image injection-product-preview injection-product-image"><Image src={productImages[service.id]} alt={productDescriptions[service.id]?.[lang]||service.title[lang]} fill sizes="(max-width:760px) 50vw, (max-width:1150px) 25vw, 12.5vw"/></div>
   </div>:<div className="service-image injection-treatment-image"><Image src={service.image} alt={service.title[lang]} fill sizes="(max-width:760px) 100vw, (max-width:1150px) 50vw, 25vw"/></div>}
   <div className="service-card-content"><h3>{service.title[lang]}</h3><TreatmentDescription description={service.description[lang]}/>
    <div className="service-meta"><span><Clock3 size={14}/>{serviceDuration(service,lang)}</span><strong><TreatmentPrice service={service} lang={lang} date={cataloguePriceDate(today)}/></strong></div>
    <ChooseTreatment service={service} lang={lang}/>
   </div>
  </article>)}</div>
 </section>;
}

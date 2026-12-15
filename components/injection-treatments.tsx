import Image from 'next/image';
import {Clock3} from 'lucide-react';
import type {Lang,Service} from '@/lib/types';
import {ChooseTreatment} from './price-list';
import {TreatmentPrice} from './treatment-price';
import {cataloguePriceDate} from '@/lib/opening-offer';
import {serviceDuration} from '@/lib/service-display';

const productImages:Record<string,string>={mesotherapy:'/images/injection-oxelle-v1.webp',biorevitalisation:'/images/injection-neauvia-product-v4.webp','plinest-polynucleotides':'/images/injection-plinest-v1.webp'};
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
  <div className="services-grid injection-services-grid">{entries.map(service=><article className={`service-card${service.id==='biorevitalisation'?' injection-paired-card':''}`} data-service-id={service.id} key={service.id}>
   {service.id==='biorevitalisation'?<div className="injection-image-pair">
    <div className="service-image injection-product-image"><Image src={service.image} alt={service.title[lang]} fill sizes="(max-width:760px) 100vw, 50vw"/></div>
    <div className="service-image injection-product-image"><Image src={productImages[service.id]} alt={`NEAUVIA Hydro Deluxe: ${{lv:'kastīte un šļirce',en:'carton and syringe',ru:'упаковка и шприц'}[lang]}`} fill sizes="(max-width:760px) 100vw, 50vw"/></div>
   </div>:<>
    <div className="service-image injection-product-image"><Image src={service.image} alt={service.title[lang]} fill sizes="(max-width:760px) 100vw, 50vw"/></div>
    {productImages[service.id]&&<div className="injection-product-preview"><Image src={productImages[service.id]} alt={service.title[lang]} width={144} height={96}/></div>}
   </>}
   <div className="service-card-content"><h3>{service.title[lang]}</h3><TreatmentDescription description={service.description[lang]}/>
    <div className="service-meta"><span><Clock3 size={14}/>{serviceDuration(service,lang)}</span><strong><TreatmentPrice service={service} lang={lang} date={cataloguePriceDate(today)}/></strong></div>
    <ChooseTreatment service={service} lang={lang}/>
   </div>
  </article>)}</div>
 </section>;
}

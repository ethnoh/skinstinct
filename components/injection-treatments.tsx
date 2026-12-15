import Image from 'next/image';
import {Clock3} from 'lucide-react';
import type {Lang,Service} from '@/lib/types';
import {ChooseTreatment} from './price-list';
import {TreatmentPrice} from './treatment-price';
import {cataloguePriceDate} from '@/lib/opening-offer';
import {serviceDuration} from '@/lib/service-display';

export function InjectionTreatments({services,lang,today}:{services:Service[];lang:Lang;today:string}) {
 const entries=services.filter(service=>service.active&&service.group==='injections');
 if(!entries.length)return null;
 return <section className="injection-treatments" aria-labelledby="injection-heading">
  <div className="home-price-heading"><h2 id="injection-heading">{{lv:'Injekciju procedūras',en:'Injectable treatments',ru:'Инъекционные процедуры'}[lang]}</h2></div>
  <div className="services-grid" style={{gridTemplateColumns:'repeat(auto-fit, minmax(min(100%, 260px), 1fr))'}}>{entries.map(service=><article className="service-card" key={service.id}>
   <div className="service-image injection-product-image"><Image src={service.image} alt={service.title[lang]} fill sizes="(max-width:760px) 100vw, 33vw"/></div>
   <div className="service-card-content"><h3>{service.title[lang]}</h3><p>{service.description[lang]}</p>
    <div className="service-meta"><span><Clock3 size={14}/>{serviceDuration(service,lang)}</span><strong><TreatmentPrice service={service} lang={lang} date={cataloguePriceDate(today)}/></strong></div>
    <ChooseTreatment service={service} lang={lang}/>
   </div>
  </article>)}</div>
 </section>;
}

import type {Service} from './types';

export const INJECTION_CHOICE_ID='injection-treatment';

// Derived booking choice only: the published catalogue and owner edits stay intact.
export function injectionChoice(services:Service[]):Service|null {
  const entries=services.filter(service=>service.id!==INJECTION_CHOICE_ID&&service.active&&service.bookable!==false&&service.group==='injections');
  if(!entries.length)return null;
  const prices=entries.flatMap(service=>service.price===null?[]:[service.price,service.priceMax??service.price]);
  return {
    ...entries[0],id:INJECTION_CHOICE_ID,
    title:{lv:'Injekciju procedūras',en:'Injectable treatments',ru:'Инъекционные процедуры'},
    description:{
      lv:'Ja vēl nezini, kuru injekciju procedūru izvēlēties, vari rezervēt vizīti bez konkrēta preparāta izvēles. Piemērotību un konkrēto preparātu izvērtēsim vizītes laikā. Cena atkarīga no izvēlētā preparāta. Procedūra pieejama pilngadīgām personām.',
      en:'If you are unsure which injectable treatment to choose, book a visit without choosing a product. We will assess suitability and discuss the product during your visit. The price depends on the selected product. Available to adults only.',
      ru:'Если Ты пока не знаешь, какую инъекционную процедуру выбрать, можно записаться без выбора конкретного препарата. Подходящий вариант и препарат обсудим на визите. Стоимость зависит от выбранного препарата. Процедура доступна совершеннолетним.',
    },
    duration:Math.max(...entries.map(service=>service.duration)),durationMin:null,
    price:entries.some(service=>service.price===null)?null:Math.min(...prices),
    priceMax:entries.some(service=>service.price===null)?null:Math.max(...prices),
    openingOfferEligible:entries.every(service=>service.openingOfferEligible!==false),
  };
}

export function withInjectionChoice(services:Service[]):Service[] {
  const choice=injectionChoice(services);
  return choice?[...services,choice]:services;
}

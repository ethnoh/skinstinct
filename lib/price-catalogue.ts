import type { Localized, Service } from "./types";
import {bookingPriceNotice} from './booking-communication';
const text = (lv: string, en: string, ru: string): Localized => ({ lv, en, ru });
export const priceGroups = {
  face: text("Sejas kopšanas procedūras", "Facial treatments", "Процедуры для лица"),
  diagnostics: text("Ādas diagnostika", "Skin diagnostics", "Диагностика кожи"),
  massage: text("Masāžas", "Massage", "Массаж"),
  injections: text("Injekciju procedūras", "Injectable treatments", "Инъекционные процедуры"),
  other: text("Citi pakalpojumi", "Other services", "Другие услуги"),
};

export const confirmedDurations = { diagnostics: 30, mesotherapy: 60, biorevitalisation: 60 };
export const priceBookingNotice = bookingPriceNotice;

function service(
  id: string,
  title: Localized,
  description: Localized,
  group: NonNullable<Service["group"]>,
  duration: number,
  price: number,
  image: string,
  extra: Partial<Service> = {},
): Service {
  return {
    id,
    title,
    description,
    category: priceGroups[group],
    group,
    duration,
    price,
    image,
    active: true,
    ...extra,
  };
}
export const priceCatalogue: Service[] = [
  service(
    "youth-facial",
    text("Jauniešu procedūra", "Youth facial", "Процедура для молодой кожи"),
    text(
      "Jauniešu ādai pielāgots kopšanas protokols jutīguma pazīmju mazināšanai un problemātiskas ādas nomierināšanai. Procedūrā iekļauta vismaz viena aparātmetode, ko izvēlas atbilstoši ādas stāvoklim.",
      "A skincare protocol tailored to teenage skin, designed to ease signs of sensitivity and soothe problem-prone skin. Includes at least one device-based method selected according to the skin’s condition.",
      "Протокол ухода, адаптированный для подростковой кожи, для уменьшения признаков чувствительности и успокоения проблемной кожи. Включает минимум одну аппаратную методику, подобранную с учётом состояния кожи.",
    ),
    "face",
    60,
    60,
    "/images/procedure-youth-dewy-v4.webp",
    { durationMin: 40 },
  ),
  service(
    "express-glow",
    text("Express Glow", "Express Glow", "Express Glow"),
    text(
      "Sejas kopšanas un mirdzuma procedūra ar vismaz vienu aparātmetodi.",
      "A facial for a fresh glow, including at least one device-based method.",
      "Процедура ухода и сияния с использованием минимум одной аппаратной методики.",
    ),
    "face",
    60,
    60,
    "/images/procedure-glow-hydrodiamond-v2.webp",
    { durationMin: 40 },
  ),
  service(
    "skinstinct-signature",
    text("SKINSTINCT Signature", "SKINSTINCT Signature", "SKINSTINCT Signature"),
    text(
      "Padziļināta ādas stāvokļa izvērtēšana un individualizēta procedūra ar divām aparātmetodēm.",
      "An in-depth skin assessment and an individual treatment with two device-based methods.",
      "Углублённая оценка состояния кожи и индивидуальная процедура с двумя аппаратными методиками.",
    ),
    "face",
    90,
    70,
    "/images/procedure-signature-v2.webp",
    { durationMin: 60 },
  ),
  service(
    "anti-age-longevity",
    text("Anti-Age Longevity", "Anti-Age Longevity", "Anti-Age Longevity"),
    text(
      "Daudzpakāpju sejas kopšana ar vismaz trim savstarpēji saderīgām aparātmetodēm.",
      "A multi-step facial combining at least three compatible device-based methods.",
      "Многоэтапный уход с использованием минимум трёх совместимых аппаратных методик.",
    ),
    "face",
    90,
    90,
    "/images/procedure-longevity-glow-v4.webp",
  ),
  service(
    "diagnostics",
    text(
      "Ādas diagnostika ar ZEMITS VERA FACE 3D PRO NG",
      "Skin diagnostics with ZEMITS VERA FACE 3D PRO NG",
      "Диагностика кожи ZEMITS VERA FACE 3D PRO NG",
    ),
    text(
      "Ādas analīze 3D formātā. Rezultātus iespējams nosūtīt uz Tavu e-pastu un parādīt savam speciālistam vai ārstam.",
      "A 3D skin analysis. Results can be sent to your email and shared with your specialist or doctor.",
      "Анализ кожи в 3D-формате. Результаты можно получить на электронную почту и показать своему специалисту или врачу.",
    ),
    "diagnostics",
    confirmedDurations.diagnostics,
    30,
    "/images/hero.webp",
    { bookable: false },
  ),
  service(
    "mesotherapy",
    text("Mezoterapija ar OXELLE", "Mesotherapy with OXELLE", "Мезотерапия OXELLE"),
    text(
      "OXELLE Jalor ir sterils injicējams biorevitalizācijas preparāts ādas atjaunošanai un toņa izlīdzināšanai. Procedūras īpašs uzsvars ir uz hiperpigmentācijas un nevienmērīga ādas toņa mazināšanu, vienlaikus atbalstot ādas mitrināšanu, tvirtumu un mirdzumu.\n\nGalvenās sastāvdaļas un iedarbība\n- Hialuronskābes fragmenti palīdz mitrināt ādu un atbalsta kolagēna un elastīna sintēzi.\n- Aminoskābes atbalsta ādas atjaunošanās procesus un struktūru.\n- C vitamīna atvasinājums un glutations ir antioksidanti, kas palīdz aizsargāt ādu pret oksidatīvo stresu un izlīdzināt nevienmērīgu ādas toni.\n\nProcedūra pieejama pilngadīgām personām. Piemērotību, zonas un procedūru kursu izvērtējam individuāli. Rezultāts un atjaunošanās laiks ir individuāls.",
      "OXELLE by Jalor is a sterile injectable biorevitalisation product for skin renewal and a more even tone. This treatment focuses particularly on reducing the appearance of hyperpigmentation and uneven skin tone while supporting hydration, firmness and radiance.\n\nKey ingredients and their action\n- Hyaluronic acid fragments help hydrate the skin and support collagen and elastin synthesis.\n- Amino acids support skin renewal processes and structure.\n- A vitamin C derivative and glutathione are antioxidants that help protect against oxidative stress and improve uneven skin tone.\n\nThis treatment is available to adults aged 18 and over. Suitability, areas and a treatment course are assessed individually. Results and recovery time vary.",
      "OXELLE Jalor является стерильным инъекционным препаратом для биоревитализации, обновления кожи и выравнивания её тона. Особый акцент процедуры направлен на уменьшение проявлений гиперпигментации и неровного тона, одновременно поддерживая увлажнённость, упругость и сияние кожи.\n\nОсновные компоненты и их действие\n- Фрагменты гиалуроновой кислоты помогают увлажнять кожу и поддерживают синтез коллагена и эластина.\n- Аминокислоты поддерживают процессы обновления и структуру кожи.\n- Производное витамина C и глутатион являются антиоксидантами, помогают защищать кожу от окислительного стресса и выравнивать её тон.\n\nПроцедура доступна совершеннолетним лицам. Показания, зоны и курс оцениваем индивидуально. Результат и время восстановления индивидуальны.",
    ),
    "injections",
    confirmedDurations.mesotherapy,
    140,
    "/images/injection-oxelle-client-v7.webp",
  ),
  service(
    "biorevitalisation",
    text(
      "Biorevitalizācija ar NEAUVIA Hydro Deluxe, 2,5 ml",
      "Biorevitalisation with NEAUVIA Hydro Deluxe, 2.5 ml",
      "Биоревитализация NEAUVIA Hydro Deluxe, 2,5 мл",
    ),
    text(
      "Injekciju procedūra ādas mitrināšanai un kvalitātes uzlabošanai. Preparāts satur hialuronskābi 18 mg/ml, kalcija hidroksiapatītu, glicīnu un L-prolīnu. Cenā iekļauti 2,5 ml preparāta. Piemērotību un apstrādes zonas izvērtējam individuāli. Procedūra pieejama pilngadīgām personām. Rezultāts un atjaunošanās laiks ir individuāls.",
      "An injectable treatment to improve skin hydration and quality. The product contains hyaluronic acid at 18 mg/ml, calcium hydroxyapatite, glycine and L-proline. The price includes 2.5 ml of product. Suitability and treatment areas are assessed individually. This treatment is available to adults aged 18 and over. Results and recovery time vary.",
      "Инъекционная процедура для увлажнения и улучшения качества кожи. Препарат содержит гиалуроновую кислоту 18 мг/мл, гидроксиапатит кальция, глицин и L-пролин. В стоимость входят 2,5 мл препарата. Показания и зоны обработки оцениваем индивидуально. Процедура доступна совершеннолетним лицам. Результат и время восстановления индивидуальны.",
    ),
    "injections",
    confirmedDurations.biorevitalisation,
    190,
    "/images/injection-neauvia-client-v4.webp",
  ),
  service(
    "plinest-polynucleotides",
    text("Polinukleotīdi PLINEST, 2 ml", "PLINEST polynucleotides, 2 ml", "Полинуклеотиды PLINEST, 2 мл"),
    text(
      "Injekciju procedūra ar augsti attīrītiem polinukleotīdiem ādas tvirtuma un elastības atbalstam. PLINEST satur 40 mg polinukleotīdu 2 ml sterilā šļircē. Cenā iekļauti 2 ml preparāta. Piemērotību, zonas un procedūru kursu izvērtējam individuāli. Procedūra pieejama pilngadīgām personām. Rezultāts un atjaunošanās laiks ir individuāls.",
      "An injectable treatment with highly purified polynucleotides to support skin firmness and elasticity. PLINEST contains 40 mg of polynucleotides in a sterile 2 ml syringe. The price includes 2 ml of product. Suitability, areas and a treatment course are assessed individually. This treatment is available to adults aged 18 and over. Results and recovery time vary.",
      "Инъекционная процедура с высокоочищенными полинуклеотидами для поддержки упругости и эластичности кожи. PLINEST содержит 40 мг полинуклеотидов в стерильном шприце объёмом 2 мл. В стоимость входят 2 мл препарата. Показания, зоны и курс процедур оцениваем индивидуально. Процедура доступна совершеннолетним лицам. Результат и время восстановления индивидуальны.",
    ),
    "injections",
    60,
    240,
    "/images/injection-plinest-client-v6.webp",
  ),
  service(
    "facial-modelling-massage",
    text(
      "Manuālā sejas modelējošā masāža",
      "Manual facial sculpting massage",
      "Мануальный моделирующий массаж лица",
    ),
    text("Manuāla sejas masāža.", "A manual facial massage.", "Мануальный массаж лица."),
    "massage",
    60,
    55,
    "/images/ritual.webp",
  ),
  service(
    "facial-lymphatic-massage",
    text(
      "Manuālā sejas limfodrenāža",
      "Manual facial lymphatic drainage",
      "Мануальный лимфодренаж лица",
    ),
    text(
      "Manuāla sejas limfodrenāžas masāža.",
      "A manual facial lymphatic drainage massage.",
      "Мануальный лимфодренажный массаж лица.",
    ),
    "massage",
    40,
    55,
    "/images/ritual.webp",
  ),
  service(
    "body-lymphatic-massage",
    text(
      "Manuālā ķermeņa limfodrenāža",
      "Manual body lymphatic drainage",
      "Мануальный лимфодренаж тела",
    ),
    text(
      "Manuāla ķermeņa limfodrenāžas masāža.",
      "A manual body lymphatic drainage massage.",
      "Мануальный лимфодренажный массаж тела.",
    ),
    "massage",
    60,
    55,
    "/images/ritual.webp",
  ),
  service(
    "back-body-massage",
    text("Muguras vai ķermeņa masāža", "Back or body massage", "Массаж спины или тела"),
    text(
      "Klasiskās masāžas, trigerpunktu un SPA masāžas elementi.",
      "Elements of classic, trigger-point and spa massage.",
      "Элементы классического, триггерного и SPA-массажа.",
    ),
    "massage",
    60,
    55,
    "/images/ritual.webp",
  ),
];

export const standaloneFacialServices: Service[] = [
  service(
    'milia-comedone-extraction',
    text('Mīliju un komedonu ekstrakcija','Milia and comedone extraction','Удаление милиумов и комедонов'),
    text(
      'Atsevišķu veidojumu manuāla izņemšana, piemēram, mīliju vai komedonu ekstrakcija. Cena 10–20 € atkarībā no veidojumu daudzuma un apstrādes apjoma. Cenā iekļauta tikai ekstrakcija, nevis pilna sejas kopšanas procedūra.',
      'Manual removal of individual skin formations, such as milia or comedones. The price is €10–20, depending on their number and the extent of the extraction. The price includes extraction only, not a full facial treatment.',
      'Ручное удаление отдельных образований, например милиумов или комедонов. Стоимость 10–20 € в зависимости от их количества и объёма работы. В стоимость входит только экстракция, а не полноценная уходовая процедура для лица.',
    ),
    'face',30,10,'/images/procedure-extraction-v1.webp',{priceMax:20,openingOfferEligible:false},
  ),
  service(
    'facial-waxing',
    text('Sejas zonu vaksācija','Facial waxing','Восковая депиляция зон лица'),
    text(
      'Nevēlamo matiņu noņemšana ar vasku nelielās sejas zonās: uzacu un starpuzacu zonā, virslūpā vai uz zoda. Vīriešiem arī deguna ārējā zonā vai ap bārdas kontūru. Apstrādājamās zonas saskaņojam individuāli. Ilgums 30–45 minūtes. Viena zona maksā 10 €, vairākas zonas 15 €. Sejas kopšanas procedūras ietvaros, iepriekš vienojoties, vaksācija ir iekļauta procedūras cenā. Pieejama arī kā atsevišķa procedūra.',
      'Waxing of small facial areas: eyebrows, between the eyebrows, upper lip or chin. For men, also the outer nose area or around the beard line. Treatment areas are agreed individually. Duration: 30–45 minutes. One area costs €10; multiple areas cost €15. By prior agreement, facial waxing is included in the price of a facial treatment. It can also be booked separately.',
      'Удаление воском нежелательных волосков в небольших зонах лица: брови, межбровье, верхняя губа или подбородок. Для мужчин также наружная зона носа или область вокруг контура бороды. Зоны обработки согласуем индивидуально. Продолжительность 30–45 минут. Одна зона стоит 10 €, несколько зон 15 €. По предварительной договорённости депиляция входит в стоимость уходовой процедуры для лица. Также доступна отдельно.',
    ),
    'face',45,10,'/images/procedure-waxing-v1.webp',{durationMin:30,priceMax:15,openingOfferEligible:false},
  ),
];
priceCatalogue.push(...standaloneFacialServices);

export const introductoryTreatment: Service = service(
  'introductory-treatment',
  text('Iepazīšanās procedūra', 'Introductory treatment', 'Ознакомительная процедура'),
  text(
    'Piemērota pirmajai vizītei, ja nezini, kuru no piedāvātajām procedūrām izvēlēties. Vizītes laikā izvērtēsim Tavas ādas vajadzības, veiksim diagnostiku un kopā izvēlēsimies un veiksim kādu no šeit aprakstītajām procedūrām. Cena būs atkarīga no izvēlētās procedūras atbilstoši cenrādim. Vizītes ilgums 60–90 minūtes; pierakstā rezervējam 90 minūtes.',
    'A suitable first visit if you are unsure which of the available treatments to choose. During your visit, we will assess your skin, carry out diagnostics, and choose and perform one of the treatments described here together. The price depends on the chosen treatment, as listed in the price list. The visit takes 60–90 minutes; we reserve 90 minutes when booking.',
    'Подходит для первого визита, если Ты не знаешь, какую из предлагаемых процедур выбрать. На встрече оценим потребности Твоей кожи, проведём диагностику и вместе выберем и выполним одну из описанных здесь процедур. Стоимость зависит от выбранной процедуры согласно прайс-листу. Визит длится 60–90 минут; при записи резервируем 90 минут.',
  ),
  'face', 90, 0, '/images/valerija-studio-care-v4.webp',
  {price:null,durationMin:60},
);
export const bookingCatalogue = [introductoryTreatment, ...priceCatalogue];

export function applyPriceRelease(saved: Service[]): Service[] {
  const current = bookingCatalogue.map((replacement) => {
    const old = saved.find((item) => item.id === replacement.id);
    return {
      ...old,
      ...replacement,
      image: old?.image.startsWith("/api/media/") ? old.image : replacement.image,
    };
  });
  return [
    ...current,
    ...saved
      .filter((old) => !bookingCatalogue.some((item) => item.id === old.id))
      .map((old) => ({ ...old, active: false })),
  ];
}

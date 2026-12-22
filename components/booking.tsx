"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  Leaf,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { api, basePath, dateLabel, errorMessage, localeCode, money } from "@/lib/client";
import { tr } from "@/lib/i18n";
import type { Booking, Lang, Service, SiteSettings } from "@/lib/types";
import { isPriceRange, serviceDuration, servicePrice } from "@/lib/service-display";
import { BOOKING_START, OFFER_END } from '@/lib/opening-offer';
import {OpeningOffer} from './opening-offer';
import {bookingFollowup,bookingAccess} from '@/lib/booking-communication';
import {PhoneText} from './phone-text';
import { TreatmentPrice } from './treatment-price';
import {injectionChoice,withInjectionChoice,INJECTION_CHOICE_ID} from '@/lib/injection-choice';

type Slots = { time: string; available: boolean }[];
export function BookingWidget({
  lang,
  services,
  settings,
  initialToday,
}: {
  lang: Lang;
  services: Service[];
  settings: SiteSettings;
  initialToday: string;
}) {
  const ru = lang === "ru";
  const active = withInjectionChoice(services).filter((s) => s.active && s.bookable !== false);
  const firstDate = initialToday < BOOKING_START ? BOOKING_START : initialToday;
  const [serviceId, setService] = useState(active[0]?.id || "");
  const [injectionsOpen, setInjectionsOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [started, setStarted] = useState(false);
  const [month, setMonth] = useState(firstDate.slice(0, 7));
  const [date, setDate] = useState("");
  const priceDate = date || `${month}-01`;
  const injections = active.filter((s) => s.group === 'injections' && s.id!==INJECTION_CHOICE_ID);
  const beforeInjections = active.filter((s) => s.group !== 'injections' && s.group !== 'massage');
  const massages = active.filter((s) => s.group === 'massage');
  const injectionRange = injectionChoice(services);
  const [time, setTime] = useState("");
  const [days, setDays] = useState<Record<string, number>>({});
  const [slots, setSlots] = useState<Slots>([]);
  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [whatsappReady,setWhatsappReady]=useState(false);
  const [whatsappOptIn,setWhatsappOptIn]=useState(false);
  useEffect(() => {
    document.documentElement.dataset.bookingActive = started ? "true" : "false";
    document.documentElement.dataset.bookingStep = String(step);
    return () => {
      delete document.documentElement.dataset.bookingActive;
      delete document.documentElement.dataset.bookingStep;
    };
  }, [started, step]);
  useEffect(() => {
    if (!started || window.innerWidth > 760) return;
    if (step === 1) {
      window.requestAnimationFrame(() =>
        document.querySelector(".booking-stage")?.scrollIntoView({
          behavior: "auto",
          block: "start",
        }),
      );
    }
    if (step === 2) {
      window.requestAnimationFrame(() =>
        document.getElementById("booking-calendar")?.scrollIntoView({
          behavior: "auto",
          block: "start",
        }),
      );
    }
    if (step === 3) {
      window.requestAnimationFrame(() =>
        document.querySelector(".booking-stage")?.scrollIntoView({
          behavior: "auto",
          block: "start",
        }),
      );
    }
  }, [started, step]);
  useEffect(() => {
    if (
      window.innerWidth <= 760 &&
      step === 2 &&
      date &&
      !slotsLoading
    ) {
      window.requestAnimationFrame(() =>
        document.querySelector(".time-picker")?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        }),
      );
    }
  }, [date, slotsLoading, step]);
  useEffect(()=>{let active=true;setWhatsappReady(false);setWhatsappOptIn(false);api<{whatsapp:Record<Lang,boolean>}>('/api/notifications/options').then(data=>{if(active)setWhatsappReady(data.whatsapp[lang])}).catch(()=>{});return()=>{active=false}},[lang]);
  const [result, setResult] = useState<{ booking: Booking; code: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const service = active.find((s) => s.id === serviceId);
  useEffect(() => {
    const choose = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (active.some((s) => s.id === id)) {
        setStarted(true);
        setService(id);
        setInjectionsOpen(active.some((s) => s.id === id && s.group === 'injections'));
        setStep(2);
        setDate("");
        setTime("");
        setResult(null);
      }
    };
    const open = () => {
      setStarted(true);
      setStep(1);
      setDate("");
      setTime("");
      setResult(null);
    };
    window.addEventListener("choose-service", choose);
    window.addEventListener("open-booking", open);
    const requested = new URLSearchParams(window.location.search).get("service");
    const shouldOpenCalendar = new URLSearchParams(window.location.search).get("openBooking") === "1";
    if (requested && active.some((item) => item.id === requested))
      choose(new CustomEvent("choose-service", { detail: requested }));
    else if (shouldOpenCalendar) open();
    return () => {
      window.removeEventListener("choose-service", choose);
      window.removeEventListener("open-booking", open);
    };
  }, [services]);
  useEffect(() => {
    if (!serviceId || !settings.bookingEnabled) return;
    const controller = new AbortController();
    setLoading(true);
    setError("");
    fetch(`/api/availability?month=${month}&service=${serviceId}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => setDays(data.days))
      .catch((e) => {
        if (e.name !== "AbortError") setError(errorMessage(e, lang));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [month, serviceId, settings.bookingEnabled, lang]);
  useEffect(() => {
    if (!date) return;
    const controller = new AbortController();
    setSlotsLoading(true);
    setTime("");
    fetch(`/api/availability?date=${date}&service=${serviceId}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => setSlots(data.slots))
      .catch((e) => {
        if (e.name !== "AbortError") setError(errorMessage(e, lang));
      })
      .finally(() => {
        if (!controller.signal.aborted) setSlotsLoading(false);
      });
    return () => controller.abort();
  }, [date, serviceId, lang]);
  function changeMonth(delta: number) {
    const current = new Date(`${month}-01T12:00:00Z`);
    current.setUTCMonth(current.getUTCMonth() + delta);
    setMonth(current.toISOString().slice(0, 7));
    setDate("");
    setTime("");
    setError("");
  }
  function renderServiceOption(s: Service) {
    return <button
      type="button"
      className={`service-option ${s.id === serviceId ? "selected" : ""}`}
      key={s.id}
      data-service-id={s.id}
      onClick={() => {
        setStarted(true);
        setService(s.id);
        setDate("");
        setTime("");
        setStep(2);
      }}
    >
      <span className="radio-mark">{s.id === serviceId && <span />}</span>
      <span className="service-option-copy">
        <strong>{s.title[lang]}</strong>
        <small>{serviceDuration(s, lang)}</small>
        {(s.id === 'introductory-treatment'||s.id===INJECTION_CHOICE_ID) && <small>{s.description[lang]}</small>}
      </span>
      <strong className="service-option-price">
        <TreatmentPrice service={s} lang={lang} date={priceDate} />
        {isPriceRange(s) && "*"}
      </strong>
    </button>;
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const data = await api<{ booking: Booking; code: string }>("/api/bookings", {
        name: form.get("name"),
        phone,
        email,
        consent: form.get("consent") === "on",
        website: form.get("website"),
        serviceId,
        date,
        time,
        lang,
        whatsappOptIn:whatsappReady&&whatsappOptIn,
      });
      setResult(data);
    } catch (e) {
      setError(errorMessage(e, lang));
      if (e instanceof Error && e.message === "SLOT_UNAVAILABLE") {
        setStep(2);
        setTime("");
        setDate("");
        setDays({});
        try {
          const d = await api<{ days: Record<string, number> }>(
            `/api/availability?month=${month}&service=${serviceId}`,
          );
          setDays(d.days);
        } catch {}
      }
    } finally {
      setSending(false);
    }
  }
  if (!settings.bookingEnabled || !active.length)
    return (
      <div className="booking-paused">
        <Leaf size={32} />
        <h3>{tr(lang, "Drīz tiksimies", "Скоро увидимся")}</h3>
        <p><PhoneText text={settings.bookingNotice[lang]} phone={settings.phone}/></p>
        <a className="button" href={settings.instagram} target="_blank" rel="noopener noreferrer">
          Instagram
          <ArrowRight size={18} />
        </a>
      </div>
    );
  if (result)
    return (
      <div className="booking-success" role="status">
        <span className="success-icon">
          <CalendarCheck size={35} />
        </span>
        <span className="eyebrow">
          {{lv:'VIZĪTE APSTIPRINĀTA',en:'APPOINTMENT CONFIRMED',ru:'ВИЗИТ ПОДТВЕРЖДЁН'}[lang]}
        </span>
        <h3>{tr(lang, "Laiks sev\njau ieplānots.", "Время для себя\nуже в планах.")}</h3>
        <p>
          <PhoneText text={bookingFollowup[lang]} phone={settings.phone}/>
        </p>
        <div className="success-details">
          <strong>{result.booking.service_title}</strong>
          {service && (
            <strong className="booking-confirmed-price">{servicePrice({price:result.booking.quoted_price_min ?? null,priceMax:result.booking.quoted_price_max},lang)}</strong>
          )}
          <span>
            {dateLabel(date, lang)} · {time} · Europe/Riga
          </span>
          <span>{[settings.address, settings.city].filter(Boolean).join(", ")}</span>
        </div>
        <div className="booking-code">
          <span>
            {{lv:'Saglabā savu pieraksta kodu:',en:'Save your booking code:',ru:'Сохрани свой код записи:'}[lang]}
          </span>
          <button
            type="button"
            aria-label={{lv:'Nokopēt pieraksta kodu',en:'Copy booking code',ru:'Скопировать код записи'}[lang]}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(result.code);
                setCopied(true);
              } catch {
                setError(tr(lang, "Iezīmē un nokopē kodu.", "Выдели код и скопируй его вручную."));
              }
            }}
          >
            <code>{result.code}</code>
            {copied ? <Check size={17} /> : <Copy size={17} />}
          </button>
        </div>
        <p className="small muted">
          {bookingAccess[lang]}
        </p>
        {Boolean(result.booking.whatsapp_opt_in)&&<p className="booking-whatsapp-status">{{lv:'WhatsApp apstiprinājuma ziņa ir pieteikta nosūtīšanai. Ja līdz vizītei ir vairāk nekā 24 stundas, atgādinājumu saņemsi arī 1 dienu pirms vizītes.',en:'Your WhatsApp confirmation is queued for sending. If your visit is more than 24 hours away, you will also receive a reminder 1 day before it.',ru:'Подтверждение в WhatsApp поставлено в очередь на отправку. Если до визита больше 24 часов, напоминание придёт также за 1 день до него.'}[lang]}</p>}
        <div className="success-actions">
          <Link className="button" href={`${basePath(lang)}/account`}>
            {tr(lang, "Mani pieraksti", "Мои записи")}
            <ArrowRight size={18} />
          </Link>
        </div>
        {error && <p className="form-error">{error}</p>}
      </div>
    );
  const firstWeekday = (new Date(`${month}-01T12:00:00Z`).getUTCDay() + 6) % 7;
  const daysCount = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate();
  const maxMonth = new Date(`${initialToday}T12:00:00Z`);
  maxMonth.setUTCDate(maxMonth.getUTCDate() + 90);
  return (
    <div className="booking-widget">
      <div className="booking-progress">
        {[
          tr(lang, "Pakalpojums", "Услуга"),
          tr(lang, "Datums un laiks", "Дата и время"),
          tr(lang, "Tavi dati", "Твои данные"),
        ].map((title, i) => (
          <button
            key={title}
            disabled={i + 1 > step}
            onClick={() => {
              setStep(i + 1);
              setError("");
            }}
            className={i + 1 === step ? "current" : i + 1 < step ? "complete" : ""}
          >
            <span>{i + 1 < step ? <Check size={14} /> : String(i + 1).padStart(2, "0")}</span>
            {title}
          </button>
        ))}
      </div>
      <div
        className="booking-stage"
        id={step === 1 ? "booking-service" : step === 2 ? "booking-calendar" : "booking-details"}
        key={step}
      >
        {step === 1 && (
          <>
            <div className="stage-heading">
              <span className="eyebrow">
                01 / {tr(lang, "TAVS PIRMAIS SOLIS", "ТВОЙ ПЕРВЫЙ ШАГ")}
              </span>
              <h3>{tr(lang, "Ar ko sāksim?", "С чего начнём?")}</h3>
              <p>
                {
                  {
                    lv: "Izvēlies procedūru — tās cenu un ilgumu redzēsi pirms laika izvēles.",
                    en: "Choose a treatment — you can see its price and duration before selecting a time.",
                    ru: "Выбери процедуру — её стоимость и длительность видны до выбора времени.",
                  }[lang]
                }
              </p>
            </div>
            <div className="service-options">
              {beforeInjections.map(renderServiceOption)}
              {injectionRange && <div className="booking-injections">
                <button
                  type="button"
                  className={`service-option ${serviceId===INJECTION_CHOICE_ID ? 'selected' : ''}`}
                  data-service-group="injections"
                  data-service-id={INJECTION_CHOICE_ID}
                  onClick={() => {setStarted(true);setService(INJECTION_CHOICE_ID);setDate('');setTime('');setStep(2)}}
                >
                  <span className="radio-mark">{serviceId===INJECTION_CHOICE_ID && <span />}</span>
                  <span className="service-option-copy">
                    <strong>{{lv:'Injekciju procedūras',en:'Injectable treatments',ru:'Инъекционные процедуры'}[lang]}</strong>
                    <small>{serviceDuration(injectionRange,lang)}</small>
                    <small>{{lv:'Preparātu izvēlēsimies vizītes laikā',en:'Choose the product during your visit',ru:'Препарат выберем на визите'}[lang]}</small>
                  </span>
                  <strong className="service-option-price"><TreatmentPrice service={injectionRange} lang={lang} date={priceDate}/></strong>
                  <ChevronRight size={18}/>
                </button>
                <button type="button" className="text-button injection-options-toggle" aria-expanded={injectionsOpen} aria-controls="booking-injection-options" onClick={()=>setInjectionsOpen(!injectionsOpen)}>
                  {{lv:'Vai izvēlies konkrētu preparātu',en:'Or choose a specific product',ru:'Или выбери конкретный препарат'}[lang]}
                  {injectionsOpen?<ChevronLeft size={16}/>:<ChevronRight size={16}/>}
                </button>
                <div id="booking-injection-options" className="booking-injection-options" hidden={!injectionsOpen}>
                  {injections.map(renderServiceOption)}
                </div>
              </div>}
              {massages.map(renderServiceOption)}
            </div>
            <p className="booking-notice">
              <ShieldCheck size={18} />
              <span><PhoneText text={settings.bookingNotice[lang]} phone={settings.phone}/></span>
            </p>
          </>
        )}
        {step === 2 && (
          <>
            <div className="stage-heading">
              <span className="eyebrow">02 / {tr(lang, "LAIKS TEV", "ВРЕМЯ ДЛЯ ТЕБЯ")}</span>
              <h3>{tr(lang, "Atrodi savu mirkli.", "Найди свой момент.")}</h3>
              <p>
                {service?.title[lang]} · {service && serviceDuration(service, lang)} · Europe/Riga
              </p>
              {serviceId===INJECTION_CHOICE_ID && <p>{service?.description[lang]}</p>}
              {service && (
                <p className="selected-treatment-price">
                  <span>{{ lv: "Cena", en: "Price", ru: "Стоимость" }[lang]}</span>
                  <strong><TreatmentPrice service={service} lang={lang} date={priceDate} /></strong>
                  {isPriceRange(service) && (
                    <small>
                      {
                        {
                          lv: "Precīzu cenu saskaņosim pirms procedūras atbilstoši tās apjomam, izvēlētajām zonām un individuālajam plānam.",
                          en: "We will agree on the exact price before treatment, based on its extent, chosen areas and your individual plan.",
                          ru: "Точную стоимость согласуем до процедуры с учётом её объёма, выбранных зон и индивидуального плана.",
                        }[lang]
                      }
                    </small>
                  )}
                </p>
              )}
            </div>
            <div className="calendar-header">
              <button
                className="icon-button"
                onClick={() => changeMonth(-1)}
                disabled={month <= firstDate.slice(0, 7)}
                aria-label={tr(lang, "Iepriekšējais mēnesis", "Предыдущий месяц")}
              >
                <ChevronLeft size={20} />
              </button>
              <strong>
                {new Intl.DateTimeFormat(localeCode(lang), {
                  month: "long",
                  year: "numeric",
                }).format(new Date(`${month}-01T12:00:00Z`))}
              </strong>
              <button
                className="icon-button"
                onClick={() => changeMonth(1)}
                disabled={month >= maxMonth.toISOString().slice(0, 7)}
                aria-label={tr(lang, "Nākamais mēnesis", "Следующий месяц")}
              >
                <ChevronRight size={20} />
              </button>
            </div>
            <div
              className={`calendar-grid ${loading ? "is-loading" : ""}`}
              aria-label={tr(lang, "Datuma izvēle", "Выбор даты")}
              aria-busy={loading}
            >
              {(ru
                ? ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]
                : lang === "en"
                  ? ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]
                  : ["Pr", "Ot", "Tr", "Ce", "Pk", "Se", "Sv"]
              ).map((d) => (
                <span className="weekday" key={d}>
                  {d}
                </span>
              ))}
              {Array.from({ length: firstWeekday }, (_, i) => (
                <span key={`blank-${i}`} />
              ))}
              {Array.from({ length: daysCount }, (_, i) => {
                const key = `${month}-${String(i + 1).padStart(2, "0")}`;
                const available = days[key] > 0;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`calendar-day ${key === date ? "selected" : ""} ${available ? "available" : "unavailable"}`}
                    disabled={!available || loading}
                    aria-label={`${dateLabel(key, lang)}, ${available ? tr(lang, "ir brīvi laiki", "есть время") : tr(lang, "nav brīvu laiku", "нет свободного времени")}`}
                    aria-pressed={key === date}
                    onClick={() => {
                      setDate(key);
                      setError("");
                      window.requestAnimationFrame(() => {
                        window.requestAnimationFrame(() => {
                          document.querySelector(".time-picker")?.scrollIntoView({
                            behavior: "smooth",
                            block: "nearest",
                          });
                        });
                      });
                    }}
                  >
                    {i + 1}
                    <span aria-hidden />
                  </button>
                );
              })}
            </div>
            <div className="calendar-legend">
              <span>
                <i aria-hidden="true" />
                {tr(lang, "Ir brīvi laiki", "Есть свободное время")}
              </span>
              <span>
                <i aria-hidden="true" />
                {tr(lang, "Aizņemts / nav pieņemšanas", "Занято / нет приёма")}
              </span>
            </div>
            <p className="booking-time-help">
              <PhoneText text={{
                lv: 'Neatrodi sev ērtu laiku? Nosūti man SMS vai piezvani pa tālruni {phone}. Kopā mēģināsim piemeklēt Tev piemērotu vizītes laiku.',
                en: 'Cannot find a convenient time? Send me an SMS or call me on {phone}. We will try to find an appointment time that works for you.',
                ru: 'Не находишь удобного времени? Отправь мне SMS или позвони по телефону {phone}. Вместе постараемся подобрать подходящее для Тебя время визита.',
              }[lang]} phone={settings.phone}/>
            </p>
            {date && (
              <div className="time-picker">
                <strong>{dateLabel(date, lang)}</strong>
                {slotsLoading ? (
                  <p className="loading-line">
                    <LoaderCircle className="spin" size={17} />
                    {tr(lang, "Ielādējam laikus...", "Загружаем время...")}
                  </p>
                ) : (
                  <div className="time-slots">
                    {slots.length ? (
                      slots.map((s) => (
                        <button
                          className={s.time === time ? "selected" : ""}
                          key={s.time}
                          disabled={!s.available}
                          aria-pressed={time === s.time}
                          onClick={() => {
                            setTime(s.time);
                            setStep(3);
                            setError("");
                            window.requestAnimationFrame(() => {
                              document.getElementById("pieraksts")?.scrollIntoView({
                                behavior: "auto",
                                block: "start",
                              });
                            });
                          }}
                        >
                          {s.time}
                        </button>
                      ))
                    ) : (
                      <p>
                        {tr(
                          lang,
                          "Brīvu laiku vairs nav. Izvēlies citu datumu.",
                          "Свободного времени уже нет. Выбери другую дату.",
                        )}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
            <div className="stage-actions booking-calendar-actions">
              <button className="text-button" onClick={() => setStep(1)}>
                <ArrowLeft size={16} />
                {tr(lang, "Mainīt procedūru", "Изменить процедуру")}
              </button>
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <div className="stage-heading">
              <span className="eyebrow">03 / {tr(lang, "GANDRĪZ GATAVS", "ПОЧТИ ГОТОВО")}</span>
              <h3>{tr(lang, "Kā ar Tevi sazināties?", "Как с Тобой связаться?")}</h3>
            </div>
            <div className="booking-summary">
              <CalendarDays size={21} />
              <div>
                <strong>
                  {dateLabel(date, lang)} · {time}
                </strong>
                <span>
                  {service?.title[lang]} · {service && serviceDuration(service, lang)}
                </span>
                <strong className="summary-treatment-price">
                  {service ? <TreatmentPrice service={service} lang={lang} date={priceDate} /> : ""}
                </strong>
              </div>
            </div>
            <form onSubmit={submit} className="form">
              <label>
                {tr(lang, "Vārds, uzvārds", "Имя и фамилия")}
                <span aria-hidden> *</span>
                <input
                  name="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder={tr(lang, "Vārds un uzvārds", "Имя и фамилия")}
                />
              </label>
              <div className="form-row">
                <label>
                  {tr(lang, "Tālrunis", "Телефон")}
                  <input
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required={!email}
                    maxLength={30}
                    placeholder="+371"
                  />
                </label>
                <label>
                  {tr(lang, "E-pasts", "Эл. почта")}
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required={!phone}
                    maxLength={200}
                    placeholder="hello@example.com"
                  />
                </label>
              </div>
              <p className="field-hint">
                {tr(
                  lang,
                  "Norādi tālruni vai e-pastu. Vari norādīt abus.",
                  "Укажи телефон или почту. Можно оба.",
                )}
              </p>
              <label className="honeypot" aria-hidden>
                Website
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
              {whatsappReady&&<label className="checkbox-label booking-whatsapp-choice">
                <input type="checkbox" name="whatsappOptIn" checked={whatsappOptIn} onChange={event=>setWhatsappOptIn(event.target.checked)}/>
                <span>{{lv:'Piekrītu saņemt pieraksta apstiprinājumu, atgādinājumu un ar manu vizīti saistītus paziņojumus WhatsApp lietotnē.',en:'I agree to receive my appointment confirmation, reminder and notifications related to my visit via WhatsApp.',ru:'Даю согласие на получение подтверждения записи, напоминания и уведомлений, связанных с моим визитом, в WhatsApp.'}[lang]}</span>
              </label>}
              <label className="checkbox-label">
                <input type="checkbox" name="consent" required />
                <span>
                  {tr(lang, "Esmu iepazinies ar ", "Я ознакомился с ")}
                  <Link href={`${basePath(lang)}/privacy`} target="_blank">
                    {tr(lang, "privātuma politiku", "политикой конфиденциальности")}
                  </Link>
                  {tr(
                    lang,
                    " un lūdzu sazināties ar mani par pierakstu.",
                    " и прошу связаться со мной по поводу записи.",
                  )}
                </span>
              </label>
              <div className="stage-actions">
                <button className="text-button" type="button" onClick={() => setStep(2)}>
                  <ArrowLeft size={16} />
                  {tr(lang, "Atpakaļ", "Назад")}
                </button>
                <button className="button" type="submit" disabled={sending}>
                  {sending ? <LoaderCircle size={18} className="spin" /> : <Check size={18} />}{" "}
                  {sending
                    ? tr(lang, "Saglabājam...", "Сохраняем...")
                    : ({lv:"Apstiprināt pierakstu",en:"Confirm appointment",ru:"Подтвердить запись"}[lang])}
                </button>
              </div>
              {initialToday <= OFFER_END && (
                <div className="booking-offer-compact">
                  <OpeningOffer lang={lang} />
                </div>
              )}
              <p className="small muted">
                {tr(
                  lang,
                    "Bez tiešsaistes priekšapmaksas. Izvēlētais laiks tiek apstiprināts automātiski.",
                    "Без предоплаты онлайн. Выбранное время подтверждается автоматически.",
                )}
              </p>
            </form>
          </>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

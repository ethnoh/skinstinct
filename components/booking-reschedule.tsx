"use client";
import {useEffect,useRef,useState} from 'react';
import {api,dateLabel,errorMessage} from '@/lib/client';
import type {Booking} from '@/lib/types';

const clock=(minute:number)=>`${String(Math.floor(minute/60)).padStart(2,'0')}:${String(minute%60).padStart(2,'0')}`;
type Availability={date:string;booking:string;slots:{time:string;available:boolean}[]};

export function BookingReschedule({booking,minDate,maxDate,pending,saveError,onSave,onCancel}:{
  booking:Booking;minDate:string;maxDate:string;pending:boolean;saveError:string;
  onSave:(date:string,time:string)=>void;onCancel:()=>void;
}) {
  const [date,setDate]=useState(booking.date),[time,setTime]=useState(clock(booking.start_min));
  const [availability,setAvailability]=useState<Availability|null>(null),[error,setError]=useState('');
  const form=useRef<HTMLFormElement>(null);
  useEffect(()=>{form.current?.scrollIntoView({behavior:'smooth',block:'nearest'})},[]);
  useEffect(()=>{
    if(pending)return;
    let active=true;
    setAvailability(null);setError('');setTime(date===booking.date?clock(booking.start_min):'');
    if(date)api<Availability>(`/api/admin/availability?date=${encodeURIComponent(date)}&booking=${booking.id}`)
      .then(data=>{if(active)setAvailability(data)})
      .catch(cause=>{if(active)setError(errorMessage(cause,'lv'))});
    return()=>{active=false};
  },[date,booking.id,booking.date,booking.start_min,pending]);
  const ready=availability?.date===date&&availability.booking===booking.id;
  const slots=ready?availability.slots.filter(slot=>slot.available):[];
  return <form className="form admin-reschedule-form" ref={form} data-booking-id={booking.id}
    aria-labelledby={`reschedule-heading-${booking.id}`}
    onSubmit={event=>{event.preventDefault();if(!pending&&ready&&slots.some(slot=>slot.time===time))onSave(date,time)}}>
    <h3 id={`reschedule-heading-${booking.id}`}>Mainīt pieraksta datumu un laiku</h3>
    <p><strong>{booking.name}</strong><br/>{booking.service_title}<br/>Pašlaik: {dateLabel(booking.date,'lv')}, {clock(booking.start_min)} līdz {clock(booking.end_min)}</p>
    <div className="admin-reschedule-fields">
      <label>Jaunais datums<input name="date" type="date" min={minDate} max={maxDate} value={date} onChange={event=>setDate(event.target.value)} required disabled={pending}/></label>
      <label>Jaunais sākuma laiks (24 stundu formāts)
        <select name="time" value={time} onChange={event=>setTime(event.target.value)} required disabled={pending||!ready||!!error}>
          <option value="">{!ready?'Ielādē laikus…':slots.length?'Izvēlies brīvu laiku':'Nav brīvu laiku'}</option>
          {slots.map(slot=><option key={slot.time} value={slot.time}>{slot.time}</option>)}
        </select>
      </label>
    </div>
    <p className="admin-hint">Vari pārcelt arī ārpus darba laika vai slēgtā dienā. Jaunais laiks nedrīkst pārklāties ar citu pierakstu un starplaiku starp vizītēm. Procedūras ilgums ({booking.end_min-booking.start_min} min) un iepriekš saskaņotā cena saglabājas.</p>
    {(error||saveError)&&<p className="form-error" role="alert">{error||saveError}</p>}
    <div className="admin-reschedule-actions">
      <button className="button" disabled={pending||!ready||!slots.some(slot=>slot.time===time)}>Saglabāt jauno laiku</button>
      <button className="button button-outline" type="button" disabled={pending} onClick={onCancel}>Atcelt izmaiņas</button>
    </div>
  </form>;
}

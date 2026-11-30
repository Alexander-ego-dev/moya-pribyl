import {useState} from 'react';
import {analytics,days,money,monthLabel,totals} from './finance';
import type {Operation} from './models';

export default function WinterOverview({month,operations,target,onDay}:{month:string;operations:Operation[];target?:number;onDay:(date:string)=>void}){
 const [exportError,setExportError]=useState('');
 const daily=days(operations),sum=totals(operations),stats=analytics(operations);
 const [year,m]=month.split('-').map(Number),count=new Date(year,m,0).getDate(),offset=(new Date(year,m-1,1).getDay()+6)%7;
 const best=stats.best&&stats.best.profit>0?stats.best:undefined;
 const goalText=target?sum.profit>=target?'Цель достигнута':`До цели ${money(target-sum.profit)}`:'Цель не задана';
 async function saveImage(){
  setExportError('');
  try{
   const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;const ctx=canvas.getContext('2d');if(!ctx)throw Error();
   const gradient=ctx.createLinearGradient(0,0,1080,1350);gradient.addColorStop(0,'#30263f');gradient.addColorStop(1,'#101e31');ctx.fillStyle=gradient;ctx.fillRect(0,0,1080,1350);
   ctx.fillStyle='#b9def3';for(let i=0;i<35;i++){ctx.beginPath();ctx.arc((i*173+81)%1080,(i*97+21)%1350,2,0,Math.PI*2);ctx.fill();}
   function line(text:string,y:number,size:number,color='#f2f5fc'){
    ctx!.font=`600 ${size}px system-ui, sans-serif`;while(ctx!.measureText(text).width>920&&size>16){size-=2;ctx!.font=`600 ${size}px system-ui, sans-serif`;}ctx!.fillStyle=color;ctx!.fillText(text,80,y);
   }
   line('МОЯ ПРИБЫЛЬ',120,32,'#b9def3');line(monthLabel(month),235,62);line('Мой итог месяца',300,34,'#bdc6da');
   line(money(sum.profit),460,88);line('Чистая прибыль',520,30,'#bdc6da');
   line(`Доходы  ${money(sum.income)}`,670,42);line(`Расходы  ${money(sum.expense)}`,760,42);line(`Дней с доходом  ${stats.earningDays}`,850,42);
   line(best?`Лучший день: ${best.date.slice(8)}.${best.date.slice(5,7)}`:'Лучший прибыльный день — впереди',970,34,'#b9def3');
   if(best)line(money(best.profit),1030,48);
   line(goalText,1160,40);line('Ваш труд. Ваш результат.',1260,30,'#bdc6da');
   const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error()),'image/png'));
   const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`moya-pribyl-${month}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
  }catch{setExportError('Не удалось сохранить картинку. Попробуйте ещё раз.');}
 }
 return <>
  <section className="profit-calendar" aria-label="Календарь прибыли"><div className="row"><h2>Календарь прибыли</h2><span className="winter-label">По дням</span></div><p className="muted calendar-hint">Нажмите на день, чтобы открыть записи</p>
   <div className="calendar-grid">{['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=><span className="weekday" key={d}>{d}</span>)}
    {Array.from({length:offset},(_,i)=><span key={`blank-${i}`} aria-hidden="true"/>)}
    {Array.from({length:count},(_,i)=>{const date=`${month}-${String(i+1).padStart(2,'0')}`,day=daily.find(d=>d.date===date);return <button key={date} className={`calendar-day ${day?day.profit>0?'positive':day.profit<0?'negative':'balanced':'no-records'}`} aria-label={`${date}: ${day?`прибыль ${money(day.profit)}`:'нет записей'}`} onClick={()=>onDay(date)}><span>{i+1}</span><small>{day?`${day.profit>0?'+':''}${(Math.abs(day.profit)>=100000?(day.profit/100000).toLocaleString('ru-RU',{maximumFractionDigits:1})+'к':(day.profit/100).toLocaleString('ru-RU'))}`:'·'}</small></button>;})}
   </div><div className="calendar-legend"><span>● Прибыль</span><span>● Убыток</span><span>○ Нет записей</span></div>
  </section>
  <section className="month-story" aria-label="Итог месяца"><p className="eyebrow">ВАШ ФИНАНСОВЫЙ РИТМ</p><h2>Итог за {monthLabel(month)}</h2><strong className="story-profit">{money(sum.profit)}</strong><p className="muted">Чистая прибыль · {stats.earningDays} дн. с доходом</p><div className="story-details"><span>Доходы <b>{money(sum.income)}</b></span><span>Расходы <b>{money(sum.expense)}</b></span></div><p>{best?`Лучший день — ${best.date.slice(8)}.${best.date.slice(5,7)}: ${money(best.profit)}`:'Добавляйте записи, чтобы увидеть свой лучший прибыльный день.'}</p><p className="winter-label">{goalText}</p><button className="secondary full" onClick={()=>void saveImage()}>Сохранить итог картинкой</button><small className="muted">На картинке будут ваши суммы. Делитесь ей, только если хотите.</small>{exportError&&<p role="alert">{exportError}</p>}</section>
 </>;
}

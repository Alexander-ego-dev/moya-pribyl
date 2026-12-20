import {useId,useState} from 'react';
import {money,monthKey,monthLabel,moveMonth,totals} from './finance';
import type {Operation} from './models';

const localeMonth=new Intl.DateTimeFormat('ru-RU',{month:'short'});
const polar=(cx:number,cy:number,r:number,a:number)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)].map(v=>v.toFixed(4)).join(' ');
const donutColors=[['#edfaff','#bddcf4','#79a6c9'],['#bde6ff','#679dcc','#28527e'],['#8dbafd','#3d73cd','#1b3f82'],['#698ee6','#254aab','#152d71'],['#abc4e5','#5f7ca5','#3a4b67']];
const styleFor=(i:number)=>donutColors[i%donutColors.length];

export function IceCrystalChart({operations,month}:{operations:Operation[];month:string}){
 const scope=useId();
 const points=Array.from({length:5},(_,i)=>moveMonth(month,i-4)).filter(key=>/^\d{4}-\d{2}$/.test(key)&&key>='1900-01').map(key=>{
   const items=operations.filter(o=>monthKey(o.date)===key);
   return {key,hasRecords:items.length>0,profit:totals(items).profit};
 });
 const [chosen,setChosen]=useState(month);
 const active=points.find(p=>p.key===chosen)??points.at(-1)!;
 const positive=Math.max(0,...points.map(p=>p.profit));
 const negative=Math.min(0,...points.map(p=>p.profit));
 const span=positive-negative||1, height=126;
 const zero=14+height*(positive/span);
 const y=(value:number)=>14+height*((positive-value)/span);
 return <section className="frost-chart" aria-label="Ice Crystal Chart">
   <p className="eyebrow">ICE CRYSTAL CHART</p><h2>Прибыль по месяцам</h2>
   <div className="frost-chart-selection" aria-live="polite">
    <strong>{monthLabel(active.key)}</strong><span>{active.hasRecords?money(active.profit):'Нет записей'}</span>
   </div>
   <div className="frost-ice-grid" style={{gridTemplateColumns:`repeat(${points.length}, minmax(0, 1fr))`}}>
    {points.map(({key,profit,hasRecords},index)=>{
     const tip=y(profit),top=Math.min(tip,zero),bottom=Math.max(tip,zero),selected=active.key===key;
     const cap=Math.min(7,(bottom-top)*.34);
     const blue=profit>0&&profit===positive, low=profit<0;
     const colors=low?['#e1e9fa','#738aab','#4a607d']:blue?['#a9efff','#356cff','#153084']:['#e0f7ff','#8ebde8','#4278aa'];
     const id=`${scope}-${index}`;
     const short=localeMonth.format(new Date(`${key}-01T12:00:00`)).replace('.','');
     return <button key={key} type="button" className="frost-ice-button" aria-pressed={selected} aria-label={`${monthLabel(key)}: ${hasRecords?money(profit):'нет записей'}`} onClick={()=>setChosen(key)}>
       <svg viewBox="0 0 58 154" preserveAspectRatio="none" aria-hidden="true">
        <defs>
         <linearGradient id={id} x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor={colors[0]}/><stop offset=".47" stopColor={colors[1]}/><stop offset="1" stopColor={colors[2]}/></linearGradient>
         <clipPath id={`${id}-shape`}><path d={`M11,${top+cap} L20,${top} L38,${top} L47,${top+cap} V${bottom-cap} L39,${bottom} H19 L11,${bottom-cap} Z`}/></clipPath>
        </defs>
        <path d="M0 14H58M0 45.5H58M0 77H58M0 108.5H58M0 140H58" stroke="#304462" strokeWidth=".7"/>
        <path d={`M0 ${zero}H58`} stroke="#b3c9e8" strokeWidth="1.1"/>
        {profit!==0?<g clipPath={`url(#${id}-shape)`}>
          <rect x="10" y={top} width="38" height={bottom-top} fill={`url(#${id})`} stroke={selected?'#efffff':'#9ebee0'}/>
          <path d={`M10 ${top+cap}L26 ${top+cap*1.6}L39 ${top+cap}L47 ${top+cap/2}M26 ${top}V${bottom}M39 ${top}V${bottom}`} fill="none" stroke="#e9faff" opacity=".77"/>
          <path d={`M13 ${top+cap}L26 ${top+10}L20 ${bottom-2}L11 ${bottom-cap}Z`} fill="#efffff" opacity=".25"/>
          <path d={`M16 ${top+(bottom-top)*.66}L32 ${top+(bottom-top)*.48}L28 ${top+(bottom-top)*.28}L44 ${top+(bottom-top)*.18}`} stroke="#d4f4ff" strokeWidth=".85" fill="none" opacity=".8"/>
          {[.23,.52,.79].map((factor,i)=><circle key={factor} cx={20+i*8} cy={top+(bottom-top)*factor} r={i===1?1.6:1.15} fill="#eafbff" opacity=".78"/>)}
          <path d={`M10 ${top+cap} L20 ${top} H39 L47 ${top+cap} L36 ${top+cap*1.3} L26 ${top+cap*.9} L17 ${top+cap*1.4}Z`} fill={low?'#bacce4':'#f0fcff'}/>
        </g>:<circle cx="29" cy={zero} r={hasRecords?3:2} stroke="#b4cbe6" fill={hasRecords?'#bddfff':'#132542'}/>}
        {selected&&<path d={`M8 ${Math.min(149,zero+4)}Q29 ${Math.min(152,zero+11)} 50 ${Math.min(149,zero+4)}`} fill="none" stroke="#b2edff" strokeWidth="2"/>}
       </svg>
       <span>{short}</span>
     </button>;
    })}
   </div>
   <p className="muted frost-chart-caption">Выше линии — прибыль, ниже — убыток. Выберите месяц, чтобы увидеть сумму.</p>
 </section>;
}

export function PeppermintRing({expenses,total}:{expenses:{name:string;amount:number}[];total:number}){
 const id=useId();
 if(total<=0)return null;
 const sum=expenses.reduce((s,e)=>s+e.amount,0);
 const listed=[...expenses,...(sum<total?[{name:'Без категории',amount:total-sum}]:[])];
 const series=listed.length<=5?listed:[...listed.slice(0,4),{name:'Остальные категории',amount:listed.slice(4).reduce((s,e)=>s+e.amount,0)}];
 const segments=series.reduce<{name:string;amount:number;start:number;end:number}[]>((parts,e)=>{
  const start=parts.at(-1)?.end??-Math.PI/2;
  parts.push({...e,start,end:start+Math.PI*2*e.amount/total});return parts;
 },[]);
 const [point,setPoint]=useState<number|null>(null);
 const active=point==null?undefined:segments[point];
 return <div className="frost-ring"><p className="eyebrow">PEPPERMINT RING</p>
  <div className="frost-ring-graphic">
   <svg viewBox="0 0 252 252" aria-hidden="true">
    <defs>{segments.map((_,i)=>{const cs=styleFor(i);return <linearGradient key={i} id={`${id}-ring-${i}`} x2="0.7" y2="1"><stop stopColor={cs[0]}/><stop offset=".25" stopColor={cs[1]}/><stop offset=".65" stopColor={cs[2]}/><stop offset="1" stopColor={cs[1]}/></linearGradient>;})}
     <radialGradient id={`${id}-shine`}><stop offset=".48" stopColor="#061227" stopOpacity=".33"/><stop offset=".66" stopColor="#fff" stopOpacity=".27"/><stop offset=".74" stopColor="#fff" stopOpacity="0"/><stop offset=".91" stopColor="#061227" stopOpacity=".45"/><stop offset=".99" stopColor="#e9f7ff" stopOpacity=".26"/></radialGradient>
    </defs>
    {segments.map((s,i)=>{
      const whole=total===s.amount, angle=s.end-s.start, gap=whole?0:Math.min(.018,angle*.15);
      const a=s.start+gap,b=s.end-gap,d=b-a>Math.PI?1:0;
      const paint=`url(#${id}-ring-${i})`;
      const opacity=active && point!==i ? .44 : 1;
      return whole?<circle key={i} cx="126" cy="126" r="85" fill="none" stroke={paint} strokeWidth="43"/>:
      <path key={i} opacity={opacity} fill={paint} stroke="#bdd5fa" strokeWidth=".55" d={`M${polar(126,126,107,a)} A107 107 0 ${d} 1 ${polar(126,126,107,b)} L${polar(126,126,64,b-.08)} A64 64 0 ${d} 0 ${polar(126,126,64,a-.08)} Z`}/>;
    })}
    <circle cx="126" cy="126" r="107" fill={`url(#${id}-shine)`}/>
    <circle cx="126" cy="126" r="63" fill="#121e34" stroke="#b5cce9" strokeWidth=".55"/>
    <path d="M47 106A82 82 0 0 1 152 47" fill="none" stroke="#f0f8ff" strokeWidth="1.4" opacity=".72"/>
   </svg>
   <div className="frost-ring-value" aria-live="polite"><strong>{money(active?.amount??total)}</strong><small>{active?.name??'Всего расходов'}</small></div>
  </div>
  <div className="frost-ring-legend">{segments.map((s,i)=><button type="button" key={i} aria-pressed={point===i} onClick={()=>setPoint(point===i?null:i)}><i aria-hidden="true" style={{background:styleFor(i)[1]}}/><span>{s.name}</span><strong>{(s.amount/total*100).toLocaleString('ru-RU',{maximumFractionDigits:1})}%</strong></button>)}</div>
 </div>;
}

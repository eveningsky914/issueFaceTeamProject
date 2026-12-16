import React from 'react';
import {Compass, Frown, Meh, Smile} from 'lucide-react';
import {Flag} from './Flag';

const tones=[
  ['neg','부정','#ca5038',Frown],
  ['neu','중립','#647888',Meh],
  ['pos','긍정','#098064',Smile]
];

function describe(countries) {
  const [a,b]=countries;
  if (!a.dist.total || !b.dist.total) return '두 나라 모두 기사가 있어야 비율을 비교할 수 있어요.';
  const gaps=tones.map(([key,label])=>({label,value:a.dist[key+'Pct']-b.dist[key+'Pct']}));
  const largest=gaps.sort((x,y)=>Math.abs(y.value)-Math.abs(x.value))[0];
  if(!largest.value) {
    const [key,label]=tones.reduce((x,y)=>a.dist[x[0]]>=a.dist[y[0]]?x:y);
    return '두 나라의 감정 분포가 같아요. '+label+' 기사 비율은 모두 '+Number(a.dist[key+'Pct'].toFixed(1))+'%예요.';
  }
  const [high,low]=largest.value>0?[a,b]:[b,a];
  return largest.label+' 기사 비율은 '+high.name+' 쪽이 '+low.name+'보다 '+Number(Math.abs(largest.value).toFixed(1))+'%p 높아요.';
}

export default function ToneDistributionCompare({countries}) {
  return <section>
    <div className="is-title"><h3><span>01</span>기사의 표정은 어땠을까요?</h3>
      <div className="is-keys">{tones.map(([key,label,color,Icon])=>
        <span key={key}><Icon size={21} color={color}/>{label}</span>)}</div>
    </div>
    {countries.map(({code,name,dist,failure})=><div className="is-dist" key={code}>
      <b><Flag code={code}/>{name}</b>
      {dist.total ? <div className="is-track">{tones.map(([key,label,color])=>{
        const pct=Number(dist[key+'Pct'].toFixed(1));
        const text=label+' '+dist[key]+'건 · '+pct+'%';
        return dist[key]>0 ? <div key={key} tabIndex={0} aria-label={text} data-label={text}
          style={{width:dist[key+'Pct']+'%',background:color}}>{pct>=11?pct+'%':''}</div>:null;
      })}</div> : <p>{failure?'분석 실패':'기사 없음'}</p>}
      {!failure && <small>기사 {dist.total}건</small>}
    </div>)}
    <div className="is-tip"><Compass size={22}/>{countries.some(c=>c.failure)?'감정 분석에 성공한 기사만 표시합니다.':describe(countries)}</div>
  </section>;
}

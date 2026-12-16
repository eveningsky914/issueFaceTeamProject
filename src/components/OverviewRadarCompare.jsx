import React from 'react';
import {RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip} from 'recharts';
import {Flag} from './Flag';

export default function OverviewRadarCompare({countries}) {
  const [a,b]=countries;
  const max=Math.max(a.dist.total,b.dist.total,1);
  const complete=!!(a.dist.total && b.dist.total);
  const rows=[
    ['언론자유지수',c=>c.press?.score,'점',2],
    ['부정 비율',c=>c.dist.total?c.dist.negPct:null,'%',1],
    ['기사 수',c=>c.dist.total,'건',0],
    ['긍정 비율',c=>c.dist.total?c.dist.posPct:null,'%',1]
  ];
  const data=rows.map(([label,get,unit])=>{
    const value=c=>unit==='건'?Math.round(get(c)*100/max):Number((get(c)??50).toFixed(2));
    return {label:label.replace('언론자유지수','언론자유'),[a.name]:value(a),[b.name]:value(b)};
  });
  return <section>
    <div className="is-title"><h3><span>03</span>종합 지표 나침반</h3>
      <div className="is-keys">{countries.map(c=><span key={c.code}><span className="is-line" style={{borderColor:c.ink}}/>{c.name}</span>)}</div>
    </div>
    <div className="is-bottom">
      <div className="is-plot">
        {complete?<ResponsiveContainer width="100%" height={290}>
          <RadarChart data={data} outerRadius={100}>
            <PolarRadiusAxis domain={[0,100]} tick={false} axisLine={false}/>
            <PolarGrid stroke="#bcd5ce"/>
            <PolarAngleAxis dataKey="label" tick={{fontSize:14,fill:'#345952',fontWeight:650}} tickSize={17}/>
            {countries.map((c,i)=><Radar key={c.code} dataKey={c.name} isAnimationActive={false}
              stroke={c.ink} strokeWidth={3} strokeDasharray={i?'6 5':undefined}
              dot={{r:i?4:7,fill:c.ink,stroke:'white',strokeWidth:1}} fill={c.ink} fillOpacity={0.1}/>)}
            <Tooltip contentStyle={{borderRadius:12}}/>
          </RadarChart>
        </ResponsiveContainer>:<p>두 나라 모두 기사가 있어야 나침반을 그릴 수 있어요.</p>}
      </div>
      <div>
        <table aria-label="종합 지표 비교"><thead><tr><th>비교 항목</th>
          {countries.map(c=><th key={c.code}><Flag code={c.code}/>{c.name}</th>)}<th>차이</th>
        </tr></thead><tbody>
          {rows.map(([label,get,unit,digits])=>{
            const values=countries.map(c=>get(c)==null?null:Number(get(c).toFixed(digits)));
            const diff=Math.abs(values[0]-values[1]);
            return <tr key={label}><th scope="row">{label}</th>
              {values.map((v,i)=><td key={countries[i].code}>{v==null?'—':v+unit}</td>)}
              <td>{values.includes(null)?'—':diff?Number(diff.toFixed(digits))+(unit==='%'?'%p':unit):'같음'}</td>
            </tr>;
          })}
        </tbody></table>
        <small>나침반에서만 기사 수가 더 많은 쪽을 100으로 환산했어요.</small>
      </div>
    </div>
  </section>;
}

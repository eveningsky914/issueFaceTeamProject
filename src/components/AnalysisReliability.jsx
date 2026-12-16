import React from 'react';
import {getCharacterImage} from '../utils/characterImages';
import {Flag} from './Flag';

const target=10;
function Pass({country}) {
  const {code,name,dist:{total},press,light,ink}=country;
  const score=Math.round(100*Math.min(total/target,1)**0.7*((press?.score??50)/100)**0.3);
  const level=score>=85?'높음':score>=65?'보통':'낮음';
  return <div className="is-pass" style={{'--light':light,'--ink':ink}}>
    <div className="is-badge">
      <img className="portrait" alt="" src={getCharacterImage(code,0)}/>
      <b><Flag code={code}/>{name}</b>
      <span>{total?'신뢰도 '+level:'자료 부족'}</span>
    </div>
    <div className="is-stats">
      <div className="is-gauge" style={{'--arc':score+'%'}}><div><b>{total?score:'—'}</b><small>100점 만점</small></div></div>
      <div className="is-values">
        <div>언론자유지수 <b>{press?press.score.toFixed(2)+'점':'자료 없음'}</b></div>
        <small>{press?'180개국 중 '+press.rank+'위':'기본값 50점 적용'}</small>
        <div>수집 기사 <b>{total} / {target}건</b></div>
        <div className="is-steps" title={'목표 대비 '+Math.round(total/target*100)+'%'}>
          {Array.from({length:target},(_,i)=><span key={i} style={{background:i<total?ink:'#fff9'}}/>)}
        </div>
      </div>
    </div>
    <p>{!total?'수집한 기사가 없어 신뢰도를 산정할 수 없어요.':total<target?
      '목표의 '+Math.round(total/target*100)+'%를 수집해 신뢰도가 낮게 보정됐어요.':
      '수집 목표를 채웠어요. 언론자유지수도 함께 반영했어요.'}</p>
  </div>;
}

export default function AnalysisReliability({countries}){
  return <section>
    <div className="is-title"><h3><span>02</span>국가별 분석 신뢰도</h3><small>기사 수와 언론자유지수를 반영한 자체 지표예요.</small></div>
    <div className="is-cards">{countries.map(c=>c.failure?<div key={c.code} className="failure-note">{c.name} · 분석 실패로 신뢰도를 계산할 수 없어요.</div>:<Pass key={c.code} country={c}/>)}</div>
    <details><summary>신뢰도는 어떻게 계산하나요?</summary>
      <p>기사 수를 목표 10건으로 나눈 값(최대 1)과 언론자유지수를 100으로 나눈 값을 사용해요. 기사의 사실 여부를 판정하는 점수는 아니에요.</p>
      <b>100 × 기사 수 비율<sup>0.7</sup> × 언론자유 점수 비율<sup>0.3</sup></b>
    </details>
  </section>;
}

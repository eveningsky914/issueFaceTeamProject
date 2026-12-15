import React, {useEffect, useRef, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {ArrowLeft, ArrowUpRight} from 'lucide-react';
import Header from '../components/Header';
import useNewsAnalysis from '../hooks/useNewsAnalysis';
import useAnalysisHistorySaver from '../hooks/useAnalysisHistorySaver';
import {COUNTRY_LABELS as names} from '../data/homeOptions';
import {getCharacterImage} from '../utils/characterImages';

function Score({value}) {
  const [score, setScore] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setScore(value);
      return;
    }
    const start = performance.now();
    let frame;
    function update(time) {
      const progress = Math.max(0, Math.min(1,(time - start) / 900));
      setScore(value * (1 - (1 - progress) ** 3));
      if (progress < 1) frame = requestAnimationFrame(update);
    }
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <b>{score > 0 ? '+' : ''}{score.toFixed(2)}</b>;
}

function comparison({country1, country2, country1Name, country2Name}) {
  if (!country1.hasData || !country2.hasData) return '두 나라의 논조를 비교하기에는 기사가 부족해요.';
  const difference = country1.tone - country2.tone;
  if (Math.abs(difference) < 0.01) return '두 나라의 논조 점수가 같아요.';
  const [higher, lower] = difference > 0 ? [country1Name, country2Name] : [country2Name, country1Name];
  return higher + ' 관련 기사의 논조 점수가 ' + lower + ' 관련 기사보다 ' + Math.abs(difference).toFixed(2) + '점 높아요.';
}

export default function Analysis(){
  const [params] = useSearchParams();
  const {result, loading, error, analyze} = useNewsAnalysis();
  const last = useRef();
  const country1 = params.get('country1');
  const country2 = params.get('country2');
  const topic = (params.get('keyword') || params.get('topic') || '').trim();
  const valid = [country1,country2].every(code => Object.keys(names).includes(code)) && topic.length > 0 && topic.length <= 80 && country1 !== country2;
  useEffect(()=>{
    if(!valid || last.current===params.toString()) return;
    last.current=params.toString();
    analyze({country1,country2, topic,topicId:params.get('topicId'),country1Name:names[country1],country2Name:names[country2]});
  },[params,valid,country1,country2,topic,analyze]);
  useAnalysisHistorySaver(result, loading);
  return <><Header/><main className="face-app briefing">
    <Link className="face-back" to={valid ? '/?'+params : '/'}><ArrowLeft size={17}/> 다시 비교하기</Link>
    {!valid ? '나라와 이슈를 다시 선택해 주세요.' : error || (!result ? '분석 중…' :
    <div className="face-result">
      <strong>뉴스 탐험 결과</strong><h1>{topic}</h1><div className="face-note">{comparison(result)}</div>
      <div className="face-grid">
        {[country1,country2].map((code,i)=>{
          const data=result['country'+(i+1)];
          const score=data.tone || 0;
          return <section key={code} className={'face-card '+(score<0?'cool':'warm')}>
            <div className="face-banner">
              <img src={getCharacterImage(code,score)} alt=""/>
              <div><h3>{names[code]}</h3><Link to={'/country/'+code}>국가 배경 보기 <ArrowUpRight size={16}/></Link>
              <h2>{data.sentiment || '자료 부족'}</h2>
              {data.hasData ? <Score value={score}/> : <b>—</b>}</div>
            </div>
            <article>
              <h2>보도 논조 <small>기사 {data.articleCount}건</small></h2>
              <div className="face-meter">{data.hasData && <span style={{left:(score+1)*50+'%'}}/>}</div>
              <div className="face-scale"><span>부정 −1</span><span>중립 0</span><span>긍정 +1</span></div>
              <details><summary>기사별 논조 보기</summary>
                {data.allArticles.map((a,j)=><p key={j}><b>{a.toneScore.toFixed(2)}</b>　{a.url?<a href={a.url}>{a.title}</a>:a.title}</p>)}
              </details>
            </article>
          </section>
        })}
      </div>

    </div>)}
  </main></>;
}

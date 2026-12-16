import React, {useEffect, useRef, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {ArrowLeft, ArrowUpRight, CircleAlert, RotateCw} from 'lucide-react';
import {Brief, Coverage, Flag, Metrics} from '../components/NewsReport';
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
  if (country1.failure || country2.failure) return "감정 점수가 없어 두 나라의 논조를 비교할 수 없어요.";
  if (!country1.hasData || !country2.hasData) return '두 나라의 논조를 비교하기에는 기사가 부족해요.';
  const difference = country1.tone - country2.tone;
  if (Math.abs(difference) < 0.01) return '두 나라의 논조 점수가 같아요.';
  const [higher, lower] = difference > 0 ? [country1Name, country2Name] : [country2Name, country1Name];
  return higher + ' 관련 기사의 논조 점수가 ' + lower + ' 관련 기사보다 ' + Math.abs(difference).toFixed(2) + '점 높아요.';
}

export default function Analysis(){
  const [params] = useSearchParams();
  const {result, loading, error, analyze, retry, retrying} = useNewsAnalysis();
  const last = useRef();
  const country1 = params.get('country1');
  const country2 = params.get('country2');
  const topic = (params.get('keyword') || params.get('topic') || '').trim();
  const valid = [country1,country2].every(code => Object.keys(names).includes(code)) && topic.length > 0 && country1 !== country2;
  useEffect(()=>{
    if(!valid || last.current===params.toString()) return;
    last.current=params.toString();
    analyze({country1,country2, topic,topicId:params.get('topicId'),country1Name:names[country1],country2Name:names[country2]});
  },[params,valid,country1,country2,topic,analyze]);
  useAnalysisHistorySaver(result, loading);
  return <><Header/><main className="face-app briefing">
    <Link className="face-back" to={valid ? '/?'+params : '/'}><ArrowLeft size={17}/> 다시 비교하기</Link>
    {!valid ? '나라와 이슈를 다시 선택해 주세요.' : (!result ? error || '분석 중…' :
    <div className="face-result">
      <Brief key={result.analyzedAt} result={result} comparison={comparison(result)}/>
      {error && <p role="alert">{error}</p>}
      <div className="face-grid">
        {[country1,country2].map((code,i)=>{
          const data=result['country'+(i+1)];
          const score=data.tone || 0;
          return <section key={code} className={'face-card '+(score<0?'cool':'warm')}>
            <div className="face-banner">
              {data.failure ? <div className="failed-portrait" role="status"><CircleAlert size={58} strokeWidth={1.5}/><strong>분석 실패</strong></div> : <img src={getCharacterImage(code,score)} alt=""/>}
              <div><h3><Flag code={code}/>{names[code]}</h3><Link to={'/country/'+code}>국가 배경 보기 <ArrowUpRight size={16}/></Link>
              {data.failure ? <div className="retry-analysis">
                {data.failure==='news' ? '기사를 수집하지 못했어요.' : <>기사 {data.articleCount}건을 수집했지만<br/>감정을 분석하지 못했어요.</>}
                <button disabled={Boolean(retrying)} onClick={()=>retry(code)}><RotateCw size={16}/>{retrying===code?'분석 중…':'다시 분석하기'}</button>
              </div> : <><h2>{data.sentiment || '자료 부족'}</h2>
              {data.hasData ? <Score value={score}/> : <b>—</b>}</>}</div>
            </div>
            <article>
              <h2>보도 논조 {data.failure!=='news' && <small>기사 {data.articleCount}건</small>}</h2>
              {data.failure ? <p className="failure-note">감정 점수가 없어 논조를 표시할 수 없어요.</p> : <><div className="face-meter">{data.hasData && <span style={{left:(score+1)*50+'%'}}/>}</div>
              <div className="face-scale"><span>부정 −1</span><span>중립 0</span><span>긍정 +1</span></div></>}
              {!data.failure && data.allArticles.some(a=>a.toneScore===null) && <p>분석에 성공한 기사 {data.allArticles.filter(a=>a.toneScore!==null).length}건만 점수에 반영했어요.</p>}
              <Coverage data={data}/>
            </article>
          </section>
        })}
      </div>

      <Metrics result={result}/>
    </div>)}
  </main></>;
}

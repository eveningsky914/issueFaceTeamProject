import React, {useEffect, useRef} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {ArrowLeft, ArrowUpRight} from 'lucide-react';
import Header from '../components/Header';
import useNewsAnalysis from '../hooks/useNewsAnalysis';
import useAnalysisHistorySaver from '../hooks/useAnalysisHistorySaver';
import {COUNTRY_LABELS as names} from '../data/homeOptions';
import {getCharacterImage} from '../utils/characterImages';

export default function Analysis(){
  const [params] = useSearchParams();
  const {result, loading, error, analyze} = useNewsAnalysis();
  const last = useRef();
  const country1 = params.get('country1');
  const country2 = params.get('country2');
  const topic = params.get('keyword') || params.get('topic');
  const valid = names[country1] && names[country2] && topic && country1 !== country2;
  useEffect(()=>{
    if(!valid || last.current===params.toString()) return;
    last.current=params.toString();
    analyze({country1,country2, topic,topicId:params.get('topicId'),country1Name:names[country1],country2Name:names[country2]});
  },[params,valid,country1,country2,topic,analyze]);
  useAnalysisHistorySaver(result, loading);
  return <><Header/><main className="face-app">
    <Link className="face-back" to="/"><ArrowLeft size={17}/> 다시 비교하기</Link>
    {!valid ? '나라와 이슈를 다시 선택해 주세요.' : error || (!result ? '분석 중…' :
    <div className="face-result">
      <p>두 나라의 보도 논조</p><h1>{topic}</h1>
      <div className="face-grid">
        {[country1,country2].map((code,i)=>{
          const data=result['country'+(i+1)];
          const score=data.tone || 0;
          return <section key={code} className={'face-card '+(score<0?'cool':'warm')}>
            <div className="face-banner">
              <img src={getCharacterImage(code,score)} alt=""/>
              <div><Link to={'/country/'+code}>{names[code]} 배경 보기 <ArrowUpRight size={16}/></Link>
              <h2>{data.sentiment || '자료 부족'}</h2>
              <b>{data.hasData ? (score>0?'+':'')+score.toFixed(2) : '—'}</b></div>
            </div>
            <article>
              <h2>논조 점수 <small>기사 {data.articleCount}건</small></h2>
              <div className="face-meter"><span style={{left:(score+1)*50+'%'}}/></div>
              <div className="face-scale"><span>부정 −1</span><span>중립 0</span><span>긍정 +1</span></div>
              <details><summary>분석 기사 보기</summary>
                {data.allArticles.map((a,j)=><p key={j}>{a.url?<a href={a.url}>{a.title}</a>:a.title}</p>)}
              </details>
            </article>
          </section>
        })}
      </div>
      <div className="face-note">{result.comparison}</div>
    </div>)}
  </main></>;
}
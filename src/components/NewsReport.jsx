import React, {useRef, useState} from 'react';
import {Flag} from './Flag';
export {Flag} from './Flag';
import {ArrowUpRight, Plane, X} from 'lucide-react';
import {buildAnalysisHeroData} from '../utils/analysisHero';
import {getInteractionImage} from '../utils/interactionImages';
import CompareStats from './CompareStats';


const sample=process.env.REACT_APP_USE_MOCK!=='false';



const memories = {
  positive_positive: ['함께 웃었던 날', 'mint', '두 나라 모두 긍정적이에요'],
  positive_negative: ['서로 다른 곳을 바라본 날', 'apricot', '두 나라의 논조가 엇갈려요'],
  negative_negative: ['같은 걱정을 나눈 날', 'rose', '두 나라 모두 부정적이에요'],
};

export function Brief({result,comparison}){
  const hero=buildAnalysisHeroData(result);
  const [broken,setBroken]=useState(false);
  const dialog=useRef(null);
  const countries=Object.values(hero.countries);
  const failed=[result.country1,result.country2].map(c=>c.failure);
  const complete=countries.every(country=>country.hasData);
  const [title,color,headline]=memories[hero.interactionType] || ['조금 더 지켜보기로 한 날','sky'];
  const image=complete && !broken && hero.showInteraction && getInteractionImage(hero.normalizedPairKey,hero.interactionType);
  const date=hero.analyzedAtText.split(' ')[0];
  return <>
    <strong>뉴스 탐험 결과</strong><h1>{result.topic}</h1>
    <section className={'overview boarding '+color+(image?'':' no-photo')} aria-label="두 나라의 분석 요약">
      <div className="itinerary">
        <div className="pass-label">ISSUEFACE AIR　/　BOARDING PASS</div>
        <div className="pass-route">
          {countries.map(({code,name},index)=><React.Fragment key={code}>
            {index===1 && <div className="pass-line"><Plane aria-hidden="true"/></div>}
            <div><b><Flag code={code}/>{code}</b><span>{name}</span></div>
          </React.Fragment>)}
        </div>
        <h2>{failed.some(Boolean)?'분석을 완료하지 못했어요':headline || hero.reactionSummary}</h2>
        <p>{comparison}</p>{complete && !image && <strong>{title}</strong>}
        <div className="pass-time"><span>{sample?'예시 기간':'분석 대상'} · 최근 1개월</span><time dateTime={hero.analyzedAt}>분석 시간 {hero.analyzedAtText}</time></div>
      </div>
      {image && <>
        <button className="souvenir" aria-label={title+' 사진 확대'} onClick={()=>dialog.current.showModal()}>
          <img src={image} onError={()=>setBroken(true)} alt={hero.title+' 캐릭터 상호작용'}/>
          <span>{title} <time>{date.slice(2)}</time></span>
        </button>
        <dialog className="photo-zoom" ref={dialog} aria-label={title} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
          <img src={image} alt={hero.title+' 캐릭터 상호작용'}/>
          <button onClick={()=>dialog.current.close()}>{title}<X aria-label="닫기"/></button>
        </dialog>
      </>}
      <div className="difference">
        <div className="pass-label">IF　/　{countries.map(c=>c.code).join(' – ')}</div>
        <span>감정 점수 차이</span>
        <b>{complete?Math.abs(hero.diffValue).toFixed(2):'—'}</b>
        {countries.map((c,i)=><div className="pass-score" key={c.code}>{c.name}<span>{failed[i]?'분석 실패':c.hasData?c.toneText:'자료 부족'}</span></div>)}
        <div className="pass-barcode" aria-hidden="true"/>
      </div>
    </section>
  </>;
}
function Story({article}){
  const dialog=useRef(null);
  if(/^https?:\/\//i.test(article.url))return <a href={article.url} target="_blank" rel="noopener noreferrer">{article.title} ↗</a>;
  if(!sample)return <span>{article.title}</span>;
  return <>
    <button className="open-story" onClick={()=>dialog.current.showModal()}>{article.title} <ArrowUpRight size={15}/></button>
    <dialog ref={dialog} className="tour" aria-label="예시 기사" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <section>
        <button aria-label="닫기" onClick={()=>dialog.current.close()}><X/></button>
        <strong>예시 기사 · 실제 보도 자료가 아닙니다</strong>
        <h2>{article.title}</h2>
        <p>{article.description}</p>
        <p>논조 점수 {article.toneScore.toFixed(2)}</p>
      </section>
    </dialog>
  </>;
}

export function Coverage({data}){
  if(data.failure && !data.articleCount)return null;
  if(!data.articleCount)return <p>관련 기사가 없습니다. 다른 주제로 검색해 보세요.</p>;
  return <div className="coverage">
    <h2>핵심 보도 표현</h2>
    <div className="phrases">{data.keyPhrases.map(({type,text})=><span key={type+text}><b>{type}</b> {text}</span>)}</div>
    <p>{data.frameSummary || '핵심 보도 표현을 추출할 수 없어요.'}</p>
    <p className="keywords"><b>핵심어</b>　{data.keywords.map(word=>'#'+word).join('　') || '자료 없음'}</p>
    <h2>대표 뉴스 TOP 3</h2>
    <ol>{data.allArticles.slice(0,3).map((article,i)=><li key={i}><Story article={article}/></li>)}</ol>
    <details><summary>기사별 논조 보기 · 전체 {data.articleCount}건</summary>
      {data.allArticles.map((article,i)=><p key={i}><b>{article.toneScore===null?'분석 실패':article.toneScore.toFixed(2)}</b>　<Story article={article}/></p>)}
    </details>
  </div>;
}

export const Metrics = CompareStats;

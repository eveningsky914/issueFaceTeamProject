import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ArrowLeftRight, Check, Search, Sparkle } from 'lucide-react';
import Header from '../components/Header';
import { COUNTRY_LABELS as names, TOPICS } from '../data/homeOptions';
import { getCharacterImage } from '../utils/characterImages';

export default function Home() {
  const [params, setParams] = useSearchParams();
  const initial = [params.get('country1'), params.get('country2')];
  const [pair, setPair] = useState(
    initial.every(code => Object.keys(names).includes(code)) && initial[0] !== initial[1]
      ? initial : ['KR','US']
  );
  const [slot, setSlot] = useState(0);
  const [topic, setTopic] = useState((params.get('keyword') || params.get('topic') || '').slice(0,80));
  const navigate = useNavigate();
  function choose(code) {
    if (pair.includes(code)) return setSlot(pair.indexOf(code));
    setPair(pair.map((old,index) => slot === index ? code : old));
    setSlot(1-slot);
  }
  function submit(e) {
    e.preventDefault();
    if (!topic.trim()) return;
    const params = new URLSearchParams({
      country1: pair[0], country2: pair[1], keyword: topic.trim(),
      topicId: TOPICS.find(t => t.label === topic.trim())?.id || ''
    });
    setParams(params, { replace:true });
    navigate('/analysis?' + params);
  }
  return <>
    <Header/>
    <main className="face-app">
      <section className="face-hero">
        {pair.map((code, index) => <Link key={code} className={'face-side side'+index} to={'/country/'+code}>
          <img src={getCharacterImage(code,1)} alt=""/>
          <b>{names[code]} 배경 보기 <ArrowUpRight size={16}/></b>
        </Link>)}
        <Sparkle className="star one" size={38}/><Sparkle className="star two" size={24}/>
        <div className="face-copy">
          <h1>같은 이슈,<br/><em>다른 표정</em></h1>
          <p>두 나라의 뉴스는 어떻게 다를까요?</p>
        </div>
      </section>
      <div className="face-row">
        <h2><i>1</i>비교할 나라를 골라주세요</h2>
        <div className="face-pair">
          <span aria-live="polite">아래에서 {slot===0 ? '첫 번째' : '두 번째'} 나라를 바꿀 수 있어요</span>
          <button aria-pressed={slot===0} onClick={()=>setSlot(0)}>첫 번째 · {names[pair[0]]}</button>
          <button aria-label="두 나라 바꾸기" onClick={()=>setPair([...pair].reverse())}><ArrowLeftRight size={18}/></button>
          <button aria-pressed={slot===1} onClick={()=>setSlot(1)}>두 번째 · {names[pair[1]]}</button>
        </div>
      </div>
      <div className="face-list">
        {Object.entries(names).map(([code,name])=><button key={code} aria-pressed={pair.includes(code)} onClick={()=>choose(code)}>
          <span><img src={getCharacterImage(code,0)} alt=""/></span>
          {pair.includes(code) && <Check size={21} strokeWidth={3}/>}
          {name}
        </button>)}
      </div>
      <form onSubmit={submit}>
        <h2><i>2</i>어떤 이슈가 궁금하세요?</h2>
        <div className="face-input">
          <label><Search size={22}/><input aria-label="이슈" value={topic} maxLength={80} onChange={e=>setTopic(e.target.value)} placeholder="궁금한 이슈를 입력하거나 아래에서 골라주세요"/></label>
          <button disabled={!topic.trim()}>표정 비교하기 <ArrowRight size={21}/></button>
        </div>
        <div className="face-tags">
          {TOPICS.map(t=><button key={t.id} type="button" aria-pressed={topic===t.label} onClick={()=>setTopic(t.label)}># {t.label}</button>)}
        </div>
      </form>
    </main>
  </>;
}
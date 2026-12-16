import React from 'react';
import {Link,useNavigate,useSearchParams} from 'react-router-dom';
import {ArrowRight,ArrowLeftRight,ArrowUpRight,X,Search,RotateCcw,Compass,MapPin, Waves, Plane, Cloud} from 'lucide-react';
import Header from '../components/Header';
import MapViewport from '../components/MapViewport';
import WorldMap from '../components/WorldMap';
import {COUNTRY_LABELS as names,TOPICS} from '../data/homeOptions';

export default function Home(){
  const [params,setParams]=useSearchParams();
  const navigate=useNavigate();
  const pair = [...new Set(['country1','country2'].map(key=>params.get(key)).filter(c=>Object.hasOwn(names,c)))];
  const topic = params.get('keyword') || params.get('topic') || '';
  function update(countries, keyword) {
    const query = new URLSearchParams();
    countries.forEach((code,i)=>query.set('country'+(i+1),code));
    if(keyword) query.set('keyword',keyword);
    setParams(query,{replace:true});
  }
  const setTopic = value=>update(pair,value);
  const choose = c=>update(pair.includes(c)?pair.filter(x=>x!==c):[...pair.slice(0,1),c],topic);
  function submit(e){
    e.preventDefault();
    if(!topic.trim() || pair.length<2) return;
    const preset=TOPICS.find(t=>t.label===topic.trim());
    navigate('/analysis?'+new URLSearchParams({country1:pair[0],country2:pair[1],keyword:topic.trim(),topicId:preset?.id||''}));
  }
  return <><Header/><main className="atlas">
    <div className="expedition">
      <div className="atlas-title"><h1>같은 이슈, <em>다른 시선</em></h1>
      <p aria-live="polite">{['지도에서 비교할 두 나라를 선택하세요.','한 나라를 더 선택하세요.','다른 나라를 누르면 두 번째 나라가 바뀌어요.'][pair.length]}</p>
    </div>
    <MapViewport><WorldMap pair={pair} choose={choose}/></MapViewport>
    <div className="legend"><Compass size={26}/> 세계 지도　·　9개국</div>
    <Cloud className="deco d1"/><Cloud className="deco d2"/><Waves className="deco d3"/><Waves className="deco d4"/><Plane className="deco d5"/>
    </div>
    <form className="ticket" onSubmit={submit}>
      <div className="form-title"><h2>뉴스 탐험</h2><button type="button" onClick={()=>{update([],'')}}><RotateCcw size={15}/>초기화</button></div>
      <h3>비교할 나라 <em>{pair.length} / 2</em></h3>
      <div className="ticket-row">
        {[0,1].map(i=><React.Fragment key={i}>
          {i===1 && <button type="button" className="swap" disabled={pair.length<2} onClick={()=>update([...pair].reverse(),topic)} aria-label="두 나라 바꾸기"><ArrowLeftRight size={18}/></button>}
          <div className={'seat seat'+i}>
            <small>{i===0?'첫 번째 나라':'두 번째 나라'}</small>
            {pair[i]?<div><Link to={'/country/'+pair[i]} title="국가 배경 보기">{names[pair[i]]} <ArrowUpRight size={17}/></Link>
              <button type="button" aria-label={names[pair[i]]+' 해제'} onClick={()=>choose(pair[i])}><X size={16}/></button></div>:<span><MapPin size={15}/> 지도에서 선택</span>}
          </div>
        </React.Fragment>)}
        </div><h3>궁금한 이슈</h3>
        <label><Search size={21}/><input value={topic} onChange={e=>setTopic(e.target.value)} aria-label="이슈" placeholder="어떤 이슈가 궁금하세요?"/></label><div className="topics">{TOPICS.map(t=><button type="button" key={t.id} aria-pressed={topic===t.label} onClick={()=>setTopic(t.label)}>{t.label}</button>)}
        </div><button className="fly" disabled={!topic.trim()||pair.length<2}>비교 분석하기 <ArrowRight size={20}/></button></form>
  </main></>;
}

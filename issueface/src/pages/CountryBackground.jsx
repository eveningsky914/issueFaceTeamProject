import React, {useState,useEffect} from 'react';
import {Link,useParams,useNavigate} from 'react-router-dom';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {Compass} from 'lucide-react';
import {readingTips} from '../data/readingTips';
import Header from '../components/Header';
import {profiles} from '../data/profiles';
import {COUNTRY_LABELS as names} from '../data/homeOptions';
import {getCharacterImage} from '../utils/characterImages';
import {fetchWikipediaExtract,parseByTab} from '../services/wiki';
import './library.css';

export default function CountryBackground(){
  const {cca2:code}=useParams();
  const navigate=useNavigate();
  const [tab,setTab]=useState(0);
  const [wiki,setWiki]=useState(null);
  const profile=profiles[code];
  const tabs=['개요','역사','정치','문화'];
  useEffect(()=>{
    let active=true;
    if(process.env.REACT_APP_USE_MOCK==='false' && names[code]){
      fetchWikipediaExtract(names[code]).then(text=>{if(active) setWiki({code,text});});
    }
    return ()=>{active=false;};
  },[code]);
  const extract=wiki?.code===code && wiki.text;
  return <><Header/><main className="face-app library">
    <button className="face-back" onClick={()=>window.history.state?.idx ? navigate(-1):navigate('/')}><ArrowLeft size={17}/>돌아가기</button>
    {Object.hasOwn(profiles,code)?<>
      <section className="profile">
        <div><strong>국가 배경 · {code}</strong><h1>{names[code]}</h1>
        <p>대표 도시　<b>{profile[0]}</b>　　 통화　<b>{profile[1]}</b></p></div>
        <img key={code} src={getCharacterImage(code,0)} alt={names[code]+' 캐릭터'}/>
      </section>
      <div className="field-notes"><section><div className="choices">{tabs.map((label,i)=><button key={label} aria-pressed={tab===i} onClick={()=>setTab(i)}>{label}</button>)}</div>
      <p className="reading" aria-live="polite">{extract?parseByTab(extract,tabs[tab]):profile[tab+2]}</p>
      </section>
        <aside><h2><Compass size={21}/>뉴스를 읽을 때</h2><p>{readingTips[code]}</p></aside>
      </div>
      <h2>다른 나라 알아보기</h2>
      <div className="others">{Object.keys(names).filter(c=>c!==code).map(c=><Link replace to={'/country/'+c} key={c}>
        <img src={getCharacterImage(c,0)} alt=""/>{names[c]}</Link>)}</div>
    </>:<Link to="/">이슈 비교로 돌아가기 <ArrowRight/></Link>}
  </main></>;
}

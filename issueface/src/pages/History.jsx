import React,{useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {ArrowRight,Trash2} from 'lucide-react';
import Header from '../components/Header';
import {getHistory,removeHistory,clearHistory} from '../utils/historyStorage';
import {getCharacterImage} from '../utils/characterImages';
import './library.css';

export default function History(){
  const [items,setItems]=useState(getHistory);
  const navigate=useNavigate();
  return <><Header/><main className="face-app library">
    <div className="book-title"><h1>분석 기록</h1>
      {!!items.length && <button onClick={()=>{if(window.confirm('이 브라우저의 분석 기록을 모두 삭제할까요?'))setItems(clearHistory());}}>전체 삭제</button>}
    </div>
    <p>이 브라우저에서 비교한 최근 이슈를 최대 20개까지 보관해요.</p>
    {!items.length && <div className="empty"><h2>아직 분석 기록이 없어요</h2><Link className="go" to="/">첫 이슈 비교하기 <ArrowRight size={18}/></Link></div>}
    {items.map(item=><article className="record" key={item.id}>
      {[1,2].map(n=><img key={n} src={getCharacterImage(item['country'+n],item['tone'+n])} alt="" />)}
      <div><small>{new Date(item.savedAt).toLocaleDateString('ko-KR')} {item.mock && ' · 예시 데이터'}</small>
      <h2>{item.topic}</h2>
      <p>{[1,2].map(n=>item['country'+n+'Name']+' '+(item['tone'+n]?.toFixed(2)??'—')).join('　/　')}</p></div>
      <button className="go" onClick={()=>navigate('/analysis?'+new URLSearchParams({country1:item.country1,country2:item.country2,keyword:item.topic}))}>다시 분석 <ArrowRight size={17}/></button>
      <button aria-label="삭제" onClick={()=>setItems(removeHistory(item.id))}><Trash2 size={20}/></button>
    </article>)}
  </main></>;
}

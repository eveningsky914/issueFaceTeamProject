import React from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import Header from '../components/Header';
import {getCharacterImage} from '../utils/characterImages';
import './library.css';

export default function Introduction(){
  return <><Header/><main className="face-app library">
    <section className="profile"><div><strong>IssueFace 사용법</strong>
      <h1>뉴스에도 표정이 있어요</h1><p>같은 주제를 다룬 두 나라의 기사에서 말투의 차이를 찾아보세요.</p></div>
      <img src={getCharacterImage('JP',1)} alt="일본 캐릭터"/></section>
    <div className="guide">{[
      ['두 나라 고르기','지도에서 두 나라를 차례로 선택해요. 선택한 나라를 다시 누르면 해제돼요. 분석 결과에서 국가 배경도 읽을 수 있어요.'],
      ['이슈 입력하기','관심 있는 주제를 직접 입력하거나 추천 이슈 중 하나를 선택하고 비교 분석하기를 눌러요.'],
      ['표정 읽기','기사의 평균 논조 점수가 −0.3 이하면 부정, +0.3 이상이면 긍정, 그 사이는 중립 표정으로 나타나요.']
    ].map(([title,text],i)=><section key={title}><strong>0{i+1}</strong><h2>{title}</h2><p>{text}</p></section>)}</div>
    <p className="reading">{process.env.REACT_APP_USE_MOCK!=='false' && '지금은 예시 기사와 고정 점수로 체험하는 화면이에요. '}표정은 기사 문장의 논조를 나타내요. 해당 국가의 여론이나 정책에 대한 찬반을 뜻하지 않아요.</p>
    <Link className="go" to="/">직접 비교하기 <ArrowRight size={18}/></Link>
  </main></>;
}

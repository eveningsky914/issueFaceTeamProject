import React from 'react';
import {getPressData} from '../utils/pressFreedom';
import {getToneDistribution} from '../utils/toneDistribution';
import ToneDistributionCompare from './ToneDistributionCompare';
import AnalysisReliability from './AnalysisReliability';
import OverviewRadarCompare from './OverviewRadarCompare';
import './island.css';

export default function CompareStats({result}) {
  const countries=[1,2].map((id,index)=>{
    const key='country'+id;
    const code=result[key+'Code'];
    return {
      code, name:result[key+'Name'], press:getPressData(code),
      failure:result[key].failure,
      dist:getToneDistribution(result[key].allArticles.filter(a=>Number.isFinite(a.toneScore))),
      ink:index?'#b65313':'#087562',
      light:index?'#fff0cc':'#dff4e8'
    };
  });
  const failed=countries.some(c=>c.failure);
  const total=countries.reduce((n,c)=>n+c.dist.total,0);
  return <div className="island">
    <div className="notebook">
      <header>
        <div className="summer">ISSUEFACE　/　TRAVEL NOTES</div>
        <h2>상세 비교 지표</h2>
        <p>{failed?'분석 실패로 두 나라의 종합 지표를 비교할 수 없어요.':total ? (process.env.REACT_APP_USE_MOCK==='false'?'기사':'예시 기사')+' '+total+'건으로 두 나라의 보도 경향을 살펴봤어요.' : '이 주제로 수집된 기사가 없어요.'}</p>
      </header>
      <ToneDistributionCompare countries={countries}/>
      <AnalysisReliability countries={countries}/>
      {!failed && <OverviewRadarCompare countries={countries}/>}
      <footer>뉴스 탐험　·　언론자유지수는 프로젝트에 저장된 2024년 자료 기준입니다.</footer>
    </div>
  </div>;
}

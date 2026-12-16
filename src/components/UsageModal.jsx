import React, {useRef} from 'react';
import {X} from 'lucide-react';

export default function UsageModal(){
  const dialog=useRef(null);
  return <>
    <button className="help-open" onClick={()=>dialog.current.showModal()}>사용법</button>
    <dialog className="tour" ref={dialog} aria-label="뉴스 탐험 사용법" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <section>
        <button aria-label="닫기" onClick={()=>dialog.current.close()}><X/></button>
        <h2>뉴스 탐험 사용법</h2>
        <ol>
          <li><b>지도를 둘러보세요</b>휠이나 +, − 버튼으로 확대·축소하고 드래그로 이동해요. 위치 버튼으로 처음 화면으로 돌아와요.</li>
          <li><b>두 나라를 골라요</b>지도에서 캐릭터나 나라를 누르세요. 다시 누르면 선택이 해제돼요.</li>
          <li><b>이슈를 입력해요</b>직접 입력하거나 추천 이슈를 고르고 비교 분석하기를 누르세요.</li>
          <li><b>결과를 읽어보세요</b>두 나라의 논조와 표현을 비교하고 아래에서 기사별 점수, 감정 분포와 신뢰도를 확인하세요.</li>
        </ol>
      </section>
    </dialog>
  </>;
}

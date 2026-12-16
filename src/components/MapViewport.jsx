import React, {useEffect, useRef} from 'react';
import {Minus, Plus, LocateFixed} from 'lucide-react';

export default function MapViewport({children}) {
  const ref=useRef(null);
  const zoom=useRef(null);
  useEffect(()=>{
    const area=ref.current;
    let scale=1, x=0, y=0, start=null, dragged=false;
    const limit=(v,max)=>Math.max(-max,Math.min(max,v));
    function paint(){
      x=limit(x,area.clientWidth*(Math.abs(scale-1)/2+0.2));
      y=limit(y,area.clientHeight*(Math.abs(scale-1)/2+0.2));
      area.style.setProperty('--view','translate('+x+'px,'+y+'px) scale('+scale+')');
      area.style.setProperty('--inverse',1/scale);
    }
    zoom.current=(factor,px=0,py=0)=>{
      const next=factor?Math.min(4,Math.max(.8,scale*factor)):1;
      x=factor?px+(x-px)*next/scale:0;
      y=factor?py+(y-py)*next/scale:0;
      scale=next;
      paint();
    };
    function wheel(e){
      if(e.ctrlKey)return;
      e.preventDefault();
      const box=area.getBoundingClientRect();
      zoom.current(Math.exp(-e.deltaY*.002), e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2);
    }
    function down(e){
      if(e.button!==0)return;
      start={x:e.clientX,y:e.clientY,left:x,top:y};
      dragged=false;
    }
    function move(e){
      if(!start)return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;
      if(!dragged && Math.hypot(dx,dy)<5)return;
      if(!dragged)area.setPointerCapture(e.pointerId);
      dragged=true;
      x=start.left+dx;
      y=start.top+dy;
      paint();
    }
    function stop(){start=null;}
    function click(e){
      if(dragged && e.detail){e.stopPropagation();dragged=false;}
    }
    area.addEventListener('wheel',wheel,{passive:false});
    area.addEventListener('pointerdown',down);
    area.addEventListener('pointermove',move);
    area.addEventListener('click',click,true);
    window.addEventListener('pointerup',stop);
    window.addEventListener('pointercancel',stop);
    return ()=>{
      area.removeEventListener('wheel',wheel);
      area.removeEventListener('pointerdown',down);
      area.removeEventListener('pointermove',move);
      area.removeEventListener('click',click,true);
      window.removeEventListener('pointerup',stop);
      window.removeEventListener('pointercancel',stop);
    };
  },[]);
  return <>
    <div ref={ref} className="map-window">{children}</div>
    <div className="map-buttons">
      {[[1.25,'지도 확대',Plus],[.8,'지도 축소',Minus],[0,'지도 원위치',LocateFixed]].map(([factor,label,Icon])=>
        <button key={label} title={label} aria-label={label} onClick={()=>zoom.current(factor)}><Icon size={19}/></button>)}
    </div>
  </>;
}

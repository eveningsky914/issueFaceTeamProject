import React from 'react';
import { ComposableMap, Geography, Geographies } from 'react-simple-maps';
import land from 'world-atlas/countries-110m.json';
import { COUNTRY_LABELS as names } from '../data/homeOptions';
import { getCharacterImage } from '../utils/characterImages';

const points = {
  US:[840,-99,39], BR:[76,-51,-12], GB:[826,-2,54], EG:[818,30,27],
  CN:[156,104,35], KR:[410,127,37,0,-40], JP:[392,138,36,46,16],
  ID:[360,116,-3], AU:[36,134,-26]
};
const keys=Object.keys(points);
const xy=code=>{
  const [,lon,lat]=points[code];
  return [650+(lon-4)*Math.PI*195/180,266-(lat-16)*Math.PI*195/180];
};

export default function WorldMap({pair,choose}){
  const [a,b]=pair.map(xy);
  return <div className="atlas-map">
    <ComposableMap width={1300} height={532} projection="geoEquirectangular" projectionConfig={{center:[4,16],scale:195}}>
      <Geographies geography={land}>
        {({geographies})=>geographies.filter(geo=>Number(geo.id)!==10).map(geo=>{
          const code=keys.find(c=>points[c][0]===Number(geo.id));
          const idx=pair.indexOf(code);
          const fill=idx===0?'#2452f6':idx===1?'#ff714a':code?'#a5c3ff':'#f9fcff';
          return <Geography key={geo.rsmKey} geography={geo} stroke="#bddae9" strokeWidth={0.9}
            tabIndex={-1} fill={fill} onClick={code?()=>choose(code):undefined}
            style={{default:{outline:'none'},hover:{outline:'none',cursor:code?'pointer':'default',fill:code?'#6b90ff':fill},pressed:{outline:'none'}}}/>;
        })}
      </Geographies>
      {b && <path className="arc" d={`M${a} Q${(a[0]+b[0])/2} ${Math.max(6,Math.min(a[1],b[1])-165)} ${b}`} />}
      {keys.map(c=>{
        const [x,y]=xy(c);
        const [,,,dx=0,dy=0]=points[c];
        return <g key={c} pointerEvents="none">
          <line x1={x} y1={y} x2={x+dx} y2={y+dy-6} stroke="#173671" strokeWidth="2"/>
          <circle cx={x} cy={y} r="5" fill="#173671" stroke="white" strokeWidth="2"/>
        </g>;
      })}
    </ComposableMap>
    {keys.map(c=>{
      const [x,y]=xy(c);
      const [,,,dx=0,dy=0]=points[c];
      const i=pair.indexOf(c);
      return <button key={c} data-country={c} aria-pressed={i>=0} className={'pin pos'+i} onClick={()=>choose(c)}
        style={{left:(x+dx)/13+'%',top:(y+dy)/5.32+'%'}}>
        <img src={getCharacterImage(c,0)} alt=""/>
        <span>{names[c]}</span>
      </button>;
    })}
  </div>;
}


import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Earth } from 'lucide-react';
import './character.css';
import './atlas.css';
import UsageModal from './UsageModal';
import './restore.css';

export default function Header(){
  return <header className="face-nav">
    <Link to="/" className="face-logo"><Earth size={36} strokeWidth={2.3}/>IssueFace</Link>
    <nav>
      <NavLink to="/">세계 지도</NavLink>
      <NavLink to="/history">분석 기록</NavLink>
      <NavLink to="/intro">서비스 소개</NavLink>
    <UsageModal/></nav>
    {process.env.REACT_APP_USE_MOCK!=='false' && <small>예시 데이터</small>}
  </header>;
}

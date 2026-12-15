import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Smile, History, Info } from 'lucide-react';
import './character.css';

export default function Header() {
  return <header className="face-nav">
    <Link to="/" className="face-logo"><Smile size={35} strokeWidth={2.6}/>IssueFace</Link>
    <nav>
      <NavLink to="/">이슈 비교</NavLink>
      <NavLink to="/history"><History size={17}/>분석 기록</NavLink>
      <NavLink to="/intro"><Info size={17}/>서비스 소개</NavLink>
    </nav>
    {process.env.REACT_APP_USE_MOCK !== 'false' && <small>예시 데이터</small>}
  </header>;
}
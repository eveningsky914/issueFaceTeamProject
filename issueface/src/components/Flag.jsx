import React from 'react';
import {KR, US, AU, CN, BR, JP, ID, EG, GB} from 'country-flag-icons/react/3x2';
const flags={KR, US, AU, CN, BR, JP, ID, EG, GB};
export function Flag({code}){
  const Icon=flags[code];
  return <Icon className="news-flag" aria-hidden="true"/>;
}

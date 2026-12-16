import {useRef, useState} from 'react';
import {analyzeNews} from '../services/newsAnalysisApi';
import {adaptAnalysisResponse} from '../utils/analysisResponseAdapter';

export default function useNewsAnalysis() {
  const [result,setResult] = useState(null);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState(null);
  const [retrying,setRetrying] = useState(null);
  const current = useRef(null);

  async function analyze(request, only) {
    const {country1,country2,topic,topicId} = request;
    const state = {request, raw: only ? current.current.raw : {}};
    current.current = state;
    setError(null);
    setRetrying(only || null);
    setLoading(true);
    if (!only) setResult(null);
    try {
      const response = await analyzeNews({country1,country2,keyword:topic,topicId:topicId || '',only});
      if (current.current !== state) return;
      for (const key of ['country1','country2']) {
        if (!only || request[key] === only) {
          const next = response[key];
          if (!next) throw new Error('국가별 분석 결과가 누락됐어요.');
          if (!(only && next.failure && state.raw[key]?.articles?.length)) state.raw[key] = next;
        }
      }
      setResult(adaptAnalysisResponse(state.raw,request));
    } catch (err) {
      if (current.current === state) setError(only ? '다시 분석하지 못했어요. 잠시 후 다시 시도해 주세요.' : err.message);
    } finally {
      if (current.current === state) {
        setLoading(false);
        setRetrying(null);
      }
    }
  }
  return {result,loading,error,analyze,retrying,retry:code=>analyze(current.current.request,code)};
}

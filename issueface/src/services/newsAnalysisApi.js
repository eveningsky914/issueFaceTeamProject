const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';

export async function analyzeNews(payload) {
  if (process.env.REACT_APP_USE_MOCK !== "false") {
    const sample = code => {
      const positive = ["KR","JP","BR","GB","AU"].includes(code.toUpperCase());
      const scores = positive ? [0.8,0.6,0.4,0.1,-0.3] : [-0.8,-0.8,-0.6,0.1,0.4];
      const titles = ["협력 방안에 대한 기대", "새로운 정책의 영향", "지역 사회의 반응", "주요 쟁점 정리", "향후 과제와 전망"];
      return {
        toneScore: positive ? 0.32 : -0.34,
        articles: scores.map((toneScore,i) => ({ title: "[예시] " + payload.keyword + " · " + titles[i], toneScore, url: "" }))
      };
    };
    return {ok:true,country1:sample(payload.country1),country2:sample(payload.country2)};
  }
  const response = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.ok) {
    throw new Error(data?.message || data?.detail || `Analysis API failed: ${response.status}`);
  }

  return data;
}

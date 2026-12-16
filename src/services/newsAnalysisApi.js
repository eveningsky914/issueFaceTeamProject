const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';

export async function analyzeNews(payload) {
  if (process.env.REACT_APP_USE_MOCK !== "false") {
    const sample = code => {
      const positive = ["KR","JP","BR","GB","AU"].includes(code.toUpperCase());
      const scores = positive ? [4,3,2,0.5,-1.5] : [-4,-4,-3,0.5,2];
      const titles = !positive ? ["비용 부담에 커지는 우려","합의 지연에 불만 확산","현장 대응에 한계 지적","주요 쟁점 정리","후속 대책에 기대"] : ["협력 방안에 대한 기대", "새로운 정책에 호평", "지역 사회의 환영", "주요 쟁점 정리", "남은 과제에 우려"];
      const keywords = positive ? ['협력','정책','지역 사회'] : ['비용 부담','합의 지연','현장 대응'];
      const descriptions = positive ? [
        '공동 대응이 협력의 기회를 넓힐 수 있다는 기대가 나왔다.',
        '새 정책이 주민의 참여를 확대할 것이라는 전망이 나왔다.',
        '지역 단체들은 주민의 참여 기회를 보장해야 한다고 밝혔다.',
        '논의에 참여한 각 기관이 주요 쟁점을 정리했다.',
        '실행 과정의 추가 비용을 우려하는 의견도 있었다.'
      ] : [
        '예상보다 큰 비용 부담이 생길 수 있다는 우려가 제기됐다.',
        '협의가 늦어지면서 일정 변경을 둘러싼 갈등이 커졌다.',
        '현장에서는 지원이 충분하지 않다는 비판이 나왔다.',
        '협의에 참여한 각 기관이 주요 쟁점을 정리했다.',
        '추가 협의가 문제 해결의 계기가 될 수 있다는 기대도 있다.'
      ];
      return {
        topKeywords: keywords,
        toneScore: scores.reduce((sum, score) => sum + score, 0) / scores.length,
        articles: scores.map((toneScore,i) => ({ title: "[예시] " + payload.keyword + " · " + titles[i], description:descriptions[i], toneScore, url: "" }))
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


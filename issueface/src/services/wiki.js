export async function fetchWikipediaExtract(countryName) {
  const langs = ['ko', 'en'];
  for (const lang of langs) {
    try {
      const searchRes = await fetch(
        `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(countryName)}&format=json&origin=*&srlimit=1`
      );
      const searchData = await searchRes.json();
      const title = searchData?.query?.search?.[0]?.title;
      if (!title) continue;

      const pageRes = await fetch(
        `https://${lang}.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=false&explaintext&titles=${encodeURIComponent(title)}&format=json&origin=*`
      );
      const pageData = await pageRes.json();
      const page = Object.values(pageData?.query?.pages || {})[0];
      if (page?.extract && page.extract.length > 100) return page.extract;
    } catch {
      continue;
    }
  }
  return '';
}

export function parseByTab(extract, tab) {
  const paragraphs = extract.split('\n').filter((p) => p.trim().length > 40);
  const patterns = {
    '역사': /역사|건국|왕조|독립|식민|전쟁|history|founded|dynasty|independence/i,
    '정치': /정치|정부|의회|대통령|민주|공화|politics|government|parliament|president/i,
    '문화': /문화|예술|음악|영화|스포츠|문학|culture|art|music|sport|film|literature/i,
  };
  if (tab === '개요') return paragraphs.slice(0, 4).join('\n\n') || extract.slice(0, 800);
  const pattern = patterns[tab];
  const idx = paragraphs.findIndex((p) => pattern.test(p));
  const slice = idx >= 0 ? paragraphs.slice(idx, idx + 5) : paragraphs.slice(4, 8);
  return slice.join('\n\n') || paragraphs.slice(0, 3).join('\n\n');
}



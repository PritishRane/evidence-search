
import type { Paper } from '../types';
import { searchOpenAlex, searchPubMed, searchSemanticScholar } from './paperSources';
import { generateSummary } from './summaryService';

// Simple string similarity function (Jaro-Winkler-like) to help with deduplication
function stringSimilarity(s1: string, s2: string): number {
    let longer = s1;
    let shorter = s2;
    if (s1.length < s2.length) {
        longer = s2;
        shorter = s1;
    }
    const longerLength = longer.length;
    if (longerLength === 0) {
        return 1.0;
    }
    const matchDistance = Math.floor(longerLength / 2) - 1;
    const shorterMatches = new Array(shorter.length).fill(false);
    const longerMatches = new Array(longer.length).fill(false);
    let matches = 0;
    for (let i = 0; i < shorter.length; i++) {
        const start = Math.max(0, i - matchDistance);
        const end = Math.min(i + matchDistance + 1, longer.length);
        for (let j = start; j < end; j++) {
            if (longerMatches[j]) continue;
            if (shorter.charAt(i) !== longer.charAt(j)) continue;
            shorterMatches[i] = true;
            longerMatches[j] = true;
            matches++;
            break;
        }
    }
    if (matches === 0) {
        return 0.0;
    }
    let transpositions = 0;
    let k = 0;
    for (let i = 0; i < shorter.length; i++) {
        if (!shorterMatches[i]) continue;
        while (!longerMatches[k]) {
            k++;
        }
        if (shorter.charAt(i) !== longer.charAt(k)) {
            transpositions++;
        }
        k++;
    }
    transpositions /= 2;
    return (matches / shorter.length + matches / longer.length + (matches - transpositions) / matches) / 3.0;
}


export const performResearch = async (query: string, filters: { as_ylo: string; as_yhi: string; }) => {
    // 1. Fetch papers from all sources in parallel
    const results = await Promise.allSettled([
        searchOpenAlex(query, filters),
        searchPubMed(query, filters),
        searchSemanticScholar(query, filters),
    ]);

    let allPapers: Paper[] = [];
    results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
            allPapers.push(...result.value);
        } else {
            const source = ['OpenAlex', 'PubMed', 'Semantic Scholar'][index];
            console.error(`Failed to fetch from ${source}:`, result.reason);
            // Optionally, you could propagate this error to the UI
        }
    });

    // 2. Deduplicate and rank papers
    const uniquePapers: Paper[] = [];
    const seenTitles = new Set<string>();
    
    allPapers.forEach(paper => {
      const normalizedTitle = paper.title.toLowerCase().trim();
      let isDuplicate = false;
      for (const uniquePaper of uniquePapers) {
          if (stringSimilarity(normalizedTitle, uniquePaper.title.toLowerCase().trim()) > 0.9) {
              isDuplicate = true;
              break;
          }
      }

      if (!isDuplicate) {
          uniquePapers.push(paper);
          seenTitles.add(normalizedTitle);
      }
    });

    const topPapers = uniquePapers.slice(0, 15);

    if(topPapers.length === 0) {
        return { papers: [], summary: "No relevant papers were found across all databases. Please try a different query."};
    }

    // 3. Generate summary using the combined list of papers
    const summary = await generateSummary(query, topPapers);

    return { papers: topPapers, summary };
};


import type { Paper } from '../types';

const MAX_RESULTS_PER_SOURCE = 10;

// ------------------------------
// 🔹 PubMed (NCBI E-utilities)
// ------------------------------
export async function searchPubMed(query: string, filters: { as_ylo: string; as_yhi: string }): Promise<Paper[]> {
    const baseUrl = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/";
    const db = "pubmed";

    let term = `${query.trim()}`;
    if (filters.as_ylo || filters.as_yhi) {
        const ylo = filters.as_ylo || "*";
        const yhi = filters.as_yhi || "3000"; // Far future date
        term += ` AND (${ylo}[pdat] : ${yhi}[pdat])`;
    }

    // Step 1: esearch to get paper IDs
    const searchParams = new URLSearchParams({
        db,
        term,
        retmode: 'json',
        retmax: MAX_RESULTS_PER_SOURCE.toString(),
        sort: 'relevance',
    });
    const searchUrl = `${baseUrl}esearch.fcgi?${searchParams.toString()}`;
    const searchResponse = await fetch(searchUrl);
    if (!searchResponse.ok) throw new Error(`PubMed esearch API request failed: ${searchResponse.statusText}`);

    const searchData = await searchResponse.json();
    const ids = searchData.esearchresult?.idlist;
    if (!ids || ids.length === 0) return [];

    // Step 2: esummary to get paper details
    const summaryParams = new URLSearchParams({
        db,
        id: ids.join(','),
        retmode: 'json',
    });
    const summaryUrl = `${baseUrl}esummary.fcgi?${summaryParams.toString()}`;
    const summaryResponse = await fetch(summaryUrl);
    if (!summaryResponse.ok) throw new Error(`PubMed esummary API request failed: ${summaryResponse.statusText}`);
    
    const summaryData = await summaryResponse.json();
    const results = summaryData.result;

    return ids.map((id: string) => {
        const r = results[id];
        return {
            id: `pubmed_${id}`,
            title: r.title || "Untitled",
            authors: (r.authors || []).map((a: any) => a.name).join(', ') || "Unknown",
            year: r.pubdate ? new Date(r.pubdate).getFullYear().toString() : "N/A",
            journal: r.source || "Unknown Journal",
            abstract: "Abstract not available via this API.",
            link: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
            source: 'PubMed',
        };
    }).filter((p: Paper) => p.title !== "Untitled");
}

// ------------------------------
// 🔹 OpenAlex
// ------------------------------
export async function searchOpenAlex(query: string, filters: { as_ylo: string; as_yhi: string }): Promise<Paper[]> {
    const baseUrl = "https://api.openalex.org/works";
    const filterList: string[] = [];

    if (filters.as_ylo) filterList.push(`from_publication_date:${filters.as_ylo}-01-01`);
    if (filters.as_yhi) filterList.push(`to_publication_date:${filters.as_yhi}-12-31`);
    filterList.push('has_abstract:true');

    const params = new URLSearchParams({
        search: query.trim(),
        per_page: MAX_RESULTS_PER_SOURCE.toString(),
        sort: "relevance_score:desc",
        filter: filterList.join(","),
    });

    const url = `${baseUrl}?${params.toString()}`;
    const response = await fetch(url);

    if (!response.ok) throw new Error(`OpenAlex API request failed: ${await response.text()}`);
    
    const data = await response.json();
    const results = data.results || [];

    return results.map((r: any): Paper => ({
        id: `openalex_${r.id}`,
        title: r.title || "Untitled",
        authors: (r.authorships || []).map((a: any) => a.author?.display_name).filter(Boolean).join(", ") || "Unknown",
        year: r.publication_year ? String(r.publication_year) : "N/A",
        journal: r.host_venue?.display_name || "Unknown Journal",
        abstract: r.abstract_inverted_index ? Object.keys(r.abstract_inverted_index).join(" ") : "No abstract available.",
        link: r.doi ? `https://doi.org/${r.doi}` : r.id,
        source: 'OpenAlex',
    })).filter((p: Paper) => p.title !== "Untitled");
}

// ------------------------------
// 🔹 Semantic Scholar
// ------------------------------
export async function searchSemanticScholar(query: string, filters: { as_ylo: string; as_yhi: string }): Promise<Paper[]> {
    const baseUrl = "https://api.semanticscholar.org/graph/v1/paper/search";
    const params: Record<string, string> = {
        query: query.trim(),
        limit: MAX_RESULTS_PER_SOURCE.toString(),
        fields: 'title,authors,year,journal,abstract,url',
    };

    if (filters.as_ylo || filters.as_yhi) {
        const ylo = filters.as_ylo || "";
        const yhi = filters.as_yhi || "";
        params.year = ylo && yhi ? `${ylo}-${yhi}` : (ylo || yhi);
    }
    
    const url = `${baseUrl}?${new URLSearchParams(params).toString()}`;
    const response = await fetch(url);

    if (!response.ok) throw new Error(`Semantic Scholar API request failed: ${await response.text()}`);

    const data = await response.json();
    const results = data.data || [];

    return results.map((r: any): Paper => ({
        id: `semantic_${r.paperId}`,
        title: r.title || "Untitled",
        authors: (r.authors || []).map((a: any) => a.name).join(', ') || "Unknown",
        year: r.year ? String(r.year) : "N/A",
        journal: r.journal?.name || "Unknown Journal",
        abstract: r.abstract || "No abstract available.",
        link: r.url || `https://www.semanticscholar.org/paper/${r.paperId}`,
        source: 'Semantic Scholar',
    })).filter((p: Paper) => p.title !== "Untitled");
}

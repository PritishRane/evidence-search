
export interface Paper {
  id: string;
  title: string;
  authors: string;
  year: string;
  journal: string;
  abstract: string;
  link: string;
  source: 'OpenAlex' | 'PubMed' | 'Semantic Scholar';
}

export interface Search {
  id: string;
  query: string;
  filters: {
    as_ylo: string;
    as_yhi: string;
  };
  status: 'searching' | 'completed' | 'error';
  papers: Paper[];
  summary?: string;
  errorMessage?: string;
  createdAt: string;
}

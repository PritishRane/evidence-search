import React from 'react';
import type { Search } from '../types';
import { PaperCard } from './PaperCard';
import { Loader } from './Loader';
import { ErrorIcon, SummaryIcon, PapersIcon } from './Icons';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';


interface SearchResultsProps {
  search: Search;
  isLoading: boolean;
}

const LoadingSkeleton: React.FC = () => (
    <div className="space-y-8 animate-pulse">
        <div>
            <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
            <div className="space-y-2">
                <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-full"></div>
                <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-full"></div>
                <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-5/6"></div>
            </div>
        </div>
        <div>
            <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
            <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                        <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2 mb-3"></div>
                        <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-full"></div>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

export const SearchResults: React.FC<SearchResultsProps> = ({ search, isLoading }) => {
  if (isLoading) {
    return <LoadingSkeleton />;
  }
  
  if (search.status === 'error') {
    return (
      <div className="bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 px-4 py-3 rounded-lg relative flex items-start" role="alert">
        <ErrorIcon className="h-5 w-5 mr-3 mt-1"/>
        <div>
            <strong className="font-bold">Error!</strong>
            <span className="block sm:inline ml-2">{search.errorMessage || 'An unexpected error occurred.'}</span>
        </div>
      </div>
    );
  }

  if (search.status === 'completed' && !search.papers.length) {
    return (
      <div className="text-center py-10">
        <h3 className="text-xl font-semibold">No Relevant Papers Found</h3>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Try refining your search query or adjusting the filters.</p>
      </div>
    );
  }
  
  if (search.status !== 'completed') return null;

  return (
    <div className="space-y-10">
      {search.summary && (
        <section>
          <div className="flex items-center mb-4">
            <SummaryIcon className="h-7 w-7 text-primary-500 mr-3"/>
            <h2 className="text-2xl font-bold">AI Evidence Synthesis</h2>
          </div>
          <div className="p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 prose dark:prose-invert max-w-none prose-h3:font-semibold prose-h3:text-lg prose-p:text-gray-600 dark:prose-p:text-gray-300 prose-a:text-primary-600 dark:prose-a:text-primary-400">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {search.summary}
            </ReactMarkdown>
          </div>
        </section>
      )}

      {search.papers.length > 0 && (
        <section>
           <div className="flex items-center mb-4">
            <PapersIcon className="h-7 w-7 text-primary-500 mr-3"/>
            <h2 className="text-2xl font-bold">Source Papers ({search.papers.length})</h2>
          </div>
          <div className="space-y-4">
            {search.papers.map((paper) => (
              <PaperCard key={paper.id} paper={paper} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
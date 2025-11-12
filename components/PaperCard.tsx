
import React from 'react';
import type { Paper } from '../types';
import { LinkIcon } from './Icons';

interface PaperCardProps {
  paper: Paper;
}

const getSourceBadgeColor = (source: Paper['source']) => {
    switch (source) {
        case 'PubMed':
            return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
        case 'OpenAlex':
            return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
        case 'Semantic Scholar':
            return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
        default:
            return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
};

export const PaperCard: React.FC<PaperCardProps> = ({ paper }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 transition-shadow hover:shadow-md">
      <div className="flex justify-between items-start">
        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-1 pr-4">
          {paper.title}
        </h3>
        <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full whitespace-nowrap ${getSourceBadgeColor(paper.source)}`}>
            {paper.source}
        </span>
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
        {paper.authors}
      </p>
      <div className="flex items-center space-x-4 text-xs text-gray-600 dark:text-gray-300 mb-4">
        <span><strong>Year:</strong> {paper.year}</span>
        <span className="truncate"><strong>Journal:</strong> {paper.journal}</span>
      </div>
      
      <details className="group">
        <summary className="cursor-pointer text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
          View Abstract
        </summary>
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-200 dark:border-gray-700 pt-3">
          {paper.abstract}
        </p>
      </details>

      <div className="mt-4 border-t border-gray-200 dark:border-gray-700 pt-3">
        <a
          href={paper.link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center text-sm font-medium text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-200"
        >
          <LinkIcon className="h-4 w-4 mr-2" />
          View Source
        </a>
      </div>
    </div>
  );
};

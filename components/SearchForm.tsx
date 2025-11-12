
import React, { useState } from 'react';
import { SearchIcon } from './Icons';
import { Loader } from './Loader';

interface SearchFormProps {
  onSearch: (query: string, filters: { as_ylo: string; as_yhi: string; }) => void;
  isLoading: boolean;
  initialQuery?: string;
}

export const SearchForm: React.FC<SearchFormProps> = ({ onSearch, isLoading, initialQuery = '' }) => {
  const [query, setQuery] = useState(initialQuery);
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim(), { as_ylo: startYear, as_yhi: endYear });
    }
  };

  return (
    <div className="mb-8">
      <form onSubmit={handleSubmit} className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <SearchIcon className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask a clinical question or search for a topic..."
          disabled={isLoading}
          className="w-full pl-11 pr-4 py-3.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
        />
        {isLoading && (
          <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
            <Loader />
          </div>
        )}
      </form>
      <div className="flex items-center space-x-4 mt-3 text-sm text-gray-600 dark:text-gray-400">
        <span className="font-medium">Filters:</span>
        <div className="flex items-center space-x-2">
          <label htmlFor="startYear">From</label>
          <input
            id="startYear"
            type="number"
            placeholder="YYYY"
            value={startYear}
            onChange={(e) => setStartYear(e.target.value)}
            className="w-20 p-1.5 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:ring-1 focus:ring-primary-500"
            disabled={isLoading}
          />
        </div>
        <div className="flex items-center space-x-2">
          <label htmlFor="endYear">To</label>
          <input
            id="endYear"
            type="number"
            placeholder="YYYY"
            value={endYear}
            onChange={(e) => setEndYear(e.target.value)}
            className="w-20 p-1.5 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:ring-1 focus:ring-primary-500"
            disabled={isLoading}
          />
        </div>
      </div>
    </div>
  );
};

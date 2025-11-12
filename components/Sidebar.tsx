
import React from 'react';
import type { Search } from '../types';
import { PlusIcon, SearchIcon, TimeIcon } from './Icons';

interface SidebarProps {
  searches: Search[];
  activeSearchId: string | null;
  onSelectSearch: (id: string) => void;
  onCreateNew: () => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const SearchItem: React.FC<{ search: Search, isActive: boolean, onClick: () => void }> = ({ search, isActive, onClick }) => {
  const bgColor = isActive ? 'bg-primary-100 dark:bg-primary-900/50' : 'hover:bg-gray-200 dark:hover:bg-gray-700/50';
  const textColor = isActive ? 'text-primary-700 dark:text-primary-200' : 'text-gray-600 dark:text-gray-300';

  return (
    <li
      onClick={onClick}
      className={`flex items-center p-2.5 rounded-md cursor-pointer transition-colors duration-200 ${bgColor}`}
    >
      <div className="flex-shrink-0">
         <SearchIcon className={`h-5 w-5 ${textColor}`} />
      </div>
      <div className="ml-3 flex-1 overflow-hidden">
        <p className={`font-semibold text-sm truncate ${isActive ? 'text-primary-800 dark:text-white' : 'text-gray-800 dark:text-gray-100'}`}>{search.query}</p>
        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-1">
          <TimeIcon className="h-3 w-3 mr-1.5"/>
          <span>{new Date(search.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
    </li>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({ searches, activeSearchId, onSelectSearch, onCreateNew, isOpen }) => {
  return (
    <aside 
      className={`fixed top-0 left-0 h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col transition-transform duration-300 z-20 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      style={{ width: '18rem' }}
    >
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <button 
          onClick={onCreateNew}
          className="w-full flex items-center justify-center bg-primary-600 text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-primary-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-opacity-50"
        >
          <PlusIcon className="h-5 w-5 mr-2"/>
          New Research
        </button>
      </div>
      <nav className="flex-1 p-3 overflow-y-auto">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">Recent Searches</h2>
        {searches.length > 0 ? (
          <ul className="space-y-1.5">
            {searches.map(search => (
              <SearchItem 
                key={search.id}
                search={search}
                isActive={search.id === activeSearchId}
                onClick={() => onSelectSearch(search.id)}
              />
            ))}
          </ul>
        ) : (
          <div className="text-center text-gray-500 dark:text-gray-400 p-4 text-sm">
            No recent searches. Start a new one!
          </div>
        )}
      </nav>
    </aside>
  );
};


import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { SearchForm } from './components/SearchForm';
import { SearchResults } from './components/SearchResults';
import { performResearch } from './services/researchService';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Search } from './types';
import { IntroScreen } from './components/IntroScreen';
import { ErrorIcon } from './components/Icons';

const App: React.FC = () => {
  const [searches, setSearches] = useLocalStorage<Search[]>('medsynth-searches', []);
  const [activeSearchId, setActiveSearchId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (searches.length > 0 && !activeSearchId) {
      setActiveSearchId(searches[0].id);
    }
  }, [searches, activeSearchId]);

  const handleCreateSearch = useCallback(async (query: string, filters: { as_ylo: string; as_yhi: string; }) => {
    setIsLoading(true);
    setError(null);
    const newSearchId = `search_${Date.now()}`;

    const newSearch: Search = {
      id: newSearchId,
      query,
      filters,
      status: 'searching',
      createdAt: new Date().toISOString(),
      papers: [],
      summary: '',
    };
    
    setSearches(prev => [newSearch, ...prev]);
    setActiveSearchId(newSearchId);

    try {
      const { papers, summary } = await performResearch(query, filters);
      setSearches(prev => prev.map(s => s.id === newSearchId ? { ...s, status: 'completed', papers, summary } : s));
    } catch (err: any) {
      console.error(err);
      const errorMessage = err.message || 'An unknown error occurred during research.';
      setError(errorMessage);
      setSearches(prev => prev.map(s => s.id === newSearchId ? { ...s, status: 'error', errorMessage } : s));
    } finally {
      setIsLoading(false);
    }
  }, [setSearches]);

  const activeSearch = searches.find(s => s.id === activeSearchId);

  return (
    <div className="flex h-screen w-screen font-sans bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <Sidebar 
        searches={searches} 
        activeSearchId={activeSearchId}
        onSelectSearch={setActiveSearchId}
        onCreateNew={() => setActiveSearchId(null)}
        isOpen={isSidebarOpen}
        setIsOpen={setSidebarOpen}
      />
      <div className="flex flex-col flex-1 h-full transition-all duration-300" style={{ marginLeft: isSidebarOpen ? '18rem' : '0' }}>
        <Header onToggleSidebar={() => setSidebarOpen(!isSidebarOpen)} isSidebarOpen={isSidebarOpen}/>
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto">
            {error && (
              <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-6 flex items-start" role="alert">
                <ErrorIcon className="h-5 w-5 mr-3 mt-1"/>
                <div>
                  <p className="font-bold">Research Failed</p>
                  <p>{error}</p>
                </div>
              </div>
            )}
            {!activeSearchId && <IntroScreen onSearch={handleCreateSearch} isLoading={isLoading}/>}
            {activeSearchId && activeSearch ? (
              <>
                <SearchForm onSearch={handleCreateSearch} isLoading={isLoading} initialQuery={activeSearch.query} />
                <SearchResults search={activeSearch} isLoading={isLoading && activeSearch.status === 'searching'}/>
              </>
            ) : null }
             {activeSearchId && !activeSearch && searches.length > 0 && (
                <div className="text-center py-20">
                    <h2 className="text-2xl font-semibold text-gray-500">Search not found.</h2>
                    <p className="text-gray-400 mt-2">Please select a search from the sidebar or start a new one.</p>
                </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;

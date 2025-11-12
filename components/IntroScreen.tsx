
import React, { useState } from 'react';
import { LogoIcon, SearchIcon } from './Icons';
import { Loader } from './Loader';

interface IntroScreenProps {
  onSearch: (query: string, filters: { as_ylo: string; as_yhi: string; }) => void;
  isLoading: boolean;
}

const exampleQueries = [
    "Efficacy of metformin in non-diabetic PCOS",
    "Long-term outcomes of pediatric kidney transplantation",
    "Role of GLP-1 agonists in cardiovascular risk reduction",
    "CRISPR-Cas9 applications in sickle cell anemia",
];

export const IntroScreen: React.FC<IntroScreenProps> = ({ onSearch, isLoading }) => {
    const [query, setQuery] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            onSearch(query.trim(), { as_ylo: '', as_yhi: '' });
        }
    };
    
    const handleExampleClick = (exampleQuery: string) => {
        setQuery(exampleQuery);
        onSearch(exampleQuery, { as_ylo: '', as_yhi: '' });
    };

    return (
        <div className="flex flex-col items-center justify-center h-full -mt-16">
            <div className="text-center">
                <LogoIcon className="h-20 w-20 text-primary-500 mx-auto mb-4" />
                <h1 className="text-4xl font-extrabold text-gray-800 dark:text-white mb-2">MedSynth AI Research Assistant</h1>
                <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
                    Your AI partner for rapid, evidence-based medical literature synthesis.
                </p>
            </div>

            <div className="w-full max-w-2xl mt-12">
                <form onSubmit={handleSubmit} className="relative">
                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                        <SearchIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Ask a clinical question to begin..."
                        disabled={isLoading}
                        className="w-full pl-12 pr-5 py-4 border-2 border-gray-300 dark:border-gray-600 rounded-full bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 text-lg"
                    />
                     {isLoading && (
                        <div className="absolute inset-y-0 right-0 pr-5 flex items-center">
                            <Loader />
                        </div>
                    )}
                </form>

                <div className="mt-8 text-center">
                    <h3 className="text-md font-semibold text-gray-600 dark:text-gray-300 mb-4">Or try an example:</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {exampleQueries.map((ex, i) => (
                             <button 
                                key={i}
                                onClick={() => handleExampleClick(ex)}
                                disabled={isLoading}
                                className="p-3 bg-gray-200 dark:bg-gray-700/50 rounded-lg text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                             >
                                {ex}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};


import React from 'react';
import { MenuIcon, XIcon, LogoIcon } from './Icons';

interface HeaderProps {
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar, isSidebarOpen }) => {
  return (
    <header className="bg-white dark:bg-gray-800/50 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center">
        <button onClick={onToggleSidebar} className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 mr-4">
          {isSidebarOpen ? <XIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
        </button>
        <div className="flex items-center space-x-3">
          <LogoIcon className="h-8 w-8 text-primary-500" />
          <h1 className="text-xl font-bold text-gray-800 dark:text-white hidden sm:block">
            MedSynth AI
          </h1>
        </div>
      </div>
    </header>
  );
};

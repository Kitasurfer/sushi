'use client';

import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MenuSearchProps {
  value?: string;
  onChange?: (query: string) => void;
  onSearchChange?: (query: string) => void;
  currentQuery?: string;
}

export function MenuSearch({ value = '', onChange, onSearchChange, currentQuery = '' }: MenuSearchProps) {
  const [localQuery, setLocalQuery] = useState(value || currentQuery);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setLocalQuery(newValue);
    if (onChange) onChange(newValue);
    if (onSearchChange) onSearchChange(newValue);
  };

  const clearSearch = () => {
    setLocalQuery('');
    if (onChange) onChange('');
    if (onSearchChange) onSearchChange('');
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          type="text"
          placeholder="Suche nach Gerichten..."
          value={localQuery}
          onChange={handleInputChange}
          className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
        />
        {localQuery && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
            onClick={clearSearch}
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { ManualEntry, Comment } from './types';
import { ManualItem } from './components/ManualItem';
import { GeminiAnalysis } from './components/GeminiAnalysis';
import { BookOpen, Plus, Search, Filter } from 'lucide-react';

const STORAGE_KEY = 'my-manual-entries';

type FilterStatus = 'all' | 'confirmed' | 'unconfirmed';

function App() {
  const [entries, setEntries] = useState<ManualEntry[]>([]);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setEntries(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved entries", e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save to local storage whenever entries change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    }
  }, [entries, isLoaded]);

  const addEntry = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const newEntry: ManualEntry = {
      id: crypto.randomUUID(),
      content: inputText.trim(),
      usageCount: 0,
      createdAt: Date.now(),
      comments: []
    };

    setEntries(prev => [newEntry, ...prev]);
    setInputText('');
  };

  const handleIncrement = (id: string) => {
    setEntries(prev => prev.map(entry => {
      if (entry.id === id) {
        return { ...entry, usageCount: entry.usageCount + 1 };
      }
      return entry;
    }));
  };

  const handleUpdate = (id: string, newContent: string) => {
    setEntries(prev => prev.map(entry => {
      if (entry.id === id) {
        return { ...entry, content: newContent };
      }
      return entry;
    }));
  };

  const handleDelete = (id: string) => {
    if (window.confirm('정말 삭제하시겠습니까?')) {
      setEntries(prev => prev.filter(entry => entry.id !== id));
    }
  };

  const handleAddComment = (entryId: string, content: string) => {
    const newComment: Comment = {
      id: crypto.randomUUID(),
      content,
      createdAt: Date.now()
    };

    setEntries(prev => prev.map(entry => {
      if (entry.id === entryId) {
        return { 
          ...entry, 
          comments: [...(entry.comments || []), newComment] 
        };
      }
      return entry;
    }));
  };

  const handleDeleteComment = (entryId: string, commentId: string) => {
    setEntries(prev => prev.map(entry => {
      if (entry.id === entryId) {
        return {
          ...entry,
          comments: (entry.comments || []).filter(c => c.id !== commentId)
        };
      }
      return entry;
    }));
  };

  const confirmedCount = entries.filter(e => e.usageCount >= 3).length;

  // Filter and Search Logic
  const filteredEntries = entries.filter(entry => {
    const matchesSearch = entry.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    if (filterStatus === 'confirmed') return entry.usageCount >= 3;
    if (filterStatus === 'unconfirmed') return entry.usageCount < 3;
    return true;
  });

  return (
    <div className="min-h-screen pb-20 bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <BookOpen size={24} />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">나 사용법</h1>
          </div>
          <div className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            확정된 사용법 <span className="text-indigo-600 font-bold ml-1">{confirmedCount}</span>개
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        
        {/* Intro Section */}
        <section className="text-center space-y-2 mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            나를 다루는 가장 완벽한 방법
          </h2>
          <p className="text-slate-500">
            나만의 습관, 취향, 규칙을 메모하세요.<br />
            3번 이상 반복되면 금테를 둘러 <strong className="text-yellow-600">공식 사용법</strong>으로 확정해드립니다.
          </p>
        </section>

        {/* Input Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-1">
          <form onSubmit={addEntry} className="flex gap-2 p-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="예: 회사에서 노는 것이 제일 재미있다."
              className="flex-1 px-4 py-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none placeholder:text-slate-400 text-slate-700"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-6 rounded-xl font-medium transition-colors flex items-center gap-2"
            >
              <Plus size={20} />
              <span className="hidden sm:inline">등록</span>
            </button>
          </form>
        </section>

        {/* Search & Filter Controls */}
        <section className="flex flex-col sm:flex-row gap-4 justify-between items-center sticky top-20 z-20 bg-slate-50/90 backdrop-blur-sm py-2">
          <div className="relative w-full sm:w-auto flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="사용법 검색..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-full border border-slate-200 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none transition-all text-sm"
            />
          </div>
          
          <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm w-full sm:w-auto">
            <button 
              onClick={() => setFilterStatus('all')}
              className={`flex-1 sm:flex-none px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${filterStatus === 'all' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
            >
              전체
            </button>
            <button 
              onClick={() => setFilterStatus('confirmed')}
              className={`flex-1 sm:flex-none px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${filterStatus === 'confirmed' ? 'bg-yellow-50 text-yellow-700' : 'text-slate-500 hover:text-slate-700'}`}
            >
              확정됨
            </button>
            <button 
              onClick={() => setFilterStatus('unconfirmed')}
              className={`flex-1 sm:flex-none px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${filterStatus === 'unconfirmed' ? 'bg-slate-100 text-slate-700' : 'text-slate-500 hover:text-slate-700'}`}
            >
              미확정
            </button>
          </div>
        </section>

        {/* List Section */}
        <section className="space-y-4">
          {entries.length === 0 ? (
            <div className="text-center py-20 opacity-50">
              <BookOpen size={48} className="mx-auto mb-4 text-slate-300" />
              <p className="text-lg text-slate-400">아직 등록된 사용법이 없습니다.</p>
              <p className="text-sm text-slate-400">첫 번째 사용법을 등록해보세요!</p>
            </div>
          ) : filteredEntries.length === 0 ? (
             <div className="text-center py-12 opacity-60">
              <Filter size={32} className="mx-auto mb-3 text-slate-300" />
              <p className="text-slate-500">검색 조건에 맞는 사용법이 없습니다.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredEntries.map(entry => (
                <ManualItem
                  key={entry.id}
                  entry={entry}
                  onIncrement={handleIncrement}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                  onAddComment={handleAddComment}
                  onDeleteComment={handleDeleteComment}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Gemini Analysis Feature */}
      <GeminiAnalysis entries={entries} />
    </div>
  );
}

export default App;
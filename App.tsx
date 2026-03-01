
import React, { useState, useEffect } from 'react';
import { fetchLiveMusicEvents } from './services/gemini';
import { SearchParams, GroundingSource } from './types';
import DotVisualizer from './components/DotVisualizer';

const GENRES = ['All', 'Rock', 'Jazz', 'Indie', 'Electronic', 'Classical', 'Hip Hop', 'Country', 'Blues', 'Folk'];
const PRICES = ['Any', 'Free', 'Under $20', '$20 - $50', '$50+'];
const RADIUS_OPTIONS = [5, 10, 25, 50, 100];

const App: React.FC = () => {
  const [params, setParams] = useState<SearchParams>({
    location: '',
    radius: 25,
    genre: 'All',
    price: 'Any'
  });
  
  const [results, setResults] = useState<{ text: string; sources: GroundingSource[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Auto-detect location on mount
  useEffect(() => {
    if (navigator.geolocation && !params.location) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          setParams(prev => ({ ...prev, location: 'Nearby' }));
        },
        () => {
          console.log("Geolocation permission denied.");
        }
      );
    }
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLiveMusicEvents(params);
      setResults(data);
      setHasSearched(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Re-trigger search when filters change after initial search
  useEffect(() => {
    if (hasSearched && !loading) {
      handleSearch();
    }
  }, [params.genre, params.price]);

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8 relative overflow-hidden transition-all duration-700">
      <DotVisualizer />
      
      {/* Header - Shrunk if results are shown */}
      <header className={`max-w-4xl w-full text-center transition-all duration-700 ${hasSearched ? 'mb-8 mt-4 scale-90' : 'mb-12 mt-20'}`}>
        <div className="flex justify-center mb-4">
          <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(59,130,246,0.6)]"></div>
        </div>
        <h1 className="serif text-4xl md:text-5xl font-semibold text-slate-800 mb-4 tracking-tight">
          Blue Dot Live
        </h1>
        {!hasSearched && (
          <p className="text-slate-500 max-w-xl mx-auto text-lg font-light leading-relaxed animate-in fade-in duration-1000">
            Connecting you to the local rhythm. Enter your city to discover the live music grid.
          </p>
        )}
      </header>

      {/* Main Container */}
      <main className="max-w-4xl w-full">
        
        {/* Search Panel */}
        <div className={`bg-white/70 backdrop-blur-md rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-200/40 border border-slate-100 transition-all duration-500 mb-8 ${!hasSearched ? 'mx-auto max-w-2xl' : ''}`}>
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
            
            {/* Step 1 Fields: City & Radius */}
            <div className={`${hasSearched ? 'md:col-span-4' : 'md:col-span-8'} space-y-2`}>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">City / Location</label>
              <input 
                type="text"
                placeholder="e.g. Austin, TX"
                className="w-full px-5 py-4 rounded-2xl bg-white border border-slate-200 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-400 transition-all text-slate-700 placeholder:text-slate-300"
                value={params.location}
                onChange={(e) => setParams({ ...params, location: e.target.value })}
                required
              />
            </div>

            <div className={`${hasSearched ? 'md:col-span-3' : 'md:col-span-4'} space-y-2`}>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Radius</label>
              <select 
                className="w-full px-5 py-4 rounded-2xl bg-white border border-slate-200 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-400 transition-all text-slate-700 appearance-none"
                value={params.radius}
                onChange={(e) => setParams({ ...params, radius: parseInt(e.target.value) })}
              >
                {RADIUS_OPTIONS.map(r => <option key={r} value={r}>{r} miles</option>)}
              </select>
            </div>

            {/* Step 2 Fields: Revealed after first search */}
            {hasSearched && (
              <>
                <div className="md:col-span-2 space-y-2 animate-in slide-in-from-top-2 duration-500">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Genre</label>
                  <select 
                    className="w-full px-4 py-4 rounded-2xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all text-sm text-slate-700"
                    value={params.genre}
                    onChange={(e) => setParams({ ...params, genre: e.target.value })}
                  >
                    {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>

                <div className="md:col-span-3 space-y-2 animate-in slide-in-from-top-2 duration-700">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Price</label>
                  <select 
                    className="w-full px-4 py-4 rounded-2xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all text-sm text-slate-700"
                    value={params.price}
                    onChange={(e) => setParams({ ...params, price: e.target.value })}
                  >
                    {PRICES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </>
            )}

            {/* Initial Search Button */}
            {!hasSearched && (
              <div className="md:col-span-12 mt-4">
                <button 
                  type="submit"
                  disabled={loading}
                  className={`w-full py-5 rounded-2xl font-medium text-lg transition-all shadow-xl shadow-blue-500/10 ${
                    loading 
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                    : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-500/20 active:scale-[0.98]'
                  }`}
                >
                  {loading ? 'Analyzing Local Data...' : 'Find Live Music'}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Loading Overlay for secondary fetches */}
        {loading && hasSearched && (
          <div className="text-center py-12 animate-pulse">
            <p className="text-slate-400 text-sm tracking-widest uppercase">Updating results for your preferences...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl border border-red-100 flex items-center gap-3 mb-8">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Results Section */}
        {results && !loading && (
          <section className="space-y-8 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-sm border border-slate-100">
              <div className="flex items-center gap-3 mb-10 border-b border-slate-50 pb-6">
                <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
                <div>
                  <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Pulse Check</h2>
                  <p className="text-slate-500 text-sm mt-0.5">Live music found in the {params.location} area.</p>
                </div>
              </div>
              
              <div className="prose prose-slate max-w-none">
                <div className="whitespace-pre-wrap leading-relaxed text-slate-700 space-y-6">
                  {results.text.split('\n').map((line, i) => {
                    const trimmedLine = line.trim();
                    if (trimmedLine.startsWith('###') || trimmedLine.startsWith('##')) {
                      return <h3 key={i} className="text-2xl serif font-semibold text-slate-800 mt-10 mb-4">{trimmedLine.replace(/^#+ /, '')}</h3>;
                    }
                    if (trimmedLine.match(/^\d+\./) || trimmedLine.startsWith('*') || trimmedLine.startsWith('-')) {
                      return <div key={i} className="pl-6 border-l-2 border-slate-100 py-1 text-slate-600 my-2 hover:border-blue-200 transition-colors">{trimmedLine}</div>;
                    }
                    if (trimmedLine === "") return <div key={i} className="h-4"></div>;
                    return <p key={i} className="text-slate-600 leading-relaxed font-light">{trimmedLine}</p>;
                  })}
                </div>
              </div>
            </div>

            {/* Source Grounding Links */}
            {results.sources.length > 0 && (
              <div className="bg-slate-50/50 backdrop-blur-sm rounded-[2rem] p-8 border border-slate-100">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">Verified Signal Sources</h3>
                <div className="flex flex-wrap gap-3">
                  {results.sources.map((src, idx) => (
                    <a 
                      key={idx} 
                      href={src.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="group flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-full text-xs text-slate-500 hover:text-blue-600 hover:border-blue-300 transition-all shadow-sm hover:shadow-md"
                    >
                      <svg className="w-3 h-3 opacity-50 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      {src.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto py-10 text-slate-300 text-[10px] font-medium uppercase tracking-[0.3em] flex flex-col items-center gap-4">
        <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
        <span>Blue Dot Technology — Systems of Discovery</span>
      </footer>
    </div>
  );
};

export default App;


import React, { useState, useRef, useEffect } from 'react';
import { editImage } from './services/geminiService';
import { Button } from './components/Button';
import { ImageState } from './types';

const App: React.FC = () => {
  const [images, setImages] = useState<ImageState>({
    original: null,
    edited: null,
    mimeType: null,
  });
  const [prompt, setPrompt] = useState<string>("Change the hair in the image to white");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError("Please upload a valid image file.");
        return;
      }
      setError(null);
      const reader = new FileReader();
      reader.onload = (event) => {
        setImages({
          original: event.target?.result as string,
          edited: null,
          mimeType: file.type,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!isOnline) {
      setError("Cloud connection required. Please reconnect to use AI Alchemy.");
      return;
    }
    if (!images.original || !images.mimeType) {
      setError("Please upload an image first.");
      return;
    }
    if (!prompt.trim()) {
      setError("Please enter an instruction for the AI.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await editImage(prompt, images.original, images.mimeType);
      setImages(prev => ({ ...prev, edited: result }));
    } catch (err: any) {
      setError(err.message || "Failed to edit image.");
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = () => {
    if (images.edited) {
      const link = document.createElement('a');
      link.href = images.edited;
      link.download = `lumina-edited-${Date.now()}.png`;
      link.click();
    }
  };

  const clear = () => {
    setImages({ original: null, edited: null, mimeType: null });
    setError(null);
    setPrompt("Change the hair in the image to white");
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8 bg-slate-950 text-slate-50 selection:bg-indigo-500/30">
      {/* Header */}
      <header className="w-full max-w-6xl mb-12 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3 group">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-300">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              Lumina Alchemist
            </h1>
            <div className="flex items-center gap-2">
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">v1.2 Stable</p>
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase flex items-center gap-1 border ${
                isOnline 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
              }`}>
                <span className={`w-1 h-1 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
                {isOnline ? 'Online' : 'Offline Mode'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {images.original && (
            <Button variant="ghost" onClick={clear}>
              Reset Session
            </Button>
          )}
        </div>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl backdrop-blur-xl shadow-2xl relative overflow-hidden">
            {!isOnline && (
              <div className="absolute top-0 left-0 w-full h-1 bg-amber-500/50"></div>
            )}
            
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-indigo-500' : 'bg-amber-500'}`}></span>
              Workspace
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Source Image</label>
                <div 
                  className={`relative group cursor-pointer border-2 border-dashed rounded-2xl transition-all duration-300 ${
                    images.original 
                      ? 'border-indigo-500/50 bg-indigo-500/5' 
                      : 'border-slate-800 hover:border-slate-700 hover:bg-slate-800/50'
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={handleFileChange} 
                    accept="image/*" 
                  />
                  <div className="p-6 text-center">
                    {images.original ? (
                      <div className="flex items-center justify-center gap-2 text-indigo-400">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="font-medium text-sm">Image Uploaded</span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex justify-center">
                          <svg className="w-8 h-8 text-slate-600 group-hover:text-slate-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                          </svg>
                        </div>
                        <p className="text-sm text-slate-500">Click to upload</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Refinement Instruction</label>
                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. Change the hair to white..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none h-32"
                />
              </div>

              {!isOnline && (
                <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400 text-xs leading-relaxed">
                  <p className="font-bold mb-1">⚡ Offline Mode Active</p>
                  AI processing requires an internet connection to reach Gemini's neural servers. Please reconnect to perform edits.
                </div>
              )}

              {error && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm flex items-start gap-2">
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {error}
                </div>
              )}

              <Button 
                onClick={handleEdit} 
                className="w-full" 
                isLoading={loading}
                disabled={!images.original || !isOnline}
              >
                {isOnline ? 'Invoke Alchemist' : 'Cloud Disconnected'}
              </Button>
            </div>
          </div>

          <div className="bg-slate-900/30 p-6 rounded-3xl border border-slate-800/50">
            <h3 className="text-xs font-bold text-slate-600 uppercase tracking-widest mb-4">Connectivity</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">UI Assets</span>
                <span className="text-emerald-500 font-medium">Cached Offline</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Gemini Cloud</span>
                <span className={isOnline ? 'text-emerald-500 font-medium' : 'text-rose-500 font-medium'}>
                  {isOnline ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-grow">
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center px-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Original Input</span>
              </div>
              <div className="relative aspect-[3/4] bg-slate-900 rounded-[2.5rem] overflow-hidden border border-slate-800/50 shadow-2xl flex items-center justify-center group">
                {images.original ? (
                  <img src={images.original} alt="Original" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                ) : (
                  <div className="text-slate-700 flex flex-col items-center gap-4">
                    <svg className="w-16 h-16 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-sm font-medium opacity-50 italic">Awaiting source...</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center px-1">
                <span className="text-xs font-bold text-indigo-500/80 uppercase tracking-widest">Alchemy Output</span>
                {images.edited && (
                  <button 
                    onClick={downloadImage}
                    className="text-xs font-semibold text-slate-400 hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download
                  </button>
                )}
              </div>
              <div className={`relative aspect-[3/4] bg-slate-900 rounded-[2.5rem] overflow-hidden border transition-all duration-500 flex items-center justify-center ${
                images.edited ? 'border-indigo-500/30 shadow-[0_0_50px_-12px_rgba(99,102,241,0.2)]' : 'border-slate-800/50 shadow-2xl'
              }`}>
                {loading ? (
                  <div className="flex flex-col items-center gap-6">
                    <div className="relative">
                      <div className="w-20 h-20 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-10 h-10 bg-indigo-500/10 rounded-full animate-pulse"></div>
                      </div>
                    </div>
                    <p className="text-indigo-400 font-semibold animate-pulse">Transmuting...</p>
                  </div>
                ) : images.edited ? (
                  <img src={images.edited} alt="Edited" className="w-full h-full object-cover animate-in fade-in zoom-in duration-1000" />
                ) : (
                  <div className="text-slate-700 flex flex-col items-center gap-4">
                    <svg className="w-16 h-16 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <p className="text-sm font-medium opacity-50 italic">Ready for transmutation</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-20 py-8 border-t border-slate-900 w-full max-w-6xl text-center">
        <p className="text-slate-600 text-sm">
          &copy; {new Date().getFullYear()} Lumina Alchemist. Designed for high-fidelity creative editing.
        </p>
      </footer>
    </div>
  );
};

export default App;

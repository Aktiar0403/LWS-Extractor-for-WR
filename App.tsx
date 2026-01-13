
import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { LeaderboardEntry, ProcessingStatus, ViewState } from './types';
import { processImage } from './services/geminiService';
import FileUploader from './components/FileUploader';
import LeaderboardTable from './components/LeaderboardTable';
import Controls from './components/Controls';

const INITIAL_ROWS = 200;

function App() {
  const [view, setView] = useState<ViewState>('login');
  const [warzone, setWarzone] = useState<string>('');
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [showReport, setShowReport] = useState(false);
  const [entries, setEntries] = useState<LeaderboardEntry[]>(() => 
    Array.from({ length: INITIAL_ROWS }, (_, i) => ({
      rank: i + 1,
      alliance: '',
      name: '',
      power: '',
      warzone: '',
      isFilled: false
    }))
  );
  
  const [loginData, setLoginData] = useState({ userId: '', email: '', password: '' });
  const [loginError, setLoginError] = useState('');

  const [status, setStatus] = useState<ProcessingStatus>({
    total: 0,
    processed: 0,
    isProcessing: false
  });

  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [finalTime, setFinalTime] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginData.userId === '1' && loginData.email && loginData.password.length >= 6) {
      setView('instructions');
    } else {
      setLoginError('AUTH_DENIED: UID 1 Required. Check offline Admin channels.');
    }
  };

  const handleFileQueue = useCallback((files: File[]) => {
    if (files.length > 30) {
      alert("LIMIT_REACHED: Maximum 30 screenshots per batch.");
      setPendingFiles(files.slice(0, 30));
    } else {
      setPendingFiles(prev => [...prev, ...files]);
    }
    setFinalTime(null);
    setElapsedTime(0);
    setShowReport(false);
  }, []);

  const startExtraction = async () => {
    if (!warzone) {
      alert("INPUT_REQUIRED: Enter Target Warzone Number first.");
      return;
    }
    if (pendingFiles.length === 0) return;
    
    const totalFiles = pendingFiles.length;
    setStatus({ total: totalFiles, processed: 0, isProcessing: true });
    setFinalTime(null);
    setElapsedTime(0);
    setShowReport(false);
    
    const startTime = Date.now();
    timerRef.current = window.setInterval(() => {
      setElapsedTime((Date.now() - startTime) / 1000);
    }, 100);

    const filesToProcess = [...pendingFiles];
    setPendingFiles([]);

    const promises = filesToProcess.map(async (file) => {
      try {
        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(file);
        });
        const result = await processImage(base64);
        setStatus(s => ({ ...s, processed: s.processed + 1 }));
        return result;
      } catch (err) {
        return [];
      }
    });

    try {
      const results = await Promise.all(promises);
      setEntries(prev => {
        const next = [...prev];
        const wz = warzone.replace('WZ-', '').replace('#', '');
        results.flat().forEach(data => {
          const idx = data.rank - 1;
          if (idx >= 0 && idx < INITIAL_ROWS && !next[idx].isFilled) {
            next[idx] = {
              ...next[idx],
              alliance: data.alliance,
              name: data.name,
              power: data.power,
              warzone: wz,
              isFilled: true
            };
          }
        });
        return next;
      });
      setShowReport(true);
    } finally {
      if (timerRef.current) clearInterval(timerRef.current);
      setFinalTime((Date.now() - startTime) / 1000);
      setStatus(s => ({ ...s, isProcessing: false }));
    }
  };

  const handleClear = () => {
    if (confirm("PURGE_DATA: Confirm system wipe?")) {
      setEntries(Array.from({ length: INITIAL_ROWS }, (_, i) => ({
        rank: i + 1, alliance: '', name: '', power: '', warzone: '', isFilled: false
      })));
      setPendingFiles([]);
      setStatus({ total: 0, processed: 0, isProcessing: false });
      setFinalTime(null);
      setElapsedTime(0);
      setShowReport(false);
    }
  };

  const filledCount = useMemo(() => entries.filter(e => e.isFilled).length, [entries]);
  const bracketRanks = useMemo(() => 
    entries
      .filter(e => e.isFilled && (e.name.includes('[') || e.name.includes(']')))
      .map(e => e.rank), 
  [entries]);

  const missingRanks = useMemo(() => entries.filter(e => !e.isFilled).map(e => e.rank), [entries]);

  if (view === 'login') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050505] px-4">
        <div className="w-full max-w-md bg-[#0a0a0a] p-10 rounded-none border-2 border-[#1a1a1a] shadow-[0_0_50px_rgba(0,0,0,0.5)] relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-[#39FF14]"></div>
          <div className="text-center mb-10">
            <h1 className="text-4xl font-black neon-text uppercase tracking-tighter italic">LWS<span className="text-white">_ACCESS</span></h1>
            <p className="text-gray-500 text-[9px] mt-2 uppercase tracking-[0.3em] font-bold">Admin Credentials via Offline Channel</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-[9px] font-black text-gray-600 uppercase mb-2 ml-1 tracking-widest">User ID</label>
              <input required type="text" placeholder="Provided by Admin" 
                className="w-full bg-black border border-[#1a1a1a] rounded-none py-4 px-5 text-[#39FF14] focus:border-[#39FF14] outline-none font-mono text-xs transition-all"
                value={loginData.userId} onChange={e => setLoginData({...loginData, userId: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-[9px] font-black text-gray-600 uppercase mb-2 ml-1 tracking-widest">Admin Mail</label>
              <input required type="email" placeholder="mail@lwserver.com" 
                className="w-full bg-black border border-[#1a1a1a] rounded-none py-4 px-5 text-[#39FF14] focus:border-[#39FF14] outline-none font-mono text-xs transition-all"
                value={loginData.email} onChange={e => setLoginData({...loginData, email: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-[9px] font-black text-gray-600 uppercase mb-2 ml-1 tracking-widest">Secure Password</label>
              <input required type="password" placeholder="••••••••" 
                className="w-full bg-black border border-[#1a1a1a] rounded-none py-4 px-5 text-[#39FF14] focus:border-[#39FF14] outline-none font-mono text-xs transition-all"
                value={loginData.password} onChange={e => setLoginData({...loginData, password: e.target.value})}
              />
            </div>
            {loginError && <div className="bg-red-950/20 border border-red-900 text-red-500 text-[10px] font-black p-3 text-center uppercase tracking-widest">{loginError}</div>}
            <button className="w-full neon-bg text-black font-black py-5 rounded-none transition-all active:scale-[0.98] uppercase tracking-[0.2em] text-xs neon-button">
              Initiate Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (view === 'instructions') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050505] px-4 py-8">
        <div className="w-full max-w-3xl bg-[#0a0a0a] p-12 rounded-none border border-[#1a1a1a] shadow-2xl relative">
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-10 flex items-center gap-4">
            <span className="neon-bg text-black px-3 py-1 text-xl italic">SOP</span>
            <span className="neon-text">Extraction Protocol</span>
          </h2>
          
          <div className="grid gap-6">
            {[
              { 
                step: "01", 
                title: "CAPTURE INTEL", 
                text: "Open 'Total Hero Power Rankings'. Take one screenshot per page (approx. 8-9 players visible). Repeat until Rank 200 is reached (approx. 22-25 images). Estimated time: 3 min." 
              },
              { 
                step: "02", 
                title: "WARZONE INDEX", 
                text: "Before uploading, you MUST input the Warzone number in the Command Input section." 
              },
              { 
                step: "03", 
                title: "BATCH UPLOAD", 
                text: "Upload up to 30 screenshots at once for the same warzone. Start extraction and wait for neural parsing to complete." 
              },
              { 
                step: "04", 
                title: "DATA CLEANING", 
                text: "Review the 'Intel Report'. If names contain brackets, manually clean those specific row numbers in the table or the exported Excel." 
              }
            ].map((s, i) => (
              <div key={i} className="flex gap-6 border-l-2 border-[#1a1a1a] hover:border-[#39FF14] transition-all pl-8 py-2">
                <span className="neon-text font-black text-lg font-mono">{s.step}</span>
                <div>
                  <h3 className="text-white font-black text-[11px] uppercase tracking-widest mb-1">{s.title}</h3>
                  <p className="text-gray-500 text-[11px] leading-relaxed">{s.text}</p>
                </div>
              </div>
            ))}
          </div>

          <button onClick={() => setView('app')} className="mt-12 w-full neon-bg text-black font-black py-6 rounded-none flex items-center justify-center gap-4 transition-all active:scale-[0.98] shadow-lg uppercase tracking-[0.2em] text-sm neon-button">
            Launch Terminal
            <i className="fa-solid fa-terminal text-xs"></i>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <header className="mb-10 flex flex-col lg:flex-row justify-between items-end lg:items-center gap-6 border-b border-[#1a1a1a] pb-8">
        <div className="flex items-center gap-6">
          <div className="neon-bg w-14 h-14 rounded-none flex items-center justify-center shadow-lg">
            <i className="fa-solid fa-microchip text-3xl text-black"></i>
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tighter neon-text uppercase italic">
              LWS<span className="text-white">_CORE</span>
            </h1>
            <p className="text-gray-500 text-[9px] font-black uppercase tracking-[0.2em] mt-1">Status: Active • User_1 • Admin Session</p>
          </div>
        </div>
        
        <div className="flex items-center gap-10">
          <div className="text-right">
            <div className="text-[9px] text-gray-600 uppercase font-black tracking-widest mb-1">Process Clock</div>
            <div className={`text-2xl font-mono font-black ${status.isProcessing ? 'neon-text animate-pulse' : 'text-white'}`}>
              {finalTime !== null ? `${finalTime.toFixed(1)}s` : `${elapsedTime.toFixed(1)}s`}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[9px] text-gray-600 uppercase font-black tracking-widest mb-1">Extraction Count</div>
            <div className={`text-2xl font-mono font-black ${filledCount === 200 ? 'neon-text' : 'text-white'}`}>
              {filledCount}/200
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleClear} className="w-12 h-12 flex items-center justify-center bg-[#0a0a0a] border border-[#1a1a1a] text-gray-600 hover:text-red-500 hover:border-red-500 transition-all shadow-sm">
              <i className="fa-solid fa-trash-can"></i>
            </button>
            <button onClick={() => setView('login')} className="w-12 h-12 flex items-center justify-center bg-[#0a0a0a] border border-[#1a1a1a] text-gray-600 hover:neon-text hover:neon-border transition-all shadow-sm">
              <i className="fa-solid fa-power-off"></i>
            </button>
          </div>
        </div>
      </header>

      {showReport && !status.isProcessing && (
        <div className={`mb-8 p-6 rounded-none border-2 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl ${bracketRanks.length > 0 ? 'bg-red-950/10 border-red-900/50' : 'bg-emerald-950/10 border-[#39FF14]/30'}`}>
          <div className="flex items-center gap-5">
            <div className={`w-12 h-12 flex items-center justify-center text-black font-black text-xl shadow-lg ${bracketRanks.length > 0 ? 'bg-red-600' : 'neon-bg'}`}>
              {bracketRanks.length > 0 ? '!' : '✓'}
            </div>
            <div>
              <h4 className={`font-black text-xs uppercase tracking-[0.2em] ${bracketRanks.length > 0 ? 'text-red-500' : 'neon-text'}`}>
                {bracketRanks.length > 0 ? 'BRACKET_DETECTION_ALERT' : 'EXTRACTION_SUCCESS'}
              </h4>
              <p className="text-gray-400 text-[10px] mt-1 font-bold uppercase">
                {filledCount} Players Extracted. {filledCount < 200 ? `Missing ${200 - filledCount} ranks.` : '200/200 Quota Reached.'}
              </p>
            </div>
          </div>
          
          {bracketRanks.length > 0 ? (
            <div className="bg-black border border-red-900/50 p-4 max-w-md w-full">
              <p className="text-red-500 text-[9px] font-black uppercase mb-2 tracking-widest">Action Required: Clean Brackets in Rows</p>
              <div className="text-[10px] text-red-400 font-mono break-all leading-tight">
                {bracketRanks.join(', ')}
              </div>
            </div>
          ) : (
            <div className="text-[#39FF14] text-[9px] font-black uppercase tracking-[0.3em] italic">
              All records verified clear of brackets.
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-[#0a0a0a] p-8 rounded-none border border-[#1a1a1a] shadow-2xl">
            <h2 className="text-xs font-black mb-8 flex items-center gap-3 text-white uppercase tracking-[0.3em]">
              <i className="fa-solid fa-terminal neon-text"></i> Command Input
            </h2>
            <div className="space-y-8">
              <div>
                <label className="block text-[9px] font-black text-gray-600 uppercase mb-3 ml-1 tracking-[0.4em]">Target Warzone #</label>
                <input 
                  type="text" placeholder="e.g. 734" value={warzone}
                  onChange={(e) => setWarzone(e.target.value)}
                  className="w-full bg-black border border-[#1a1a1a] rounded-none py-4 px-5 focus:border-[#39FF14] outline-none text-[#39FF14] font-mono text-xs transition-all uppercase placeholder:text-gray-800"
                />
              </div>
              
              <FileUploader onUpload={handleFileQueue} disabled={status.isProcessing} />
              
              {pendingFiles.length > 0 && !status.isProcessing && (
                <button onClick={startExtraction} className="w-full neon-bg text-black font-black py-6 rounded-none uppercase tracking-[0.3em] flex items-center justify-center gap-4 transition-all animate-pulse neon-button text-xs">
                  <i className="fa-solid fa-bolt-lightning text-sm"></i>
                  Extract Queue ({pendingFiles.length})
                </button>
              )}
            </div>
          </div>

          <div className="bg-[#0a0a0a] p-8 rounded-none border border-[#1a1a1a] shadow-2xl">
             <Controls entries={entries} warzone={warzone} disabled={filledCount === 0 || status.isProcessing} />
          </div>

          {status.isProcessing && (
            <div className="bg-[#39FF14]/5 border-2 border-[#39FF14]/30 p-8 rounded-none">
               <div className="flex items-center justify-between mb-6">
                  <span className="neon-text font-black text-[10px] uppercase flex items-center gap-3 tracking-[0.2em]">
                    <i className="fa-solid fa-atom fa-spin"></i> Analyzing Intel...
                  </span>
                  <span className="neon-text text-[10px] font-mono font-black">{status.processed} / {status.total}</span>
               </div>
               <div className="w-full bg-black h-1 rounded-none overflow-hidden border border-[#1a1a1a]">
                  <div className="neon-bg h-full transition-all duration-300" style={{ width: `${(status.processed / status.total) * 100}%` }}></div>
               </div>
               <p className="mt-4 text-[8px] text-gray-600 font-mono text-center uppercase tracking-widest animate-pulse">Neural decoding in progress...</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-8">
           <LeaderboardTable entries={entries} />
        </div>
      </div>
    </div>
  );
}

export default App;

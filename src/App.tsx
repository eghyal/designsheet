import { useState, lazy, Suspense, memo } from 'react';
import { Printer } from 'lucide-react';

const MixerApp = lazy(() => import('./MixerApp'));
const PressConfigurator = lazy(() => import('./PressConfigurator'));

const App = memo(function App() {
  const [activeTab, setActiveTab] = useState<"mixer" | "press">("press");
  const [showPreview, setShowPreview] = useState(false);

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden bg-[#fafafa] font-sans antialiased text-neutral-900 selection:bg-neutral-950 selection:text-white relative print:h-auto print:overflow-visible print:bg-white">
      
      {/* HEADER */}
      <header className="bg-white shrink-0 z-50 px-4 py-3 border-b border-neutral-200 print:hidden flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full md:w-auto justify-between sm:justify-start">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-sm flex items-center justify-center overflow-hidden">
              <img src="/logo.png" alt="PJ Logo" className="w-full h-full object-contain" />
            </div>
            <span className="text-[11px] font-black tracking-widest text-neutral-900 uppercase">
              Paving Joss Design Sheet
            </span>
          </div>
          
          {/* Left Navigation: Modules Selection Pill */}
          <div className="bg-[#f5f5f5cc] rounded p-0.5 flex items-center gap-1 w-full sm:w-auto justify-center overflow-x-auto">
            <button
              onClick={() => setActiveTab('press')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded text-[10px] font-bold tracking-wider uppercase transition-all duration-150 cursor-pointer shrink-0 ${
                activeTab === 'press'
                  ? 'bg-white text-neutral-950 shadow-sm font-black border border-[#e5e5e599]'
                  : 'text-neutral-500 hover:text-neutral-800 hover:bg-[#e5e5e580]'
              }`}
            >
              <span>VP-K300</span>
            </button>
            <button
              onClick={() => setActiveTab('mixer')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded text-[10px] font-bold tracking-wider uppercase transition-all duration-150 cursor-pointer shrink-0 ${
                activeTab === 'mixer'
                  ? 'bg-white text-neutral-950 shadow-sm font-black border border-[#e5e5e599]'
                  : 'text-neutral-500 hover:text-neutral-800 hover:bg-[#e5e5e580]'
              }`}
            >
              <span>PM-K300</span>
            </button>
          </div>
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-neutral-100 pt-3 md:pt-0">
          <button 
            onClick={() => setShowPreview(true)}
            className="flex items-center justify-center gap-2 bg-neutral-950 hover:bg-neutral-900 text-white font-mono text-[9px] font-bold uppercase tracking-widest rounded px-4 py-2 transition-all cursor-pointer border border-neutral-950 shadow-sm hover:shadow-md active:scale-95 duration-150 animate-fade-in"
          >
            <Printer size={12} />
            Preview & Cetak
          </button>
        </div>
      </header>

      {/* ACTIVE CONTENT AREA */}
      <div className="flex-1 w-full overflow-hidden relative border-t border-[#e5e5e580] print:overflow-visible print:border-none">
        {activeTab === 'mixer' && <Suspense fallback={<div className="p-8 text-xs text-neutral-500 font-mono">Loading Mixer Module...</div>}><MixerApp showPreview={showPreview} setShowPreview={setShowPreview} /></Suspense>}
        {activeTab === 'press' && <Suspense fallback={<div className="p-8 text-xs text-neutral-500 font-mono">Loading Press Module...</div>}><PressConfigurator showPreview={showPreview} setShowPreview={setShowPreview} /></Suspense>}
      </div>

      {/* FOOTER */}
      <footer className="shrink-0 py-4 bg-white border-t border-neutral-200 text-[10px] text-neutral-400 font-mono tracking-wider relative z-50 flex justify-center px-4 sm:px-8 print:hidden">
        <div className="text-center">
          Designed & Engineered by <span className="text-neutral-800 font-bold">Eghy Al Vandi</span>
        </div>
      </footer>
    </div>
  );
});

export default App;

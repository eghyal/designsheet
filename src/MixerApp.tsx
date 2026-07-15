import { useState, useMemo } from "react";
import { calculateMixerEngine, GEARBOX_OPTIONS } from "./lib/mixerEngine";
import MixerPrintBlueprint from "./MixerPrintBlueprint";
import type { CalculationResults } from "./lib/types";
export type TipeGearbox = "Planetary" | "Helical-Bevel" | "Helical" | "Cycloidal" | "Spur" | "Bevel" | "Worm Gear";
export type SistemProteksi = "Tunggal" | "Ganda";

import { 
  Layers, 
  Layers3, 
  Gauge, 
  Wrench, 
  Check, 
  Maximize2,
  ShieldAlert,
  Zap,
  AlertTriangle, Lock, Unlock, CheckCircle2, Wind, Thermometer
} from "lucide-react";

// Types and constants



export type TipeRheology = "Sangat Kering (Zero Slump)" | "Semi-Kering (Standard Paving)" | "Basah (Beton Cair)";
export type MetodeStarting = "Direct-On-Line (DOL)" | "Star-Delta" | "VFD (Inverter / Soft Starter)";
export type TingkatAbrasi = "Tinggi (Pasir Silika / Abu Batu)" | "Sedang (Pasir Sungai Standard)" | "Rendah (Kapur / Semen)";

export default function App({ showPreview = false, setShowPreview = (val: boolean) => {} }: { showPreview?: boolean; setShowPreview?: (val: boolean) => void }) {
  // Input states
  const [kapasitasBatch, setKapasitasBatch] = useState<number | "">(500);
  const [isKapasitasLocked, setIsKapasitasLocked] = useState<boolean>(false);
    const [materialDensity, setMaterialDensity] = useState<number | "">(2.2);
  const [fillFactor, setFillFactor] = useState<number | "">(45);
  const [safetyFactor, setSafetyFactor] = useState<number | "">(1.2);
  const [tinggiTabungMm, setTinggiTabungMm] = useState<number | "">(500);
  const [isTinggiLocked, setIsTinggiLocked] = useState<boolean>(false);
    const [diameterTabungMm, setDiameterTabungMm] = useState<number | "">(1680);
  const [isDiameterLocked, setIsDiameterLocked] = useState<boolean>(false);
    const [sistemProteksi, setSistemProteksi] = useState<SistemProteksi>("Ganda");
  const [tipeGearbox, setTipeGearbox] = useState<TipeGearbox>("Helical-Bevel");
  const [numReductionStage, setNumReductionStage] = useState<number | "">(2);
  const [motorPole, setMotorPole] = useState<number | "">(4);
  const [rasioStage1, setRasioStage1] = useState<number | "">(4);
  const [rasioStage2, setRasioStage2] = useState<number | "">(10);
  const [rasioStage3, setRasioStage3] = useState<number | "">(1);
  
  // Advanced Enterprise states
  const [tipeRheology, setTipeRheology] = useState<TipeRheology>("Semi-Kering (Standard Paving)");
  const [metodeStarting, setMetodeStarting] = useState<MetodeStarting>("Star-Delta");
  const [tingkatAbrasi, setTingkatAbrasi] = useState<TingkatAbrasi>("Sedang (Pasir Sungai Standard)");
  
  // Lock Handlers (Max 1 allowed)
  const toggleKapasitasLock = () => {
    if (!isKapasitasLocked) {
      setIsKapasitasLocked(true);
      setIsTinggiLocked(false);
      setIsDiameterLocked(false);
    } else {
      setIsKapasitasLocked(false);
    }
  };
  const toggleTinggiLock = () => {
    if (!isTinggiLocked) {
      setIsTinggiLocked(true);
      setIsKapasitasLocked(false);
      setIsDiameterLocked(false);
    } else {
      setIsTinggiLocked(false);
    }
  };
  const toggleDiameterLock = () => {
    if (!isDiameterLocked) {
      setIsDiameterLocked(true);
      setIsKapasitasLocked(false);
      setIsTinggiLocked(false);
    } else {
      setIsDiameterLocked(false);
    }
  };

  // Custom controls
  const [cycleTimeSec, setCycleTimeSec] = useState<number | "">(180); // default 3 minutes per batch
  const [mobileTab, setMobileTab] = useState<"input" | "output">("input");






  
  // Reaktivitas logic calculation
  const calc = useMemo(() => calculateMixerEngine({ kapasitasBatch, materialDensity, fillFactor, safetyFactor, tinggiTabungMm, diameterTabungMm, numReductionStage, motorPole, rasioStage1, rasioStage2, rasioStage3, cycleTimeSec, sistemProteksi, tipeRheology, tipeGearbox, metodeStarting, tingkatAbrasi }), [kapasitasBatch, diameterTabungMm, sistemProteksi, tipeGearbox, numReductionStage, rasioStage1, rasioStage2, rasioStage3, cycleTimeSec, tinggiTabungMm, motorPole, materialDensity, fillFactor, safetyFactor, tipeRheology, metodeStarting, tingkatAbrasi]);

  // Card-specific warnings grouping
  const card1Warnings = useMemo(() => {
    return calc.warnings.filter(w => 
      w.includes("Kapasitas") || w.includes("volume") || w.includes("Volume")
    );
  }, [calc.warnings]);

  const card1Score = useMemo(() => {
    let s = 100;
    if (calc.volumetricCapacityMismatch) s -= 20;
    return Math.max(0, s);
  }, [calc.volumetricCapacityMismatch]);

  const card2Warnings = useMemo(() => {
    return calc.warnings.filter(w => 
      w.includes("Tabung terlalu") || w.includes("blade") || w.includes("lengan")
    );
  }, [calc.warnings]);

  const card2Score = useMemo(() => {
    let s = 100;
    const ratio = (tinggiTabungMm || 0) / (diameterTabungMm || 0);
    if (ratio < 0.25 || ratio > 1.0) s -= 15;
    if (calc.bladeSafetyFactor < 2) s -= 10;
    return Math.max(0, s);
  }, [tinggiTabungMm, diameterTabungMm, calc.bladeSafetyFactor]);

  const card3Warnings = useMemo(() => {
    return calc.warnings.filter(w => 
      w.includes("Rasio") || w.includes("gearbox") || w.includes("Gearbox") || w.includes("RPM") || w.includes("Siklus")
    );
  }, [calc.warnings]);

  const card3Score = useMemo(() => {
    let s = 100;
    // Gearbox stage warnings
    if (calc.rasioGearbox > 30 && (numReductionStage || 0) < 2) s -= 20;
    if (calc.rasioGearbox > 80 && (numReductionStage || 0) < 3) s -= 20;
    if (calc.rasioGearbox < 10 && (numReductionStage || 0) > 1) s -= 10;
    // RPM warnings
    if (calc.outputRpm < 20) s -= 10;
    if (calc.outputRpm > 45) s -= 15;
    // Cycle time warnings
    if (cycleTimeSec !== "" && cycleTimeSec < 60) s -= 15;
    if (cycleTimeSec !== "" && cycleTimeSec > 300) s -= 10;
    return Math.max(0, s);
  }, [calc.rasioGearbox, numReductionStage, calc.outputRpm, cycleTimeSec]);

  return (
    <>
      <MixerPrintBlueprint 
        showPreview={showPreview}
        setShowPreview={setShowPreview}
        calc={calc} 
        inputData={{
        kapasitasBatch, materialDensity, fillFactor, safetyFactor,
        tinggiTabungMm, diameterTabungMm, numReductionStage, motorPole,
        rasioStage1, rasioStage2, rasioStage3, cycleTimeSec,
        sistemProteksi, tipeRheology, tipeGearbox, metodeStarting, tingkatAbrasi
      }} />
    <div id="app-root" className="h-full overflow-hidden bg-neutral-50 text-neutral-900 font-sans bg-grid-neutral-light flex flex-col antialiased print:hidden">
      
      {/* CORE WORKSPACE */}
      {/* MOBILE TABS */}
      <div className="lg:hidden flex bg-white border-b border-neutral-200 shrink-0">
        <button
          onClick={() => setMobileTab('input')}
          className={`flex-1 py-3 text-[11px] font-bold tracking-widest uppercase border-b-2 transition-colors ${mobileTab === 'input' ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500'}`}
        >
          Konfigurasi
        </button>
        <button
          onClick={() => setMobileTab('output')}
          className={`flex-1 py-3 text-[11px] font-bold tracking-widest uppercase border-b-2 transition-colors ${mobileTab === 'output' ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500'}`}
        >
          Hasil & Blueprint
        </button>
      </div>
      <main className="flex-1 w-full flex flex-row overflow-hidden print:block print:overflow-visible">
        
        {/* LEFT PANEL: CONFIGURATION & EDUCATION (Col span 5) */}
        <section className={`${mobileTab === 'input' ? 'flex' : 'hidden'} lg:flex flex-col w-full lg:w-[450px] xl:w-[500px] shrink-0 border-b lg:border-b-0 lg:border-r border-neutral-200 overflow-y-auto h-full p-4 md:p-6 space-y-6 print:hidden custom-scrollbar bg-neutral-50`}>
          
          {/* 1. DYNAMIC SLIDERS & CONTROLS */}
          {/* CARD 1: REQUIREMENT */}
          <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-5 shrink-0 shadow-sm">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h2 className="text-[10px] font-bold uppercase tracking-widest text-neutral-950 border-l-2 border-neutral-950 pl-2">
                1. Requirement (Material & Kapasitas)
              </h2>
            </div>

            {/* Input Material Density */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <div>
                  <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                    Kepadatan Material
                  </label>
                  <p className="text-[10px] text-neutral-500 mt-1 pl-5 font-mono">
                    Berat per liter material campuran (default: 2.2 kg/L)
                  </p>
                </div>
                <div className="flex items-center bg-neutral-50 border border-neutral-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#78716c1a] focus-within:border-neutral-400">
                  <input
                    type="number"
                    step={0.1}
                    value={materialDensity === "" ? "" : materialDensity}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "") {
                        setMaterialDensity("");
                      } else {
                        const newDens = Number(val);
                        if (newDens > 0) {
                          setMaterialDensity(newDens);
                          if (tinggiTabungMm !== "" && diameterTabungMm !== "" && fillFactor !== "") {
                            if (!isKapasitasLocked) {
                              const volTotal = Math.PI * Math.pow(Number(diameterTabungMm) / 2, 2) * Number(tinggiTabungMm) / 1000000;
                              setKapasitasBatch(Math.round(volTotal * (Number(fillFactor) / 100) * newDens * 2) / 2);
                            } else if (!isTinggiLocked && kapasitasBatch !== "") {
                              const volReq = (Number(kapasitasBatch) / newDens) / (Number(fillFactor) / 100);
                              setTinggiTabungMm(Math.round(((volReq * 1000000) / (Math.PI * Math.pow(Number(diameterTabungMm) / 2, 2))) * 2) / 2);
                            } else if (!isDiameterLocked && kapasitasBatch !== "") {
                              const volReq = (Number(kapasitasBatch) / newDens) / (Number(fillFactor) / 100);
                              setDiameterTabungMm(Math.round((Math.sqrt((volReq * 1000000) / (Math.PI * Number(tinggiTabungMm))) * 2) * 2) / 2);
                            }
                          }
                        }
                      }
                    }}
                    className="w-16 bg-transparent text-right font-mono font-bold text-sm text-neutral-700 py-0.5 focus:outline-none"
                  />
                  <span className="text-xs font-mono font-bold text-neutral-500 px-2 py-0.5 bg-neutral-100 border-l border-neutral-200">kg/L</span>
                </div>
              </div>
            </div>

            {/* Input Fill Factor */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <div>
                  <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                    Fill Factor (Efisiensi Ruang)
                  </label>
                  <p className="text-[10px] text-neutral-500 mt-1 pl-5 font-mono">
                    Rasio adonan terhadap total volume tabung
                  </p>
                </div>
                <div className="flex items-center bg-neutral-50 border border-neutral-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#78716c1a] focus-within:border-neutral-400">
                  <input
                    type="number"
                    value={fillFactor === "" ? "" : fillFactor}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "") {
                        setFillFactor("");
                      } else {
                        const num = Number(val);
                        if (num > 0 && num <= 100) {
                          setFillFactor(num);
                          if (tinggiTabungMm !== "" && diameterTabungMm !== "" && materialDensity !== "") {
                            if (!isKapasitasLocked) {
                              const volTotal = Math.PI * Math.pow(Number(diameterTabungMm) / 2, 2) * Number(tinggiTabungMm) / 1000000;
                              setKapasitasBatch(Math.round(volTotal * (num / 100) * Number(materialDensity) * 2) / 2);
                            } else if (!isTinggiLocked && kapasitasBatch !== "") {
                              const volReq = (Number(kapasitasBatch) / Number(materialDensity)) / (num / 100);
                              setTinggiTabungMm(Math.round(((volReq * 1000000) / (Math.PI * Math.pow(Number(diameterTabungMm) / 2, 2))) * 2) / 2);
                            } else if (!isDiameterLocked && kapasitasBatch !== "") {
                              const volReq = (Number(kapasitasBatch) / Number(materialDensity)) / (num / 100);
                              setDiameterTabungMm(Math.round((Math.sqrt((volReq * 1000000) / (Math.PI * Number(tinggiTabungMm))) * 2) * 2) / 2);
                            }
                          }
                        }
                      }
                    }}
                    className="w-16 bg-transparent text-right font-mono font-bold text-sm text-neutral-700 py-0.5 focus:outline-none"
                  />
                  <span className="text-xs font-mono font-bold text-neutral-500 px-2 py-0.5 bg-neutral-100 border-l border-neutral-200">%</span>
                </div>
              </div>
            </div>

            {/* Input 1: Kapasitas Batch */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <div>
                  <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                    Kapasitas Batch (Adonan)
                  </label>
                  <p className="text-[10px] text-neutral-500 mt-1 pl-5 font-mono">
                    Target output per proses pengadukan
                  </p>
                </div>
                <div className="flex gap-2 items-center">
                  <button
                    onClick={toggleKapasitasLock}
                    className={`p-1.5 rounded-md transition-colors ${isKapasitasLocked ? 'bg-neutral-200 text-neutral-800 border border-neutral-300' : 'bg-neutral-50 text-neutral-400 hover:bg-neutral-100 border border-transparent'}`}
                    title={isKapasitasLocked ? "Unlock Kapasitas" : "Lock Kapasitas"}
                  >
                    {isKapasitasLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>
                  <div className={`flex items-center border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#78716c1a] focus-within:border-neutral-400 ${isKapasitasLocked ? 'bg-[#f5f5f480] border-neutral-300' : 'bg-neutral-50 border-neutral-200'}`}>
                    <input
                      type="number"
                      step={0.5}
                      value={kapasitasBatch === "" ? "" : kapasitasBatch}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "") {
                          setKapasitasBatch("");
                        } else {
                          const newKap = Number(val);
                          if (newKap >= 0) {
                            setKapasitasBatch(newKap);
                            if (materialDensity !== "" && fillFactor !== "") {
                              const volTotal = (newKap / Number(materialDensity)) / (Number(fillFactor) / 100);
                              if (!isTinggiLocked && diameterTabungMm !== "") {
                                setTinggiTabungMm(Math.round(((volTotal * 1000000) / (Math.PI * Math.pow(Number(diameterTabungMm) / 2, 2))) * 2) / 2);
                              } else if (!isDiameterLocked && tinggiTabungMm !== "") {
                                setDiameterTabungMm(Math.round((Math.sqrt((volTotal * 1000000) / (Math.PI * Number(tinggiTabungMm))) * 2) * 2) / 2);
                              }
                            }
                          }
                        }
                      }}
                      className={`w-16 bg-transparent text-right font-mono font-bold text-sm py-0.5 focus:outline-none ${isKapasitasLocked ? 'text-neutral-800' : 'text-neutral-700'}`}
                    />
                    <span className={`text-xs font-mono font-bold px-2 py-0.5 border-l border-neutral-200 ${isKapasitasLocked ? 'text-neutral-800 bg-neutral-200' : 'text-neutral-500 bg-neutral-100'}`}>kg</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Advanced Selector: Tipe Rheologi & Slump */}
            <div className="space-y-2 pt-3 border-t border-neutral-200">
              <div>
                <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                  Karakter Adonan (Rheology)
                </label>
                <p className="text-[10px] text-neutral-500 mt-1 pl-5 font-mono">
                  Mempengaruhi torsi geser Bingham (Yield Stress)
                </p>
              </div>
              <div className="relative">
                <select
                  value={tipeRheology}
                  onChange={(e) => setTipeRheology(e.target.value as TipeRheology)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs text-neutral-800 font-sans font-medium focus:outline-none focus:ring-2 focus:ring-[#78716c1a] focus:border-neutral-400 appearance-none cursor-pointer"
                >
                  <option value="Sangat Kering (Zero Slump)">Sangat Kering (Zero Slump) - Koef: 0.85, Yield: 1200Pa</option>
                  <option value="Semi-Kering (Standard Paving)">Semi-Kering (Standard Paving) - Koef: 0.65, Yield: 750Pa</option>
                  <option value="Basah (Beton Cair)">Basah (Beton Cair) - Koef: 0.45, Yield: 350Pa</option>
                </select>
                <div className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-neutral-500">
                  <span className="text-[10px]">▼</span>
                </div>
              </div>
            </div>

            {/* Advanced Selector: Tingkat Abrasi Material */}
            <div className="space-y-2">
              <div>
                <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                  Tingkat Abrasi Pasir
                </label>
                <p className="text-[10px] text-neutral-500 mt-1 pl-5 font-mono">
                  Mempengaruhi estimasi umur aus plat dasar & liner
                </p>
              </div>
              <div className="relative">
                <select
                  value={tingkatAbrasi}
                  onChange={(e) => setTingkatAbrasi(e.target.value as TingkatAbrasi)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs text-neutral-800 font-sans font-medium focus:outline-none focus:ring-2 focus:ring-[#78716c1a] focus:border-neutral-400 appearance-none cursor-pointer"
                >
                  <option value="Tinggi (Pasir Silika / Abu Batu)">Tinggi (Pasir Silika / Abu Batu) - Umur Aus Pendek</option>
                  <option value="Sedang (Pasir Sungai Standard)">Sedang (Pasir Sungai Standard) - Umur Aus Menengah</option>
                  <option value="Rendah (Kapur / Semen)">Rendah (Kapur / Semen) - Umur Aus Panjang</option>
                </select>
                <div className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-neutral-500">
                  <span className="text-[10px]">▼</span>
                </div>
              </div>
            </div>

            {/* CARD 1 KESESUAIAN DESAIN */}
            <div className="pt-4 border-t border-neutral-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${card1Score >= 80 ? 'bg-emerald-500' : card1Score >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`} />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">Kesesuaian Requirement</span>
                </div>
                <span className={`text-xs font-mono font-bold ${card1Score >= 80 ? 'text-emerald-600' : card1Score >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>
                  {card1Score} <span className="text-[9px] font-normal text-neutral-400">/ 100</span>
                </span>
              </div>
              
              {card1Warnings.length > 0 ? (
                <div className="space-y-1.5">
                  {card1Warnings.map((warn, i) => (
                    <div key={i} className="flex gap-1.5 p-2.5 bg-[#fff1f280] border border-rose-100 rounded-xl items-start">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                      <p className="text-[10.5px] text-rose-800 font-medium leading-normal">{warn}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-1.5 p-2.5 bg-[#ecfdf580] border border-emerald-100 rounded-xl">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <p className="text-[10.5px] text-emerald-800 font-medium leading-normal">Kapasitas & parameter material ideal.</p>
                </div>
              )}
            </div>

          </div>

          {/* CARD 2: MECHANICAL */}
          <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-5 shrink-0 shadow-sm">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h2 className="text-[10px] font-bold uppercase tracking-widest text-neutral-950 border-l-2 border-neutral-950 pl-2">
                2. Mechanical (Dimensi & Proteksi)
              </h2>
            </div>

            {/* Input 1.5: Tinggi Tabung */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <div>
                  <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                    Tinggi Tabung
                  </label>
                  <p className="text-[10px] text-neutral-500 mt-1 pl-5 font-mono">
                    Ketinggian dinding pelat silinder
                  </p>
                </div>
                <div className="flex gap-2 items-center">
                  <button
                    onClick={toggleTinggiLock}
                    className={`p-1.5 rounded-md transition-colors ${isTinggiLocked ? 'bg-neutral-200 text-neutral-800 border border-neutral-300' : 'bg-neutral-50 text-neutral-400 hover:bg-neutral-100 border border-transparent'}`}
                    title={isTinggiLocked ? "Unlock Tinggi" : "Lock Tinggi"}
                  >
                    {isTinggiLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>
                  <div className={`flex items-center border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#78716c1a] focus-within:border-neutral-400 ${isTinggiLocked ? 'bg-[#f5f5f480] border-neutral-300' : 'bg-neutral-50 border-neutral-200'}`}>
                    <input
                      type="number"
                      step={0.5}
                      value={tinggiTabungMm === "" ? "" : tinggiTabungMm}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "") {
                          setTinggiTabungMm("");
                        } else {
                          const newTinggi = Number(val);
                          if (newTinggi >= 0) {
                            setTinggiTabungMm(newTinggi);
                            if (diameterTabungMm !== "" && materialDensity !== "" && fillFactor !== "") {
                              const volTotal = Math.PI * Math.pow(Number(diameterTabungMm) / 2, 2) * newTinggi / 1000000;
                              if (!isKapasitasLocked) {
                                setKapasitasBatch(Math.round(volTotal * (Number(fillFactor) / 100) * Number(materialDensity) * 2) / 2);
                              } else if (!isDiameterLocked && kapasitasBatch !== "") {
                                const volReq = (Number(kapasitasBatch) / Number(materialDensity)) / (Number(fillFactor) / 100);
                                setDiameterTabungMm(Math.round((Math.sqrt((volReq * 1000000) / (Math.PI * newTinggi)) * 2) * 2) / 2);
                              }
                            }
                          }
                        }
                      }}
                      className={`w-16 bg-transparent text-right font-mono font-bold text-sm py-0.5 focus:outline-none ${isTinggiLocked ? 'text-neutral-800' : 'text-neutral-700'}`}
                    />
                    <span className={`text-xs font-mono font-bold px-2 py-0.5 border-l border-neutral-200 ${isTinggiLocked ? 'text-neutral-800 bg-neutral-200' : 'text-neutral-500 bg-neutral-100'}`}>mm</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Input 1.6: Diameter Tabung */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <div>
                  <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                    Diameter Tabung
                  </label>
                  <p className="text-[10px] text-neutral-500 mt-1 pl-5 font-mono">
                    Lebar keseluruhan area pencampuran
                  </p>
                </div>
                <div className="flex gap-2 items-center">
                  <button
                    onClick={toggleDiameterLock}
                    className={`p-1.5 rounded-md transition-colors ${isDiameterLocked ? 'bg-neutral-200 text-neutral-800 border border-neutral-300' : 'bg-neutral-50 text-neutral-400 hover:bg-neutral-100 border border-transparent'}`}
                    title={isDiameterLocked ? "Unlock Diameter" : "Lock Diameter"}
                  >
                    {isDiameterLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>
                  <div className={`flex items-center border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#78716c1a] focus-within:border-neutral-400 ${isDiameterLocked ? 'bg-[#f5f5f480] border-neutral-300' : 'bg-neutral-50 border-neutral-200'}`}>
                    <input
                      type="number"
                      step={0.5}
                      value={diameterTabungMm === "" ? "" : diameterTabungMm}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "") {
                          setDiameterTabungMm("");
                        } else {
                          const newDia = Number(val);
                          if (newDia >= 0) {
                            setDiameterTabungMm(newDia);
                            if (tinggiTabungMm !== "" && materialDensity !== "" && fillFactor !== "") {
                              const volTotal = Math.PI * Math.pow(newDia / 2, 2) * Number(tinggiTabungMm) / 1000000;
                              if (!isKapasitasLocked) {
                                setKapasitasBatch(Math.round(volTotal * (Number(fillFactor) / 100) * Number(materialDensity) * 2) / 2);
                              } else if (!isTinggiLocked && kapasitasBatch !== "") {
                                const volReq = (Number(kapasitasBatch) / Number(materialDensity)) / (Number(fillFactor) / 100);
                                setTinggiTabungMm(Math.round(((volReq * 1000000) / (Math.PI * Math.pow(newDia / 2, 2))) * 2) / 2);
                              }
                            }
                          }
                        }
                      }}
                      className={`w-16 bg-transparent text-right font-mono font-bold text-sm py-0.5 focus:outline-none ${isDiameterLocked ? 'text-neutral-800' : 'text-neutral-700'}`}
                    />
                    <span className={`text-xs font-mono font-bold px-2 py-0.5 border-l border-neutral-200 ${isDiameterLocked ? 'text-neutral-800 bg-neutral-200' : 'text-neutral-500 bg-neutral-100'}`}>mm</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Selector 2: Sistem Proteksi Lantai */}
            <div className="space-y-2.5">
              <div>
                <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                  Sistem Proteksi Lantai Tabung
                </label>
                <p className="text-[10px] text-neutral-500 mt-1 pl-5 font-mono">
                  Ketebalan pelat dasar tabung menahan abrasi material
                </p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => setSistemProteksi("Tunggal")}
                  className={`p-3 text-left rounded-xl border text-xs transition-all cursor-pointer ${
                    sistemProteksi === "Tunggal"
                      ? "bg-neutral-200 border-neutral-300 text-neutral-900 shadow-sm font-semibold"
                      : "bg-neutral-50 border-[#e7e5e4cc] text-neutral-600 hover:bg-neutral-100"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span>Tunggal (Single Plate)</span>
                    {sistemProteksi === "Tunggal" && <Check className="w-3 h-3 text-neutral-600" />}
                  </div>
                  <div className={`text-[9.5px] leading-relaxed ${sistemProteksi === "Tunggal" ? "text-neutral-700 font-medium" : "text-neutral-500"}`}>
                    Hanya pelat baja dasar utama. Ekonomis & ramah biaya.
                  </div>
                </button>

                <button
                  onClick={() => setSistemProteksi("Ganda")}
                  className={`p-3 text-left rounded-xl border text-xs transition-all cursor-pointer ${
                    sistemProteksi === "Ganda"
                      ? "bg-neutral-200 border-neutral-300 text-neutral-900 shadow-sm font-semibold"
                      : "bg-neutral-50 border-[#e7e5e4cc] text-neutral-600 hover:bg-neutral-100"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span>Ganda (+ Wear Liner)</span>
                    {sistemProteksi === "Ganda" && <Check className="w-3 h-3 text-neutral-600" />}
                  </div>
                  <div className={`text-[9.5px] leading-relaxed ${sistemProteksi === "Ganda" ? "text-neutral-700 font-medium" : "text-neutral-500"}`}>
                    Pelat dasar + pelindung gesek baja yang dapat diganti berkala.
                  </div>
                </button>
              </div>
            </div>

            {/* CARD 2 KESESUAIAN DESAIN */}
            <div className="pt-4 border-t border-neutral-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${card2Score >= 80 ? 'bg-emerald-500' : card2Score >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`} />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">Kesesuaian Dimensi & Blade</span>
                </div>
                <span className={`text-xs font-mono font-bold ${card2Score >= 80 ? 'text-emerald-600' : card2Score >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>
                  {card2Score} <span className="text-[9px] font-normal text-neutral-400">/ 100</span>
                </span>
              </div>
              
              {card2Warnings.length > 0 ? (
                <div className="space-y-1.5">
                  {card2Warnings.map((warn, i) => (
                    <div key={i} className="flex gap-1.5 p-2.5 bg-[#fff1f280] border border-rose-100 rounded-xl items-start">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                      <p className="text-[10.5px] text-rose-800 font-medium leading-normal">{warn}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-1.5 p-2.5 bg-[#ecfdf580] border border-emerald-100 rounded-xl">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <p className="text-[10.5px] text-emerald-800 font-medium leading-normal">Dimensi tabung & kekuatan mekanis lengan aduk aman.</p>
                </div>
              )}
            </div>

          </div>

          {/* CARD 3: POWERTRAIN */}
          <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-5 shrink-0 shadow-sm">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h2 className="text-[10px] font-bold uppercase tracking-widest text-neutral-950 border-l-2 border-neutral-950 pl-2">
                3. Powertrain (Motor & Gearbox)
              </h2>
            </div>
            
            <div className="space-y-3">
              <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                Tipe Gearbox
              </label>
              <select 
                value={tipeGearbox}
                onChange={(e) => setTipeGearbox(e.target.value as TipeGearbox)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-semibold text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[#78716c1a] focus:border-neutral-400"
              >
                {GEARBOX_OPTIONS.map((gear) => (
                  <option key={gear.id} value={gear.id}>
                    {gear.name} (Efisiensi: {gear.efficiency * 100}%)
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-neutral-500 px-1 font-mono italic">
                {GEARBOX_OPTIONS.find(g => g.id === tipeGearbox)?.desc}
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-neutral-200">
              <div className="flex justify-between items-center">
                <div>
                  <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                    Stage Gearbox (Reduksi)
                  </label>
                  <p className="text-[10px] text-neutral-500 mt-1 pl-5 font-mono">
                    Jumlah tahapan reduksi gigi penggerak
                  </p>
                </div>
                <div className="flex items-center bg-neutral-50 border border-neutral-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#78716c1a] focus-within:border-neutral-400">
                  <input
                    type="number"
                    value={numReductionStage}
                    onChange={(e) => setNumReductionStage(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-12 bg-transparent text-right font-mono font-bold text-sm text-neutral-700 py-0.5 focus:outline-none"
                  />
                  <span className="text-xs font-mono font-bold text-neutral-500 px-2 py-0.5 bg-neutral-100 border-l border-neutral-200">Stg</span>
                </div>
              </div>
            </div>

            {/* Selector 4: Motor Pole */}
            <div className="space-y-2">
              <div>
                <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                  Motor Penggerak (Pole)
                </label>
                <p className="text-[10px] text-neutral-500 mt-1 pl-5 font-mono">
                  Kecepatan putaran RPM dasar elektromotor
                </p>
              </div>
              <div className="relative">
                <select
                  value={motorPole}
                  onChange={(e) => setMotorPole(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs text-neutral-800 font-mono font-medium focus:outline-none focus:ring-2 focus:ring-[#78716c1a] focus:border-neutral-400 appearance-none cursor-pointer"
                >
                  <option value={2}>2 Pole (~2880 RPM) - Sangat Cepat</option>
                  <option value={4}>4 Pole (~1440 RPM) - Standar Industri</option>
                  <option value={6}>6 Pole (~960 RPM) - Lambat, Torsi Tinggi</option>
                  <option value={8}>8 Pole (~720 RPM) - Sangat Lambat</option>
                </select>
                <div className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-neutral-500">
                  <span className="text-[10px]">▼</span>
                </div>
              </div>
            </div>

            {/* Input 5: Rasio Gearbox per Stage */}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                  Rasio Gearbox per Stage
                </label>
                <p className="text-[10px] text-neutral-500 mt-1 pl-5 font-mono">
                  Rasio reduksi kecepatan per gigi (Total 1:X)
                </p>
              </div>
              
              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] text-neutral-500 font-bold uppercase">Stage 1</span>
                  <div className="flex items-center bg-neutral-50 border border-neutral-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#78716c1a] focus-within:border-neutral-400 w-full">
                    <span className="text-xs font-mono font-bold text-neutral-500 px-1.5 py-1 bg-neutral-100 border-r border-neutral-200">1:</span>
                    <input
                      type="number"
                      value={rasioStage1}
                      onChange={(e) => setRasioStage1(e.target.value === "" ? "" : Number(e.target.value))}
                      className="w-full bg-transparent text-left pl-1 font-mono font-bold text-xs text-neutral-700 py-1 focus:outline-none"
                    />
                  </div>
                </div>

                <div className={`flex flex-col items-center gap-1 transition-opacity ${numReductionStage >= 2 ? 'opacity-100' : 'opacity-40'}`}>
                  <span className="text-[10px] text-neutral-500 font-bold uppercase">Stage 2</span>
                  <div className={`flex items-center border rounded-lg overflow-hidden w-full ${numReductionStage >= 2 ? 'bg-neutral-50 border-neutral-200 focus-within:ring-2 focus-within:ring-[#78716c1a] focus-within:border-neutral-400' : 'bg-neutral-50 border-neutral-200'}`}>
                    <span className={`text-xs font-mono font-bold px-1.5 py-1 ${numReductionStage >= 2 ? 'text-neutral-500 bg-neutral-100 border-r border-neutral-200' : 'text-neutral-400 bg-[#f5f5f480]'}`}>1:</span>
                    <input
                      type="number"
                      value={rasioStage2}
                      onChange={(e) => setRasioStage2(e.target.value === "" ? "" : Number(e.target.value))}
                      disabled={numReductionStage < 2}
                      className={`w-full bg-transparent text-left pl-1 font-mono font-bold text-xs py-1 focus:outline-none ${numReductionStage >= 2 ? 'text-neutral-700' : 'text-neutral-400'}`}
                    />
                  </div>
                </div>

                <div className={`flex flex-col items-center gap-1 transition-opacity ${numReductionStage >= 3 ? 'opacity-100' : 'opacity-40'}`}>
                  <span className="text-[10px] text-neutral-500 font-bold uppercase">Stage 3</span>
                  <div className={`flex items-center border rounded-lg overflow-hidden w-full ${numReductionStage >= 3 ? 'bg-neutral-50 border-neutral-200 focus-within:ring-2 focus-within:ring-[#78716c1a] focus-within:border-neutral-400' : 'bg-neutral-50 border-neutral-200'}`}>
                    <span className={`text-xs font-mono font-bold px-1.5 py-1 ${numReductionStage >= 3 ? 'text-neutral-500 bg-neutral-100 border-r border-neutral-200' : 'text-neutral-400 bg-[#f5f5f480]'}`}>1:</span>
                    <input
                      type="number"
                      value={rasioStage3}
                      onChange={(e) => setRasioStage3(e.target.value === "" ? "" : Number(e.target.value))}
                      disabled={numReductionStage < 3}
                      className={`w-full bg-transparent text-left pl-1 font-mono font-bold text-xs py-1 focus:outline-none ${numReductionStage >= 3 ? 'text-neutral-700' : 'text-neutral-400'}`}
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center text-[10px] text-neutral-500 font-mono mt-1 px-1">
                <span>Total Rasio:</span>
                <span className="font-bold text-neutral-700">1 : {calc.rasioGearbox}</span>
              </div>
            </div>

            {/* Advanced Selector: Metode Starting Listrik */}
            <div className="space-y-2 pt-2 border-t border-neutral-200">
              <div>
                <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                  Metode Starting Motor
                </label>
                <p className="text-[10px] text-neutral-500 mt-1 pl-5 font-mono">
                  Mempengaruhi arus inrush & sistem kelistrikan grid
                </p>
              </div>
              <div className="relative">
                <select
                  value={metodeStarting}
                  onChange={(e) => setMetodeStarting(e.target.value as MetodeStarting)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs text-neutral-800 font-sans font-medium focus:outline-none focus:ring-2 focus:ring-[#78716c1a] focus:border-neutral-400 appearance-none cursor-pointer"
                >
                  <option value="Direct-On-Line (DOL)">Direct-On-Line (DOL) - Inrush: 6.5x FLA</option>
                  <option value="Star-Delta">Star-Delta - Inrush: 2.3x FLA</option>
                  <option value="VFD (Inverter / Soft Starter)">VFD (Inverter / Soft Starter) - Inrush: 1.5x FLA</option>
                </select>
                <div className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-neutral-500">
                  <span className="text-[10px]">▼</span>
                </div>
              </div>
            </div>

            {/* Input Safety Factor Motor */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <div>
                  <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                    Safety Factor Motor
                  </label>
                  <p className="text-[10px] text-neutral-500 mt-1 pl-5 font-mono">
                    Angka keamanan toleransi beban (default: 1.2)
                  </p>
                </div>
                <div className="flex items-center bg-neutral-50 border border-neutral-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#78716c1a] focus-within:border-neutral-400">
                  <span className="text-xs font-mono font-bold text-neutral-500 px-2 py-0.5 bg-neutral-100 border-r border-neutral-200">SF:</span>
                  <input
                    type="number"
                    step={0.1}
                    value={safetyFactor}
                    onChange={(e) => setSafetyFactor(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-12 bg-transparent text-left pl-1 font-mono font-bold text-sm text-neutral-700 py-0.5 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Input 6: Cycle Time */}
            <div className="border-t border-neutral-200 pt-4 space-y-2">
              <div className="flex justify-between items-center">
                <div>
                  <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">
                    Siklus Aduk (Batch)
                  </label>
                  <p className="text-[10px] text-neutral-500 mt-1 pl-5 font-mono">
                    Durasi waktu dari awal hingga adonan siap
                  </p>
                </div>
                <div className="flex items-center bg-neutral-50 border border-neutral-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#78716c1a] focus-within:border-neutral-400">
                  <input
                    type="number"
                    value={cycleTimeSec}
                    onChange={(e) => setCycleTimeSec(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-16 bg-transparent text-right font-mono font-bold text-sm text-neutral-700 py-0.5 focus:outline-none"
                  />
                  <span className="text-xs font-mono font-bold text-neutral-500 px-2 py-0.5 bg-neutral-100 border-l border-neutral-200">detik</span>
                </div>
              </div>
            </div>

            {/* CARD 3 KESESUAIAN DESAIN */}
            <div className="pt-4 border-t border-neutral-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${card3Score >= 80 ? 'bg-emerald-500' : card3Score >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`} />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">Kesesuaian Powertrain & RPM</span>
                </div>
                <span className={`text-xs font-mono font-bold ${card3Score >= 80 ? 'text-emerald-600' : card3Score >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>
                  {card3Score} <span className="text-[9px] font-normal text-neutral-400">/ 100</span>
                </span>
              </div>
              
              {card3Warnings.length > 0 ? (
                <div className="space-y-1.5">
                  {card3Warnings.map((warn, i) => (
                    <div key={i} className="flex gap-1.5 p-2.5 bg-[#fff1f280] border border-rose-100 rounded-xl items-start">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                      <p className="text-[10.5px] text-rose-800 font-medium leading-normal">{warn}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-1.5 p-2.5 bg-[#ecfdf580] border border-emerald-100 rounded-xl">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <p className="text-[10.5px] text-emerald-800 font-medium leading-normal">Transmisi gearbox, RPM aduk, dan siklus motor ideal.</p>
                </div>
              )}
            </div>

          </div>


        </section>

        {/* RIGHT COLUMN: REAL-TIME SIMULATED OUTCOMES (Col span 7) */}
        <section className={`${mobileTab === 'output' ? 'block' : 'hidden'} lg:block flex-1 overflow-y-auto h-full p-4 md:p-6 space-y-6 print:p-0 custom-scrollbar`}>
          
          <>
            <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-5 gap-3 border-b border-neutral-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Maximize2 className="w-4 h-4 text-orange-500 animate-pulse" />
                  <h3 className="font-bold text-sm text-neutral-800 font-display uppercase tracking-widest">
                    Blueprint Teknik PM-K300 (ISO 128)
                  </h3>
                </div>
                <p className="text-[10px] text-neutral-400 font-mono mt-0.5 uppercase">
                  Technical Projection - Proyeksi Ortogonal Skala Reaktif
                </p>
              </div>
              
              
            </div>

            {/* DYNAMIC ISO 128 CAD CANVAS */}
            <div className="relative bg-[#f8fafc] border border-neutral-200 rounded-2xl p-6 overflow-hidden flex flex-col xl:flex-row items-center justify-center gap-8 min-h-[300px]">
              
              {/* Technical indicators for ISO 128 styling */}
              <div className="absolute top-3 left-4 text-[9px] font-mono text-neutral-400 flex items-center gap-1.5 uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-[#f97316cc]" />
                ISO 128 Standard Drawing / Metrik (mm)
              </div>
              
              <div className="absolute bottom-3 right-4 text-[8px] font-mono text-neutral-400 text-right uppercase tracking-wider hidden sm:block">
                <div>Skala: Dinamis 1:10</div>
                <div>Proyeksi: Sudut Pertama (Eropa)</div>
              </div>

              {/* Blueprint Grid Lines */}
              <div className="absolute inset-0 bg-blueprint-grid pointer-events-none opacity-80" />

              
              {/* DRAWING SVG */}
              
              <div className="w-full flex flex-col items-center gap-4">
                <h3 className="text-xs font-bold text-neutral-700 uppercase tracking-wider">Top View</h3>
                <svg viewBox="0 0 400 240" className="w-full max-w-[340px] h-auto relative z-10 overflow-visible">
                  
                  {/* ISO 128 Symmetry Axis centerlines */}
                  <line x1="200" y1="15" x2="200" y2="225" stroke="#dc2626" strokeWidth="0.8" strokeDasharray="12,3,2,3" opacity="0.5" />
                  <line x1="95" y1="120" x2="305" y2="120" stroke="#dc2626" strokeWidth="0.8" strokeDasharray="12,3,2,3" opacity="0.5" />

                  {/* Outer tub continuous circle (thick outline) */}
                  <circle cx="200" cy="120" r="85" fill="#f1f5f9" stroke="#0f172a" strokeWidth="1.8" />
                  
                  {/* Wear Liner dotted internal boundary representation */}
                  {sistemProteksi === "Ganda" && (
                    <circle cx="200" cy="120" r="79" fill="none" stroke="#ea580c" strokeWidth="1" strokeDasharray="4,2" />
                  )}

                  {/* Central Shaft Hub */}
                  <circle cx="200" cy="120" r="16" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.5" />
                  <circle cx="200" cy="120" r="5" fill="#ea580c" />

                  {/* LENGAN PENGADUK: Standard ISO hatching & outline representation */}
                  {Array.from({ length: calc.jumlahBlade }).map((_, i) => (
                    <g key={i} transform={`rotate(${(360 / calc.jumlahBlade) * i + 30}, 200, 120)`}>
                      <rect x="200" y="116" width="60" height="8" fill="#475569" stroke="#0f172a" strokeWidth="1" />
                      <polygon points="260,111 278,120 260,129" fill={i === 0 ? "#ea580c" : "#94a3b8"} stroke="#0f172a" strokeWidth="1" />
                    </g>
                  ))}
                  {/* BLADE DIMENSION & QTY */}
                  <g>
                    <path d="M 270,100 L 320,70" stroke="#0284c7" strokeWidth="0.8" markerStart="url(#arrow)" />
                    <rect x="290" y="45" width="100" height="24" fill="#f8fafc" rx="4" className="stroke-neutral-200" strokeWidth="0.5" />
                    <text x="340" y="56" textAnchor="middle" fill="#0f172a" className="font-mono font-bold text-[8px] uppercase">
                      Bilah: {calc.jumlahBlade} Unit
                    </text>
                    <text x="340" y="65" textAnchor="middle" fill="#ea580c" className="font-mono text-[7px]">
                      {calc.panjangBladeMm}x{calc.lebarBladeMm}x{calc.tebalBladeMm} mm
                    </text>
                  </g>

                  {/* ROTATION & SPEED MARKINGS */}
                  <path d="M 295,120 A 95,95 0 0,1 250,195" fill="none" stroke="#2563eb" strokeWidth="1.2" strokeDasharray="3,3" markerEnd="url(#arrow-blue)" />
                  <rect x="250" y="196" width="65" height="15" fill="#f8fafc" rx="4" className="stroke-blue-200" strokeWidth="0.5" />
                  <text x="282.5" y="207" textAnchor="middle" className="fill-blue-600 font-mono text-[9px] font-bold">
                    {Math.round(calc.outputRpm)} RPM
                  </text>

                  {/* Leader callouts for diameter */}
                  <g>
                    <line x1="285" y1="120" x2="315" y2="105" stroke="#0284c7" strokeWidth="0.8" markerStart="url(#arrow)" />
                    <text x="348" y="103" textAnchor="middle" fill="#0284c7" className="font-mono font-bold text-[9px]">
                      Ø {calc.diameterTabungMm.toFixed(0)} mm
                    </text>
                  
                  </g>
                </svg>
              </div>
              <div className="w-full flex flex-col items-center gap-4 mt-8 xl:mt-0">
                <h3 className="text-xs font-bold text-neutral-700 uppercase tracking-wider">Section</h3>
                <svg viewBox="0 0 400 240" className="w-full max-w-[340px] h-auto relative z-10 overflow-visible">
                  
                  {/* ISO 128 Arrow Markers Definitions */}
                  <defs>
                    <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#0284c7" />
                    </marker>
                    <marker id="arrow-orange" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#ea580c" />
                    </marker>
                  </defs>

                  {/* ISO 128 Centerline (Dash-Dot-Dash) for vertical axis symmetry */}
                  <line 
                    x1="200" y1="10" x2="200" y2="230" 
                    stroke="#dc2626" strokeWidth="1" strokeDasharray="16,4,3,4" 
                    opacity="0.6"
                  />

                  {/* OUTLINE COMPONENT: Tub Outer Wall (Heavy continuous outlines as per ISO 128 visible edges) */}
                  <rect 
                    x="76" y="40" width="8" height="120" 
                    fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" rx="1" 
                  />
                  <rect 
                    x="316" y="40" width="8" height="120" 
                    fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" rx="1" 
                  />

                  {/* Main Steel Base Plate (Thick plate outline) */}
                  <rect 
                    x="84" y="160" width="232" height="12" 
                    fill="#334155" stroke="#0f172a" strokeWidth="1.5" 
                  />
                  
                  {/* Wear Liner Plate (Rendered if Ganda - dotted cross-hatch or solid contrasting layer) */}
                  {sistemProteksi === "Ganda" ? (
                    <g>
                      <rect 
                        x="84" y="150" width="232" height="10" 
                        fill="#2563eb" fillOpacity="0.15" stroke="#2563eb" strokeWidth="1.2" 
                      />
                      {/* Liner text label safely placed inside */}
                      <text x="200" y="157" textAnchor="middle" className="text-[8px] font-mono fill-blue-700 font-bold tracking-wider uppercase">
                        Wear Liner Wearplate (+{calc.tebalLinerMm}mm)
                      </text>
                    </g>
                  ) : (
                    /* Dotted line to represent standard wear interface level if single */
                    <line x1="84" y1="150" x2="316" y2="150" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />
                  )}

                  {/* Central Shaft Hub (ISO thick outline) */}
                  <rect x="188" y="40" width="24" height="120" fill="#f1f5f9" stroke="#0f172a" strokeWidth="1.5" />
                  <line x1="188" y1="100" x2="212" y2="100" stroke="#0f172a" strokeWidth="1" />

                  {/* Concrete Slurry Layer (shaded hatching pattern representing mixed concrete) */}
                  <rect 
                    x="84" 
                    y={150 - (110 * 0.45 * (kapasitasBatch === "" ? 1 : (Number(kapasitasBatch) / 500 > 1 ? 1 + (Number(kapasitasBatch) - 500)/3000 : Number(kapasitasBatch) / 500)))} 
                    width="232" 
                    height={110 * 0.45 * (kapasitasBatch === "" ? 1 : (Number(kapasitasBatch) / 500 > 1 ? 1 + (Number(kapasitasBatch) - 500)/3000 : Number(kapasitasBatch) / 500))} 
                    fill="#64748b" 
                    fillOpacity="0.12"
                    stroke="#475569"
                    strokeWidth="1"
                    strokeDasharray="3,3"
                  />
                  <text x="135" y="136" textAnchor="middle" fill="#475569" className="font-mono text-[8px] font-bold uppercase tracking-wider">
                    Beton Semi-Dry
                  </text>

                  {/* ISO 128 DIMENSIONS & LEADER LINES: CLEARLY SEPARATED TO AVOID OVERLAP */}
                  
                  {/* DIMENSION 1: DIAMETER (Top projection line - placed high with lead lines) */}
                  <g>
                    {/* Lead vertical line left */}
                    <line x1="80" y1="36" x2="80" y2="16" stroke="#0284c7" strokeWidth="0.8" />
                    {/* Lead vertical line right */}
                    <line x1="320" y1="36" x2="320" y2="16" stroke="#0284c7" strokeWidth="0.8" />
                    {/* Horizontal dimension line */}
                    <line x1="80" y1="20" x2="320" y2="20" stroke="#0284c7" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                    {/* Dimension Value text */}
                    <rect x="150" y="11" width="100" height="14" fill="#f8fafc" rx="4" />
                    <text x="200" y="21" textAnchor="middle" fill="#0284c7" className="font-mono font-bold text-[10px]">
                      Ø {calc.diameterTabungMm.toFixed(0)} mm
                    </text>
                  </g>

                  {/* DIMENSION 2: HEIGHT OF TUB (Left side projection line - moved far left to prevent overlaps) */}
                  <g>
                    {/* Lead horizontal line top */}
                    <line x1="72" y1="40" x2="42" y2="40" stroke="#0284c7" strokeWidth="0.8" />
                    {/* Lead horizontal line bottom */}
                    <line x1="72" y1="160" x2="42" y2="160" stroke="#0284c7" strokeWidth="0.8" />
                    {/* Vertical dimension line */}
                    <line x1="48" y1="40" x2="48" y2="160" stroke="#0284c7" strokeWidth="1" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                    {/* Dimension Value text vertically rotated */}
                    <rect x="34" y="85" width="28" height="30" fill="#f8fafc" rx="4" />
                    <text x="44" y="103" textAnchor="middle" fill="#0284c7" transform="rotate(-90 44 100)" className="font-mono font-bold text-[10px]">
                      {calc.tinggiTabungMm.toFixed(0)} mm
                    </text>
                  </g>

                  {/* DIMENSION 3: WALL PLATE THICKNESS (Pointed leader line with bubble) */}
                  <g>
                    <path d="M 78,80 L 32,70" stroke="#0284c7" strokeWidth="0.8" markerStart="url(#arrow)" />
                    <text x="30" y="65" textAnchor="middle" fill="#0284c7" className="font-mono font-bold text-[9px] uppercase">
                      Dinding: {calc.tebalDindingMm} mm
                    </text>
                  </g>

                  {/* DIMENSION 4: TOTAL BASE PLATE THICKNESS (Leader line right side) */}
                  <g>
                    <path d="M 280,166 L 332,185" stroke="#0284c7" strokeWidth="0.8" markerStart="url(#arrow)" />
                    <rect x="325" y="185" width="70" height="26" fill="#f8fafc" rx="4" className="stroke-neutral-200" strokeWidth="0.5" />
                    <text x="360" y="196" textAnchor="middle" fill="#0f172a" className="font-mono font-bold text-[8px] uppercase">
                      Dasar: {calc.totalTebalDasarMm} mm
                    </text>
                    <text x="360" y="206" textAnchor="middle" fill="#ea580c" className="font-mono text-[7px]">
                      ({calc.tebalDasarUtamaMm}+{calc.tebalLinerMm})
                    </text>
                  </g>

                  {/* DIMENSION 5: SHAFT DIAMETER */}
                  <g>
                    <path d="M 212,80 L 255,60" stroke="#0284c7" strokeWidth="0.8" markerStart="url(#arrow)" />
                    <text x="275" y="55" textAnchor="middle" fill="#0284c7" className="font-mono font-bold text-[9px] uppercase">
                      As: Ø {calc.diameterShaftMm} mm
                    </text>
                  </g>

                  {/* Gearbox mechanical connection at bottom */}
                  <g>
                    <path d="M 170,172 L 230,172 L 220,195 L 180,195 Z" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1" />
                    <text x="200" y="186" textAnchor="middle" className="fill-neutral-600 font-mono text-[7.5px] font-bold uppercase tracking-wider">
                      {calc.tipeGearbox.split(" ")[0]}
                    </text>
                  </g>
                </svg>
              </div>
            </div>

            {/* Print Friendly Legend */}
            <div className="grid grid-cols-3 gap-3.5 mt-4 text-[11px] font-mono text-neutral-700">
              <div className="bg-neutral-50 p-2.5 rounded-xl border border-neutral-200 text-center">
                <span className="block text-neutral-400 text-[9px] uppercase tracking-wider">Volume Bersih</span>
                <strong className="text-neutral-800 text-xs">{calc.volumeAdonanLiter.toFixed(0)} Liter</strong>
              </div>
              <div className="bg-neutral-50 p-2.5 rounded-xl border border-neutral-200 text-center">
                <span className="block text-neutral-400 text-[9px] uppercase tracking-wider">Kapasitas Tabung</span>
                <strong className="text-neutral-800 text-xs">{calc.volumeTotalTabungLiter.toFixed(0)} Liter</strong>
              </div>
              <div className="bg-neutral-50 p-2.5 rounded-xl border border-neutral-200 text-center">
                <span className="block text-neutral-400 text-[9px] uppercase tracking-wider">Rasio Pengisian</span>
                <strong className="text-emerald-600 text-xs">45% (Aman)</strong>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 print:grid-cols-3 mt-6">
            
            {/* CARD 1: DIMENSI TABUNG */}
            <div className="bg-white border border-neutral-200 rounded-2xl p-5 hover:border-neutral-300 transition-all flex flex-col justify-between shadow-sm">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                  <span className="text-xs font-black uppercase tracking-wider text-neutral-700 font-display flex items-center gap-1.5">
                    <Maximize2 className="w-4 h-4 text-blue-600" />
                    Dimensi Tabung
                  </span>
                  <span className="text-[9px] font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full border border-blue-100 font-mono">
                    Mekanis
                  </span>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Diameter Tabung</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-2xl font-black text-neutral-800 font-display">{calc.diameterTabungMm.toFixed(0)}</span>
                      <span className="text-xs text-neutral-500 font-mono">mm</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Tinggi Tabung</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-2xl font-black text-neutral-800 font-display">{calc.tinggiTabungMm.toFixed(0)}</span>
                      <span className="text-xs text-neutral-500 font-mono">mm</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-neutral-100 space-y-1.5">
                    <div className="text-xs text-neutral-500 flex justify-between items-center">
                      <span>Volume Kotor:</span>
                      <span className="text-neutral-700 font-mono font-bold">{calc.volumeTotalTabungLiter.toFixed(0)} L</span>
                    </div>
                    <div className="text-xs text-neutral-500 flex justify-between items-center">
                      <span>Volume Bersih:</span>
                      <span className="text-blue-600 font-mono font-bold">{calc.volumeAdonanLiter.toFixed(0)} L</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-neutral-100 text-[9.5px] text-neutral-500 font-mono uppercase tracking-wider">
                Sesuai standar ergonomi K300.
              </div>
            </div>

            {/* CARD 2: SPESIFIKASI PELAT BAJA */}
            <div className="bg-white border border-neutral-200 rounded-2xl p-5 hover:border-neutral-300 transition-all flex flex-col justify-between shadow-sm">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                  <span className="text-xs font-black uppercase tracking-wider text-neutral-700 font-display flex items-center gap-1.5">
                    <Layers3 className="w-4 h-4 text-blue-600" />
                    Konstruksi Pelat
                  </span>
                  <span className="text-[9px] font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full border border-blue-100 font-mono">
                    SS400 Steel
                  </span>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Tebal Dinding</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-2xl font-black text-neutral-800 font-display">{calc.tebalDindingMm}</span>
                      <span className="text-xs text-neutral-500 font-mono">mm</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Tebal Dasar Utama</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-2xl font-black text-neutral-800 font-display">{calc.tebalDasarUtamaMm}</span>
                      <span className="text-xs text-neutral-500 font-mono">mm</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-neutral-100 space-y-1">
                    <div className="text-xs text-neutral-500 flex justify-between items-center">
                      <span>Wear Liner:</span>
                      <span className="text-neutral-800 font-mono font-semibold">
                        {calc.tebalLinerMm > 0 ? `+${calc.tebalLinerMm} mm` : "Absen"}
                      </span>
                    </div>
                    <div className="text-xs bg-neutral-50 border border-neutral-200 px-2 py-1.5 rounded-lg flex justify-between items-center font-mono mt-1">
                      <span className="text-neutral-500 text-[9px] font-bold">TOTAL TEBAL:</span>
                      <strong className="text-neutral-800 font-bold">{calc.totalTebalDasarMm} mm</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-neutral-100 text-[9.5px] text-neutral-500 font-mono uppercase tracking-wider">
                Baja tahan gesek abrasif tinggi.
              </div>
            </div>

            {/* CARD 3: AS PENGGERAK & BILAH */}
            <div className="bg-white border border-neutral-200 rounded-2xl p-5 hover:border-neutral-300 transition-all flex flex-col justify-between shadow-sm">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                  <span className="text-xs font-black uppercase tracking-wider text-neutral-700 font-display flex items-center gap-1.5">
                    <Wrench className="w-4 h-4 text-blue-600" />
                    As & Bilah
                  </span>
                  <span className="text-[9px] font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full border border-blue-100 font-mono">
                    Pengaduk
                  </span>
                </div>
                <div className="space-y-3.5">
                  <div>
                    <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Diameter As (Shaft)</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-2xl font-black text-neutral-800 font-display">{calc.diameterShaftMm}</span>
                      <span className="text-xs text-neutral-500 font-mono">mm</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Dimensi Bilah (L x W x H)</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-2xl font-black text-neutral-800 font-display">{calc.panjangBladeMm}</span>
                      <span className="text-xs text-neutral-500 font-mono font-bold">x</span>
                      <span className="text-2xl font-black text-neutral-800 font-display">{calc.lebarBladeMm}</span>
                      <span className="text-xs text-neutral-500 font-mono font-bold">x</span>
                      <span className="text-2xl font-black text-neutral-800 font-display">{calc.tebalBladeMm}</span>
                      <span className="text-xs text-neutral-500 font-mono">mm</span>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-neutral-100 space-y-1">
                    <div className="text-xs text-neutral-500 flex justify-between items-center">
                      <span>Jumlah Bilah:</span>
                      <span className="text-neutral-800 font-mono font-semibold">{calc.jumlahBlade} pcs</span>
                    </div>
                    <div className="text-xs text-neutral-500 flex justify-between items-center">
                      <span>Blade Stress (MPa):</span>
                      <span className="text-neutral-800 font-mono font-semibold">{calc.bladeStressMpa.toFixed(1)} MPa</span>
                    </div>
                    <div className="text-xs text-neutral-500 flex justify-between items-center">
                      <span>Safety Factor:</span>
                      <span className={`font-mono font-semibold ${calc.bladeSafetyFactor < 2 ? 'text-red-600' : 'text-emerald-600'}`}>
                        {calc.bladeSafetyFactor.toFixed(2)}x
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-5 pt-3 border-t border-neutral-100 text-[9.5px] text-neutral-500 font-mono uppercase tracking-wider">
                Desain sesuai proporsi kapasitas
              </div>
            </div>

            {/* CARD 4: POWERTRAIN & TRANSMISI (Crucial highlights bigger metrics) */}
            <div className="md:col-span-3 bg-white border-2 border-neutral-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-12 h-12 bg-neutral-50 rounded-bl-3xl pointer-events-none" />
              
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                  <span className="text-xs font-black uppercase tracking-wider text-neutral-700 font-display flex items-center gap-1.5">
                    <Gauge className="w-4 h-4 text-blue-600" />
                    Powertrain
                  </span>
                  <span className="text-[9px] font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full border border-blue-100 font-mono">
                    Krusial
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  <div>
                    <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Daya Motor Penggerak</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-3xl font-black text-neutral-900 font-display tracking-tight">
                        {calc.dayaMotorHp.toFixed(1)}
                      </span>
                      <span className="text-sm text-neutral-500 font-bold font-mono">HP</span>
                    </div>
                    <span className="text-[9.5px] text-neutral-500 font-mono block mt-1">
                      (= ~{calc.dayaMotorKw.toFixed(2)} kW) • {motorPole} Pole
                    </span>
                  </div>

                  <div>
                    <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Rasio Reduksi Gearbox</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-lg font-bold text-neutral-800 font-mono">1 : {calc.rasioGearbox.toFixed(1)}</span>
                    </div>
                    <span className="text-[9.5px] text-neutral-500 font-mono block mt-2 bg-neutral-50 px-2 py-1 rounded border border-neutral-200">
                      Transmisi: <strong className="text-neutral-800">{calc.tipeGearbox}</strong>
                    </span>
                  </div>

                  <div className="bg-[#eff6ff99] border border-[#bfdbfeb3] p-4 rounded-xl space-y-3 shadow-sm flex flex-col justify-center">
                    <div>
                      <span className="text-[8.5px] text-blue-600 font-mono font-bold uppercase tracking-wider block">Required Torque (Minimal)</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-black text-blue-700 font-mono tracking-tight">
                          {(calc.requiredTorqueNm || calc.torsiOutputNm).toFixed(0)}
                        </span>
                        <span className="text-xs text-blue-600 font-mono font-bold">Nm</span>
                      </div>
                      <span className="text-[8.5px] text-neutral-500 font-mono">Torsi riil kebutuhan pengadukan</span>
                    </div>

                    <div className="border-t border-blue-100 pt-2">
                      <span className="text-[8.5px] text-neutral-500 font-mono font-bold uppercase tracking-wider block">System Design Torque (Kapasitas)</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-bold text-neutral-800 font-mono tracking-tight">
                          {(calc.designTorqueNm || calc.torsiOutputNm * 1.2).toFixed(0)}
                        </span>
                        <span className="text-xs text-neutral-500 font-mono">Nm</span>
                      </div>
                      <span className="text-[8.5px] text-neutral-400 font-mono">Safety Factor: {safetyFactor}x</span>
                    </div>
                  </div>
                </div>

                {/* New Enterprise Sub-Section inside Card 4 */}
                <div className="pt-4 mt-4 border-t border-neutral-100 grid grid-cols-1 lg:grid-cols-4 gap-4">
                  
                  {/* Fluid Dynamics & Bingham Plastic Model */}
                  <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 space-y-3">
                    <span className="text-[10px] font-bold text-neutral-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Wind className="w-4 h-4 text-emerald-500" />
                      Analisis Fluida (Bingham Plastic)
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-neutral-400 font-mono text-[9px] block uppercase">Bilangan Froude (Fr)</span>
                        <strong className="text-neutral-800 font-mono text-sm">{(calc.froudeNumber || 0).toFixed(3)}</strong>
                      </div>
                      <div>
                        <span className="text-neutral-400 font-mono text-[9px] block uppercase">Modified Reynolds (Re)</span>
                        <strong className="text-neutral-800 font-mono text-sm">{(calc.reynoldsNumber || 0).toFixed(0)}</strong>
                      </div>
                      <div>
                        <span className="text-neutral-400 font-mono text-[9px] block uppercase">Power Number (Np)</span>
                        <strong className="text-neutral-800 font-mono text-xs">{(calc.powerNumber || 0).toFixed(2)}</strong>
                      </div>
                      <div>
                        <span className="text-neutral-400 font-mono text-[9px] block uppercase">Yield Stress (τ0)</span>
                        <strong className="text-blue-600 font-mono text-xs">{calc.yieldStressBinghamPa} Pa</strong>
                      </div>
                    </div>
                  </div>

                  {/* Kekuatan Material & Termodinamika */}
                  <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 space-y-3">
                    <span className="text-[10px] font-bold text-neutral-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Thermometer className="w-4 h-4 text-rose-500" />
                      Material & Termodinamika
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-neutral-400 font-mono text-[9px] block uppercase">Bending Stress (Lengan)</span>
                        <strong className="text-neutral-800 font-mono text-sm">{(calc.bladeArmBendingStressMpa || 0).toFixed(1)} MPa</strong>
                      </div>
                      <div>
                        <span className="text-neutral-400 font-mono text-[9px] block uppercase">Blade Stress (Pelat)</span>
                        <strong className="text-neutral-800 font-mono text-sm">{calc.bladeStressMpa.toFixed(1)} MPa</strong>
                      </div>
                      <div>
                        <span className="text-neutral-400 font-mono text-[9px] block uppercase">Safety Factor Blade</span>
                        <strong className="text-neutral-800 font-mono text-xs">{calc.bladeSafetyFactor.toFixed(1)}x</strong>
                      </div>
                      <div>
                        <span className="text-neutral-400 font-mono text-[9px] block uppercase">Temp Rise Beton/Batch</span>
                        <strong className="text-rose-600 font-mono text-xs">+{(calc.concreteTempRisePerBatchC || 0).toFixed(3)} °C</strong>
                      </div>
                    </div>
                  </div>

                  {/* Electrical Sizing */}
                  <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 space-y-3">
                    <span className="text-[10px] font-bold text-neutral-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-amber-500" />
                      Sistem Kelistrikan (380V Tiga-Fasa)
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-neutral-400 font-mono text-[9px] block uppercase">Arus Nominal (FLA)</span>
                        <strong className="text-neutral-800 font-mono text-sm">{calc.fullLoadAmps.toFixed(1)} A</strong>
                      </div>
                      <div>
                        <span className="text-neutral-400 font-mono text-[9px] block uppercase">Arus Inrush ({metodeStarting.split(" ")[0]})</span>
                        <strong className="text-red-600 font-mono text-sm">{calc.startingCurrentAmps.toFixed(1)} A</strong>
                      </div>
                      <div>
                        <span className="text-neutral-400 font-mono text-[9px] block uppercase">Rekomendasi Breaker</span>
                        <strong className="text-neutral-800 font-mono text-xs">MCCB {calc.mccbSizingAmps}A</strong>
                      </div>
                      <div>
                        <span className="text-neutral-400 font-mono text-[9px] block uppercase">Ukuran Kabel Tembaga</span>
                        <strong className="text-blue-600 font-mono text-xs">{calc.cableSizingMm2}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Wear & Asset Maintenance */}
                  <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 space-y-2 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-neutral-800 uppercase tracking-wider flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-blue-500" />
                        Analisis Keausan & Preventive Maintenance
                      </span>
                      <div className="grid grid-cols-2 gap-2 text-xs mt-2">
                        <div>
                          <span className="text-neutral-400 font-mono text-[9px] block uppercase">Tingkat Gesek Adonan</span>
                          <strong className="text-neutral-800 text-xs font-mono">μ = {calc.coeffFriction.toFixed(2)}</strong>
                        </div>
                        <div>
                          <span className="text-neutral-400 font-mono text-[9px] block uppercase">Tegangan Geser Yield</span>
                          <strong className="text-neutral-800 text-xs font-mono">{calc.yieldStressPa} Pa</strong>
                        </div>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-[#e2e8f099] flex items-center justify-between text-xs">
                      <span className="text-neutral-500">Estimasi Umur Plat:</span>
                      <span className="font-mono font-bold text-orange-600">
                        {calc.expectedLifespanHours.toFixed(0)} Jam ({calc.maintenanceDays} Hari Kerja)
                      </span>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
          </>
        </section>

      </main>

      {/* PRINT SPECSHEET SPECIFIC TABLE OUTLINE */}
      <div className="hidden print:block max-w-4xl mx-auto p-8 font-serif">
        <h2 className="text-xl font-bold uppercase tracking-wider mb-4 border-b pb-1">Spesifikasi Teknis PM-K300-{kapasitasBatch}</h2>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b">
              <th className="py-2 font-bold">Parameter Mesin</th>
              <th className="py-2 font-bold text-right">Nilai Hasil Kalkulasi</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b">
              <td className="py-2">Kapasitas Maksimum Batch</td>
              <td className="py-2 text-right font-mono">{kapasitasBatch} kg / batch</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Volume Tabung Kotor (Bruto)</td>
              <td className="py-2 text-right font-mono">{calc.volumeTotalTabungLiter.toFixed(1)} Liter</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Volume Adonan Bersih (Netto)</td>
              <td className="py-2 text-right font-mono">{calc.volumeAdonanLiter.toFixed(1)} Liter</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Diameter Tabung Mixer</td>
              <td className="py-2 text-right font-mono">{calc.diameterTabungMm.toFixed(0)} mm</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Tinggi Tabung Mixer</td>
              <td className="py-2 text-right font-mono">{calc.tinggiTabungMm.toFixed(0)} mm</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Tebal Pelat Dinding</td>
              <td className="py-2 text-right font-mono">{calc.tebalDindingMm} mm</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Tebal Pelat Dasar (Utama)</td>
              <td className="py-2 text-right font-mono">{calc.tebalDasarUtamaMm} mm</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Wear Liner Tambahan (Proteksi)</td>
              <td className="py-2 text-right font-mono">{calc.tebalLinerMm > 0 ? `${calc.tebalLinerMm} mm` : "Tanpa Wearplate"}</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Total Ketebalan Konstruksi Dasar</td>
              <td className="py-2 text-right font-mono font-bold">{calc.totalTebalDasarMm} mm</td>
            </tr>
            <tr className="border-b bg-neutral-50">
              <td className="py-2 font-bold px-2">Sistem Pengaduk (Shaft & Blade)</td>
              <td className="py-2 text-right"></td>
            </tr>
            <tr className="border-b">
              <td className="py-2 pl-4">Diameter As Penggerak (Shaft)</td>
              <td className="py-2 text-right font-mono">Ø {calc.diameterShaftMm} mm</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 pl-4">Dimensi Bilah Pengaduk (P x L x T)</td>
              <td className="py-2 text-right font-mono">{calc.panjangBladeMm} x {calc.lebarBladeMm} x {calc.tebalBladeMm} mm</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 pl-4">Jumlah Lengan Bilah</td>
              <td className="py-2 text-right font-mono">{calc.jumlahBlade} Unit</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 mt-4 font-bold">Daya Motor Penggerak</td>
              <td className="py-2 text-right font-mono font-bold mt-4">{calc.dayaMotorHp.toFixed(1)} HP / {calc.dayaMotorKw.toFixed(2)} kW</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Spesifikasi Putaran Motor</td>
              <td className="py-2 text-right font-mono">{motorPole} Pole (~{motorPole === 2 ? 2880 : motorPole === 4 ? 1440 : motorPole === 6 ? 960 : 720} RPM)</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Jenis Gearbox Reduksi</td>
              <td className="py-2 text-right font-mono">{calc.tipeGearbox}</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Rasio Reduksi Gir transmisi</td>
              <td className="py-2 text-right font-mono">1 : {calc.rasioGearbox.toFixed(1)}</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Torsi Kebutuhan Pengadukan (Required Torque)</td>
              <td className="py-2 text-right font-mono font-bold text-blue-700">{(calc.requiredTorqueNm || calc.torsiOutputNm).toFixed(0)} Nm</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Torsi Desain Kapasitas Sistem (Design Torque)</td>
              <td className="py-2 text-right font-mono font-bold text-neutral-800">{(calc.designTorqueNm || calc.torsiOutputNm * 1.2).toFixed(0)} Nm</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Estimasi Paving Block / batch</td>
              <td className="py-2 text-right font-mono">{calc.jumlahPavingPerBatch} pcs</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Estimasi Batako / batch</td>
              <td className="py-2 text-right font-mono">{calc.jumlahBatakoPerBatch} pcs</td>
            </tr>
          </tbody>
        </table>
        <div className="mt-8 text-xs text-gray-500 text-center">
          * Dokumen ini dibuat otomatis menggunakan sistem Konfigurator Karoseri PM-K300.
        </div>
      </div>



    </div>
    </>
  );

}

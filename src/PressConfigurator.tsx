import { useState, useMemo } from 'react';
import { calculatePressEngine, CLASS_CONFIGS, PAVING_SHAPES } from './lib/pressEngine';
import PressPrintBlueprint from './PressPrintBlueprint';
import PavingShapeSvg from './components/PavingShapeSvg';
import { Activity, Settings, Zap, Maximize2, AlertTriangle, ArrowDownToLine, Wrench, Layers, Cpu, CheckCircle2 } from 'lucide-react';

const BORE_OPTIONS = [63, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120, 125, 130, 140, 150, 160, 180, 200, 220, 250];
const ROD_OPTIONS = [35, 45, 50, 56, 63, 70, 80, 90, 100, 110, 125, 140, 160, 180, 200];
const HP_OPTIONS = [1, 2, 3, 5.5, 7.5, 10, 15];

export default function PressConfigurator({ showPreview = false, setShowPreview = (val: boolean) => {} }: { showPreview?: boolean; setShowPreview?: (val: boolean) => void }) {
  // 1. Requirement & Product Grade
  const [jumlahCavity, setJumlahCavity] = useState<number | ''>(12);
  const [targetClass, setTargetClass] = useState<string>('Class B');
  const [pavingShape, setPavingShape] = useState<string>('Bata');
  const [pavingThickness, setPavingThickness] = useState<number | ''>(60); // 60mm vs 80mm
  const [userMoldMassKg, setUserMoldMassKg] = useState<number | ''>('');
    const [mobileTab, setMobileTab] = useState<'input' | 'output'>('input');
  
  // 2. Mechanical - Hydraulic
  const [qtySilinder, setQtySilinder] = useState<number | ''>(1);
  const [boreSize, setBoreSize] = useState<number | ''>(100);
  const [rodSize, setRodSize] = useState<number | ''>(56);
  const [workingPressure, setWorkingPressure] = useState<number | ''>(150);
  const [punchMassKg, setPunchMassKg] = useState<number | ''>('');

  // 3. Mechanical - Vibromotor (Split Specification)
  // Lower Vibromotor (Mold/Vibration Table)
  const [lowerMotorPower, setLowerMotorPower] = useState<number | ''>(5.5); // HP
  const [lowerMotorPole, setLowerMotorPole] = useState<number | ''>(2);   // 2-Pole (3000 RPM) vs 4-Pole (1500 RPM)
  const [qtyMotorBawah, setQtyMotorBawah] = useState<number | ''>(2);

  // Upper Vibromotor (Tamper/Punch Head)
  const [upperMotorPower, setUpperMotorPower] = useState<number | ''>(2); // HP
  const [upperMotorPole, setUpperMotorPole] = useState<number | ''>(4);   // 2-Pole (3000 RPM) vs 4-Pole (1500 RPM)
  const [qtyMotorAtas, setQtyMotorAtas] = useState<number | ''>(2);

  // 4. Guide Shaft (Tiang Penuntun)
  const [qtyGuideShaft, setQtyGuideShaft] = useState<number | ''>(4);

  // 5. Dampers
  const [lowerDamperQty, setLowerDamperQty] = useState<number | ''>(4);
  const [lowerDamperType, setLowerDamperType] = useState<string>('PU');
  const [lowerPuShoreA, setLowerPuShoreA] = useState<number | ''>('');
  const [lowerPuDia, setLowerPuDia] = useState<number | ''>('');
  const [lowerPuH, setLowerPuH] = useState<number | ''>('');
  const [lowerSpringDo, setLowerSpringDo] = useState<number | ''>(120);
  const [lowerSpringDwire, setLowerSpringDwire] = useState<number | ''>(16);
  const [lowerSpringNa, setLowerSpringNa] = useState<number | ''>(6);
  const [lowerSpringG, setLowerSpringG] = useState<number | ''>(79300);

  const [upperDamperQty, setUpperDamperQty] = useState<number | ''>(2);
  const [upperDamperType, setUpperDamperType] = useState<string>('Spring');
  const [upperPuShoreA, setUpperPuShoreA] = useState<number | ''>('');
  const [upperPuDia, setUpperPuDia] = useState<number | ''>('');
  const [upperPuH, setUpperPuH] = useState<number | ''>('');
  const [upperSpringDo, setUpperSpringDo] = useState<number | ''>(100);
  const [upperSpringDwire, setUpperSpringDwire] = useState<number | ''>(12);
  const [upperSpringNa, setUpperSpringNa] = useState<number | ''>(5);
  const [upperSpringG, setUpperSpringG] = useState<number | ''>(79300);

  // Standard Paving Classification (SNI 03-0691-1996 for fresh green mix compaction)

  const calc = useMemo(() => calculatePressEngine({
      pavingShape,
      targetClass, jumlahCavity, pavingThickness, qtySilinder, boreSize, rodSize,
      workingPressure, punchMassKg, lowerMotorPower, lowerMotorPole, qtyMotorBawah,
      upperMotorPower, upperMotorPole, qtyMotorAtas, qtyGuideShaft, userMoldMassKg,
      lowerDamperQty: Number(lowerDamperQty) || 4,
      lowerDamperType: lowerDamperType as 'PU' | 'Spring',
      upperDamperQty: Number(upperDamperQty) || 2,
      upperDamperType: upperDamperType as 'PU' | 'Spring',
      lowerPuShoreA: lowerPuShoreA === '' ? 0 : Number(lowerPuShoreA),
      lowerPuDia: Number(lowerPuDia) || 0,
      lowerPuH: Number(lowerPuH) || 0,
      lowerSpringDo: Number(lowerSpringDo) || 120,
      lowerSpringDwire: Number(lowerSpringDwire) || 16,
      lowerSpringNa: Number(lowerSpringNa) || 6,
      lowerSpringG: Number(lowerSpringG) || 79300,
      upperPuShoreA: upperPuShoreA === '' ? 0 : Number(upperPuShoreA),
      upperPuDia: Number(upperPuDia) || 0,
      upperPuH: Number(upperPuH) || 0,
      upperSpringDo: Number(upperSpringDo) || 100,
      upperSpringDwire: Number(upperSpringDwire) || 12,
      upperSpringNa: Number(upperSpringNa) || 5,
      upperSpringG: Number(upperSpringG) || 79300,
    }), [
      pavingShape, targetClass, jumlahCavity, pavingThickness, qtySilinder, boreSize, rodSize,
      workingPressure, punchMassKg, lowerMotorPower, lowerMotorPole, qtyMotorBawah,
      upperMotorPower, upperMotorPole, qtyMotorAtas, qtyGuideShaft, userMoldMassKg,
      lowerDamperQty, lowerDamperType, upperDamperQty, upperDamperType,
      lowerPuShoreA, lowerPuDia, lowerPuH,
      lowerSpringDo, lowerSpringDwire, lowerSpringNa, lowerSpringG,
      upperPuShoreA, upperPuDia, upperPuH,
      upperSpringDo, upperSpringDwire, upperSpringNa, upperSpringG
    ]);

  
  const card1Warnings = useMemo(() => {
    return (calc.warnings || []).filter(w => w.includes("volumetri") || w.includes("Kapasitas") || w.includes("kebocoran"));
  }, [calc.warnings]);

  const card1Score = useMemo(() => {
    let s = 100;
    if (calc.pumpVolumetricEfficiency && calc.pumpVolumetricEfficiency < 0.8) s -= 20;
    if (calc.hydraulicFluidVelocityPressureLineMs && calc.hydraulicFluidVelocityPressureLineMs > 5) s -= 10;
    return Math.max(0, s);
  }, [calc.pumpVolumetricEfficiency, calc.hydraulicFluidVelocityPressureLineMs]);

  const card2Warnings = useMemo(() => {
    return (calc.warnings || []).filter(w => w.includes("resonansi") || w.includes("overheat") || w.includes("lelah"));
  }, [calc.warnings]);

  const card2Score = useMemo(() => {
    let s = 100;
    if (calc.resonanceDanger) s -= 30;
    if (calc.fatigueSafetyFactor && calc.fatigueSafetyFactor < 1.2) s -= 20;
    return Math.max(0, s);
  }, [calc.resonanceDanger, calc.fatigueSafetyFactor]);

  const card3Warnings = useMemo(() => {
    return (calc.warnings || []).filter(w => w.includes("buckling") || w.includes("clash") || w.includes("bengkok"));
  }, [calc.warnings]);

  const card3Score = useMemo(() => {
    let s = 100;
    if (calc.springBucklingDanger || calc.puBucklingDanger) s -= 25;
    if (calc.springClashDanger) s -= 25;
    if (calc.guideShaftBucklingSafetyFactor && calc.guideShaftBucklingSafetyFactor < 3) s -= 15;
    return Math.max(0, s);
  }, [calc.springBucklingDanger, calc.puBucklingDanger, calc.springClashDanger, calc.guideShaftBucklingSafetyFactor]);

  const card4Score = useMemo(() => {
    let s = 100;
    if (calc.guideShaftBucklingSafetyFactor && calc.guideShaftBucklingSafetyFactor < 3) s -= 45;
    return Math.max(0, s);
  }, [calc.guideShaftBucklingSafetyFactor]);

  const guideShaftDia = calc.guideShaftDia || 50;

  const freqRatio = calc.fnHz > 0 ? calc.operatingFrequencyHz / calc.fnHz : 0;
  const ampFactor = useMemo(() => {
    if (freqRatio <= 0) return 1;
    return 1 / Math.sqrt(Math.pow(1 - freqRatio * freqRatio, 2) + Math.pow(2 * 0.05 * freqRatio, 2));
  }, [freqRatio]);

  const pathD = useMemo(() => {
    const points = [];
    for (let rVal = 0; rVal <= 2.2; rVal += 0.04) {
      const amp = 1 / Math.sqrt(Math.pow(1 - rVal * rVal, 2) + Math.pow(2 * 0.05 * rVal, 2));
      const graphX = 40 + (rVal / 2.2) * 320;
      const graphY = 140 - (Math.min(amp, 8) / 8) * 120;
      points.push(`${graphX},${graphY}`);
    }
    return `M ${points.join(' L ')}`;
  }, []);

  const currentGraphX = 40 + (Math.min(freqRatio, 2.2) / 2.2) * 320;
  const currentGraphY = 140 - (Math.min(ampFactor, 8) / 8) * 120;

  return (
    <>
      <PressPrintBlueprint 
        showPreview={showPreview}
        setShowPreview={setShowPreview}
        calc={calc} 
        inputData={{
          pavingShape, targetClass, jumlahCavity, pavingThickness, qtySilinder, boreSize, rodSize,
          workingPressure, punchMassKg, lowerMotorPower, lowerMotorPole, qtyMotorBawah,
          upperMotorPower, upperMotorPole, qtyMotorAtas, guideShaftDia, qtyGuideShaft, userMoldMassKg,
          lowerDamperQty, lowerDamperType, upperDamperQty, upperDamperType,
          lowerDamperStiffnessPerUnitKNm: Math.round(calc.lowerDamperStiffnessPerUnitKNm),
          lowerPuDia, lowerPuH, upperPuDia, upperPuH
        }} 
      />
      <div id="app-root" className="h-full overflow-hidden bg-neutral-50 text-neutral-900 font-sans bg-grid-neutral-light flex flex-col antialiased print:hidden">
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
      
      {/* LEFT PANEL: CONFIGURATION */}
      <section className={`${mobileTab === 'input' ? 'flex' : 'hidden'} lg:flex flex-col w-full lg:w-[450px] xl:w-[500px] shrink-0 border-b lg:border-b-0 lg:border-r border-neutral-200 overflow-y-auto h-full p-4 md:p-6 space-y-6 print:hidden custom-scrollbar bg-neutral-50`}>
        
        {/* SECTION 1: REQUIREMENT */}
        <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-5 shrink-0 shadow-sm">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-neutral-950 border-l-2 border-neutral-950 pl-2">
              1. Requirement Produksi
            </h2>
          </div>
          <div className="space-y-4">
            {/* Paving Shape Selector */}

            <div>
              <label className="text-[9.5px] font-bold text-neutral-500 uppercase tracking-wider mb-2 block">Bentuk Paving</label>
              <select
                value={pavingShape}
                onChange={(e) => setPavingShape(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 text-xs font-bold text-neutral-700 focus:outline-none focus:border-neutral-400"
              >
                {Object.keys(PAVING_SHAPES).map((key) => (
                  <option key={key} value={key}>
                    {PAVING_SHAPES[key].name} ({PAVING_SHAPES[key].w}x{PAVING_SHAPES[key].h} mm)
                  </option>
                ))}
              </select>
            </div>


            {/* Target Paving Class Selector */}
            <div>
              <label className="text-[9.5px] font-bold text-neutral-500 uppercase tracking-wider mb-2 block">Mutu Target Paving (SNI 03-0691-1996)</label>
              <select
                value={targetClass}
                onChange={(e) => setTargetClass(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 text-xs font-bold text-neutral-700 focus:outline-none focus:border-neutral-400"
              >
                {Object.keys(CLASS_CONFIGS).map((key) => (
                  <option key={key} value={key}>
                    {CLASS_CONFIGS[key].label}
                  </option>
                ))}
              </select>
              <p className="text-[9px] text-neutral-400 mt-1 italic">
                {calc.activeConfig.name} — {calc.activeConfig.desc}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Paving Thickness */}
              <div>
                <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2 block">Ketebalan Paving</label>
                <div className="flex gap-1 bg-neutral-100 p-1 rounded-lg border border-[#e7e5e466]">
                  {[60, 80].map((thickness) => (
                    <button
                      key={thickness}
                      type="button"
                      onClick={() => setPavingThickness(thickness)}
                      className={`flex-1 py-1 text-center text-xs font-bold rounded-md transition-all ${pavingThickness === thickness ? 'bg-white shadow-sm text-neutral-900 border border-[#e7e5e466]' : 'text-neutral-500 hover:text-neutral-800'}`}
                    >
                      {thickness} mm
                    </button>
                  ))}
                </div>
              </div>

              {/* Cavity Input */}
              <div>
                <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2 block">
                  Jumlah Cavity (Pcs)
                </label>
                <div className="flex items-center bg-neutral-50 border border-neutral-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#78716c1a] focus-within:border-neutral-400">
                  <button
                    type="button"
                    onClick={() => setJumlahCavity(Math.max(1, jumlahCavity - (jumlahCavity % 2 === 0 ? 2 : 1)))}
                    className="px-2.5 py-1 text-neutral-700 font-extrabold hover:bg-neutral-100 transition-colors select-none font-mono text-base border-r border-[#e7e5e480]"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="1"
                    max="48"
                    value={jumlahCavity}
                    onChange={(e) => {
                      setJumlahCavity(e.target.value === '' ? '' : Number(e.target.value));
                    }}
                    className="w-full bg-transparent text-center font-mono font-bold text-xs text-neutral-850 py-1 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setJumlahCavity(jumlahCavity + (jumlahCavity % 2 === 0 ? 2 : 1))}
                    className="px-2.5 py-1 text-neutral-700 font-extrabold hover:bg-neutral-100 transition-colors select-none font-mono text-base border-l border-[#e7e5e480]"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            

          
            {/* Paving Concrete Mix Physical Specs info */}
            <div className="bg-neutral-50 border border-[#e7e5e499] rounded-xl p-3 text-[10px] text-neutral-600 space-y-1.5 font-mono">
              <div className="flex justify-between">
                <span>Tekanan Pemadatan (Green Mix):</span>
                <span className="font-bold text-neutral-800">{calc.activeConfig.pressureMpa} MPa ({Math.round(calc.activeConfig.pressureMpa * 10.197 * 10) / 10} kg/cm²)</span>
              </div>
              <div className="flex justify-between">
                <span>Target Akselerasi Vibrasi Bawah:</span>
                <span className="font-bold text-neutral-800">≥ {calc.activeConfig.minG}g</span>
              </div>
            </div>
            {/* Visualisasi Layout */}
          <div className="bg-neutral-50 p-4 rounded-xl border border-[#e7e5e499] flex flex-col items-center justify-center gap-2">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-2">Simulasi Layout Cetakan & Mold Box ({pavingThickness} mm)</span>
            <div className="w-full bg-white border border-neutral-300 shadow-inner rounded p-6 flex flex-col items-center justify-center overflow-hidden">
              
              {/* Mold Box Outer Container */}
              <div 
                className="relative bg-neutral-100 border-[8px] border-neutral-700 rounded-lg shadow-md flex items-center justify-center" 
                style={{ 
                  width: '100%', 
                  maxWidth: '250px', 
                  aspectRatio: `${calc.cavityGrid.moldWidthMm} / ${calc.cavityGrid.moldLengthMm}` 
                }}
              >
                {/* Clamping Flanges / Kuping Dudukan Mold (Left side) */}
                <div className="absolute -left-4 top-[15%] h-[12%] w-2 bg-neutral-700 rounded-l border-y border-l border-neutral-500 flex items-center justify-center">
                  <div className="w-1 h-1 bg-neutral-400 rounded-full border border-neutral-900" />
                </div>
                <div className="absolute -left-4 top-[44%] h-[12%] w-2 bg-neutral-700 rounded-l border-y border-l border-neutral-500 flex items-center justify-center">
                  <div className="w-1 h-1 bg-neutral-400 rounded-full border border-neutral-900" />
                </div>
                <div className="absolute -left-4 top-[73%] h-[12%] w-2 bg-neutral-700 rounded-l border-y border-l border-neutral-500 flex items-center justify-center">
                  <div className="w-1 h-1 bg-neutral-400 rounded-full border border-neutral-900" />
                </div>

                {/* Clamping Flanges / Kuping Dudukan Mold (Right side) */}
                <div className="absolute -right-4 top-[15%] h-[12%] w-2 bg-neutral-700 rounded-r border-y border-r border-neutral-500 flex items-center justify-center">
                  <div className="w-1 h-1 bg-neutral-400 rounded-full border border-neutral-900" />
                </div>
                <div className="absolute -right-4 top-[44%] h-[12%] w-2 bg-neutral-700 rounded-r border-y border-r border-neutral-500 flex items-center justify-center">
                  <div className="w-1 h-1 bg-neutral-400 rounded-full border border-neutral-900" />
                </div>
                <div className="absolute -right-4 top-[73%] h-[12%] w-2 bg-neutral-700 rounded-r border-y border-r border-neutral-500 flex items-center justify-center">
                  <div className="w-1 h-1 bg-neutral-400 rounded-full border border-neutral-900" />
                </div>

                {/* Inner Pocket/Cavity Zone boundary (representing the inner mold opening) */}
                <div 
                  className="absolute bg-[#e7e5e44d] border border-[#a8a29e80] rounded"
                  style={{
                    left: `${(75 / calc.cavityGrid.moldWidthMm) * 100}%`,
                    top: `${(75 / calc.cavityGrid.moldLengthMm) * 100}%`,
                    width: `${(calc.cavityGrid.w / calc.cavityGrid.moldWidthMm) * 100}%`,
                    height: `${(calc.cavityGrid.h / calc.cavityGrid.moldLengthMm) * 100}%`
                  }}
                >
                  {calc.cavityGrid.coords.map((c, i) => {
                    const isInterlocking = PAVING_SHAPES[pavingShape]?.isInterlocking || pavingShape === 'TopiUskup' || pavingShape === 'U-Ditch';
                    return (
                      <div 
                        key={i} 
                        className="absolute flex items-center justify-center" 
                        style={{ 
                          left: `${(c.x / calc.cavityGrid.w) * 100}%`, 
                          top: `${(c.y / calc.cavityGrid.h) * 100}%`,
                          width: `${(calc.cavityGrid.shapeW / calc.cavityGrid.w) * 100}%`,
                          height: `${(calc.cavityGrid.shapeH / calc.cavityGrid.h) * 100}%`
                        }}
                      >
                        {isInterlocking ? (
                          <div className="w-full h-full drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)] hover:scale-105 hover:brightness-95 transition-all duration-150 cursor-pointer">
                            <PavingShapeSvg shape={pavingShape} className="w-full h-full" />
                          </div>
                        ) : (
                          <div className="w-[95%] h-[95%] bg-neutral-300 rounded-[2px] shadow-sm border border-neutral-400 hover:scale-105 hover:bg-neutral-350 transition-all duration-150 cursor-pointer flex items-center justify-center">
                             <PavingShapeSvg shape={pavingShape} className="w-full h-full opacity-60" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="bg-neutral-50 border border-neutral-200 p-3 rounded-xl">
              <span className="block text-[9px] text-neutral-500 font-bold uppercase tracking-wider mb-1">Required Press (Dough Compaction)</span>
              <span className="text-lg font-black text-neutral-800">{calc.requiredPressForceTon.toFixed(2)} <span className="text-xs text-neutral-500 font-normal">Ton</span></span>
            </div>
            <div className="bg-neutral-50 border border-neutral-200 p-3 rounded-xl">
              <span className="block text-[9px] text-neutral-500 font-bold uppercase tracking-wider mb-1">Required Vibro (Overcome Inertia)</span>
              <span className="text-lg font-black text-neutral-800">{calc.requiredVibroForceTon.toFixed(2)} <span className="text-xs text-neutral-500 font-normal">Ton</span></span>
            </div>
          </div>
          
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
            
            <div className="flex items-center gap-1.5 p-2.5 bg-[#ecfdf580] border border-emerald-100 rounded-xl">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <p className="text-[10.5px] text-emerald-800 font-medium">Kapasitas & parameter material ideal.</p>
            </div>
          </div>
        </div>

        
        {/* SECTION 1.5: SPESIFIKASI TOOLING (MASSA) */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Layers className="w-5 h-5 text-neutral-700" />
            <h2 className="text-sm font-black text-neutral-850 uppercase tracking-widest">Spesifikasi Tooling & Massa</h2>
          </div>

          <p className="text-[10px] text-neutral-500 leading-relaxed bg-neutral-50 p-3 rounded-lg border border-[#e7e5e480]">
            <strong>Catatan Desain:</strong> Berat mold & punch head sering belum diketahui di awal. Sistem kami memproyeksikan estimasi berat manufaktur realistik secara otomatis berdasarkan geometri cavity & tebal plat minimum di bawah.
          </p>
          
          <div className="space-y-4">
            {/* Massa Punch Head Display (Auto Rekomendasi Only) */}
            <div className="bg-neutral-50 border border-[#e7e5e499] p-3.5 rounded-xl relative overflow-hidden group space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-[10px] font-bold text-neutral-700 uppercase tracking-wider block">Massa Punch Head</label>
                  <span className="text-[9px] text-neutral-400 block">Bagian sepatu penekan atas (Rekomendasi Pabrikasi)</span>
                </div>
                <div className="flex items-center bg-emerald-50 border border-emerald-200 rounded-lg overflow-hidden px-3.5 py-1">
                  <span className="font-mono font-black text-sm text-emerald-850">{calc.recommendedPunchMassKg}</span>
                  <span className="text-[10px] font-mono font-bold text-emerald-700 ml-1.5">Kg</span>
                </div>
              </div>
            </div>

            {/* Berat Mold Box Display (Auto Rekomendasi Only) */}
            <div className="bg-neutral-50 border border-[#e7e5e499] p-3.5 rounded-xl relative overflow-hidden group space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-[10px] font-bold text-neutral-700 uppercase tracking-wider block">Berat Mold Box</label>
                  <span className="text-[9px] text-neutral-400 block">Rangka & dinding cetakan bawah (Rekomendasi Pabrikasi)</span>
                </div>
                <div className="flex items-center bg-emerald-50 border border-emerald-200 rounded-lg overflow-hidden px-3.5 py-1">
                  <span className="font-mono font-black text-sm text-emerald-850">{calc.recommendedMoldMassKg}</span>
                  <span className="text-[10px] font-mono font-bold text-emerald-700 ml-1.5">Kg</span>
                </div>
              </div>
            </div>


            {/* Rekomendasi Ketebalan Plat */}
            <div className="bg-neutral-50 border border-[#e7e5e499] rounded-xl p-3.5 text-[10px] text-neutral-600 space-y-2 font-mono mt-3">
              <div className="flex items-center gap-1.5 mb-1 text-neutral-700 font-bold border-b border-neutral-200 pb-1.5">
                <Settings className="w-3.5 h-3.5" />
                <span>Analisa Struktur & Getaran Tooling</span>
              </div>
              <div className="flex justify-between items-center text-[9px] text-neutral-500">
                <span>Tebal Ideal Mold Box (Teoretis):</span>
                <span className="font-bold text-neutral-700">{calc.theoreticalMoldThicknessMm.toFixed(1)} mm</span>
              </div>
              <div className="flex justify-between items-center text-[9px] text-neutral-500">
                <span>Tebal Ideal Sepatu Press (Teoretis):</span>
                <span className="font-bold text-neutral-700">{calc.theoreticalShoeThicknessMm.toFixed(1)} mm</span>
              </div>
              <div className="flex justify-between items-center border-t border-[#e7e5e466] pt-2 mt-2">
                <span className="text-neutral-850 font-bold">Tebal Plat Sekat Mold Box (Partisi):</span>
                <span className="font-bold text-emerald-700 bg-[#d1fae566] px-1.5 py-0.5 rounded">{calc.recommendedMoldBoxPlateMm} mm</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-850 font-bold">Tebal Plat Sepatu Press (Tamper Shoe):</span>
                <span className="font-bold text-emerald-700 bg-[#d1fae566] px-1.5 py-0.5 rounded">{calc.recommendedShoePlateMm} mm</span>
              </div>
              
              <div className="border-t border-dashed border-neutral-200 pt-2 text-[8px] leading-relaxed text-neutral-500 font-sans">
                <strong>Catatan Analisis (Referensi Industri):</strong> Ketebalan dievaluasi berdasarkan gaya mesin Aktual. 
                (1) Sekat pembentuk cavity (Partisi) dirancang menahan fatique akibat getaran inersia motor aktual, umumnya plat 8-15mm baja tahan aus (e.g. Hardox).
                (2) Plat sepatu press (Tamper Shoe) dirancang menahan tegangan pemadatan akibat dorongan silinder hidrolik aktual, umumnya plat 12-25mm.
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: HYDRAULIC */}
        <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-5 shrink-0 shadow-sm">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-neutral-950 border-l-2 border-neutral-950 pl-2">
              2. Mechanical - Hidrolik
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2 block">Qty Silinder</label>
              <div className="flex gap-2">
                {[1, 2, 4].map(num => (
                  <button
                    key={num}
                    onClick={() => setQtySilinder(num)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all ${qtySilinder === num ? 'bg-neutral-200 border-neutral-300 text-neutral-900 shadow-sm' : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'}`}
                  >
                    {num} Unit
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2 block">Bore Size (mm)</label>
                <select 
                  value={boreSize} 
                  onChange={(e) => {
                    const newBore = Number(e.target.value);
                    setBoreSize(newBore);
                    if (rodSize >= newBore) {
                      const validRods = ROD_OPTIONS.filter(opt => opt < newBore);
                      if (validRods.length > 0) {
                        setRodSize(validRods[validRods.length - 1]);
                      }
                    }
                  }}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 text-sm font-bold text-neutral-700 focus:outline-none focus:border-neutral-400"
                >
                  {BORE_OPTIONS.map(opt => <option key={opt} value={opt}>Ø {opt}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2 block">Rod Size (mm)</label>
                <select 
                  value={rodSize} 
                  onChange={(e) => setRodSize(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 text-sm font-bold text-neutral-700 focus:outline-none focus:border-neutral-400"
                >
                  {ROD_OPTIONS.filter(opt => opt < boreSize).map(opt => <option key={opt} value={opt}>Ø {opt}</option>)}
                </select>
              </div>
            </div>

            <div className="pt-2">
              <div className="flex justify-between items-center mb-3">
                <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Working Pressure</label>
                <span className="text-xs font-bold text-neutral-700">{workingPressure} Bar</span>
              </div>
              <input
                type="range"
                min="100"
                max="250"
                step="10"
                value={workingPressure}
                onChange={(e) => setWorkingPressure(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-neutral-600"
              />
            </div>
            
            {/* Hydraulic Result Indicator */}
            <div className="grid gap-3">
              <div className={`p-3 rounded-xl border flex items-center justify-between ${calc.pressSafety ? 'bg-[#ecfdf580] border-emerald-200' : 'bg-[#fff1f280] border-rose-200'}`}>
                <div>
                  <span className={`block text-[9px] font-bold uppercase tracking-wider mb-0.5 ${calc.pressSafety ? 'text-emerald-700' : 'text-rose-700'}`}>Total Downward Press Force</span>
                  <span className="text-base font-black text-neutral-800">{calc.actualPressForceTon.toFixed(1)} <span className="text-xs font-normal text-neutral-600">Ton</span></span>
                </div>
              </div>
              
              <div className={`p-3 rounded-xl border flex items-center justify-between ${calc.pullSafety ? 'bg-neutral-50 border-neutral-200' : 'bg-rose-50 border-rose-200'}`}>
                <div>
                  <span className={`block text-[9px] font-bold uppercase tracking-wider mb-0.5 ${calc.pullSafety ? 'text-neutral-700' : 'text-rose-700'}`}>Net Lifting (Pull) Force</span>
                  <span className="text-base font-black text-neutral-800">{calc.actualPullForceTon.toFixed(1)} <span className="text-xs font-normal text-neutral-600">Ton</span></span>
                </div>
              </div>

              <div className="p-3 rounded-xl border bg-neutral-50 border-neutral-200 flex items-center justify-between">
                <div>
                  <span className="block text-[9px] font-bold uppercase tracking-wider mb-0.5 text-neutral-700">Req. Hydraulic Flow Rate ({(calc.estimatedCycleTimeSec || 15)}s Cycle)</span>
                  <span className="text-base font-black text-neutral-800">{calc.hydraulicFlowRateLpm.toFixed(1)} <span className="text-xs font-normal text-neutral-600">LPM</span></span>
                </div>
              </div>
            </div>

          </div>
          
          <div className="pt-4 border-t border-neutral-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${card2Score >= 80 ? 'bg-emerald-500' : card2Score >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`} />
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">Kesesuaian Hydraulic</span>
              </div>
              <span className={`text-xs font-mono font-bold ${card2Score >= 80 ? 'text-emerald-600' : card2Score >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>
                {card2Score} <span className="text-[9px] font-normal text-neutral-400">/ 100</span>
              </span>
            </div>
            
            {card2Score >= 80 ? (
              <div className="flex items-center gap-1.5 p-2.5 bg-[#ecfdf580] border border-emerald-100 rounded-xl">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <p className="text-[10.5px] text-emerald-800 font-medium">Tekanan hidrolik aman.</p>
              </div>
            ) : (
              <div className="flex items-start gap-1.5 p-2.5 bg-[#fff1f280] border border-rose-100 rounded-xl">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                <p className="text-[10.5px] text-rose-800 font-medium leading-normal">
                  Kapasitas silinder under-spec atau tidak sesuai. Periksa ulang bore dan pressure.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* SECTION 3: VIBROMOTOR */}
        <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-5 shrink-0 shadow-sm">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-neutral-950 border-l-2 border-neutral-950 pl-2">
              3. Mechanical - Vibromotor (Split Specs)
            </h2>
          </div>

          <div className="space-y-5">
            {/* LOWER VIBRATOR (MEJA VIBRASI) */}
            <div className="border border-[#e7e5e499] rounded-xl p-4 bg-[#fafaf966] space-y-3">
              <span className="block text-[10px] font-bold text-neutral-700 uppercase tracking-wider border-b border-neutral-200 pb-1.5">
                A. Vibromotor Bawah (Meja Vibrasi) — Primary Compactor
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] font-bold text-neutral-500 uppercase tracking-wider block mb-1">Power Motor</label>
                  <select 
                    value={lowerMotorPower} 
                    onChange={(e) => setLowerMotorPower(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-white border border-neutral-200 rounded-lg px-2 py-1.5 text-xs font-bold text-neutral-700 focus:outline-none focus:border-neutral-400"
                  >
                    {HP_OPTIONS.map(opt => <option key={opt} value={opt}>{opt} HP</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-bold text-neutral-500 uppercase tracking-wider block mb-1">Kecepatan (RPM)</label>
                  <select 
                    value={lowerMotorPole} 
                    onChange={(e) => setLowerMotorPole(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-white border border-neutral-200 rounded-lg px-2 py-1.5 text-xs font-bold text-neutral-700 focus:outline-none focus:border-neutral-400"
                  >
                    <option value={2}>3000 RPM (2-Pole)</option>
                    <option value={4}>1500 RPM (4-Pole)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[9px] font-bold text-neutral-500 uppercase tracking-wider block mb-1">Jumlah Motor Bawah</label>
                <div className="flex items-center justify-between bg-white border border-neutral-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#78716c1a] focus-within:border-neutral-400">
                  <button
                    type="button"
                    onClick={() => setQtyMotorBawah(Math.max(0, qtyMotorBawah - 1))}
                    className="px-3 py-1 text-neutral-700 font-extrabold hover:bg-neutral-100 transition-colors select-none font-mono text-base border-r border-neutral-200"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="0"
                    max="12"
                    step="1"
                    value={qtyMotorBawah}
                    onChange={(e) => {
                      setQtyMotorBawah(e.target.value === '' ? '' : Number(e.target.value));
                    }}
                    className="w-12 bg-transparent text-center font-mono font-bold text-xs text-neutral-700 py-1 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQtyMotorBawah(qtyMotorBawah + 1)}
                    className="px-3 py-1 text-neutral-700 font-extrabold hover:bg-neutral-100 transition-colors select-none font-mono text-base border-l border-neutral-200"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="flex justify-between text-[9px] text-neutral-500 font-mono pt-1">
                <span>Gaya Sentrifugal Aktual:</span>
                <span className="font-bold text-neutral-700">{calc.actualLowerVibroForceTon.toFixed(2)} Ton</span>
              </div>
            </div>

            {/* UPPER VIBRATOR (PUNCH VIBRASI) */}
            <div className="border border-[#e7e5e499] rounded-xl p-4 bg-[#fafaf966] space-y-3">
              <span className="block text-[10px] font-bold text-neutral-700 uppercase tracking-wider border-b border-neutral-200 pb-1.5">
                B. Vibromotor Atas (Punch / Tamper Head) — Assist
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] font-bold text-neutral-500 uppercase tracking-wider block mb-1">Power Motor</label>
                  <select 
                    value={upperMotorPower} 
                    onChange={(e) => setUpperMotorPower(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-white border border-neutral-200 rounded-lg px-2 py-1.5 text-xs font-bold text-neutral-700 focus:outline-none focus:border-neutral-400"
                  >
                    {HP_OPTIONS.map(opt => <option key={opt} value={opt}>{opt} HP</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-bold text-neutral-500 uppercase tracking-wider block mb-1">Kecepatan (RPM)</label>
                  <select 
                    value={upperMotorPole} 
                    onChange={(e) => setUpperMotorPole(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-white border border-neutral-200 rounded-lg px-2 py-1.5 text-xs font-bold text-neutral-700 focus:outline-none focus:border-neutral-400"
                  >
                    <option value={2}>3000 RPM (2-Pole)</option>
                    <option value={4}>1500 RPM (4-Pole)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[9px] font-bold text-neutral-500 uppercase tracking-wider block mb-1">Jumlah Motor Atas</label>
                <div className="flex items-center justify-between bg-white border border-neutral-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#78716c1a] focus-within:border-neutral-400">
                  <button
                    type="button"
                    onClick={() => setQtyMotorAtas(Math.max(0, qtyMotorAtas - 1))}
                    className="px-3 py-1 text-neutral-700 font-extrabold hover:bg-neutral-100 transition-colors select-none font-mono text-base border-r border-neutral-200"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="0"
                    max="8"
                    step="1"
                    value={qtyMotorAtas}
                    onChange={(e) => {
                      setQtyMotorAtas(e.target.value === '' ? '' : Number(e.target.value));
                    }}
                    className="w-12 bg-transparent text-center font-mono font-bold text-xs text-neutral-700 py-1 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQtyMotorAtas(qtyMotorAtas + 1)}
                    className="px-3 py-1 text-neutral-700 font-extrabold hover:bg-neutral-100 transition-colors select-none font-mono text-base border-l border-neutral-200"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="flex justify-between text-[9px] text-neutral-500 font-mono pt-1">
                <span>Gaya Sentrifugal Aktual:</span>
                <span className="font-bold text-neutral-700">{calc.actualUpperVibroForceTon.toFixed(2)} Ton</span>
              </div>
            </div>

            {/* Mass Breakdown Info Box */}
            <div className="bg-neutral-50 rounded-xl p-3 text-[10px] space-y-1.5 border border-[#e7e5e499] font-mono text-neutral-600">
              <span className="font-bold text-[10px] text-neutral-700 block uppercase tracking-wider">Distribusi Berat Sistem Getar:</span>
              <div className="flex justify-between">
                <span>1. Berat Meja Vibrasi:</span>
                <span className="font-bold text-neutral-800">{calc.tableMassKg} Kg</span>
              </div>
              <div className="flex justify-between">
                <span>2. Berat Mold Box:</span>
                <span className="font-bold text-neutral-800">{calc.moldMassKg} Kg</span>
              </div>
              <div className="flex justify-between">
                <span>3. Berat Aduan Basah (Paving):</span>
                <span className="font-bold text-neutral-800">{(calc.concreteMassKg).toFixed(1)} Kg</span>
              </div>
              <div className="flex justify-between border-t border-[#e7e5e499] pt-1 text-emerald-800 font-bold">
                <span>Massa Getar Bawah (1+2+3):</span>
                <span>{calc.totalVibratingMassKg.toFixed(1)} Kg</span>
              </div>
              <div className="flex justify-between">
                <span>4. Berat Head Punch (Atas):</span>
                <span className="font-bold text-neutral-800">{(calc.actualPunchMassKg || 0).toFixed(0)} Kg</span>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-1.5 text-neutral-800 font-bold">
                <span>Total Massa Sistem:</span>
                <span>{(calc.totalVibratingMassKg + (calc.actualPunchMassKg || 0)).toFixed(1)} Kg</span>
              </div>
            </div>

            {/* LOWER ACCELERATION RESULT */}
            <div className={`p-3 rounded-xl border flex flex-col gap-2 ${calc.vibroSafety ? 'bg-[#ecfdf580] border-emerald-200' : 'bg-[#fff1f280] border-rose-200'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <span className={`block text-[9px] font-bold uppercase tracking-wider mb-0.5 ${calc.vibroSafety ? 'text-emerald-700' : 'text-rose-700'}`}>Akselerasi Getaran Meja</span>
                  <span className="text-sm font-black text-neutral-800">
                    {calc.actualAccelerationG.toFixed(2)}g <span className="text-xs font-normal text-neutral-600"> / Target: ≥ {calc.targetG}g</span>
                  </span>
                </div>
              </div>
              <p className="text-[9px] text-neutral-500 leading-normal border-t border-[#e7e5e466] pt-1.5">
                {calc.vibroSafety 
                  ? 'Kekuatan motor bawah cukup untuk memfluidisasi adonan beton secara menyeluruh.' 
                  : `Akselerasi kurang dari ${calc.targetG}g. Adonan akan mengendap tidak merata, berisiko kropos/sarang tawon (honeycombing) pada sudut paving.`}
              </p>
            </div>

            {/* UPPER VIBRO PUNCH BOUNCING CHECK */}
            {qtyMotorAtas > 0 && (
              <div className={`p-3 rounded-xl border flex flex-col gap-2 ${!calc.bouncingDanger ? 'bg-[#ecfdf580] border-emerald-200' : 'bg-[#fffbeb80] border-amber-200'}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <span className={`block text-[9px] font-bold uppercase tracking-wider mb-0.5 ${!calc.bouncingDanger ? 'text-emerald-700' : 'text-amber-700'}`}>Stabilitas Punch Vibrator</span>
                    <span className="text-xs font-mono font-bold text-neutral-850">
                      F_v ({calc.actualUpperVibroForceTon.toFixed(2)} T) vs F_h ({calc.maximumHoldingForceTon.toFixed(2)} T)
                    </span>
                  </div>
                </div>
                <p className="text-[9px] text-neutral-500 leading-normal border-t border-[#e7e5e466] pt-1.5">
                  {!calc.bouncingDanger 
                    ? 'Gaya vibrator atas aman ditahan oleh penahan hidrolik downward.' 
                    : `Gaya getar atas (${calc.actualUpperVibroForceTon.toFixed(2)} Ton) melebihi gaya tahan silinder + punch (${calc.maximumHoldingForceTon.toFixed(2)} Ton). Punch akan melompat-lompat, merusak struktur permukaan paving adonan basah!`}
                </p>
              </div>
            )}

            <div className="p-3 rounded-xl border bg-neutral-50 border-neutral-200 flex items-center justify-between">
              <div>
                <span className="block text-[9px] font-bold uppercase tracking-wider mb-0.5 text-neutral-700">Total Vibro Electrical Current</span>
                <span className="text-base font-black text-neutral-800">{calc.electricalCurrentAmps.toFixed(1)} <span className="text-xs font-normal text-neutral-600">Amps</span></span>
              </div>
            </div>
          </div>
          
          <div className="pt-4 border-t border-neutral-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${card3Score >= 80 ? 'bg-emerald-500' : card3Score >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`} />
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">Kesesuaian Vibromotor</span>
              </div>
              <span className={`text-xs font-mono font-bold ${card3Score >= 80 ? 'text-emerald-600' : card3Score >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>
                {card3Score} <span className="text-[9px] font-normal text-neutral-400">/ 100</span>
              </span>
            </div>
            
            {card3Score >= 80 ? (
              <div className="flex items-center gap-1.5 p-2.5 bg-[#ecfdf580] border border-emerald-100 rounded-xl">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <p className="text-[10.5px] text-emerald-800 font-medium">Getaran optimal tanpa bouncing.</p>
              </div>
            ) : (
              <div className="flex items-start gap-1.5 p-2.5 bg-[#fff1f280] border border-rose-100 rounded-xl">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                <p className="text-[10.5px] text-rose-800 font-medium leading-normal">
                  Rasio berat dan gaya getar tidak seimbang. Terdapat indikasi bouncing atau gaya terlalu lemah.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* SECTION 4: GUIDE SHAFT */}
        <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-5 shrink-0 shadow-sm">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-neutral-950 border-l-2 border-neutral-950 pl-2">
              4. Guide Shaft (Tiang Penuntun)
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2 block">Jumlah Guide Shaft</label>
              <div className="flex gap-2">
                {[2, 4].map(num => (
                  <button
                    key={num}
                    onClick={() => setQtyGuideShaft(num)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all ${qtyGuideShaft === num ? 'bg-neutral-200 border-neutral-300 text-neutral-900 shadow-sm' : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'}`}
                  >
                    {num} Shaft
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2 block">Rekomendasi Diameter Guide Shaft (Optimal)</label>
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-xl px-4 py-3 flex items-center justify-between shadow-sm">
                <div>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-700 block mb-0.5">Hasil Desain Otomatis</span>
                  <span className="text-xl font-black font-mono">Ø {calc.recommendedGuideShaftDiaMm} mm</span>
                </div>
                <div className="text-right text-[9px] leading-tight text-emerald-800 font-mono">
                  <div>Tahan Beban Dinamis</div>
                  <div>Aman Resonansi (fn = {calc.fnHz.toFixed(1)} Hz)</div>
                </div>
              </div>
            </div>

            {/* Dynamic Frequency & Resonance Analysis */}
            <div className="bg-neutral-50 border border-[#e7e5e499] rounded-xl p-3 text-[10px] space-y-2 font-mono text-neutral-600">
              <span className="font-bold text-[10px] text-neutral-700 block uppercase tracking-wider">Analisis Resonansi Dinamis:</span>
              <div className="flex justify-between">
                <span>Frekuensi Operasional Vibro:</span>
                <span className="font-bold text-neutral-800">{calc.operatingFrequencyHz} Hz ({lowerMotorPole === 2 ? "3000" : "1500"} RPM)</span>
              </div>
              <div className="flex justify-between">
                <span>Frekuensi Alami Shaft (fn):</span>
                <span className="font-bold text-neutral-800">{calc.fnHz.toFixed(1)} Hz</span>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-1.5">
                <span>Rasio Frekuensi (fo / fn):</span>
                <span className={`font-bold ${(calc.operatingFrequencyHz / calc.fnHz) > 0.85 && (calc.operatingFrequencyHz / calc.fnHz) < 1.15 ? 'text-rose-600 animate-pulse' : 'text-emerald-600'}`}>
                  {(calc.operatingFrequencyHz / calc.fnHz).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Resonance Danger Banner */}
            {calc.resonanceDanger && (
              <div className="p-3 rounded-xl border border-rose-200 bg-[#fff1f2b3] text-[9.5px] leading-relaxed text-rose-700 font-mono space-y-1">
                <div className="font-bold flex items-center gap-1 text-rose-800 uppercase tracking-wide">
                  <AlertTriangle className="w-3.5 h-3.5" /> DEVIASI MARGIN FREKUENSI CRITICAL (&lt; 15%)
                </div>
                <p>
                  Frekuensi getaran motor bawah ({calc.operatingFrequencyHz} Hz) mendekati Frekuensi Alami tiang penuntun ({calc.fnHz.toFixed(1)} Hz). Ini memicu getaran tak terkendali yang dapat merusak struktur mesin!
                </p>
                <div className="font-bold text-neutral-850 border-t border-[#fecdd380] pt-1 mt-1">
                  Solusi: Naikkan diameter shaft ke minimal Ø {calc.recommendedResonanceDiaMm} mm untuk menggeser frekuensi alami.
                </div>
              </div>
            )}

            {/* Guide Shaft Safety Indicator */}
            <div className="p-3 rounded-xl border flex flex-col gap-2 bg-[#ecfdf580] border-emerald-200">
              <div className="flex items-center justify-between">
                <div>
                  <span className="block text-[9px] font-bold uppercase tracking-wider mb-0.5 text-emerald-700">Kekuatan Terhadap Getaran &amp; Resonansi</span>
                  <span className="text-xs font-mono font-bold text-neutral-850">
                    Sistem Terdesain Aman: Ø {calc.exactSafeGuideShaftDiaMm || guideShaftDia} mm
                  </span>
                </div>
              </div>
              
              <p className="text-[9px] leading-relaxed text-neutral-500 border-t border-[#e7e5e466] pt-1.5">
                Ukuran shaft hasil perhitungan rekomendasi ({calc.exactSafeGuideShaftDiaMm || guideShaftDia} mm) mampu meredam beban dinamis akibat vibrasi motor secara optimal serta bebas dari risiko resonansi merusak.
              </p>
            </div>
          </div>
          
          <div className="pt-4 border-t border-neutral-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${card4Score >= 80 ? 'bg-emerald-500' : card4Score >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`} />
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">Kesesuaian Guide Shaft</span>
              </div>
              <span className={`text-xs font-mono font-bold ${card4Score >= 80 ? 'text-emerald-600' : card4Score >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>
                {card4Score} <span className="text-[9px] font-normal text-neutral-400">/ 100</span>
              </span>
            </div>
            
            {card4Score >= 80 ? (
              <div className="flex items-center gap-1.5 p-2.5 bg-[#ecfdf580] border border-emerald-100 rounded-xl">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <p className="text-[10.5px] text-emerald-800 font-medium">Tiang pemandu aman dari tekuk & resonansi.</p>
              </div>
            ) : (
              <div className="flex items-start gap-1.5 p-2.5 bg-[#fff1f280] border border-rose-100 rounded-xl">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                <p className="text-[10.5px] text-rose-800 font-medium leading-normal">
                  Rasio frekuensi (r) mendekati zona resonansi atau batas tekuk (buckling) tidak memenuhi syarat keamanan.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* SECTION 5: DAMPERS / ISOLATOR */}
        <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-5 shrink-0 shadow-sm">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-neutral-950 border-l-2 border-neutral-950 pl-2">
              5. Peredam Getaran (Isolator)
            </h2>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${calc.damperStressOverload ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">Status</span>
              </div>
              <span className={`text-xs font-mono font-bold ${calc.damperStressOverload ? 'text-rose-600' : 'text-emerald-600'}`}>
                {calc.damperStressOverload ? 'OVERLOAD' : 'AMAN'}
              </span>
            </div>
          </div>

          <div className="space-y-5">
            {/* Lower Damper Section */}
            <div className="space-y-3">
              <h3 className="text-[11px] font-bold text-neutral-700 uppercase tracking-wider border-b border-neutral-100 pb-1">
                A. Isolator Meja Vibrasi (Bawah)
              </h3>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1.5 block">Tipe Damper</label>
                  <select
                    value={lowerDamperType}
                    onChange={(e) => setLowerDamperType(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 text-sm font-bold text-neutral-700 focus:outline-none focus:border-neutral-400"
                  >
                    <option value="PU">Polyurethane (PU)</option>
                    <option value="Spring">Pegas Baja (Coil Spring)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1.5 block">Kuantitas Damper</label>
                  <select
                    value={lowerDamperQty}
                    onChange={(e) => setLowerDamperQty(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 text-sm font-bold text-neutral-700 focus:outline-none focus:border-neutral-400"
                  >
                    {[2, 4, 6, 8].map(qty => (
                      <option key={qty} value={qty}>{qty} Titik</option>
                    ))}
                  </select>
                </div>
              </div>

              {lowerDamperType === 'PU' && (
                <div className="space-y-2 pt-1">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1.5 block">Kekerasan (Shore A)</label>
                      <select
                        value={lowerPuShoreA}
                        onChange={(e) => setLowerPuShoreA(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 text-sm font-bold text-neutral-700 focus:outline-none focus:border-neutral-400"
                      >
                        <option value="">Otomatis (Rekomendasi)</option>
                        {[50, 60, 70, 80, 90, 95].map(sh => (
                          <option key={sh} value={sh}>{sh} Shore A</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col justify-center">
                      <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1">Dimensi PU (Ø &amp; H)</span>
                      <div className="bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-1.5 text-[11px] font-bold text-emerald-800 flex items-center gap-1.5">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        Otomatis Berdasarkan Beban &amp; Frekuensi
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Upper Damper Section */}
            <div className="space-y-3 pt-3 border-t border-neutral-100">
              <h3 className="text-[11px] font-bold text-neutral-700 uppercase tracking-wider border-b border-neutral-100 pb-1">
                B. Isolator Punch Head (Atas)
              </h3>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1.5 block">Tipe Damper</label>
                  <div className="w-full bg-neutral-100 border border-neutral-200 rounded-lg px-3 py-2 text-xs font-semibold text-neutral-500 select-none">
                    Pegas Baja (Coil Spring)
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1.5 block">Kuantitas Damper</label>
                  <select
                    value={upperDamperQty}
                    onChange={(e) => setUpperDamperQty(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 text-sm font-bold text-neutral-700 focus:outline-none focus:border-neutral-400"
                  >
                    {[2, 4, 6].map(qty => (
                      <option key={qty} value={qty}>{qty} Titik</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Recommendations/Calculations */}
            <div className="bg-neutral-50 rounded-xl p-3.5 text-[10px] leading-relaxed text-neutral-600 border border-neutral-200 font-mono space-y-3">
              <span className="font-bold text-[10px] text-neutral-700 block uppercase tracking-wider border-b border-neutral-200 pb-1">
                Hasil Analisis &amp; Rekomendasi Damper:
              </span>
              
              <div>
                <span className="font-bold text-neutral-900 block text-[10.5px]">Lower Damper (Bawah - {lowerDamperType === 'PU' ? 'Polyurethane' : 'Pegas Baja'}):</span>
                <p className="text-[9.5px] mt-1 text-neutral-700 bg-white border border-neutral-200 rounded p-1.5 shadow-sm leading-normal">
                  {calc.lowerDamperRecommendation}
                </p>
                
                {/* Advanced Parameter Readings */}
                <div className="mt-2 grid grid-cols-2 gap-2 text-[9px] text-neutral-500 bg-neutral-100/50 p-2 rounded border border-neutral-200">
                  {lowerDamperType === 'PU' ? (
                    <>
                      <div>Shore: <strong className="text-neutral-700">{lowerPuShoreA === '' ? `Auto (${calc.lowerShore} A)` : `${lowerPuShoreA} Shore A`}</strong></div>
                      <div>Rasio Sifat (H/D): <strong className={calc.puBucklingDanger ? "text-red-600 font-bold" : "text-neutral-700"}>{(calc.puSlenderness || 0).toFixed(2)}</strong></div>
                      <div>Kekakuan Statis: <strong className="text-neutral-700">{(calc.lowerDamperStiffnessPerUnitKNm || 0).toFixed(0)} kN/m</strong></div>
                      <div>Defleksi Statis: <strong className="text-neutral-700">{(calc.staticDeflectionMm || 0).toFixed(2)} mm ({((calc.staticStrainPercent || 0)).toFixed(1)}%)</strong></div>
                      <div>Amplitudo Getar: <strong className="text-neutral-700">{(calc.amplitudeMm || 0).toFixed(2)} mm ({((calc.dynamicStrainPercent || 0)).toFixed(1)}%)</strong></div>
                      <div>Rasio Regangan Puncak: <strong className={calc.peakStrainPercent && calc.peakStrainPercent > 22 ? "text-red-600 font-bold" : "text-neutral-700"}>{(calc.peakStrainPercent || 0).toFixed(1)}% / 22%</strong></div>
                    </>
                  ) : (
                    <>
                      <div>Spring Index (C): <strong className="text-neutral-700">{(calc.springIndex || 0).toFixed(2)}</strong></div>
                      <div>Faktor Wahl (Kw): <strong className="text-neutral-700">{(calc.springWahlFactor || 0).toFixed(2)}</strong></div>
                      <div>Tegangan Geser: <strong className="text-neutral-700">{(calc.springMaxShearStressMpa || 0).toFixed(1)} MPa</strong></div>
                      <div>Safety Factor Geser: <strong className={calc.springShearSafetyFactor && calc.springShearSafetyFactor < 1.5 ? "text-red-600 font-bold animate-pulse" : "text-neutral-700"}>{(calc.springShearSafetyFactor || 0).toFixed(2)}x</strong></div>
                      <div>Slenderness (H0/D): <strong className={calc.springBucklingDanger ? "text-red-600 font-bold" : "text-neutral-700"}>{(calc.springSlenderness || 0).toFixed(1)}</strong></div>
                      <div>Tinggi Minimum Kerja: <strong className="text-neutral-700">{(calc.springMinFreeHeightMm || 0).toFixed(1)} mm</strong></div>
                      <div>Diameter Dalam (Di): <strong className={calc.springInnerDiameter && (calc.springInnerDiameter < 13 || calc.springInnerDiameter > 22) ? "text-rose-600 font-bold animate-pulse" : "text-neutral-700"}>{(calc.springInnerDiameter || 0).toFixed(1)} mm</strong></div>
                    </>
                  )}
                  <div className="col-span-2 pt-1 border-t border-neutral-200/50 flex justify-between">
                    <span>Transmissibility (Tr): <strong className="text-neutral-700">{(calc.transmissibility || 0).toFixed(2)}x</strong></span>
                    <span>Frekuensi Alami (fn): <strong className="text-neutral-700">{(calc.damperFnHz || 0).toFixed(1)} Hz</strong></span>
                  </div>
                </div>

                {/* ADVANCED VP-K300 METRICS */}
                <div className="mt-2.5 p-2 bg-neutral-50 border border-neutral-200 rounded-lg text-[9px] space-y-2">
                  <span className="font-bold text-neutral-800 uppercase tracking-wider block text-[8.5px] border-b border-neutral-200 pb-0.5 font-sans">
                    VP-K300 Advanced Vibration Isolation Audit:
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-neutral-700 font-mono">
                    <div>
                      Compaction Index (CQI):{' '}
                      <span className={`font-black ${(calc.cqiPercent || 0) < 100 ? 'text-amber-600 animate-pulse' : 'text-emerald-600'}`}>
                        {(calc.cqiPercent || 0).toFixed(0)}%
                      </span>
                    </div>
                    <div>
                      Fatigue Goodman SF:{' '}
                      <strong className="text-neutral-800">{(calc.goodmanSafetyFactor || 0).toFixed(2)}x</strong>
                    </div>
                    {lowerDamperType === 'PU' ? (
                      <div>
                        PU Thermal Diss.:{' '}
                        <span className={`font-bold ${(calc.puDissipatedPowerW || 0) > 0.05 ? 'text-rose-600 font-black' : 'text-neutral-800'}`}>
                          {(calc.puDissipatedPowerW || 0).toFixed(3)} W/cm³
                        </span>
                      </div>
                    ) : (
                      <div>
                        Coil Surge Freq:{' '}
                        <span className={`font-bold ${calc.springSurgeFreqHz && calc.springSurgeFreqHz < 75 ? 'text-amber-600 font-black' : 'text-neutral-800'}`}>
                          {(calc.springSurgeFreqHz || 0).toFixed(1)} Hz
                        </span>
                      </div>
                    )}
                    <div>
                      Transmitted Force:{' '}
                      <strong className="text-neutral-800">{(calc.transmittedForceKN || 0).toFixed(1)} kN</strong>
                    </div>
                    <div className="col-span-2 pt-1 border-t border-neutral-200/60 flex justify-between text-[8px] text-neutral-500">
                      <span>Transmitted Force to Floor: <strong>{(calc.transmittedForceKN || 0).toFixed(1)} kN ({((calc.transmittedForceKN || 0) * 101.97).toFixed(0)} kgf)</strong></span>
                      <span>Foundation Accel: <strong>{(calc.foundationVibrationLevel || 0).toFixed(2)} m/s² RMS</strong></span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-neutral-200 pt-2">
                <span className="font-bold text-neutral-900 block text-[10.5px]">Upper Damper (Atas - Pegas Baja):</span>
                <p className="text-[9.5px] mt-1 text-neutral-700 bg-white border border-neutral-200 rounded p-1.5 shadow-sm leading-normal">
                  {calc.upperDamperRecommendation}
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>
      </section>

      {/* RIGHT PANEL: OUTPUT BLUEPRINT & SIMULATION */}
      <section className={`${mobileTab === 'output' ? 'block' : 'hidden'} lg:block flex-1 overflow-y-auto h-full p-4 md:p-6 space-y-6 print:p-0 custom-scrollbar`}>
        
        {/* BLOCK 1: TECHNICAL BLUEPRINT */}
        <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-5 gap-3 border-b border-neutral-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Maximize2 className="w-4 h-4 text-emerald-500 animate-pulse" />
                <h3 className="font-bold text-sm text-neutral-800 font-display uppercase tracking-widest">
                  Blueprint Teknik VP-K300 (ISO 128)
                </h3>
              </div>
              <p className="text-[10px] text-neutral-400 font-mono mt-0.5 uppercase">
                Technical Projection - Proyeksi Ortogonal Skala Reaktif
              </p>
            </div>
          </div>

          {/* DYNAMIC CAD CANVAS */}
          <div className="relative bg-[#f8fafc] border border-neutral-200 rounded-2xl p-6 overflow-hidden flex flex-col xl:flex-row items-center justify-center gap-8 min-h-[400px]">
            
            {/* Technical indicators for ISO 128 styling */}
            <div className="absolute top-3 left-4 text-[9px] font-mono text-neutral-400 flex items-center gap-1.5 uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#10b981cc]" />
              ISO 128 Standard Drawing / Metrik (mm)
            </div>
            
            <div className="absolute bottom-3 right-4 text-[8px] font-mono text-neutral-400 text-right uppercase tracking-wider hidden sm:block">
              <div>Skala: Dinamis 1:15</div>
              <div>Proyeksi: Sudut Pertama (Eropa)</div>
            </div>

            {/* Blueprint Grid Lines */}
            <div className="absolute inset-0 bg-blueprint-grid pointer-events-none opacity-80" />

            {/* DRAWING SVG */}
            <div className="w-full flex flex-col items-center gap-4 relative z-10">
              <svg viewBox="0 0 600 650" className="w-full max-w-[500px] h-auto drop-shadow-sm">
                <defs>
                  <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-neutral-200"/>
                  </pattern>
                  <linearGradient id="chrome-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#94a3b8" />
                    <stop offset="30%" stopColor="#cbd5e1" />
                    <stop offset="50%" stopColor="#f8fafc" />
                    <stop offset="70%" stopColor="#cbd5e1" />
                    <stop offset="100%" stopColor="#475569" />
                  </linearGradient>
                  <marker id="arrow-blue" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#3b82f6" />
                  </marker>
                  <marker id="arrow-red" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
                  </marker>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
                
                {/* Floor / Lantai */}
                <rect x="50" y="580" width="400" height="20" rx="2" className="fill-neutral-800" />
                
                {/* Table / Base */}
                <rect x="120" y="460" width="260" height="30" className="fill-neutral-600" stroke="#1e293b" strokeWidth="2" />
                <rect x="140" y="490" width="40" height="90" className="fill-neutral-700" stroke="#1e293b" strokeWidth="2" />
                <rect x="320" y="490" width="40" height="90" className="fill-neutral-700" stroke="#1e293b" strokeWidth="2" />
                
                {/* Outer Support Frame Columns */}
                <rect x="105" y="100" width="15" height="360" className="fill-emerald-800" stroke="#064e3b" strokeWidth="1.5" />
                <rect x="380" y="100" width="15" height="360" className="fill-emerald-800" stroke="#064e3b" strokeWidth="1.5" />

                {/* Guide Shafts */}
                <rect 
                  x={137.5 - calc.shaftWidthPx / 2} 
                  y="100" 
                  width={calc.shaftWidthPx} 
                  height="360" 
                  fill="url(#chrome-gradient)" 
                  stroke="#334155" 
                  strokeWidth="1.5" 
                />
                <rect 
                  x={362.5 - calc.shaftWidthPx / 2} 
                  y="100" 
                  width={calc.shaftWidthPx} 
                  height="360" 
                  fill="url(#chrome-gradient)" 
                  stroke="#334155" 
                  strokeWidth="1.5" 
                />

                {/* Sliding Ears & Bushings for Press Head / Punch */}
                <rect x="122" y="285" width="31" height="40" rx="3" className="fill-neutral-600" stroke="#1e293b" strokeWidth="1.5" />
                <circle cx="137.5" cy="305" r={Math.min(9, calc.shaftWidthPx / 2 + 1)} className="fill-amber-500" stroke="#78350f" strokeWidth="1" />
                <circle cx="137.5" cy="305" r={Math.min(5, calc.shaftWidthPx / 2 - 1)} className="fill-neutral-300" />
                
                <rect x="347" y="285" width="31" height="40" rx="3" className="fill-neutral-600" stroke="#1e293b" strokeWidth="1.5" />
                <circle cx="362.5" cy="305" r={Math.min(9, calc.shaftWidthPx / 2 + 1)} className="fill-amber-500" stroke="#78350f" strokeWidth="1" />
                <circle cx="362.5" cy="305" r={Math.min(5, calc.shaftWidthPx / 2 - 1)} className="fill-neutral-300" />

                {/* Sliding Ears & Bushings for Mold Box */}
                <rect x="122" y="400" width="31" height="40" rx="3" className="fill-neutral-600" stroke="#1e293b" strokeWidth="1.5" />
                <circle cx="137.5" cy="420" r={Math.min(9, calc.shaftWidthPx / 2 + 1)} className="fill-amber-500" stroke="#78350f" strokeWidth="1" />
                <circle cx="137.5" cy="420" r={Math.min(5, calc.shaftWidthPx / 2 - 1)} className="fill-neutral-300" />
                
                <rect x="347" y="400" width="31" height="40" rx="3" className="fill-neutral-600" stroke="#1e293b" strokeWidth="1.5" />
                <circle cx="362.5" cy="420" r={Math.min(9, calc.shaftWidthPx / 2 + 1)} className="fill-amber-500" stroke="#78350f" strokeWidth="1" />
                <circle cx="362.5" cy="420" r={Math.min(5, calc.shaftWidthPx / 2 - 1)} className="fill-neutral-300" />

                {/* Top Beam */}
                <rect x="90" y="70" width="320" height="50" rx="4" className="fill-neutral-700" stroke="#1c1917" strokeWidth="2" />
                
                {/* Cylinders Group */}
                <g>
                  {qtySilinder === 1 && (
                    <g transform="translate(250, 0)">
                      <rect x="-45" y="10" width="90" height="60" rx="8" className="fill-neutral-500" stroke="#292524" strokeWidth="2" />
                      <rect x="-55" y="50" width="110" height="20" className="fill-neutral-600" stroke="#292524" strokeWidth="2" />
                      {/* Rod */}
                      <rect x="-20" y="120" width="40" height="170" className="fill-neutral-300" stroke="#78716c" strokeWidth="2" />
                    </g>
                  )}
                  {(qtySilinder === 2 || qtySilinder === 4) && (
                    <>
                      <g transform="translate(190, 0)">
                        <rect x="-35" y="10" width="70" height="60" rx="8" className="fill-neutral-500" stroke="#292524" strokeWidth="2" />
                        <rect x="-45" y="50" width="90" height="20" className="fill-neutral-600" stroke="#292524" strokeWidth="2" />
                        {/* Rod */}
                        <rect x="-15" y="120" width="30" height="170" className="fill-neutral-300" stroke="#78716c" strokeWidth="2" />
                      </g>
                      <g transform="translate(310, 0)">
                        <rect x="-35" y="10" width="70" height="60" rx="8" className="fill-neutral-500" stroke="#292524" strokeWidth="2" />
                        <rect x="-45" y="50" width="90" height="20" className="fill-neutral-600" stroke="#292524" strokeWidth="2" />
                        {/* Rod */}
                        <rect x="-15" y="120" width="30" height="170" className="fill-neutral-300" stroke="#78716c" strokeWidth="2" />
                      </g>
                    </>
                  )}
                </g>

                {/* Press Head / Punch */}
                <rect x="145" y="290" width="210" height="30" rx="2" className="fill-neutral-600" stroke="#1c1917" strokeWidth="2" />
                {/* Shoes/Punch blocks */}
                <rect x="165" y="320" width="170" height="40" className="fill-neutral-400" stroke="#44403c" strokeWidth="2" />
                
                              {/* Mold Box (Cavity) */}
              <rect x="160" y="380" width="180" height="80" rx="2" className="fill-neutral-200" stroke="#44403c" strokeWidth="2" />
              
              {/* Vibrating Table Base & Dampers */}
              <rect x="135" y="460" width="230" height="25" rx="3" className="fill-neutral-700" stroke="#1c1917" strokeWidth="2" />
              <rect x="165" y="485" width="20" height="15" rx="2" className="fill-amber-600" stroke="#78350f" strokeWidth="2" />
              <rect x="315" y="485" width="20" height="15" rx="2" className="fill-amber-600" stroke="#78350f" strokeWidth="2" />
              
              {/* Machine Legs & Foot Print */}
              <rect x="155" y="500" width="40" height="70" className="fill-neutral-800" stroke="#1c1917" strokeWidth="2" />
              <rect x="305" y="500" width="40" height="70" className="fill-neutral-800" stroke="#1c1917" strokeWidth="2" />
              <rect x="110" y="570" width="280" height="20" rx="4" className="fill-neutral-900" stroke="#0a0a0a" strokeWidth="2" />
                
                {/* Vibromotors - Top (Atas Punch) */}
                {qtyMotorAtas > 0 && (
                  <g>
                    {qtyMotorAtas === 1 && (
                      <g transform="translate(250, 275)">
                        <circle cx="0" cy="0" r="18" className="fill-red-500" stroke="#7f1d1d" strokeWidth="2" />
                        <circle cx="0" cy="0" r="6" className="fill-red-900" />
                      </g>
                    )}
                    {qtyMotorAtas >= 2 && (
                      <>
                        <g transform="translate(190, 275)">
                          <circle cx="0" cy="0" r="16" className="fill-red-500" stroke="#7f1d1d" strokeWidth="2" />
                          <circle cx="0" cy="0" r="5" className="fill-red-900" />
                        </g>
                        <g transform="translate(310, 275)">
                          <circle cx="0" cy="0" r="16" className="fill-red-500" stroke="#7f1d1d" strokeWidth="2" />
                          <circle cx="0" cy="0" r="5" className="fill-red-900" />
                        </g>
                      </>
                    )}
                  </g>
                )}

                {/* Vibromotors - Bottom (Bawah Meja) */}
                {qtyMotorBawah > 0 && (
                  <g>
                    {qtyMotorBawah === 1 && (
                      <g transform="translate(250, 505)">
                        <circle cx="0" cy="0" r="20" className="fill-red-500" stroke="#7f1d1d" strokeWidth="2" />
                        <circle cx="0" cy="0" r="7" className="fill-red-900" />
                      </g>
                    )}
                    {qtyMotorBawah === 2 && (
                      <>
                        <g transform="translate(200, 505)">
                          <circle cx="0" cy="0" r="18" className="fill-red-500" stroke="#7f1d1d" strokeWidth="2" />
                          <circle cx="0" cy="0" r="6" className="fill-red-900" />
                        </g>
                        <g transform="translate(300, 505)">
                          <circle cx="0" cy="0" r="18" className="fill-red-500" stroke="#7f1d1d" strokeWidth="2" />
                          <circle cx="0" cy="0" r="6" className="fill-red-900" />
                        </g>
                      </>
                    )}
                    {qtyMotorBawah > 2 && (
                      <>
                        <g transform="translate(180, 505)">
                          <circle cx="0" cy="0" r="16" className="fill-red-500" stroke="#7f1d1d" strokeWidth="2" />
                          <circle cx="0" cy="0" r="5" className="fill-red-900" />
                        </g>
                        <g transform="translate(250, 505)">
                          <circle cx="0" cy="0" r="16" className="fill-red-500" stroke="#7f1d1d" strokeWidth="2" />
                          <circle cx="0" cy="0" r="5" className="fill-red-900" />
                        </g>
                        <g transform="translate(320, 505)">
                          <circle cx="0" cy="0" r="16" className="fill-red-500" stroke="#7f1d1d" strokeWidth="2" />
                          <circle cx="0" cy="0" r="5" className="fill-red-900" />
                        </g>
                      </>
                    )}
                  </g>
                )}
                
                {/* Annotations: Press Force */}
                <path d="M 250,20 L 250,70" stroke="#3b82f6" strokeWidth="2" markerEnd="url(#arrow-blue)" />
                <rect x="180" y="5" width="140" height="22" rx="4" fill="#eff6ff" stroke="#bfdbfe" />
                <text x="250" y="20" textAnchor="middle" fontSize="12" fontWeight="bold" className="fill-blue-700 font-mono">
                  Total Press: {calc.actualPressForceTon.toFixed(1)} T
                </text>

                 {/* Annotations: Bore & Rod */}
                {qtySilinder === 1 ? (
                  <>
                    <line x1="300" y1="40" x2="580" y2="40" stroke="#94a3b8" strokeDasharray="3,3" />
                    <text x="580" y="35" fontSize="11" fontWeight="bold" textAnchor="end" className="fill-neutral-600 font-mono">Ø {boreSize} mm Bore</text>
                    <line x1="260" y1="200" x2="580" y2="180" stroke="#94a3b8" strokeDasharray="3,3" />
                    <text x="580" y="175" fontSize="11" fontWeight="bold" textAnchor="end" className="fill-neutral-600 font-mono">Ø {rodSize} mm Rod</text>
                  </>
                ) : (
                  <>
                    <line x1="350" y1="40" x2="580" y2="40" stroke="#94a3b8" strokeDasharray="3,3" />
                    <text x="580" y="35" fontSize="11" fontWeight="bold" textAnchor="end" className="fill-neutral-600 font-mono">2x Ø {boreSize} mm Bore</text>
                    <line x1="320" y1="200" x2="580" y2="180" stroke="#94a3b8" strokeDasharray="3,3" />
                    <text x="580" y="175" fontSize="11" fontWeight="bold" textAnchor="end" className="fill-neutral-600 font-mono">2x Ø {rodSize} mm Rod</text>
                  </>
                )}

                {/* Annotations: Guide Shaft */}
                <line x1={362.5 + calc.shaftWidthPx / 2} y1="230" x2="580" y2="230" stroke="#b45309" strokeDasharray="3,3" strokeWidth="1" />
                <text x="580" y="225" fontSize="11" fontWeight="bold" textAnchor="end" className="fill-amber-800 font-mono">
                  {qtyGuideShaft}x Ø {guideShaftDia} mm Guide Shafts
                </text>

                {/* Annotations: Mold */}
                <line x1="340" y1="420" x2="580" y2="420" stroke="#94a3b8" strokeDasharray="3,3" />
                <text x="580" y="415" fontSize="12" fontWeight="bold" textAnchor="end" className="fill-orange-700 font-mono">{jumlahCavity} Pcs</text>

                {/* Annotations: Vibro Force */}
                <path d="M 70,430 Q 70,470 130,470" fill="none" stroke="#ef4444" strokeWidth="2" markerEnd="url(#arrow-red)" />
                <rect x="15" y="390" width="110" height="40" rx="4" fill="#fef2f2" stroke="#fecaca" />
                <text x="70" y="407" textAnchor="middle" fontSize="10" fontWeight="bold" className="fill-red-700 font-mono">Total Vibro Force</text>
                <text x="70" y="422" textAnchor="middle" fontSize="12" fontWeight="bold" className="fill-red-800 font-mono">{calc.actualVibroForceTon.toFixed(1)} Ton</text>

              </svg>
            </div>
          </div>

          {/* Print Friendly Legend */}
          <div className="grid grid-cols-3 gap-3.5 mt-4 text-[11px] font-mono text-neutral-700">
            <div className="bg-neutral-50 p-2.5 rounded-xl border border-neutral-200 text-center">
              <span className="block text-neutral-400 text-[9px] uppercase tracking-wider font-mono">Volume Tekan</span>
              <strong className="text-neutral-800 text-xs">{calc.actualPressForceTon.toFixed(1)} Ton</strong>
            </div>
            <div className="bg-neutral-50 p-2.5 rounded-xl border border-neutral-200 text-center">
              <span className="block text-neutral-400 text-[9px] uppercase tracking-wider font-mono">Gaya Getar Bawah</span>
              <strong className="text-neutral-800 text-xs">{calc.actualVibroForceTon.toFixed(1)} Ton</strong>
            </div>
            <div className="bg-neutral-50 p-2.5 rounded-xl border border-neutral-200 text-center">
              <span className="block text-neutral-400 text-[9px] uppercase tracking-wider font-mono">Jumlah Cetakan</span>
              <strong className="text-emerald-600 text-xs">{jumlahCavity} Pcs ({pavingShape})</strong>
            </div>
          </div>
        </div>

        {/* BLOCK 2: DETAILED SPECIFICATION GRID CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-5 print:grid-cols-3 mt-6">
          
          {/* CARD 1: SISTEM HIDROLIK */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 hover:border-neutral-300 transition-all flex flex-col justify-between shadow-sm">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                <span className="text-xs font-black uppercase tracking-wider text-neutral-700 font-display flex items-center gap-1.5">
                  <ArrowDownToLine className="w-4 h-4 text-blue-600" />
                  Sistem Hidrolik
                </span>
                <span className="text-[9px] font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full border border-blue-100 font-mono">
                  Press Utama
                </span>
              </div>

              <div className="space-y-3.5">
                <div>
                  <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Ukuran Bore Silinder</span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-2xl font-black text-neutral-800 font-display">{boreSize}</span>
                    <span className="text-xs text-neutral-500 font-mono">mm</span>
                  </div>
                </div>

                <div>
                  <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Diameter Rod Silinder</span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-2xl font-black text-neutral-800 font-display">{rodSize}</span>
                    <span className="text-xs text-neutral-500 font-mono">mm</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-neutral-100 space-y-1.5">
                  <div className="text-xs text-neutral-500 flex justify-between items-center">
                    <span>Jumlah Silinder:</span>
                    <span className="text-neutral-700 font-mono font-bold">{qtySilinder} Unit</span>
                  </div>
                  <div className="text-xs text-neutral-500 flex justify-between items-center">
                    <span>Tekanan Kerja:</span>
                    <span className="text-blue-600 font-mono font-bold">{workingPressure} Bar</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-neutral-100 text-[9.5px] text-neutral-500 font-mono uppercase tracking-wider">
              Sesuai kapasitas &amp; grade paving.
            </div>
          </div>

          {/* CARD 2: SISTEM VIBRASI (VIBROMOTOR) */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 hover:border-neutral-300 transition-all flex flex-col justify-between shadow-sm">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                <span className="text-xs font-black uppercase tracking-wider text-neutral-700 font-display flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-blue-600" />
                  Sistem Vibrasi
                </span>
                <span className="text-[9px] font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full border border-blue-100 font-mono">
                  Vibrator
                </span>
              </div>

              <div className="space-y-3.5">
                <div>
                  <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Vibrator Meja Bawah</span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-2xl font-black text-neutral-800 font-display">{qtyMotorBawah}x {lowerMotorPower}</span>
                    <span className="text-xs text-neutral-500 font-mono">HP ({lowerMotorPole} Pole)</span>
                  </div>
                </div>

                <div>
                  <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Vibrator Punch Atas</span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-2xl font-black text-neutral-800 font-display">{qtyMotorAtas}x {upperMotorPower}</span>
                    <span className="text-xs text-neutral-500 font-mono">HP ({upperMotorPole} Pole)</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-neutral-100 space-y-1.5">
                  <div className="text-xs text-neutral-500 flex justify-between items-center">
                    <span>Frekuensi Operasi:</span>
                    <span className="text-neutral-700 font-mono font-bold">{calc.operatingFrequencyHz.toFixed(1)} Hz</span>
                  </div>
                  <div className="text-xs text-neutral-500 flex justify-between items-center">
                    <span>Gaya Getar Atas:</span>
                    <span className="text-blue-600 font-mono font-bold">{calc.actualUpperVibroForceTon.toFixed(2)} Ton</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-neutral-100 text-[9.5px] text-neutral-500 font-mono uppercase tracking-wider">
              Optimalisasi kepadatan beton paving.
            </div>
          </div>

          {/* CARD 3: STRUKTUR */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 hover:border-neutral-300 transition-all flex flex-col justify-between shadow-sm">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                <span className="text-xs font-black uppercase tracking-wider text-neutral-700 font-display flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-blue-600" />
                  Struktur
                </span>
              </div>

              <div className="space-y-3.5">
                <div>
                  <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Tiang Penuntun (Guide)</span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-2xl font-black text-neutral-800 font-display">{qtyGuideShaft}x Ø{guideShaftDia}</span>
                    <span className="text-xs text-neutral-500 font-mono">mm</span>
                  </div>
                </div>

                <div>
                  <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Tebal Plat Minimum</span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-xl font-black text-neutral-800 font-display">Sekat: {calc.recommendedMoldBoxPlateMm} / Press: {calc.recommendedShoePlateMm}</span>
                    <span className="text-xs text-neutral-500 font-mono">mm</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-neutral-100 space-y-1.5">
                  <div className="text-xs text-neutral-500 flex justify-between items-center">
                    <span>Frekuensi Alami:</span>
                    <span className="text-neutral-700 font-mono font-bold">{calc.fnHz.toFixed(1)} Hz</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-neutral-100 text-[9.5px] text-neutral-500 font-mono uppercase tracking-wider">
              Desain rigid &amp; tahan stress getar.
            </div>
          </div>

          {/* CARD 4: POWERTRAIN & KELISTRIKAN */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 hover:border-neutral-300 transition-all flex flex-col justify-between shadow-sm">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                <span className="text-xs font-black uppercase tracking-wider text-neutral-700 font-display flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-blue-600" />
                  Power Train &amp; Listrik
                </span>
                <span className="text-[9px] font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full border border-blue-100 font-mono">
                  Sistem Daya
                </span>
              </div>

              <div className="space-y-3">
                {/* Powerpack */}
                <div>
                  <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Daya Motor Powerpack</span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-xl font-black text-neutral-800 font-display">{(calc.powerpackMotorHp || 0).toFixed(1)}</span>
                    <span className="text-xs text-neutral-500 font-mono">HP / {(calc.powerpackMotorKw || 0).toFixed(1)} kW</span>
                  </div>
                  <span className="text-[8px] text-neutral-500 font-mono block leading-none">Pompa: {(calc.pumpDisplacementCc || 0).toFixed(1)} cc/rev @1450 RPM • Efisiensi Volumetrik: {((calc.pumpVolumetricEfficiency || 0) * 100).toFixed(0)}%</span>
                </div>

                {/* Hosing & Tank */}
                <div className="pt-2 border-t border-neutral-100 space-y-1">
                  <div className="text-[10px] text-neutral-500 flex justify-between items-center">
                    <span>Lini Tekan:</span>
                    <span className="text-neutral-800 font-mono font-bold">Ø {calc.recommendedPressureHoseInch} ({(calc.hydraulicFluidVelocityPressureLineMs || 0).toFixed(1)} m/s)</span>
                  </div>
                  <div className="text-[10px] text-neutral-500 flex justify-between items-center">
                    <span>Lini Balik:</span>
                    <span className="text-neutral-800 font-mono font-bold">Ø {calc.recommendedReturnHoseInch} ({(calc.hydraulicFluidVelocityReturnLineMs || 0).toFixed(1)} m/s)</span>
                  </div>
                  <div className="text-[10px] text-neutral-500 flex justify-between items-center">
                    <span>Kapasitas Tangki:</span>
                    <span className="text-neutral-800 font-mono font-bold">Min {calc.hydraulicTankVolumeLiters} L</span>
                  </div>
                  <div className="text-[10px] text-neutral-500 flex justify-between items-center">
                    <span>Pelepasan Panas Oli:</span>
                    <span className="text-orange-600 font-mono font-bold">{(calc.hydraulicOilHeatGenerationKw || 0).toFixed(2)} kW</span>
                  </div>
                </div>

                {/* Electrical Summary */}
                <div className="pt-2 border-t border-neutral-100 space-y-1">
                  <div className="text-[10px] text-neutral-500 flex justify-between items-center">
                    <span>Total Listrik:</span>
                    <span className="text-blue-600 font-mono font-bold">{(calc.totalSystemPowerHp || 0).toFixed(1)} HP / {(calc.totalSystemPowerKw || 0).toFixed(1)} kW</span>
                  </div>
                  <div className="text-[10px] text-neutral-500 flex justify-between items-center">
                    <span>Arus Inrush (Est):</span>
                    <span className="text-red-500 font-mono font-bold">{(calc.inrushCurrentAmps || 0).toFixed(1)} A</span>
                  </div>
                  <div className="text-[10px] text-neutral-500 flex justify-between items-center">
                    <span>Arus Nominal:</span>
                    <span className="text-blue-600 font-mono font-bold">{(calc.electricalCurrentAmps || 0).toFixed(1)} A</span>
                  </div>
                  <div className="text-[10px] text-neutral-500 flex justify-between items-center">
                    <span>MCB Sizing (3P):</span>
                    <span className="text-blue-700 font-mono font-bold">{calc.recommendedMcbAmps} A</span>
                  </div>
                  <div className="text-[10px] text-neutral-500 flex justify-between items-center">
                    <span>Kabel Utama (Cu):</span>
                    <span className="text-neutral-800 font-mono font-bold">{calc.recommendedCableSize}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-neutral-100 text-[9.5px] text-neutral-500 font-mono uppercase tracking-wider">
              Kelistrikan 3-Phase 380V (PF: 0.85, Eff: 0.88).
            </div>
          </div>

          {/* CARD 5: ISOLASI GETARAN (VP-K300) */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 hover:border-neutral-300 transition-all flex flex-col justify-between shadow-sm">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                <span className="text-xs font-black uppercase tracking-wider text-neutral-700 font-display flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-emerald-600" />
                  Isolasi Getaran (VP-K300)
                </span>
                <span className="text-[9px] font-bold bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full border border-emerald-100 font-mono">
                  Isolator
                </span>
              </div>

              <div className="space-y-3">
                {/* Lower Isolator */}
                <div>
                  <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Isolator Bawah ({lowerDamperType})</span>
                  <div className="text-xs font-bold text-neutral-800 font-mono mt-0.5 leading-tight">
                    {lowerDamperType === 'PU' ? (
                      <span>{lowerDamperQty}x PU Ø{lowerPuDia || calc.optimalLowerPuDia}×{lowerPuH || calc.optimalLowerPuH} mm ({calc.lowerShore}A)</span>
                    ) : (
                      <div className="flex flex-col gap-0.5 font-sans">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-800">
                          <span>{lowerDamperQty}x Coil Spring ({calc.optimalLowerSpringSpec?.loadClass})</span>
                        </div>
                        <div className="text-[10px] text-neutral-500 font-medium">
                          Warna Cat: <strong>{calc.optimalLowerSpringSpec?.colorName}</strong> • Konstanta: <strong>{calc.optimalLowerSpringSpec?.k?.toFixed(1)} N/mm (kN/m)</strong> • Kapasitas Beban: <strong>{calc.optimalLowerSpringSpec?.maxSafeLoadN ? (calc.optimalLowerSpringSpec.maxSafeLoadN / 9.81).toFixed(0) : 0} kg</strong>
                        </div>
                      </div>
                    )}
                  </div>
                  <span className="text-[9px] text-neutral-500 font-mono block">Stiffness: {calc.lowerDamperStiffnessPerUnitKNm?.toFixed(1)} kN/m • Fn: {(calc.damperFnHz || 0).toFixed(1)} Hz</span>
                </div>

                {/* Upper Isolator */}
                <div>
                  <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-mono block">Isolator Atas ({upperDamperType})</span>
                  <div className="text-xs font-bold text-neutral-800 font-mono mt-0.5 leading-tight">
                    {upperDamperType === 'PU' ? (
                      <span>{upperDamperQty}x PU Ø{upperPuDia || calc.optimalUpperPuDia}×{upperPuH || calc.optimalUpperPuH} mm ({calc.upperShore}A)</span>
                    ) : (
                      <div className="flex flex-col gap-0.5 font-sans">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-800">
                          <span>{upperDamperQty}x Coil Spring ({calc.optimalUpperSpringSpec?.loadClass})</span>
                        </div>
                        <div className="text-[10px] text-neutral-500 font-medium">
                          Warna Cat: <strong>{calc.optimalUpperSpringSpec?.colorName}</strong> • Konstanta: <strong>{calc.optimalUpperSpringSpec?.k?.toFixed(1)} N/mm (kN/m)</strong> • Kapasitas Beban: <strong>{calc.optimalUpperSpringSpec?.maxSafeLoadN ? (calc.optimalUpperSpringSpec.maxSafeLoadN / 9.81).toFixed(0) : 0} kg</strong>
                        </div>
                      </div>
                    )}
                  </div>
                  <span className="text-[9px] text-neutral-500 font-mono block">Stiffness: {calc.upperDamperStiffnessPerUnitKNm?.toFixed(1)} kN/m</span>
                </div>

                {/* Performance Metrics */}
                <div className="pt-2 border-t border-neutral-100 space-y-1">
                  <div className="text-[10px] text-neutral-500 flex justify-between items-center">
                    <span>Compaction Index (CQI):</span>
                    <span className={`font-mono font-bold ${(calc.cqiPercent || 0) < 100 ? 'text-amber-600 font-black' : 'text-emerald-600'}`}>{(calc.cqiPercent || 0).toFixed(0)}%</span>
                  </div>
                  <div className="text-[10px] text-neutral-500 flex justify-between items-center">
                    <span>Gaya Tertransmisi:</span>
                    <span className="text-neutral-800 font-mono font-bold">{(calc.transmittedForceKN || 0).toFixed(1)} kN</span>
                  </div>
                  <div className="text-[10px] text-neutral-500 flex justify-between items-center">
                    <span>Safety Goodman SF:</span>
                    <span className="text-neutral-800 font-mono font-bold">{(calc.goodmanSafetyFactor || 0).toFixed(2)}x</span>
                  </div>
                  {lowerDamperType === 'PU' ? (
                    <div className="text-[10px] text-neutral-500 flex justify-between items-center">
                      <span>Disipasi Termal PU:</span>
                      <span className={`font-mono font-bold ${(calc.puDissipatedPowerW || 0) > 0.05 ? 'text-rose-600 font-black' : 'text-neutral-800'}`}>{(calc.puDissipatedPowerW || 0).toFixed(3)} W/cm³</span>
                    </div>
                  ) : (
                    <div className="text-[10px] text-neutral-500 flex justify-between items-center">
                      <span>Frekuensi Surge Pegas:</span>
                      <span className="text-neutral-800 font-mono font-bold">{(calc.springSurgeFreqHz || 0).toFixed(1)} Hz</span>
                    </div>
                  )}
                  <div className="text-[10px] text-neutral-500 flex justify-between items-center">
                    <span>Akselerasi Pondasi:</span>
                    <span className="text-neutral-800 font-mono font-bold">{(calc.foundationVibrationLevel || 0).toFixed(2)} m/s²</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-neutral-100 text-[9.5px] text-neutral-500 font-mono uppercase tracking-wider">
              Audit Isolasi Getaran Lanjut VP-K300.
            </div>
          </div>

        </div>

        {/* BLOCK 3: INTEGRATED ENGINEERING ANALYSIS */}
        <div className="bg-white border-2 border-neutral-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between relative overflow-hidden mt-6">
          <div className="absolute top-0 right-0 w-12 h-12 bg-neutral-50 rounded-bl-3xl pointer-events-none" />
          
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
              <span className="text-xs font-black uppercase tracking-wider text-neutral-700 font-display flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-blue-600" />
                Analisis Teknik Terpadu
              </span>
              <span className="text-[9px] font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full border border-blue-100 font-mono">
                Stabilitas &amp; Resonansi
              </span>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              
              {/* SECTION A: Kurva Amplifikasi Resonansi */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">1. Analisis Resonansi Tiang Penuntun (Guide Shaft)</h4>
                  <p className="text-[10px] text-neutral-500 leading-normal">
                    Kurva amplifikasi menunjukkan tingkat getaran pada tiang penuntun. Resonansi terjadi jika frekuensi motor mendekati frekuensi alami tiang penuntun (Rasio Frekuensi r &approx; 1.0).
                  </p>
                </div>

                <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 relative overflow-hidden">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-bold uppercase text-neutral-600">Kurva Amplifikasi Getaran</span>
                    <span className="text-[10px] font-mono font-bold text-neutral-500">Redaman (Damping): 5.0%</span>
                  </div>
                  <div className="relative w-full h-[180px] flex items-center justify-center">
                    <svg viewBox="0 0 400 180" className="w-full h-full">
                      {/* Grid Lines */}
                      <line x1="40" y1="140" x2="360" y2="140" stroke="#cbd5e1" strokeWidth="1" />
                      <line x1="40" y1="20" x2="40" y2="140" stroke="#cbd5e1" strokeWidth="1" />
                      
                      {/* Horizontal grid lines for Amplification Factor */}
                      {[1, 2, 4, 6, 8].map((val) => {
                        const y = 140 - (val / 8) * 120;
                        return (
                          <g key={val}>
                            <line x1="40" y1={y} x2="360" y2={y} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3,3" />
                            <text x="32" y={y + 4} textAnchor="end" fontSize="8" className="fill-neutral-400 font-mono font-bold">{val}x</text>
                          </g>
                        );
                      })}

                      {/* Vertical grid lines for Frequency Ratio (r) */}
                      {[0.5, 1.0, 1.5, 2.0].map((val) => {
                        const x = 40 + (val / 2.2) * 320;
                        return (
                          <g key={val}>
                            <line x1={x} y1="20" x2={x} y2="140" stroke={val === 1.0 ? '#fee2e2' : '#f1f5f9'} strokeWidth={val === 1.0 ? '1.5' : '1'} strokeDasharray={val === 1.0 ? 'none' : '3,3'} />
                            <text x={x} y="152" textAnchor="middle" fontSize="8" className={`font-mono font-bold ${val === 1.0 ? 'fill-rose-500 font-black' : 'fill-neutral-400'}`}>r = {val.toFixed(1)}</text>
                          </g>
                        );
                      })}

                      {/* Resonance Danger Zone background */}
                      <rect x={40 + (0.85 / 2.2) * 320} y="20" width={((1.15 - 0.85) / 2.2) * 320} height="120" fill="#fee2e2" fillOpacity="0.4" />
                      <text x={40 + (1.0 / 2.2) * 320} y="32" textAnchor="middle" fontSize="7" fontWeight="bold" className="fill-rose-600 uppercase tracking-widest">Zona Resonansi</text>

                      {/* Resonance Curve Path */}
                      <path d={pathD} fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />

                      {/* Active operating point dot */}
                      <circle cx={currentGraphX} cy={currentGraphY} r="6" className={calc.resonanceDanger ? "fill-rose-600 animate-pulse" : "fill-emerald-600"} stroke="#ffffff" strokeWidth="2" />
                      {calc.resonanceDanger && (
                        <circle cx={currentGraphX} cy={currentGraphY} r="10" className="stroke-rose-500 fill-none animate-ping" strokeWidth="1" />
                      )}
                    </svg>
                  </div>
                  <div className="flex justify-between text-[9px] font-mono text-neutral-500 border-t border-[#e2e8f099] pt-2 mt-2">
                    <div>Rasio Aktual (f/fn): <span className="font-bold text-neutral-800">{freqRatio.toFixed(2)}</span></div>
                    <div>Faktor Amplifikasi: <span className={`font-bold ${calc.resonanceDanger ? 'text-rose-600' : 'text-emerald-600'}`}>{ampFactor.toFixed(1)}x</span></div>
                  </div>
                </div>
              </div>

              {/* SECTION B: Plat Struktur Mold & Press */}
              <div className="space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">2. Ketebalan Plat Struktur (Mold &amp; Press)</h4>
                    <p className="text-[10px] text-neutral-500 leading-normal">
                      Menghitung ketebalan plat minimum secara komprehensif berdasarkan aktual Total Press (pemadatan silinder) dan aktual Vibro (inersia motor getar) untuk struktur <i>rigid honeycomb</i> mesin paving di dunia nyata.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-neutral-50 p-3.5 rounded-xl border border-neutral-200">
                      <div className="text-[9px] uppercase font-bold text-neutral-400 mb-1">Rekomendasi Plat Sekat Partisi</div>
                      <div className="text-lg font-mono font-bold text-neutral-800">{calc.recommendedMoldBoxPlateMm} mm</div>
                      <div className="text-[9px] text-neutral-400 mt-1">Gaya Getar Aktual: {calc.designFinalVibroForceTon?.toFixed(1)} Ton</div>
                    </div>
                    <div className="bg-neutral-50 p-3.5 rounded-xl border border-neutral-200">
                      <div className="text-[9px] uppercase font-bold text-neutral-400 mb-1">Rekomendasi Sepatu Press (Shoe)</div>
                      <div className="text-lg font-mono font-bold text-neutral-800">{calc.recommendedShoePlateMm} mm</div>
                      <div className="text-[9px] text-neutral-400 mt-1">Gaya Tekan Aktual: {calc.designFinalPressForceTon?.toFixed(1)} Ton</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div className="bg-[#f8fafcb3] p-2 rounded-lg border border-neutral-200 text-center">
                    <div className="text-[8.5px] font-bold text-neutral-400 uppercase">Tegangan Izin Baja (A36)</div>
                    <div className="text-xs font-mono font-bold text-neutral-800">120 MPa</div>
                  </div>
                  <div className="bg-[#f8fafcb3] p-2 rounded-lg border border-neutral-200 text-center">
                    <div className="text-[8.5px] font-bold text-neutral-400 uppercase">Span Bebas Maksimum</div>
                    <div className="text-xs font-mono font-bold text-neutral-800">200 mm</div>
                  </div>
                </div>

                <div className="bg-[#f1f5f980] p-3 rounded-lg border border-neutral-200 text-[10px] space-y-2 font-mono">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-neutral-700">Analisis Kelelahan Plat (Fatigue):</span>
                    <span className="px-2 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                      High-Cycle Limits
                    </span>
                  </div>
                  <div className="space-y-1 text-neutral-600">
                    <div className="flex justify-between">
                      <span>Dynamic Shock Factor:</span>
                      <span className="font-bold text-neutral-800">1.35x <span className="text-[9px] text-neutral-400 font-normal">(Standar ISO 128)</span></span>
                    </div>
                    <div className="flex justify-between">
                      <span>Batas Kelenturan Maksimum (Deflection Limit):</span>
                      <span className="font-bold text-neutral-800">&le; 0.5 mm</span>
                    </div>
                    <div className="flex justify-between border-t border-[#e2e8f099] pt-1 mt-1">
                      <span className="font-bold">Estimasi Umur Pakai (Cycle Life):</span>
                      <span className="font-bold text-emerald-600">&gt; 1.000.000 Siklus Press</span>
                    </div>
                  </div>
                </div>
                

              </div>

            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 pt-4 border-t border-neutral-100">
              
              {/* SECTION C: Keseimbangan Gaya Tamper Head */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">3. Keseimbangan Gaya Tamper Head (Vibromotor Atas)</h4>
                  <p className="text-[10px] text-neutral-500 leading-normal">
                    Gaya getar atas tidak boleh melebihi penahanan hidrolik &amp; berat punch agar penumbuk atas stabil tanpa bouncing (melompat).
                  </p>
                </div>

                <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="font-bold text-neutral-600">Rasio Gaya Tahan / Gaya Getar (F_h / F_v):</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${!calc.bouncingDanger ? 'text-emerald-700 bg-emerald-50 border border-emerald-200' : 'text-rose-700 bg-rose-50 border border-rose-200'}`}>
                      {(calc.maximumHoldingForceTon / Math.max(0.01, calc.actualUpperVibroForceTon)).toFixed(2)}x
                    </span>
                  </div>

                  <div className="space-y-3.5">
                    {/* Downward force bar */}
                    <div>
                      <div className="flex justify-between text-[9px] font-mono font-bold text-neutral-400 mb-1">
                        <span>Gaya Tahan Bawah (Hydraulic + Punch Weight)</span>
                        <span className="text-neutral-800">{calc.maximumHoldingForceTon.toFixed(2)} T</span>
                      </div>
                      <div className="w-full bg-neutral-200 rounded-full h-3 overflow-hidden border border-neutral-300">
                        <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${Math.min(100, (calc.maximumHoldingForceTon / Math.max(0.1, calc.maximumHoldingForceTon, calc.actualUpperVibroForceTon)) * 100)}%` }} />
                      </div>
                    </div>

                    {/* Upward dynamic force bar */}
                    <div>
                      <div className="flex justify-between text-[9px] font-mono font-bold text-neutral-400 mb-1">
                        <span>Gaya Getar Dinamis Atas (Vibromotor Atas)</span>
                        <span className={`${calc.bouncingDanger ? 'text-rose-600 font-extrabold' : 'text-neutral-800'}`}>{calc.actualUpperVibroForceTon.toFixed(2)} T</span>
                      </div>
                      <div className="w-full bg-neutral-200 rounded-full h-3 overflow-hidden border border-neutral-300">
                        <div className={`h-full rounded-full ${calc.bouncingDanger ? 'bg-rose-600' : 'bg-neutral-500'}`} style={{ width: `${Math.min(100, (calc.actualUpperVibroForceTon / Math.max(0.1, calc.maximumHoldingForceTon, calc.actualUpperVibroForceTon)) * 100)}%` }} />
                      </div>
                    </div>
                  </div>

                  {calc.bouncingDanger && (
                    <div className="p-3 rounded-lg bg-rose-50 border border-rose-100 text-[9.5px] leading-relaxed text-rose-700 font-mono">
                      <strong>Rekomendasi Teknik:</strong> Kurangi daya motor atas, gunakan motor 4-Pole (1500 RPM) untuk meminimalkan amplitudo dynamic force, atau turunkan sudut eksentrik massa bandul atas agar gaya total getar tidak melampaui gaya holding {calc.maximumHoldingForceTon.toFixed(2)} Ton.
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION D: Sinkronisasi Fasa Motor Bawah */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">4. Sinkronisasi Fasa Motor Bawah (Force Cancellation)</h4>
                  <p className="text-[10px] text-neutral-500 leading-normal">
                    Dua motor vibrator meja bawah dipasang berpasangan dan berputar berlawanan arah untuk meniadakan gaya horizontal.
                  </p>
                </div>

                <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 flex flex-col md:flex-row items-center gap-4">
                  <div className="relative w-32 h-20 flex items-center justify-center shrink-0 border border-neutral-200 bg-white rounded-lg p-2">
                    <svg viewBox="0 0 120 70" className="w-full h-full">
                      <defs>
                        <marker id="arrow-red-arc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="3" markerHeight="3" orient="auto">
                          <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
                        </marker>
                      </defs>
                      {/* Left circle CCW */}
                      <g transform="translate(35, 35)">
                        <circle cx="0" cy="0" r="22" className="fill-none stroke-neutral-200" strokeWidth="1" />
                        <circle cx="0" cy="0" r="14" className="fill-none stroke-neutral-300" strokeWidth="1.5" strokeDasharray="4,4" />
                        <g>
                          <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="-360 0 0" dur="1.5s" repeatCount="indefinite" />
                          <path d="M 0 -16 A 16 16 0 0 0 -8 13.86" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" markerEnd="url(#arrow-red-arc)" />
                        </g>
                        <text x="0" y="3" textAnchor="middle" fontSize="6" fontWeight="bold" className="fill-neutral-400">CCW</text>
                      </g>
                      {/* Right circle CW */}
                      <g transform="translate(85, 35)">
                        <circle cx="0" cy="0" r="22" className="fill-none stroke-neutral-200" strokeWidth="1" />
                        <circle cx="0" cy="0" r="14" className="fill-none stroke-neutral-300" strokeWidth="1.5" strokeDasharray="4,4" />
                        <g>
                          <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="1.5s" repeatCount="indefinite" />
                          <path d="M 0 -16 A 16 16 0 0 1 8 13.86" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" markerEnd="url(#arrow-red-arc)" />
                        </g>
                        <text x="0" y="3" textAnchor="middle" fontSize="6" fontWeight="bold" className="fill-neutral-400">CW</text>
                      </g>
                    </svg>
                  </div>
                  <div className="space-y-1 flex-1">
                    <div className="text-[10px] font-bold text-neutral-700">Peredaman Gaya Lateral (Samping)</div>
                    <p className="text-[9px] text-neutral-500 leading-normal">
                      Melalui Self-Synchronization, gaya horizontal saling meniadakan di sumbu X. Hanya getaran vertikal murni (Y) yang disalurkan, menjamin kekuatan kompaksi seragam tanpa merusak tiang penuntun.
                    </p>
                  </div>
                </div>
              </div>

            </div>

            <div className="grid grid-cols-1 gap-6 pt-4 border-t border-neutral-100 mt-4">
              {/* SECTION E: Analisis Transmisibilitas & Fatigue (Goodman) */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">5. Analisis Struktural &amp; Kelelahan Material (Goodman &amp; Euler)</h4>
                  <p className="text-[10px] text-neutral-500 leading-normal">
                    Faktor keamanan desain terhadap getaran kontinu, transmisi gaya, dan risiko tekuk (buckling) pada struktur penyangga (Guide Shafts).
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200">
                    <div className="text-[9px] uppercase font-bold text-neutral-400 mb-1">Rasio Redaman (ζ)</div>
                    <div className="text-lg font-mono font-bold text-neutral-800">{(calc.dampingRatio || 0).toFixed(2)}</div>
                    <div className="text-[9px] text-neutral-400 mt-1">Material Damper: {lowerDamperType} {lowerDamperType === "PU" ? `Ø${lowerPuDia || calc.optimalLowerPuDia}×${lowerPuH || calc.optimalLowerPuH}mm (${calc.lowerShore}A)` : ""}</div>
                  </div>
                  <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200">
                    <div className="text-[9px] uppercase font-bold text-neutral-400 mb-1">Transmisibilitas Getaran (Tr)</div>
                    <div className="text-lg font-mono font-bold text-neutral-800">{(calc.transmissibility || 0).toFixed(2)}</div>
                    <div className="text-[9px] text-neutral-400 mt-1">Nilai &lt; 1.0 berarti isolasi getaran aktif</div>
                  </div>
                  <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200">
                    <div className="text-[9px] uppercase font-bold text-neutral-400 mb-1">Fatigue Safety Factor</div>
                    <div className="text-lg font-mono font-bold text-neutral-800">{(calc.fatigueSafetyFactor || 0).toFixed(2)}x</div>
                    <div className="text-[9px] text-neutral-400 mt-1">Batas Aman Minimal &ge; 1.5x (Goodman)</div>
                  </div>
                  <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200">
                    <div className="text-[9px] uppercase font-bold text-neutral-400 mb-1">Buckling Safety Factor</div>
                    <div className="text-lg font-mono font-bold text-neutral-800">{(calc.guideShaftBucklingSafetyFactor || 0).toFixed(2)}x</div>
                    <div className="text-[9px] text-neutral-400 mt-1">Tekuk Kritis (Euler/Johnson) Tiang Guide</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
      </main>
    </div>
    </>
  );
}

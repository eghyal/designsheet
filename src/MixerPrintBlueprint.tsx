import React, { useState } from 'react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { Download } from 'lucide-react';
import QRCode from 'react-qr-code';
import { calculateMixerEngine } from './lib/mixerEngine';
import type { MixerEngineInput } from './lib/types';

export default function MixerPrintBlueprint({ calc, inputData, showPreview = false, setShowPreview }: { calc: ReturnType<typeof calculateMixerEngine>, inputData: MixerEngineInput, showPreview?: boolean, setShowPreview?: (val: boolean) => void }) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownloadPdf = async () => {
    const element = document.getElementById('mixer-pdf-content');
    if (!element) return;
    
    setIsGenerating(true);
    try {
      // html-to-image provides much better rendering accuracy for modern CSS (Tailwind, grid, flex)
      const dataUrl = await toPng(element, { 
        quality: 1.0, 
        pixelRatio: 2,
        backgroundColor: '#ffffff'
      });
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (element.offsetHeight * pdfWidth) / element.offsetWidth;
      
      // If the content is taller than one A4 page, it will overflow, but usually blueprints fit one page.
      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`PM_K300_Mixer_Blueprint_${new Date().getTime()}.pdf`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  // A4 Portrait layout, 1 page
  const pageContent = (
    <div id="mixer-pdf-content" className="flex flex-col w-[210mm] h-[296mm] bg-white text-black p-4 font-mono mx-auto overflow-hidden shadow-2xl shrink-0 print:shadow-none print:w-full print:h-auto print:p-0">
      {/* HEADER */}
      <div className="flex justify-between items-start border-b-2 border-black pb-2 shrink-0">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Logo" className="w-12 h-12 object-contain print:w-16 print:h-16" />
          <div>
            <h1 className="text-2xl font-black uppercase tracking-widest mb-1">PM-K300</h1>
            <h2 className="text-[10px] font-bold uppercase tracking-wider text-gray-600">Engineering Datasheet & CAD Blueprint</h2>
          </div>
        </div>
        <div className="flex items-center gap-4 text-right">
          <div className="flex flex-col justify-between h-full py-1">
            <div className="text-[10px] font-bold uppercase">Date: {new Date().toLocaleDateString()}</div>
            <div className="text-[10px] font-bold uppercase mt-1">Doc No: MXR-ENG-02</div>
          </div>
          <div className="bg-white p-1 shrink-0">
            <QRCode value={`Designed and Engineered by Eghy Al Vandi\nDate: ${new Date().toLocaleDateString()}`} size={40} />
          </div>
        </div>
      </div>

      {/* TOP: CAD BLUEPRINT (STATION ATAS) */}
      <div className="flex-1 w-full mt-2 relative bg-[#f9fafb80] flex flex-col justify-center items-center shrink-0 min-h-[100mm]">
        <div className="absolute top-2 left-2 bg-white px-2 py-0.5 text-[8px] font-bold z-10">TOP & SECTIONAL VIEW (SCHEMATIC)</div>
        
        {/* SVG Illustration - Top Down & Cross Section of Mixer */}
        <div className="flex flex-row items-center gap-4 w-full h-full justify-center p-4"><div className="w-1/2 flex flex-col items-center gap-2">
                <h3 className="text-xs font-bold text-neutral-700 uppercase tracking-wider">Top View</h3>
                <svg viewBox="0 0 400 240" className="w-full h-auto object-contain relative z-10 overflow-visible">
                  
                  {/* ISO 128 Symmetry Axis centerlines */}
                  <line x1="200" y1="15" x2="200" y2="225" stroke="#dc2626" strokeWidth="0.8" strokeDasharray="12,3,2,3" opacity="0.5" />
                  <line x1="95" y1="120" x2="305" y2="120" stroke="#dc2626" strokeWidth="0.8" strokeDasharray="12,3,2,3" opacity="0.5" />

                  {/* Outer tub continuous circle (thick outline) */}
                  <circle cx="200" cy="120" r="85" fill="#f1f5f9" stroke="#0f172a" strokeWidth="1.8" />
                  
                  {/* Wear Liner dotted internal boundary representation */}
                  {inputData.sistemProteksi === "Ganda" && (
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
                    <rect x="290" y="45" width="100" height="24" fill="#f8fafc" rx="4"  stroke="#e5e5e5" strokeWidth="0.5" />
                    <text x="340" y="56" textAnchor="middle" fill="#0f172a" className="font-mono font-bold  uppercase" style={{ fontWeight: 'bold', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase'  }} fontSize="8" >
                      Bilah: {calc.jumlahBlade} Unit
                    </text>
                    <text x="340" y="65" textAnchor="middle" fill="#ea580c" className="font-mono " style={{ fontFamily: 'JetBrains Mono, monospace'  }} fontSize="7" >
                      {calc.panjangBladeMm}x{calc.lebarBladeMm}x{calc.tebalBladeMm} mm
                    </text>
                  </g>

                  {/* ROTATION & SPEED MARKINGS */}
                  <path d="M 295,120 A 95,95 0 0,1 250,195" fill="none" stroke="#2563eb" strokeWidth="1.2" strokeDasharray="3,3" markerEnd="url(#arrow-blue)" />
                  <rect x="250" y="196" width="65" height="15" fill="#f8fafc" rx="4"  stroke="#bfdbfe" strokeWidth="0.5" />
                  <text x="282.5" y="207" textAnchor="middle" className="font-mono  font-bold" style={{ fontWeight: 'bold', fontFamily: 'JetBrains Mono, monospace'  }} fontSize="8"  fill="#2563eb">
                    {Math.round(calc.outputRpm)} RPM
                  </text>

                  {/* Leader callouts for diameter */}
                  <g>
                    <line x1="285" y1="120" x2="315" y2="105" stroke="#0284c7" strokeWidth="0.8" markerStart="url(#arrow)" />
                    <text x="348" y="103" textAnchor="middle" fill="#0284c7" className="font-mono font-bold " style={{ fontWeight: 'bold', fontFamily: 'JetBrains Mono, monospace'  }} fontSize="8" >
                      Ø {calc.diameterTabungMm.toFixed(0)} mm
                    </text>
                  
                  </g>
                </svg>
              </div><div className="w-1/2 flex flex-col items-center gap-2">
                <h3 className="text-xs font-bold text-neutral-700 uppercase tracking-wider">Section</h3>
                <svg viewBox="0 0 400 240" className="w-full h-auto object-contain relative z-10 overflow-visible">
                  
                  {/* ISO 128 Arrow Markers Definitions */}
                  <defs>
                    <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#0284c7" />
                    </marker>
                    <marker id="arrow-blue" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#2563eb" />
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
                  {inputData.sistemProteksi === "Ganda" ? (
                    <g>
                      <rect 
                        x="84" y="150" width="232" height="10" 
                        fill="#2563eb" fillOpacity="0.15" stroke="#2563eb" strokeWidth="1.2" 
                      />
                      {/* Liner text label safely placed inside */}
                      <text x="200" y="157" textAnchor="middle" className=" font-mono font-bold tracking-wider uppercase" style={{ fontWeight: 'bold', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase'  }} fontSize="8"  fill="#1d4ed8">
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
                    y={150 - (110 * 0.45 * (inputData.kapasitasBatch === "" ? 1 : (Number(inputData.kapasitasBatch) / 500 > 1 ? 1 + (Number(inputData.kapasitasBatch) - 500)/3000 : Number(inputData.kapasitasBatch) / 500)))} 
                    width="232" 
                    height={110 * 0.45 * (inputData.kapasitasBatch === "" ? 1 : (Number(inputData.kapasitasBatch) / 500 > 1 ? 1 + (Number(inputData.kapasitasBatch) - 500)/3000 : Number(inputData.kapasitasBatch) / 500))} 
                    fill="#64748b" 
                    fillOpacity="0.12"
                    stroke="#475569"
                    strokeWidth="1"
                    strokeDasharray="3,3"
                  />
                  <text x="135" y="136" textAnchor="middle" fill="#475569" className="font-mono  font-bold uppercase tracking-wider" style={{ fontWeight: 'bold', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase'  }} fontSize="8" >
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
                    <text x="200" y="21" textAnchor="middle" fill="#0284c7" className="font-mono font-bold " style={{ fontWeight: 'bold', fontFamily: 'JetBrains Mono, monospace'  }} fontSize="10" >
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
                    <text x="44" y="103" textAnchor="middle" fill="#0284c7" transform="rotate(-90 44 100)" className="font-mono font-bold " style={{ fontWeight: 'bold', fontFamily: 'JetBrains Mono, monospace'  }} fontSize="10" >
                      {calc.tinggiTabungMm.toFixed(0)} mm
                    </text>
                  </g>

                  {/* DIMENSION 3: WALL PLATE THICKNESS (Pointed leader line with bubble) */}
                  <g>
                    <path d="M 78,80 L 32,70" stroke="#0284c7" strokeWidth="0.8" markerStart="url(#arrow)" />
                    <text x="30" y="65" textAnchor="middle" fill="#0284c7" className="font-mono font-bold  uppercase" style={{ fontWeight: 'bold', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase'  }} fontSize="8" >
                      Dinding: {calc.tebalDindingMm} mm
                    </text>
                  </g>

                  {/* DIMENSION 4: TOTAL BASE PLATE THICKNESS (Leader line right side) */}
                  <g>
                    <path d="M 280,166 L 332,185" stroke="#0284c7" strokeWidth="0.8" markerStart="url(#arrow)" />
                    <rect x="325" y="185" width="70" height="26" fill="#f8fafc" rx="4"  stroke="#e5e5e5" strokeWidth="0.5" />
                    <text x="360" y="196" textAnchor="middle" fill="#0f172a" className="font-mono font-bold  uppercase" style={{ fontWeight: 'bold', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase'  }} fontSize="8" >
                      Dasar: {calc.totalTebalDasarMm} mm
                    </text>
                    <text x="360" y="206" textAnchor="middle" fill="#ea580c" className="font-mono " style={{ fontFamily: 'JetBrains Mono, monospace'  }} fontSize="7" >
                      ({calc.tebalDasarUtamaMm}+{calc.tebalLinerMm})
                    </text>
                  </g>

                  {/* DIMENSION 5: SHAFT DIAMETER */}
                  <g>
                    <path d="M 212,80 L 255,60" stroke="#0284c7" strokeWidth="0.8" markerStart="url(#arrow)" />
                    <text x="275" y="55" textAnchor="middle" fill="#0284c7" className="font-mono font-bold  uppercase" style={{ fontWeight: 'bold', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase'  }} fontSize="8" >
                      As: Ø {calc.diameterShaftMm} mm
                    </text>
                  </g>

                  {/* Gearbox mechanical connection at bottom */}
                  <g>
                    <path d="M 170,172 L 230,172 L 220,195 L 180,195 Z" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1" />
                    <text x="200" y="186" textAnchor="middle" className="font-mono  font-bold uppercase tracking-wider" style={{ fontWeight: 'bold', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase'  }} fontSize="7.5"  fill="#525252">
                      {calc.tipeGearbox.split(" ")[0]}
                    </text>
                  </g>
                </svg>
              </div></div>
      </div>

      {/* BOTTOM: DATASHEET & PARAMETERS (STATION BAWAH) */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-1 mt-1.5 shrink-0">
        
        {/* Box 1 */}
        <div className="p-2">
          <h3 className="text-[10px] font-black uppercase tracking-widest border-b border-black pb-0.5 mb-1 bg-white px-1">1. Mix Volume & Dimensions</h3>
          <table className="w-full text-[8px] border-collapse">
            <tbody>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Target Capacity (Batch):</td><td className="px-1 py-0.5 text-right font-bold">{inputData.kapasitasBatch} L</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Total Drum Volume:</td><td className="px-1 py-0.5 text-right font-bold">{Math.round(calc.volumeTotalTabungLiter)} L</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Drum Dimensions:</td><td className="px-1 py-0.5 text-right font-bold">Ø {inputData.diameterTabungMm} x H {inputData.tinggiTabungMm} mm</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Material Density:</td><td className="px-1 py-0.5 text-right font-bold">{inputData.materialDensity} Kg/L</td></tr>
            </tbody>
          </table>
        </div>

        {/* Box 2 */}
        <div className="p-2">
          <h3 className="text-[10px] font-black uppercase tracking-widest border-b border-black pb-0.5 mb-1 bg-white px-1">2. Drive System Specs</h3>
          <table className="w-full text-[8px] border-collapse">
            <tbody>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Recommended Motor:</td><td className="px-1 py-0.5 text-right font-bold">{calc.dayaMotorHp.toFixed(1)} HP ({calc.dayaMotorKw.toFixed(1)} kW)</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Motor RPM ({inputData.motorPole} Pole):</td><td className="px-1 py-0.5 text-right font-bold">{Math.round(calc.outputRpm)} RPM</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Gearbox Type:</td><td className="px-1 py-0.5 text-right font-bold">{inputData.tipeGearbox}</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Reduction Stage:</td><td className="px-1 py-0.5 text-right font-bold">{inputData.numReductionStage} Stage</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Reduction Ratio:</td><td className="px-1 py-0.5 text-right font-bold">1:{calc.rasioGearbox.toFixed(1)}</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Required Torque:</td><td className="px-1 py-0.5 text-right font-bold">{Math.round(calc.requiredTorqueNm || calc.torsiOutputNm)} Nm</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Design Torque Cap.:</td><td className="px-1 py-0.5 text-right font-bold">{Math.round(calc.designTorqueNm || calc.torsiOutputNm * 1.2)} Nm</td></tr>
            </tbody>
          </table>
        </div>

        {/* Box 3 */}
        <div className="p-2">
          <h3 className="text-[10px] font-black uppercase tracking-widest border-b border-black pb-0.5 mb-1 bg-white px-1">3. Process Efficiency</h3>
          <table className="w-full text-[8px] border-collapse">
            <tbody>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Total Cycle Time:</td><td className="px-1 py-0.5 text-right font-bold">{(60 / calc.batchesPerHour).toFixed(1)} Minutes</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Cycles per Hour:</td><td className="px-1 py-0.5 text-right font-bold">{Math.round(calc.batchesPerHour)}</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Production Capacity:</td><td className="px-1 py-0.5 text-right font-bold">{(calc.kapasitasPerJamKg / 1000).toFixed(1)} Ton/Hr</td></tr>
              <tr style={{ backgroundColor: '#fee2e2' }}><td className="px-1 py-0.5 text-left">Concrete Temp Rise:</td><td className="px-1 py-0.5 text-right font-bold text-rose-600">+{(calc.concreteTempRisePerBatchC || 0).toFixed(3)} °C/Batch</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Est. Lifespan:</td><td className="px-1 py-0.5 text-right font-bold">{Math.round(calc.expectedLifespanHours)} Hours</td></tr>
            </tbody>
          </table>
        </div>

        {/* Box 4 */}
        <div className="p-2">
          
          <h3 className="text-[10px] font-black uppercase tracking-widest border-b border-black pb-0.5 mb-1 bg-white px-1">3b. Kinematics (Planetary)</h3>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[9px] mb-2 px-1">
            <div className="flex justify-between">
              <span className="text-neutral-500">Kinematic Ratio</span>
              <span className="font-bold">1 : {calc.kinematicRatio?.toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Swept Area</span>
              <span className="font-bold">{calc.sweptAreaM2?.toFixed(2)} m²</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Est. Dead Zone</span>
              <span className="font-bold">{calc.deadZonePercentage?.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Coriolis Factor</span>
              <span className="font-bold">{calc.coriolisEffectFactor?.toFixed(2)}x</span>
            </div>
          </div>

          <h3 className="text-[10px] font-black uppercase tracking-widest border-b border-black pb-0.5 mb-1 bg-white px-1">4. STRUCTURE</h3>
          <table className="w-full text-[8px] border-collapse">
            <tbody>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Wall Plate Thickness:</td><td className="px-1 py-0.5 text-right font-bold">{calc.tebalDindingMm.toFixed(1)} mm</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Base Plate Thickness:</td><td className="px-1 py-0.5 text-right font-bold">{calc.tebalDasarUtamaMm.toFixed(1)} mm</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Liner Thickness:</td><td className="px-1 py-0.5 text-right font-bold">{calc.tebalLinerMm.toFixed(1)} mm</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Main Shaft Dia.:</td><td className="px-1 py-0.5 text-right font-bold">Ø {calc.diameterShaftMm} mm</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Mixing Arms Qty:</td><td className="px-1 py-0.5 text-right font-bold">{calc.jumlahBlade} pcs</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Blade Size:</td><td className="px-1 py-0.5 text-right font-bold">{calc.panjangBladeMm}x{calc.lebarBladeMm}x{calc.tebalBladeMm} mm</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Arm Bending Stress:</td><td className="px-1 py-0.5 text-right font-bold">{(calc.bladeArmBendingStressMpa || 0).toFixed(1)} MPa</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Blade Max Stress:</td><td className="px-1 py-0.5 text-right font-bold">{calc.bladeStressMpa.toFixed(1)} MPa</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Blade Safety Factor:</td><td className="px-1 py-0.5 text-right font-bold">{calc.bladeSafetyFactor.toFixed(1)}x</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-2 p-2 text-[8px] flex gap-4 shrink-0">
        <div className="font-black uppercase shrink-0 border-r border-black pr-3 flex items-center">Electrical Guide</div>
        <div className="flex-1 flex justify-between items-center px-2">
          <span>Starting Current: <span className="font-bold">{calc.startingCurrentAmps.toFixed(1)} A</span></span>
          <span>Running Current: <span className="font-bold">{calc.fullLoadAmps.toFixed(1)} A</span></span>
          <span>MCCB Size: <span className="font-bold">{calc.mccbSizingAmps} A</span></span>
          <span>Main Cable: <span className="font-bold">{calc.cableSizingMm2}</span></span>
        </div>
      </div>
      
      {/* FOOTER */}
      <div className="mt-auto border-t-2 border-black pt-2 flex justify-center items-center text-[10px] font-bold uppercase shrink-0 text-gray-500">
        <div>© Paving Joss Copyright</div>
      </div>
    </div>
  );

  if (showPreview) {
    return (
      <div className="fixed inset-0 z-[100] bg-[#171717cc] backdrop-blur-sm flex flex-col items-center justify-start overflow-y-auto p-4 md:p-8 print:hidden">
        <div className="w-full max-w-[210mm] flex justify-end gap-2 mb-4 shrink-0">
          <button onClick={() => setShowPreview?.(false)} className="bg-neutral-700 hover:bg-neutral-600 text-white font-bold py-2 px-6 rounded shadow uppercase tracking-wider text-xs">
            Cancel
          </button>
          <button 
            onClick={handleDownloadPdf} 
            disabled={isGenerating}
            className={`${isGenerating ? 'bg-emerald-800 cursor-wait' : 'bg-emerald-600 hover:bg-emerald-500'} flex items-center gap-2 text-white font-bold py-2 px-6 rounded shadow uppercase tracking-wider text-xs transition-colors`}
          >
            {isGenerating ? (
              <span>Generating...</span>
            ) : (
              <>
                <Download size={14} />
                <span>Download PDF</span>
              </>
            )}
          </button>
        </div>
        <div className="w-full max-w-[100vw] overflow-x-auto flex justify-start sm:justify-center pb-8 shrink-0">
          <div className="shrink-0 origin-top">
            {pageContent}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="hidden print:block w-full">
      {pageContent}
    </div>
  );
}

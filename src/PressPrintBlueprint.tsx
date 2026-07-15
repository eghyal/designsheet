import React, { useState } from 'react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import QRCode from 'react-qr-code';
import { PAVING_SHAPES, calculatePressEngine } from './lib/pressEngine';
import type { PressEngineInput } from './lib/types';
import PavingShapeSvg from './components/PavingShapeSvg';
import { Download } from 'lucide-react';

export default function PressPrintBlueprint({ calc, inputData, showPreview = false, setShowPreview }: { calc: ReturnType<typeof calculatePressEngine>, inputData: PressEngineInput, showPreview?: boolean, setShowPreview?: (val: boolean) => void }) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownloadPdf = async () => {
    const element = document.getElementById('press-pdf-content');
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
      pdf.save(`Paving_Press_Blueprint_${new Date().getTime()}.pdf`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const freqRatio = calc.fnHz > 0 ? calc.operatingFrequencyHz / calc.fnHz : 0;
  const ampFactor = freqRatio <= 0 ? 1 : 1 / Math.sqrt(Math.pow(1 - freqRatio * freqRatio, 2) + Math.pow(2 * 0.05 * freqRatio, 2));

  const points = [];
  for (let rVal = 0; rVal <= 2.2; rVal += 0.04) {
    const amp = 1 / Math.sqrt(Math.pow(1 - rVal * rVal, 2) + Math.pow(2 * 0.05 * rVal, 2));
    const graphX = 40 + (rVal / 2.2) * 320;
    const graphY = 140 - (Math.min(amp, 8) / 8) * 120;
    points.push(`${graphX},${graphY}`);
  }
  const pathD = `M ${points.join(' L ')}`;

  const currentGraphX = 40 + (Math.min(freqRatio, 2.2) / 2.2) * 320;
  const currentGraphY = 140 - (Math.min(ampFactor, 8) / 8) * 120;

  // A4 Portrait layout, 1 page
  const pageContent = (
    <div id="press-pdf-content" className="flex flex-col w-[210mm] h-[296mm] bg-white text-black p-4 font-mono mx-auto overflow-hidden shadow-2xl shrink-0 print:shadow-none print:w-full print:h-auto print:p-0">
      {/* HEADER */}
      <div className="flex justify-between items-start border-b-2 border-black pb-2 shrink-0">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Logo" className="w-12 h-12 object-contain print:w-16 print:h-16" />
          <div>
            <h1 className="text-2xl font-black uppercase tracking-widest mb-1">VP-K300</h1>
            <h2 className="text-[10px] font-bold uppercase tracking-wider text-gray-600">Engineering Datasheet & CAD Blueprint</h2>
          </div>
        </div>
        <div className="flex items-center gap-4 text-right">
          <div className="flex flex-col justify-between h-full py-1">
            <div className="text-[10px] font-bold uppercase">Date: {new Date().toLocaleDateString()}</div>
            <div className="text-[10px] font-bold uppercase mt-1">Doc No: PRSM-ENG-01</div>
          </div>
          <div className="bg-white p-1 shrink-0">
            <QRCode value={`Designed and Engineered by Eghy Al Vandi\nDate: ${new Date().toLocaleDateString()}`} size={40} />
          </div>
        </div>
      </div>

      {/* TOP: CAD BLUEPRINT (STATION ATAS) */}
      <div className="flex-1 w-full mt-2 relative bg-[#f9fafb80] flex shrink-0 min-h-[85mm] p-2 gap-4">
        <div className="absolute top-2 left-2 bg-white px-2 py-0.5 text-[8px] font-bold z-10">SCHEMATICS & ANALYSIS</div>
        
        <div className="w-[60%] flex items-center justify-center bg-white">
          <svg viewBox="0 0 600 650" className="w-full h-full max-h-[85mm] print:max-h-[85mm] object-contain py-2">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5e5e5" strokeWidth="0.5"/>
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
              <rect x="50" y="580" width="400" height="20" rx="2"  fill="#262626" />
              
              {/* Table / Base */}
              <rect x="120" y="460" width="260" height="30"  fill="#525252" stroke="#1e293b" strokeWidth="2" />
              <rect x="140" y="490" width="40" height="90"  fill="#404040" stroke="#1e293b" strokeWidth="2" />
              <rect x="320" y="490" width="40" height="90"  fill="#404040" stroke="#1e293b" strokeWidth="2" />
              
              {/* Outer Support Frame Columns */}
              <rect x="105" y="100" width="15" height="360"  fill="#065f46" stroke="#064e3b" strokeWidth="1.5" />
              <rect x="380" y="100" width="15" height="360"  fill="#065f46" stroke="#064e3b" strokeWidth="1.5" />

              {/* Guide Shafts (Dynamic Width with Chrome Style) */}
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
              <rect x="122" y="285" width="31" height="40" rx="3"  fill="#525252" stroke="#1e293b" strokeWidth="1.5" />
              <circle cx="137.5" cy="305" r={Math.min(9, calc.shaftWidthPx / 2 + 1)}  fill="#f59e0b" stroke="#78350f" strokeWidth="1" />
              <circle cx="137.5" cy="305" r={Math.min(5, calc.shaftWidthPx / 2 - 1)}  fill="#d4d4d8" />
              
              <rect x="347" y="285" width="31" height="40" rx="3"  fill="#525252" stroke="#1e293b" strokeWidth="1.5" />
              <circle cx="362.5" cy="305" r={Math.min(9, calc.shaftWidthPx / 2 + 1)}  fill="#f59e0b" stroke="#78350f" strokeWidth="1" />
              <circle cx="362.5" cy="305" r={Math.min(5, calc.shaftWidthPx / 2 - 1)}  fill="#d4d4d8" />

              {/* Sliding Ears & Bushings for Mold Box */}
              <rect x="122" y="400" width="31" height="40" rx="3"  fill="#525252" stroke="#1e293b" strokeWidth="1.5" />
              <circle cx="137.5" cy="420" r={Math.min(9, calc.shaftWidthPx / 2 + 1)}  fill="#f59e0b" stroke="#78350f" strokeWidth="1" />
              <circle cx="137.5" cy="420" r={Math.min(5, calc.shaftWidthPx / 2 - 1)}  fill="#d4d4d8" />
              
              <rect x="347" y="400" width="31" height="40" rx="3"  fill="#525252" stroke="#1e293b" strokeWidth="1.5" />
              <circle cx="362.5" cy="420" r={Math.min(9, calc.shaftWidthPx / 2 + 1)}  fill="#f59e0b" stroke="#78350f" strokeWidth="1" />
              <circle cx="362.5" cy="420" r={Math.min(5, calc.shaftWidthPx / 2 - 1)}  fill="#d4d4d8" />

              {/* Top Beam */}
              <rect x="90" y="70" width="320" height="50" rx="4"  fill="#404040" stroke="#1c1917" strokeWidth="2" />
              
              {/* Cylinders Group */}
              <g>
                {inputData.qtySilinder === 1 && (
                  <g transform="translate(250, 0)">
                    <rect x="-45" y="10" width="90" height="60" rx="8"  fill="#737373" stroke="#292524" strokeWidth="2" />
                    <rect x="-55" y="50" width="110" height="20"  fill="#525252" stroke="#292524" strokeWidth="2" />
                    {/* Rod */}
                    <rect x="-20" y="120" width="40" height="170"  fill="#d4d4d8" stroke="#78716c" strokeWidth="2" />
                  </g>
                )}
                {(inputData.qtySilinder === 2 || inputData.qtySilinder === 4) && (
                  <>
                    <g transform="translate(190, 0)">
                      <rect x="-35" y="10" width="70" height="60" rx="8"  fill="#737373" stroke="#292524" strokeWidth="2" />
                      <rect x="-45" y="50" width="90" height="20"  fill="#525252" stroke="#292524" strokeWidth="2" />
                      {/* Rod */}
                      <rect x="-15" y="120" width="30" height="170"  fill="#d4d4d8" stroke="#78716c" strokeWidth="2" />
                    </g>
                    <g transform="translate(310, 0)">
                      <rect x="-35" y="10" width="70" height="60" rx="8"  fill="#737373" stroke="#292524" strokeWidth="2" />
                      <rect x="-45" y="50" width="90" height="20"  fill="#525252" stroke="#292524" strokeWidth="2" />
                      {/* Rod */}
                      <rect x="-15" y="120" width="30" height="170"  fill="#d4d4d8" stroke="#78716c" strokeWidth="2" />
                    </g>
                  </>
                )}
              </g>

              {/* Press Head / Punch */}
              <rect x="145" y="290" width="210" height="30" rx="2"  fill="#525252" stroke="#1c1917" strokeWidth="2" />
              {/* Shoes/Punch blocks */}
              <rect x="165" y="320" width="170" height="40"  fill="#a3a3a3" stroke="#44403c" strokeWidth="2" />
              
                            {/* Mold Box (Cavity) */}
              <rect x="160" y="380" width="180" height="80" rx="2"  fill="#e5e5e5" stroke="#44403c" strokeWidth="2" />
              
              {/* Vibrating Table Base & Dampers */}
              <rect x="135" y="460" width="230" height="25" rx="3"  fill="#404040" stroke="#1c1917" strokeWidth="2" />
              <rect x="165" y="485" width="20" height="15" rx="2"  fill="#d97706" stroke="#78350f" strokeWidth="2" />
              <rect x="315" y="485" width="20" height="15" rx="2"  fill="#d97706" stroke="#78350f" strokeWidth="2" />
              
              {/* Machine Legs & Foot Print */}
              <rect x="155" y="500" width="40" height="70"  fill="#262626" stroke="#1c1917" strokeWidth="2" />
              <rect x="305" y="500" width="40" height="70"  fill="#262626" stroke="#1c1917" strokeWidth="2" />
              <rect x="110" y="570" width="280" height="20" rx="4"  fill="#171717" stroke="#0a0a0a" strokeWidth="2" />
              
              {/* Vibromotors - Top (Atas Punch) */}
              {inputData.qtyMotorAtas > 0 && (
                <g>
                  {inputData.qtyMotorAtas === 1 && (
                    <g transform="translate(250, 275)">
                      <circle cx="0" cy="0" r="18"  fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
                      <circle cx="0" cy="0" r="6"  fill="#7f1d1d" />
                    </g>
                  )}
                  {inputData.qtyMotorAtas >= 2 && (
                    <>
                      <g transform="translate(190, 275)">
                        <circle cx="0" cy="0" r="16"  fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
                        <circle cx="0" cy="0" r="5"  fill="#7f1d1d" />
                      </g>
                      <g transform="translate(310, 275)">
                        <circle cx="0" cy="0" r="16"  fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
                        <circle cx="0" cy="0" r="5"  fill="#7f1d1d" />
                      </g>
                    </>
                  )}
                </g>
              )}

              {/* Vibromotors - Bottom (Bawah Meja) */}
              {inputData.qtyMotorBawah > 0 && (
                <g>
                  {inputData.qtyMotorBawah === 1 && (
                    <g transform="translate(250, 505)">
                      <circle cx="0" cy="0" r="20"  fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
                      <circle cx="0" cy="0" r="7"  fill="#7f1d1d" />
                    </g>
                  )}
                  {inputData.qtyMotorBawah === 2 && (
                    <>
                      <g transform="translate(200, 505)">
                        <circle cx="0" cy="0" r="18"  fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
                        <circle cx="0" cy="0" r="6"  fill="#7f1d1d" />
                      </g>
                      <g transform="translate(300, 505)">
                        <circle cx="0" cy="0" r="18"  fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
                        <circle cx="0" cy="0" r="6"  fill="#7f1d1d" />
                      </g>
                    </>
                  )}
                  {inputData.qtyMotorBawah > 2 && (
                    <>
                      <g transform="translate(180, 505)">
                        <circle cx="0" cy="0" r="16"  fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
                        <circle cx="0" cy="0" r="5"  fill="#7f1d1d" />
                      </g>
                      <g transform="translate(250, 505)">
                        <circle cx="0" cy="0" r="16"  fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
                        <circle cx="0" cy="0" r="5"  fill="#7f1d1d" />
                      </g>
                      <g transform="translate(320, 505)">
                        <circle cx="0" cy="0" r="16"  fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
                        <circle cx="0" cy="0" r="5"  fill="#7f1d1d" />
                      </g>
                    </>
                  )}
                </g>
              )}
              
              {/* Annotations: Press Force */}
              <path d="M 250,20 L 250,70" stroke="#3b82f6" strokeWidth="2" markerEnd="url(#arrow-blue)" />
              <rect x="180" y="5" width="140" height="22" rx="4" fill="#eff6ff" stroke="#bfdbfe" />
              <text x="250" y="20" textAnchor="middle" fontSize="12" fontWeight="bold" className="font-mono" style={{ fontFamily: 'JetBrains Mono, monospace'  }}   fill="#1d4ed8">
                Total Press: {calc.actualPressForceTon.toFixed(1)} T
              </text>

               {/* Annotations: Bore & Rod */}
              {inputData.qtySilinder === 1 ? (
                <>
                  <line x1="300" y1="40" x2="580" y2="40" stroke="#94a3b8" strokeDasharray="3,3" />
                  <text x="580" y="35" fontSize="11" fontWeight="bold" textAnchor="end" className="font-mono" style={{ fontFamily: 'JetBrains Mono, monospace'  }}   fill="#525252">Ø {inputData.boreSize} mm Bore</text>
                  <line x1="260" y1="200" x2="580" y2="180" stroke="#94a3b8" strokeDasharray="3,3" />
                  <text x="580" y="175" fontSize="11" fontWeight="bold" textAnchor="end" className="font-mono" style={{ fontFamily: 'JetBrains Mono, monospace'  }}   fill="#525252">Ø {inputData.rodSize} mm Rod</text>
                </>
              ) : (
                <>
                  <line x1="350" y1="40" x2="580" y2="40" stroke="#94a3b8" strokeDasharray="3,3" />
                  <text x="580" y="35" fontSize="11" fontWeight="bold" textAnchor="end" className="font-mono" style={{ fontFamily: 'JetBrains Mono, monospace'  }}   fill="#525252">2x Ø {inputData.boreSize} mm Bore</text>
                  <line x1="320" y1="200" x2="580" y2="180" stroke="#94a3b8" strokeDasharray="3,3" />
                  <text x="580" y="175" fontSize="11" fontWeight="bold" textAnchor="end" className="font-mono" style={{ fontFamily: 'JetBrains Mono, monospace'  }}   fill="#525252">2x Ø {inputData.rodSize} mm Rod</text>
                </>
              )}

              {/* Annotations: Guide Shaft */}
              <line x1={362.5 + calc.shaftWidthPx / 2} y1="230" x2="580" y2="230" stroke="#b45309" strokeDasharray="3,3" strokeWidth="1" />
              <text x="580" y="225" fontSize="11" fontWeight="bold" textAnchor="end" className="font-mono" style={{ fontFamily: 'JetBrains Mono, monospace'  }}   fill="#92400e">
                {inputData.qtyGuideShaft}x Ø {inputData.guideShaftDia} mm Guide Shafts
              </text>

              {/* Annotations: Mold */}
              <line x1="340" y1="420" x2="580" y2="420" stroke="#94a3b8" strokeDasharray="3,3" />
              <text x="580" y="415" fontSize="12" fontWeight="bold" textAnchor="end" className="font-mono" style={{ fontFamily: 'JetBrains Mono, monospace'  }}   fill="#c2410c">{inputData.jumlahCavity} Pcs</text>

              {/* Annotations: Vibro Force */}
              <path d="M 70,430 Q 70,470 130,470" fill="none" stroke="#ef4444" strokeWidth="2" markerEnd="url(#arrow-red)" />
                <rect x="15" y="390" width="110" height="40" rx="4" fill="#fef2f2" stroke="#fecaca" />
                <text x="70" y="407" textAnchor="middle" fontSize="10" fontWeight="bold" className="font-mono" style={{ fontFamily: 'JetBrains Mono, monospace'  }}   fill="#b91c1c">Total Vibro Force</text>
                <text x="70" y="422" textAnchor="middle" fontSize="12" fontWeight="bold" className="font-mono" style={{ fontFamily: 'JetBrains Mono, monospace'  }}   fill="#991b1b">{calc.actualVibroForceTon.toFixed(1)} Ton</text>

            </svg>
        </div>
        
        <div className="w-[40%] flex flex-col gap-4">
          <div className="flex-1 bg-white p-2 relative flex flex-col items-center justify-center">
             <div className="absolute top-1 left-1 text-[8px] font-bold">RESONANCE ANALYSIS</div>
             <svg viewBox="0 0 400 180" className="w-full h-full max-h-[40mm]">
                  {/* Grid Lines */}
                  <line x1="40" y1="140" x2="360" y2="140" stroke="#e7e5e4" strokeWidth="1.5" />
                  <line x1="40" y1="20" x2="40" y2="140" stroke="#e7e5e4" strokeWidth="1.5" />
                  
                  {/* Horizontal grid lines for Amplification Factor */}
                  {[1, 2, 4, 6, 8].map((val) => {
                    const y = 140 - (val / 8) * 120;
                    return (
                      <g key={val}>
                        <line x1="40" y1={y} x2="360" y2={y} stroke="#f5f5f4" strokeWidth="1" strokeDasharray="3,3" />
                        <text x="32" y={y + 4} textAnchor="end" fontSize="8" className="font-mono font-bold" style={{ fontWeight: 'bold', fontFamily: 'JetBrains Mono, monospace'  }}   fill="#a3a3a3">{val}x</text>
                      </g>
                    );
                  })}

                  {/* Vertical grid lines for Frequency Ratio (r) */}
                  {[0.5, 1.0, 1.5, 2.0].map((val) => {
                    const x = 40 + (val / 2.2) * 320;
                    return (
                      <g key={val}>
                        <line x1={x} y1="20" x2={x} y2="140" stroke={val === 1.0 ? '#fecdd3' : '#f5f5f4'} strokeWidth={val === 1.0 ? '1.5' : '1'} strokeDasharray={val === 1.0 ? 'none' : '3,3'} />
                        <text x={x} y="152" textAnchor="middle" fontSize="8" className={`font-mono font-bold ${val === 1.0 ? 'font-black' : ''}`} fill={val === 1.0 ? '#f43f5e' : '#a3a3a3'}>r = {val.toFixed(1)}</text>
                      </g>
                    );
                  })}

                  {/* Resonance Danger Zone background */}
                  <rect x={40 + (0.85 / 2.2) * 320} y="20" width={((1.15 - 0.85) / 2.2) * 320} height="120" fill="#ffe4e6" fillOpacity="0.25" />
                  <text x={40 + (1.0 / 2.2) * 320} y="32" textAnchor="middle" fontSize="7" fontWeight="bold" className="uppercase tracking-widest" style={{ textTransform: 'uppercase'  }}   fill="#e11d48">Zona Resonansi</text>

                  {/* Resonance Curve Path */}
                  <path d={pathD} fill="none" stroke="#a8a29e" strokeWidth="2" strokeLinecap="round" />

                  {/* Active operating point dot */}
                  <circle cx={currentGraphX} cy={currentGraphY} r="6" fill={calc.resonanceDanger ? "#e11d48" : "#059669"} stroke="#ffffff" strokeWidth="2" />
                  {calc.resonanceDanger && (
                    <circle cx={currentGraphX} cy={currentGraphY} r="10"  stroke="#f43f5e" fill="none" strokeWidth="1" />
                  )}
                </svg>
          </div>
          <div className="flex-1 bg-white p-2 relative flex flex-col items-center justify-center">
             <div className="absolute top-1 left-1 text-[8px] font-bold">VIBROMOTOR LAYOUT</div>
             <svg viewBox="0 0 120 70" className="w-full h-full max-h-[40mm]">
                  <defs>
                    <marker id="arrow-red-arc-print" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="3" markerHeight="3" orient="auto">
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
                    </marker>
                  </defs>
                  {/* Left circle CCW */}
                  <g transform="translate(35, 35)">
                    <circle cx="0" cy="0" r="22"  fill="none" stroke="#e5e5e5" strokeWidth="1" />
                    <circle cx="0" cy="0" r="14"  fill="none" stroke="#d4d4d8" strokeWidth="1.5" strokeDasharray="4,4" />
                    <g className="origin-center">
                      <path d="M 0 -16 A 16 16 0 0 0 -8 13.86" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" markerEnd="url(#arrow-red-arc-print)" />
                    </g>
                    <text x="0" y="3" textAnchor="middle" fontSize="6" fontWeight="bold"  fill="#a3a3a3">CCW</text>
                  </g>
                  {/* Right circle CW */}
                  <g transform="translate(85, 35)">
                    <circle cx="0" cy="0" r="22"  fill="none" stroke="#e5e5e5" strokeWidth="1" />
                    <circle cx="0" cy="0" r="14"  fill="none" stroke="#d4d4d8" strokeWidth="1.5" strokeDasharray="4,4" />
                    <g className="origin-center">
                      <path d="M 0 -16 A 16 16 0 0 1 8 13.86" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" markerEnd="url(#arrow-red-arc-print)" />
                    </g>
                    <text x="0" y="3" textAnchor="middle" fontSize="6" fontWeight="bold"  fill="#a3a3a3">CW</text>
                  </g>
                </svg>
          </div>
        </div>
      </div>

      {/* BOTTOM: DATASHEET & PARAMETERS (STATION BAWAH) */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-1 mt-1.5 shrink-0">
        
        {/* Box 1 */}
        <div className="p-2">
          <h3 className="text-[10px] font-black uppercase tracking-widest border-b border-black pb-0.5 mb-1 bg-white px-1">1. Requirement & Class</h3>
          <table className="w-full text-[8px] border-collapse">
            <tbody>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Target Class:</td><td className="px-1 py-0.5 text-right font-bold">{inputData.targetClass}</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Bentuk Paving:</td><td className="px-1 py-0.5 text-right font-bold">{PAVING_SHAPES[inputData.pavingShape]?.name || inputData.pavingShape}</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Mold Capacity:</td><td className="px-1 py-0.5 text-right font-bold">{inputData.jumlahCavity} Pcs / Drop</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Lower Vibrating Mass:</td><td className="px-1 py-0.5 text-right font-bold">{Math.round(calc.totalVibratingMassKg)} Kg</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Punch Head Mass:</td><td className="px-1 py-0.5 text-right font-bold">{Math.round(calc.actualPunchMassKg || 0)} Kg</td></tr>
            </tbody>
          </table>
        </div>

        {/* Box 2 */}
        <div className="p-2">
          <h3 className="text-[10px] font-black uppercase tracking-widest border-b border-black pb-0.5 mb-1 bg-white px-1">2. Hydraulic Systems</h3>
          <table className="w-full text-[8px] border-collapse">
            <tbody>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Cylinder Configuration:</td><td className="px-1 py-0.5 text-right font-bold">{inputData.qtySilinder}x Ø{inputData.boreSize}x{inputData.rodSize}</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Working Pressure:</td><td className="px-1 py-0.5 text-right font-bold">{inputData.workingPressure} Bar</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Actual Press Force:</td><td className="px-1 py-0.5 text-right font-bold">{calc.actualPressForceTon.toFixed(2)} Ton</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Required Press Force:</td><td className="px-1 py-0.5 text-right font-bold">{calc.requiredPressForceTon.toFixed(2)} Ton</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Est. Cycle Time:</td><td className="px-1 py-0.5 text-right font-bold">{(calc.estimatedCycleTimeSec || 0)} s</td></tr>
            </tbody>
          </table>
        </div>

        {/* Box 3 */}
        <div className="p-2">
          <h3 className="text-[10px] font-black uppercase tracking-widest border-b border-black pb-0.5 mb-1 bg-white px-1">3. Vibration Motors</h3>
          <table className="w-full text-[8px] border-collapse">
            <tbody>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Lower Motor:</td><td className="px-1 py-0.5 text-right font-bold">{inputData.qtyMotorBawah}x {inputData.lowerMotorPower}HP ({inputData.lowerMotorPole} Pole)</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Upper Motor:</td><td className="px-1 py-0.5 text-right font-bold">{inputData.qtyMotorAtas}x {inputData.upperMotorPower}HP ({inputData.upperMotorPole} Pole)</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Operating Frequency:</td><td className="px-1 py-0.5 text-right font-bold">{calc.operatingFrequencyHz} Hz</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Actual G-Force:</td><td className="px-1 py-0.5 text-right font-bold">{calc.actualAccelerationG.toFixed(2)} G (Min: {calc.targetG} G)</td></tr>
              <tr style={{ backgroundColor: calc.bouncingDanger ? '#fee2e2' : '#ecfdf5' }}>
                <td className="px-1 py-0.5 text-left">Bouncing Danger:</td>
                <td className={`px-1 py-0.5 text-right font-bold ${calc.bouncingDanger ? 'text-red-600' : 'text-emerald-600'}`}>
                  {calc.bouncingDanger ? 'YES (Upper Vibro > Holding Force)' : 'NO (Safe)'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Box 4 */}
        <div className="p-2">
          <h3 className="text-[10px] font-black uppercase tracking-widest border-b border-black pb-0.5 mb-1 bg-white px-1">4. STRUCTURE</h3>
          <table className="w-full text-[8px] border-collapse">
            <tbody>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Mold Partition Plate (Min):</td><td className="px-1 py-0.5 text-right font-bold">{calc.recommendedMoldBoxPlateMm} mm</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Tamper Shoe Plate (Min):</td><td className="px-1 py-0.5 text-right font-bold">{calc.recommendedShoePlateMm} mm</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Guide Shaft (Min):</td><td className="px-1 py-0.5 text-right font-bold">Ø {calc.recommendedGuideShaftDiaMm} mm ({inputData.qtyGuideShaft}x)</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Fatigue SF (Goodman):</td><td className="px-1 py-0.5 text-right font-bold">{(calc.fatigueSafetyFactor || 0).toFixed(2)}x</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Buckling SF (Euler):</td><td className="px-1 py-0.5 text-right font-bold">{(calc.guideShaftBucklingSafetyFactor || 0).toFixed(2)}x</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Guide Shaft Natural Freq:</td><td className="px-1 py-0.5 text-right font-bold">{(calc.fnHz || 0).toFixed(1)} Hz</td></tr>
            </tbody>
          </table>
        </div>

        {/* Box 5: VIBRATION ISOLATION AUDIT */}
        <div className="p-2 col-span-2">
          <h3 className="text-[10px] font-black uppercase tracking-widest border-b border-black pb-0.5 mb-1 bg-white px-1">5. REQUIRED VIBRATION ISOLATION</h3>
          <div className="grid grid-cols-2 gap-x-4">
            <table className="w-full text-[8px] border-collapse">
              <tbody>
                <tr style={{ backgroundColor: 'transparent' }}>
                  <td className="px-1 py-0.5 text-left">Lower Damper Requirement:</td>
                  <td className="px-1 py-0.5 text-right font-bold">{Math.round(calc.lowerDamperStiffnessPerUnitKNm || 0)} kN/m</td>
                </tr>
                <tr style={{ backgroundColor: '#f3f4f6' }}>
                  <td className="px-1 py-0.5 text-left">Upper Damper Requirement:</td>
                  <td className="px-1 py-0.5 text-right font-bold">{Math.round(calc.upperDamperStiffnessPerUnitKNm || 0)} kN/m</td>
                </tr>
              </tbody>
            </table>
            <table className="w-full text-[8px] border-collapse">
              <tbody>
                <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Required Static Deflection:</td><td className="px-1 py-0.5 text-right font-bold">{(calc.staticDeflectionMm || 0).toFixed(1)} mm</td></tr>
                <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Target Natural Frequency:</td><td className="px-1 py-0.5 text-right font-bold">{(calc.damperFnHz || 0).toFixed(1)} Hz</td></tr>
                <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Transmissibility Limit:</td><td className="px-1 py-0.5 text-right font-bold">{((calc.transmissibility || 0) * 100).toFixed(0)}%</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Box 6 */}
        <div className="p-2 col-span-2">
          <h3 className="text-[10px] font-black uppercase tracking-widest border-b border-black pb-0.5 mb-1 bg-white px-1">6. Powertrain &amp; Electrical Requirements</h3>
          <div className="grid grid-cols-2 gap-x-4">
            <table className="w-full text-[8px] border-collapse">
              <tbody>
                <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Powerpack Motor:</td><td className="px-1 py-0.5 text-right font-bold">{(calc.powerpackMotorHp || 0).toFixed(1)} HP ({(calc.powerpackMotorKw || 0).toFixed(1)} kW)</td></tr>
                <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Pump Displacement:</td><td className="px-1 py-0.5 text-right font-bold">{(calc.pumpDisplacementCc || 0).toFixed(1)} cc/rev (Eff: {((calc.pumpVolumetricEfficiency || 0)*100).toFixed(0)}%)</td></tr>
                <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Hydraulic Flow Rate:</td><td className="px-1 py-0.5 text-right font-bold">{(calc.hydraulicFlowRateLpm || 0).toFixed(1)} LPM</td></tr>
                <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Main Oil Tank:</td><td className="px-1 py-0.5 text-right font-bold">Min {calc.hydraulicTankVolumeLiters} Liters</td></tr>
                <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Oil Heat Generation:</td><td className="px-1 py-0.5 text-right font-bold text-orange-600">{(calc.hydraulicOilHeatGenerationKw || 0).toFixed(2)} kW</td></tr>
              </tbody>
            </table>
            <table className="w-full text-[8px] border-collapse">
              <tbody>
                <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Pressure Hose Line:</td><td className="px-1 py-0.5 text-right font-bold">Ø {calc.recommendedPressureHoseInch} ({(calc.hydraulicFluidVelocityPressureLineMs || 0).toFixed(1)} m/s)</td></tr>
                <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Total Electric Power:</td><td className="px-1 py-0.5 text-right font-bold">{(calc.totalSystemPowerHp || 0).toFixed(1)} HP ({(calc.totalSystemPowerKw || 0).toFixed(1)} kW)</td></tr>
                <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Est. Inrush Current:</td><td className="px-1 py-0.5 text-right font-bold text-red-600">{(calc.inrushCurrentAmps || 0).toFixed(1)} A</td></tr>
                <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Total System Current:</td><td className="px-1 py-0.5 text-right font-bold">{(calc.electricalCurrentAmps || 0).toFixed(1)} A @380V</td></tr>
                <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Main Breaker / Cable:</td><td className="px-1 py-0.5 text-right font-bold">{calc.recommendedMcbAmps}A MCB / {calc.recommendedCableSize}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Mold Nesting Layout */}
      <div className="mt-2 p-2 shrink-0">
        <h3 className="text-[10px] font-black uppercase tracking-widest border-b border-black pb-0.5 mb-1 bg-white px-1">
          Mold Nesting Layout Guidelines
        </h3>
        <div className="flex gap-4 items-start">
          <table className="text-[8px] min-w-[200px] border-collapse">
            <tbody>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Paving Shape:</td><td className="px-1 py-0.5 text-right font-bold">{PAVING_SHAPES[inputData.pavingShape]?.name || inputData.pavingShape}</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Optimal Matrix:</td><td className="px-1 py-0.5 text-right font-bold">{calc.cavityGrid?.cols} Cols × {calc.cavityGrid?.rows} Rows</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Cavity Count:</td><td className="px-1 py-0.5 text-right font-bold">{inputData.jumlahCavity} Pcs</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Aspect Ratio:</td><td className="px-1 py-0.5 text-right font-bold">{calc.cavityGrid?.ratio} (W/H)</td></tr>
              <tr style={{ backgroundColor: 'transparent' }}><td className="px-1 py-0.5 text-left">Est. Mold Width (X):</td><td className="px-1 py-0.5 text-right font-bold">-</td></tr>
              <tr style={{ backgroundColor: '#f3f4f6' }}><td className="px-1 py-0.5 text-left">Est. Mold Length (Y):</td><td className="px-1 py-0.5 text-right font-bold">-</td></tr>
            </tbody>
          </table>
             <div className="flex-1 flex flex-col items-center">
            <div className="border-[3px] border-neutral-850 print:border-none bg-neutral-100 p-2 relative flex flex-col items-center justify-center shadow-sm">
                
                {/* Clamping Flanges / Kuping Dudukan Mold (Left/Right side representation in Blueprint) */}
                <div className="absolute -left-2 top-[30%] h-[15%] w-1.5 bg-neutral-800 rounded-l flex items-center justify-center">
                  <div className="w-0.5 h-0.5 bg-white rounded-full" />
                </div>
                <div className="absolute -left-2 top-[55%] h-[15%] w-1.5 bg-neutral-800 rounded-l flex items-center justify-center">
                  <div className="w-0.5 h-0.5 bg-white rounded-full" />
                </div>
                <div className="absolute -right-2 top-[30%] h-[15%] w-1.5 bg-neutral-800 rounded-r flex items-center justify-center">
                  <div className="w-0.5 h-0.5 bg-white rounded-full" />
                </div>
                <div className="absolute -right-2 top-[55%] h-[15%] w-1.5 bg-neutral-800 rounded-r flex items-center justify-center">
                  <div className="w-0.5 h-0.5 bg-white rounded-full" />
                </div>

                <div className="relative w-full min-h-[80px] flex items-center justify-center">
                  {/* Mold Box Outer Frame scaled to blueprint width of 110px */}
                  <div 
                    className="relative bg-white border border-neutral-500 rounded-[1px]" 
                    style={{ 
                      width: '110px', 
                      height: `${110 * (calc.cavityGrid.moldLengthMm / calc.cavityGrid.moldWidthMm)}px` 
                    }}
                  >
                    {/* Inner Pocket/Cavity Zone boundary */}
                    <div 
                      className="absolute border border-neutral-300 border-dashed bg-[#fafaf933]"
                      style={{
                        left: `${(75 / calc.cavityGrid.moldWidthMm) * 100}%`,
                        top: `${(75 / calc.cavityGrid.moldLengthMm) * 100}%`,
                        width: `${(calc.cavityGrid.w / calc.cavityGrid.moldWidthMm) * 100}%`,
                        height: `${(calc.cavityGrid.h / calc.cavityGrid.moldLengthMm) * 100}%`
                      }}
                    >
                      {calc.cavityGrid.coords?.map((c, i) => (
                         <div 
                           key={i} 
                           className="absolute" 
                           style={{ 
                             left: `${(c.x / calc.cavityGrid.w) * 100}%`, 
                             top: `${(c.y / calc.cavityGrid.h) * 100}%`,
                             width: `${(calc.cavityGrid.shapeW / calc.cavityGrid.w) * 100}%`,
                             height: `${(calc.cavityGrid.shapeH / calc.cavityGrid.h) * 100}%`
                           }}
                         >
                           {(PAVING_SHAPES[inputData.pavingShape]?.isInterlocking || inputData.pavingShape === "TopiUskup" || inputData.pavingShape === "U-Ditch") ? (
                             <div className="w-full h-full">
                               <PavingShapeSvg shape={inputData.pavingShape} className="w-full h-full" />
                             </div>
                           ) : (
                             <div className="w-[95%] h-[95%] bg-neutral-300 border border-neutral-500 rounded-[1px] flex items-center justify-center overflow-hidden">
                               <PavingShapeSvg shape={inputData.pavingShape} className="w-full h-full opacity-60" />
                             </div>
                           )}
                         </div>
                      ))}
                    </div>
                  </div>
                </div>
            </div>
            <div className="text-[7px] text-neutral-400 mt-1 italic text-center">Visual representasi penyusunan cavity dalam Mold Box.</div>
          </div>
        </div>
      </div>

      <div className="mt-2 p-2 text-[8px] flex gap-4 shrink-0">
        <div className="font-black uppercase shrink-0 border-r border-black pr-3 flex items-center">Safety Limits</div>
        <div className="flex-1 flex justify-between items-center px-2">
          <span>Force: <span className={calc.pressSafety ? "font-bold text-black" : "font-bold text-red-600"}>{calc.pressSafety ? 'OK' : 'UNDERPOWERED'}</span></span>
          <span>Resonance: <span className={!calc.resonanceDanger ? "font-bold text-black" : "font-bold text-red-600"}>{!calc.resonanceDanger ? 'SAFE (>15%)' : 'DANGER'}</span></span>
          <span>Bounce: <span className={!calc.bouncingDanger ? "font-bold text-black" : "font-bold text-red-600"}>{!calc.bouncingDanger ? 'SAFE' : 'DANGER'}</span></span>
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

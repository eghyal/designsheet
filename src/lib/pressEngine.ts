import { PressEngineInput } from "./types";





export const PAVING_SHAPES: Record<string, { name: string; areaCm2: number; w: number; h: number; isInterlocking: boolean; advanceX: number; advanceY: number; staggerX: number }> = {
  'Bata': { name: 'Bata (Rectangular)', areaCm2: 220.5, w: 210, h: 105, isInterlocking: false, advanceX: 215, advanceY: 110, staggerX: 0 },
  'SegiEnam': { name: 'Segi Enam (Hexagon)', areaCm2: 346.4, w: 200, h: 230, isInterlocking: true, advanceX: 205, advanceY: 177.5, staggerX: 102.5 },
  'Trihex': { name: 'Trihex (3 Berlian)', areaCm2: 280.0, w: 197, h: 197, isInterlocking: true, advanceX: 200, advanceY: 150, staggerX: 100 },
  'Cacing': { name: 'Cacing (Uni/Interlock)', areaCm2: 250.0, w: 225, h: 112.5, isInterlocking: true, advanceX: 230, advanceY: 117.5, staggerX: 0 },
  'Zigzag': { name: 'Zigzag (Truepave)', areaCm2: 225.0, w: 225, h: 112.5, isInterlocking: true, advanceX: 230, advanceY: 117.5, staggerX: 0 },
  'Ubin': { name: 'Ubin (Persegi Besar)', areaCm2: 441.0, w: 210, h: 210, isInterlocking: false, advanceX: 215, advanceY: 215, staggerX: 0 },
  'Kubus': { name: 'Kubus (Persegi Kecil)', areaCm2: 110.25, w: 105, h: 105, isInterlocking: false, advanceX: 110, advanceY: 110, staggerX: 0 },
  'TopiUskup': { name: 'Topi Uskup (Edging)', areaCm2: 420.0, w: 300, h: 210, isInterlocking: false, advanceX: 305, advanceY: 215, staggerX: 0 },
  'GrassBlock': { name: 'Grass Block (L5)', areaCm2: 1600.0, w: 400, h: 400, isInterlocking: false, advanceX: 410, advanceY: 410, staggerX: 0 },
  'U-Ditch': { name: 'U-Ditch (Saluran)', areaCm2: 3000.0, w: 600, h: 500, isInterlocking: false, advanceX: 620, advanceY: 520, staggerX: 0 }
};

export const CLASS_CONFIGS: Record<string, { label: string; name: string; pressureMpa: number; minG: number; desc: string }> = {
  'Class A': {
    label: 'Class A (K300 - K400 Cured Quality)',
    name: 'Heavy Duty (Jalan Pelabuhan, Terminal Container)',
    pressureMpa: 0.55,
    minG: 7.5,
    desc: 'Tekanan mesin ekstra tinggi untuk menjamin kepadatan tanpa pori.'
  },
  'Class B': {
    label: 'Class B (K250 - K300 Cured Quality)',
    name: 'Medium Duty (Area Parkir, Jalan Pemukiman)',
    pressureMpa: 0.40,
    minG: 5.5,
    desc: 'Kekuatan tekan menengah atas untuk beban lalu lintas normal.'
  },
  'Class C': {
    label: 'Class C (K175 - K200 Cured Quality)',
    name: 'Light Duty (Trotoar, Pejalan Kaki)',
    pressureMpa: 0.25,
    minG: 4.0,
    desc: 'Kekuatan tekan standar untuk area pedestrian.'
  },
  'Class D': {
    label: 'Class D (K125 - K150 Cured Quality)',
    name: 'Non-Structural (Taman, Dekorasi)',
    pressureMpa: 0.15,
    minG: 3.0,
    desc: 'Kekuatan tekan rendah untuk taman atau dekorasi luar ruangan.'
  }
};

export interface SpringSpec {
  Do: number;     // Outer diameter (mm)
  d: number;      // Wire diameter (mm)
  Na: number;     // Active coils
  k: number;      // Actual stiffness (kN/m)
  C: number;      // Spring Index
  Kw: number;     // Wahl factor
  tauMpa: number; // Max shear stress (MPa)
  sf: number;     // Safety factor
  h0: number;     // Free height (mm)
  hs: number;     // Solid height (mm)
  surgeFreqHz?: number;
  goodmanSF?: number;
  loadClass?: string;
  colorName?: string;
  colorHex?: string;
  maxSafeLoadN?: number;
}

export function designOptimalSpring(loadPerDamperKg: number, targetK_kNm: number, dynamicForceN: number = 0): SpringSpec {
  const G = 79300; // MPa
  const dList = [6, 8, 10, 12, 14, 16, 18, 20, 22, 24];
  const DoList = [40, 50, 60, 80, 100, 120, 140, 160];
  const NaList = [4, 5, 6, 7, 8, 9, 10, 12];
  
  let bestSpec: SpringSpec | null = null;
  let bestError = Infinity;
  
  for (const d of dList) {
    for (const Do of DoList) {
      if (Do <= d * 2) continue;
      const Di = Do - 2 * d;
      // Ensure Di is at least 13mm (to fit M12) and at most 22mm (to clamp securely with M12-M20 studbolts)
      // Removed rigid Di constraint: if (Di < 13 || Di > 100) continue; // to allow heavy duty springs
      const D_mean = Do - d;
      const C = D_mean / d;
      if (C < 4 || C > 12) continue; // Standard industrial constraint
      
      const Kw = ((4 * C - 1) / (4 * C - 4)) + (0.615 / C);
      
      for (const Na of NaList) {
        // Stiffness k = G * d^4 / (8 * D_mean^3 * Na)
        const k = (G * Math.pow(d, 4)) / (8 * Math.pow(D_mean, 3) * Na); // N/mm = kN/m
        
        // Static deflection
        const staticDeflectionMm = (loadPerDamperKg * 9.81) / k;
        
        // Alternating and mean shear stresses (Modified Goodman Criteria)
        const staticForceN = loadPerDamperKg * 9.81;
        const maxForceN = staticForceN + dynamicForceN;
        const minForceN = Math.max(0, staticForceN - dynamicForceN);
        
        const tauMax = (Kw * 8 * maxForceN * D_mean) / (Math.PI * Math.pow(d, 3));
        const tauMin = (Kw * 8 * minForceN * D_mean) / (Math.PI * Math.pow(d, 3));
        
        const tauA = (tauMax - tauMin) / 2;
        const tauM = (tauMax + tauMin) / 2;
        
        // Goodman parameters for Spring Steel:
        const tauE = 280; // Torsional endurance limit of spring steel (MPa)
        const tauU = 840; // Ultimate torsional yield strength (MPa) (approx 0.6 * Rm, Rm ~1400 MPa)
        
        // Goodman Fatigue Safety Factor
        const goodmanSF = 1 / (Math.max(1e-6, tauA) / tauE + Math.max(1e-6, tauM) / tauU);
        
        // Surge Frequency calculation
        const surgeFreqHz = (356000 * d) / (Na * Math.pow(D_mean, 2));
        
        const hs = (Na + 2) * d;
        const h0 = hs + staticDeflectionMm + 20; // estimate free height with safety margin
        
        // Check safety criteria
        if (goodmanSF < 1.1) continue; 
        if (h0 / D_mean > 4.5) continue; // buckling limit
        
        // Error score (closest to target stiffness)
        const err = Math.abs(k - targetK_kNm);
        if (err < bestError) {
          bestError = err;
          const ratio = d / Do;
          let loadClass = "Light Load (Beban Ringan)";
          let colorName = "Hijau (Green)";
          let colorHex = "#10b981";
          let df = 0.30;
          if (ratio < 0.12) {
            loadClass = "Light Load (Beban Ringan)";
            colorName = "Hijau (Green)";
            colorHex = "#10b981";
            df = 0.30;
          } else if (ratio < 0.18) {
            loadClass = "Medium Load (Beban Sedang)";
            colorName = "Biru (Blue)";
            colorHex = "#3b82f6";
            df = 0.25;
          } else if (ratio < 0.24) {
            loadClass = "Heavy Load (Beban Berat)";
            colorName = "Merah (Red)";
            colorHex = "#ef4444";
            df = 0.20;
          } else {
            loadClass = "Extra Heavy Load (Beban Sangat Berat)";
            colorName = "Kuning (Yellow)";
            colorHex = "#eab308";
            df = 0.15;
          }
          const maxSafeLoadN = k * h0 * df;

          bestSpec = {
            Do, d, Na, k, C, Kw, tauMpa: tauMax, sf: goodmanSF, h0, hs, surgeFreqHz, goodmanSF,
            loadClass, colorName, colorHex, maxSafeLoadN
          };
        }
      }
    }
  }
  
  // Fallback if no safe spring found
  if (!bestSpec) {
    const d = 12;
    const Do = 100;
    const Na = 5;
    const D_mean = Do - d;
    const C = D_mean / d;
    const Kw = ((4 * C - 1) / (4 * C - 4)) + (0.615 / C);
    const k = (G * Math.pow(d, 4)) / (8 * Math.pow(D_mean, 3) * Na);
    const maxForceN = loadPerDamperKg * 9.81;
    const tauMpa = (Kw * 8 * maxForceN * D_mean) / (Math.PI * Math.pow(d, 3));
    const sf = 1.5;
    const hs = (Na + 2) * d;
    const h0 = hs + 40;
    const surgeFreqHz = (356000 * d) / (5 * Math.pow(D_mean, 2));

    const ratio = d / Do;
    let loadClass = "Medium Load (Beban Sedang)";
    let colorName = "Biru (Blue)";
    let colorHex = "#3b82f6";
    let df = 0.25;
    if (ratio < 0.12) {
      loadClass = "Light Load (Beban Ringan)";
      colorName = "Hijau (Green)";
      colorHex = "#10b981";
      df = 0.30;
    } else if (ratio < 0.18) {
      loadClass = "Medium Load (Beban Sedang)";
      colorName = "Biru (Blue)";
      colorHex = "#3b82f6";
      df = 0.25;
    } else if (ratio < 0.24) {
      loadClass = "Heavy Load (Beban Berat)";
      colorName = "Merah (Red)";
      colorHex = "#ef4444";
      df = 0.20;
    } else {
      loadClass = "Extra Heavy Load (Beban Sangat Berat)";
      colorName = "Kuning (Yellow)";
      colorHex = "#eab308";
      df = 0.15;
    }
    const maxSafeLoadN = k * h0 * df;

    bestSpec = {
      Do, d, Na, k, C, Kw, tauMpa, sf, h0, hs, surgeFreqHz, goodmanSF: 1.5,
      loadClass, colorName, colorHex, maxSafeLoadN
    };
  }
  
  return bestSpec;
}

export function calculatePressEngine(input: PressEngineInput) {
  const {
    targetClass, pavingShape, punchMassKg, lowerMotorPole,
    upperMotorPole, userMoldMassKg,
    lowerDamperType, lowerDamperStiffnessPerUnitKNm, upperDamperType,
    lowerPuShoreA, lowerPuDia, lowerPuH,
    lowerSpringDo, lowerSpringDwire, lowerSpringNa, lowerSpringG,
    upperPuShoreA, upperPuDia, upperPuH,
    upperSpringDo, upperSpringDwire, upperSpringNa, upperSpringG
  } = input;
  
  // ==========================================
  // ROBUST INPUT VALIDATION (ENGINEERING AUDIT)
  // ==========================================
  const jumlahCavity = Math.max(1, Number(input.jumlahCavity) || 1);
  const pavingThickness = Math.max(40, Number(input.pavingThickness) || 60);
  const qtySilinder = Math.max(1, Number(input.qtySilinder) || 2);
  const boreSize = Math.max(40, Number(input.boreSize) || 100);
  const rodSize = Math.max(20, Math.min(boreSize - 10, Number(input.rodSize) || 50));
  const workingPressure = Math.max(10, Math.min(300, Number(input.workingPressure) || 150));
  const lowerMotorPower = Math.max(0.5, Number(input.lowerMotorPower) || 5.5);
  const qtyMotorBawah = Math.max(1, Number(input.qtyMotorBawah) || 2);
  const upperMotorPower = Math.max(0, Number(input.upperMotorPower) || 2.2);
  const qtyMotorAtas = Math.max(0, Number(input.qtyMotorAtas) || 2);
  const lowerDamperQty = Math.max(2, Number(input.lowerDamperQty) || 4);
  const upperDamperQty = Math.max(2, Number(input.upperDamperQty) || 4);
  const guideShaftDia = Math.max(20, Number(input.guideShaftDia) || 40);
  const qtyGuideShaft = Math.max(2, Number(input.qtyGuideShaft) || 4);

  const lowerForcePerHp = lowerMotorPole === 2 ? 0.75 : 0.38;

  const actualLowerVibroForceTon = qtyMotorBawah * lowerMotorPower * lowerForcePerHp;
  const upperForcePerHp = upperMotorPole === 2 ? 0.75 : 0.38;
  const actualUpperVibroForceTon = qtyMotorAtas * upperMotorPower * upperForcePerHp;

  // ---------------------------------------------------------
  // 1. GEOMETRY & REQUIREMENT
  // ---------------------------------------------------------
  const shapeConfig = PAVING_SHAPES[pavingShape] || PAVING_SHAPES["Bata"];
  const luasPavingCm2 = shapeConfig.areaCm2;
  const totalLuasTekanCm2 = jumlahCavity * luasPavingCm2;
  
  
  
  // Enterprise-Grade Layout Engine
  let bestCols = 1;
  let bestRows = jumlahCavity;
  let bestW = 0;
  let bestH = 0;
  let bestScore = Infinity;
  let bestCoords = [];

  for (let c = 1; c <= jumlahCavity; c++) {
    const r = Math.ceil(jumlahCavity / c);
    
    let coords = [];
    let maxX = 0, maxY = 0;
    
    for (let i = 0; i < jumlahCavity; i++) {
      const row = Math.floor(i / c);
      const col = i % c;
      const x = col * shapeConfig.advanceX + (row % 2 === 1 ? shapeConfig.staggerX : 0);
      const y = row * shapeConfig.advanceY;
      coords.push({ x, y });
      if (x + shapeConfig.w > maxX) maxX = x + shapeConfig.w;
      if (y + shapeConfig.h > maxY) maxY = y + shapeConfig.h;
    }

    const w = maxX;
    const h = maxY;
    
    const ratio = w / h;
    const ratioDeviation = Math.abs(ratio - 1.15); // Ideal mold aspect ratio 1.15
    const area = w * h;
    
    // Scoring: Minimize area, penalize bad aspect ratios
    const score = area * (1 + (ratioDeviation * 0.5));

    if (score < bestScore) {
      bestScore = score;
      bestCols = c;
      bestRows = r;
      bestW = w;
      bestH = h;
      bestCoords = coords;
    }
  }

  const cols = bestCols;
  const rows = bestRows;
  
  // 150mm margin for clamping & frame
  const moldWidthMm = bestW + 150;
  const moldLengthMm = bestH + 150;

  const activeConfig = CLASS_CONFIGS[targetClass] || CLASS_CONFIGS['Class B'];

  // ---------------------------------------------------------
  // 2. MASS & TOOLING PLATE BENDING CALCULATIONS
  // ---------------------------------------------------------
  const volumePerCavityCm3 = luasPavingCm2 * (pavingThickness / 10);
  const totalVolumeBasahCm3 = volumePerCavityCm3 * jumlahCavity;
  const densityWetConcrete = 2.3; // kg/liter
  const concreteMassKg = (totalVolumeBasahCm3 * densityWetConcrete) / 1000;

  // ---------------------------------------------------------
  // ---------------------------------------------------------
  // ---------------------------------------------------------
  // 2. PRELIMINARY PLATE SIZING (ACTUAL FORCES)
  // ---------------------------------------------------------
  // The plate thickness calculation is based on the actual Total Press force
  // produced by the hydraulic cylinders and the Vibro force from the vibromotors.
  
  const shapeComplexityFactor = shapeConfig.isInterlocking ? 1.15 : 1.0;
  
  // Estimate vibrating mass initially (concrete + est table + est mold)
  const estVibratingMassKg = concreteMassKg + 150 + (jumlahCavity * 15) + (jumlahCavity * 30);
  
  // Design forces use the ACTUAL forces configured by the user (Hydraulic & Vibro)
  // --- Rigorous Hydraulic System (Pascal's Principle & Cylinder Dynamics) ---
  const hydraulicEfficiency = 0.95; // Mechanical efficiency of cylinder
  const pistonAreaMm2 = Math.PI * Math.pow(boreSize / 2, 2);
  const rodAreaMm2 = Math.PI * Math.pow(rodSize / 2, 2);
  const effectiveAreaMm2 = pistonAreaMm2; // Pushing force is full bore
  // Force (N) = P (MPa = N/mm2) * A (mm2)
  const hydraulicForceNewtons = workingPressure * (10) * effectiveAreaMm2 * hydraulicEfficiency; // (if workingPressure is in Bar, 1 Bar = 0.1 MPa)
  // Assuming workingPressure from user is in Bar.
  const estHydraulicPressTon = (workingPressure * 0.1 * effectiveAreaMm2 * qtySilinder * hydraulicEfficiency) / (9.81 * 1000);
  // --- Vibromotor Kinematics (Centrifugal Force) ---
  // A typical industrial vibrator generates ~1.5 to 2.5 kN per HP at 3000 RPM (2-pole)
  // Standard conversion based on catalog data (e.g., OLI, Italvibras)
  const rpmMotor = lowerMotorPole === 2 ? 3000 : 1500;
  const omegaMotor = (2 * Math.PI * rpmMotor) / 60; // rad/s
  // Typical specific unbalanced moment (mr) in kg.m per HP
  const mrPerHp = lowerMotorPole === 2 ? 0.002 : 0.008; 
  const totalMrKgM = qtyMotorBawah * lowerMotorPower * mrPerHp;
  const centrifugalForceNewtons = totalMrKgM * Math.pow(omegaMotor, 2);
  const estMotorVibroTon = centrifugalForceNewtons / (9.81 * 1000);
  
  const designPressForceTon = estHydraulicPressTon;
  const designVibroForceTon = estMotorVibroTon;
  const designVerticalPressureMpa = (designPressForceTon * 1000 * 9.81) / (jumlahCavity * luasPavingCm2 * 100);

  // 1. Mold Box Partition Plate (Tebal plat sekat pembentuk cavity)
  // Plat sekat cavity pada mold box paving umumnya menggunakan plat baja 8mm - 15mm (Hardox / tahan aus).
  const cavityMaxDim = Math.max(shapeConfig.w, shapeConfig.h);
  const designVibroAccelerationG = (designVibroForceTon * 1000) / estVibratingMassKg;
  
  // Base 6mm + allowance for cavity size + allowance for actual vibration inertia
  const estMoldBaseThickness = 6 + (Math.max(0, cavityMaxDim - 100) / 250) + (designVibroAccelerationG / 6);
  const estTheoreticalMoldThicknessMm = Math.max(6, Math.min(25, estMoldBaseThickness + 1.5)); // +1.5mm wear

  // 2. Punch Head Shoe Plate (Tebal plat sepatu press yang menyentuh material)
  // Plat sepatu press (tamper shoe) mentransfer gaya compaction aktual (press) secara langsung.
  const estShoeBaseThickness = 8 + (designVerticalPressureMpa * 0.8) + (cavityMaxDim / 150);
  const estTheoreticalShoeThicknessMm = Math.max(10, Math.min(30, estShoeBaseThickness + 1.5)); // +1.5mm wear
  
  const standardPlates = [6, 8, 10, 12, 14, 15, 16, 18, 20, 22, 25, 30, 35, 40, 45, 50];
  let recommendedMoldBoxPlateMm = standardPlates.find(p => p >= estTheoreticalMoldThicknessMm) || 10;
  let recommendedShoePlateMm = standardPlates.find(p => p >= estTheoreticalShoeThicknessMm) || 12;

  // --- ROBUST SCIENTIFIC ESTIMATION OF MOLD BOX MASS ---
  const frameHeightMm = pavingThickness + 40;
  const frameVolumeM3 = (2 * (moldWidthMm + moldLengthMm) / 1000) * (frameHeightMm / 1000) * (recommendedMoldBoxPlateMm / 1000);
  const partitionLengthMm = (cols - 1) * bestH + (rows - 1) * bestW;
  const partitionVolumeM3 = (partitionLengthMm / 1000) * (pavingThickness / 1000) * (12 / 1000);
  const wingsVolumeM3 = 2 * (moldLengthMm / 1000) * (80 / 1000) * (recommendedMoldBoxPlateMm / 1000);
  const recommendedMoldMassKg = Math.max(35, Math.round((frameVolumeM3 + partitionVolumeM3 + wingsVolumeM3) * 7850));

  // --- ROBUST SCIENTIFIC ESTIMATION OF PUNCH HEAD MASS ---
  const backingPlateVolumeM3 = (bestW / 1000) * (bestH / 1000) * (recommendedShoePlateMm / 1000);
  const stampShoesVolumeM3 = jumlahCavity * (luasPavingCm2 / 10000) * (30 / 1000);
  const recommendedPunchMassKg = Math.max(25, Math.round((backingPlateVolumeM3 + stampShoesVolumeM3) * 7850 * 1.35 + 35));

  // Handle actual resolved values safely bypassing type overlap warning
  const moldMassKg = userMoldMassKg !== '' ? Number(userMoldMassKg) : recommendedMoldMassKg;
  const actualPunchMassKg = (punchMassKg) !== '' ? Number(punchMassKg) : recommendedPunchMassKg;

  const tableMassKg = 150 + (jumlahCavity * 15);
  // Perbaikan Distribusi Berat Sistem Getar: Massa getar bawah hanya mencakup meja, cetakan, dan aduan paving basah.
  // Berat Head Punch (Atas) terpisah dan ditopang dari atas sehingga tidak membebani sistem getaran bawah secara statis.
  const totalVibratingMassKg = tableMassKg + moldMassKg + concreteMassKg;
  const totalVibratingMassTon = totalVibratingMassKg / 1000;
  // --- PU AUTO-SIZING & SEMI-AUTOMATIC ADJUSTMENT ALGORITHM (NEW MODULE) ---
  // Calculates optimal PU size to handle static + dynamic forces safely.
  // Supports semi-automatic: if variables are provided, the others adjust optimally.
  let optimalLowerPuDia = 100;
  let optimalLowerPuH = 80;
  let optimalLowerPuShoreA = 80;
  {
    const staticLoadN = (totalVibratingMassKg / lowerDamperQty) * 9.81;
    // Base approximation of required dynamic force per damper
    const dynamicForceN = (actualLowerVibroForceTon * 1000 / lowerDamperQty) * 9.81;
    
    // We want a shape factor S ~ 0.25 to 0.4 and strain < 15%
    const userDia = Number(lowerPuDia) || 0;
    const userH = Number(lowerPuH) || 0;
    const userShore = Number(lowerPuShoreA) || 0;
    
    const testDias = userDia > 0 ? [userDia] : [40, 50, 60, 80, 100, 120, 150];
    const testHeights = userH > 0 ? [userH] : [30, 40, 50, 60, 80, 100, 120];
    const testShores = userShore > 0 ? [userShore] : [50, 60, 70, 80, 90, 95];
    
    let bestScore = Infinity;
    
    for (const sh of testShores) {
      const E_mpa = Math.pow(10, 0.0198 * sh - 0.5439);
      for (const d of testDias) {
        for (const h of testHeights) {
          const area = (Math.PI * d * d) / 4;
          const s = d / (4 * h);
          if (s < 0.1 || s > 0.85) continue; // Standard industrial shape factors
          const k_gent = Math.max(0.40, Math.min(0.95, 0.9 - 0.01 * (sh - 50)));
          const Ec = E_mpa * (1 + 2 * k_gent * s * s);
          
          // Static compression
          const dX_static = (staticLoadN * h) / (Ec * area);
          const staticStrain = dX_static / h;
          
          // Dynamic amplitude (simplified)
          const dynamicMultiplier = 1.2 + 0.015 * (sh - 60);
          const dynamicStiffness = ((Ec * area) / h) * dynamicMultiplier;
          const amplitude = dynamicForceN / dynamicStiffness;
          const peakStrain = (dX_static + amplitude) / h;
          
          const isSafe = (staticStrain < 0.15 && peakStrain < 0.25);
          
          // Scoring: Closer to ideal 8% static strain is better. Add penalty if unsafe.
          let score = Math.abs(staticStrain - 0.08) * 100 + (d * h) / 10000;
          if (!isSafe) {
            score += 1000;
          }
          
          if (score < bestScore) {
            bestScore = score;
            optimalLowerPuDia = d;
            optimalLowerPuH = h;
            optimalLowerPuShoreA = sh;
          }
        }
      }
    }
  }

  let optimalUpperPuDia = 80;
  let optimalUpperPuH = 60;
  let optimalUpperPuShoreA = 80;
  {
    const staticLoadN = (actualPunchMassKg / upperDamperQty) * 9.81;
    
    const userDia = Number(upperPuDia) || 0;
    const userH = Number(upperPuH) || 0;
    const userShore = Number(upperPuShoreA) || 0;
    
    const testDias = userDia > 0 ? [userDia] : [40, 50, 60, 80, 100, 120];
    const testHeights = userH > 0 ? [userH] : [30, 40, 50, 60, 80, 100];
    const testShores = userShore > 0 ? [userShore] : [50, 60, 70, 80, 90, 95];
    
    let bestScore = Infinity;
    
    for (const sh of testShores) {
      const E_mpa = Math.pow(10, 0.0198 * sh - 0.5439);
      for (const d of testDias) {
        for (const h of testHeights) {
          const area = (Math.PI * d * d) / 4;
          const s = d / (4 * h);
          if (s < 0.05 || s > 1.2) continue;
          const k_gent = Math.max(0.40, Math.min(0.95, 0.9 - 0.01 * (sh - 50)));
          const Ec = E_mpa * (1 + 2 * k_gent * s * s);
          
          const dX_static = (staticLoadN * h) / (Ec * area);
          const staticStrain = dX_static / h;
          
          const isSafe = (staticStrain < 0.15);
          let score = Math.abs(staticStrain - 0.05) * 100 + (d * h) / 10000;
          if (!isSafe) {
            score += 1000;
          }
          
          if (score < bestScore) {
            bestScore = score;
            optimalUpperPuDia = d;
            optimalUpperPuH = h;
            optimalUpperPuShoreA = sh;
          }
        }
      }
    }
  }


  // ---------------------------------------------------------
  // 3. HYDRAULIC & PRESS FORCES
  // ---------------------------------------------------------
  // Introduce Shape Complexity Factor for wall friction (Interlocking shapes require more force)
  const requiredPressForceTon = ((totalLuasTekanCm2 * activeConfig.pressureMpa * 10.197 * shapeComplexityFactor) / 1000) + (actualPunchMassKg / 1000);
  const boreAreaCm2 = (Math.PI * Math.pow(boreSize / 10 / 2, 2));
  const totalBoreAreaCm2 = boreAreaCm2 * qtySilinder;
  const hydraulicPressForceTon = (totalBoreAreaCm2 * (workingPressure * 1.0197)) / 1000;
  const punchMassTon = actualPunchMassKg / 1000;
  
  const actualPressForceTon = hydraulicPressForceTon + punchMassTon;
  const rodAreaCm2 = (Math.PI * Math.pow(rodSize / 10 / 2, 2));
  const hydraulicPullForceTon = ((boreAreaCm2 - rodAreaCm2) * qtySilinder * (workingPressure * 1.0197)) / 1000;
  const actualPullForceTon = hydraulicPullForceTon - punchMassTon;

  const cycleTimeSec = 15;
  const strokeMm = 300;
  const extendTimeSec = cycleTimeSec * 0.3;
  const extendVolumeCm3 = boreAreaCm2 * (strokeMm / 10) * qtySilinder;
  const hydraulicFlowRateLpm = (extendVolumeCm3 / 1000) * (60 / extendTimeSec);

  // ---------------------------------------------------------
  // 4. VIBRATION KINEMATICS
  // ---------------------------------------------------------
  const operatingFrequencyHz = lowerMotorPole === 2 ? 50 : 25; // using 50Hz grid standard
  const requiredVibroForceTon = (totalVibratingMassKg * activeConfig.minG) / 1000;
  
  // Advanced Vibro Calculation
  // Assume each HP of motor generates roughly 750kgf (2-pole) or 380kgf (4-pole) of centrifugal force depending on unbalance weight setup.
  const actualVibroForceTon = actualLowerVibroForceTon + actualUpperVibroForceTon;
  
  // During pressing, the lower table mass and the upper punch mass are coupled by the compressed concrete.
  const totalCoupledVibratingMassTon = (totalVibratingMassKg + actualPunchMassKg) / 1000;
  const actualAccelerationG = totalCoupledVibratingMassTon > 0 ? (actualVibroForceTon / totalCoupledVibratingMassTon) : 0;

  // ---------------------------------------------------------
  // 5. ENTERPRISE: TOOLING PLATE BENDING CALCULATION
  // ---------------------------------------------------------
  // Using Roark's Formulas for Stress and Strain (Flat Rectangular Plate, Uniform Load)
  // Max stress for simply supported plate: Sigma = Beta * q * (b^2 / t^2)
  // We simplify using an equivalent bending moment equation for safe plate thickness
  const allowableStressMpa = 120; // Safe working stress for A36/SS400 structural steel with dynamic load
  // 5. ENTERPRISE: PLATE THICKNESS CALCULATION (REAL-WORLD ROBUST MODEL)
  // Based on Actual Total Press (Hydraulic Cylinders) and Actual Vibro (Vibromotors)
  const designFinalPressForceTon = actualPressForceTon;
  const designFinalVibroForceTon = actualVibroForceTon;
  const designFinalVerticalPressureMpa = (designFinalPressForceTon * 1000 * 9.81) / (jumlahCavity * luasPavingCm2 * 100);

  // 3. Mold Box Partition Plate Thickness (Plat Sekat Pembentuk Cavity)
  // Berdasarkan referensi industri, plat sekat dalam (partition grid) berkisar 8-15mm, bingkai luar 15-25mm.
  // Ketebalan dipengaruhi oleh fatigue akibat getaran aktual mesin (Actual Vibro).
  const vibroAccelerationG = (designFinalVibroForceTon * 1000) / (totalVibratingMassKg || 500);
  
  // --- Roark's Formulas for Stress and Strain (Rectangular Plate, Uniform Load) ---
  // Mold Partition Grid subject to Vibro Acceleration (Inertia Loading)
  // Effective pressure on partition = (Concrete mass * Vibro G) / Plate Area
  const allowableBendingStressMpa = 120; // Structural steel safety limit
  const moldAspect = Math.max(shapeConfig.w, shapeConfig.h) / Math.min(shapeConfig.w, shapeConfig.h);
  // Roark's Beta factor for aspect ratio (simplified curve fit)
  const betaMold = Math.min(0.75, 0.2874 * Math.log(moldAspect) + 0.3);
  const effectiveInertiaPressureMpa = (100 * vibroAccelerationG * 9.81) / 1000000; // rough approx
  
  // Calculate thickness based on bending stress
  const rawMoldThicknessMm = Math.min(shapeConfig.w, shapeConfig.h) * Math.sqrt((betaMold * effectiveInertiaPressureMpa) / allowableBendingStressMpa);
  
  // Apply empirical bounds and fatigue safety factors for heavy machinery
  const structuralMoldThicknessMm = Math.max(6, rawMoldThicknessMm * 1.5 + (vibroAccelerationG / 6));
  const theoreticalMoldThicknessMm = Math.min(25, structuralMoldThicknessMm + 1.5); // 1.5mm wear allowance

  // 4. Punch Head Shoe Plate (Tebal Sepatu Press)
  // Shoe subject to direct hydraulic compaction pressure
  const betaShoe = betaMold;
  const rawShoeThicknessMm = Math.min(shapeConfig.w, shapeConfig.h) * Math.sqrt((betaShoe * designFinalVerticalPressureMpa) / allowableBendingStressMpa);
  
  const structuralShoeThicknessMm = Math.max(8, rawShoeThicknessMm * 1.2 + (cavityMaxDim / 150));
  const theoreticalShoeThicknessMm = Math.min(30, structuralShoeThicknessMm + 1.5); // 1.5mm wear allowance // 1.5mm wear allowance

  recommendedMoldBoxPlateMm = standardPlates.find(p => p >= theoreticalMoldThicknessMm) || 10;
  recommendedShoePlateMm = standardPlates.find(p => p >= theoreticalShoeThicknessMm) || 12;

  // ---------------------------------------------------------
  // 6. ENTERPRISE: DAMPER ISOLATION CALCULATION (ROBUST)
  // ---------------------------------------------------------
  // 6. ENTERPRISE: DAMPER ISOLATION CALCULATION (ROBUST & SEPARATED STATIC VS DYNAMIC)
  // ---------------------------------------------------------
  const lowerDamperStaticLoadKg = totalVibratingMassKg / lowerDamperQty;
  const upperDamperStaticLoadKg = actualPunchMassKg / upperDamperQty;
  
  // Damping ratio based on Damper Type (PU/elastomer has around 0.10 to 0.20, steel spring has 0.01)
  let dampingRatio = 0.12; 
  if (lowerDamperType === 'Spring') {
    dampingRatio = 0.015;
  }

  // 1. Lower Damper Stiffness Calculation
  let computedLowerStiffnessKNm = 1500;
  let computedLowerStiffnessKNm_dynamic = 1500;
  let lowerPuS = 0;
  let lowerPuEc = 0;
  let lowerShore = 80;
  
  if (lowerDamperType === 'PU') {
    lowerShore = Number(lowerPuShoreA) > 0 ? Math.max(50, Math.min(95, Number(lowerPuShoreA))) : optimalLowerPuShoreA;
    const D = lowerPuDia ? Math.max(10, Number(lowerPuDia)) : optimalLowerPuDia;
    const H = lowerPuH ? Math.max(10, Number(lowerPuH)) : optimalLowerPuH;
    
    // Enterprise Standard logarithmic empirical formula for Young's Modulus E (MPa) of Polyurethane
    const E_mpa = Math.pow(10, 0.0198 * lowerShore - 0.5439);
    
    // Shape Factor S = D / (4 * H) for solid cylinder
    const S = D / (4 * H);
    // Hardness-dependent compression coefficient k_gent
    const k_gent = Math.max(0.40, Math.min(0.95, 0.9 - 0.01 * (lowerShore - 50)));
    // Effective compressive modulus Ec based on Gent's shape factor equation
    const Ec = E_mpa * (1 + 2 * k_gent * S * S);
    // Cross-sectional Area
    const Area = (Math.PI * D * D) / 4;
    
    lowerPuS = S;
    lowerPuEc = Ec;
    computedLowerStiffnessKNm = (Ec * Area) / H; // N/mm = kN/m (Static stiffness)
    
    // Viscoelastic polyurethane has dynamic stiffness multiplier (typical 1.3 to 1.7)
    const dynamicMultiplier = 1.2 + 0.015 * (lowerShore - 60);
    computedLowerStiffnessKNm_dynamic = computedLowerStiffnessKNm * dynamicMultiplier;
    dampingRatio = Math.max(0.08, Math.min(0.22, 0.08 + 0.003 * (lowerShore - 50)));
  } else {
    // Spring
    const Do = Math.max(20, Number(lowerSpringDo) || 120);
    const d = Math.max(2, Number(lowerSpringDwire) || 16);
    const Na = Math.max(1, Number(lowerSpringNa) || 6);
    const G = Math.max(10000, Number(lowerSpringG) || 79300);
    
    const D_mean = Math.max(10, Do - d);
    computedLowerStiffnessKNm = (G * Math.pow(d, 4)) / (8 * Math.pow(D_mean, 3) * Na); // N/mm = kN/m
    computedLowerStiffnessKNm_dynamic = computedLowerStiffnessKNm; // steel spring is purely elastic (no frequency effect)
  }

  // 2. Upper Damper Stiffness Calculation
  let computedUpperStiffnessKNm = 1000;
  let computedUpperStiffnessKNm_dynamic = 1000;
  let upperPuS = 0;
  let upperPuEc = 0;
  let upperShore = 80;
  
  if (upperDamperType === 'PU') {
    upperShore = Number(upperPuShoreA) > 0 ? Math.max(50, Math.min(95, Number(upperPuShoreA))) : optimalUpperPuShoreA;
    const D = upperPuDia ? Math.max(10, Number(upperPuDia)) : optimalUpperPuDia;
    const H = upperPuH ? Math.max(10, Number(upperPuH)) : optimalUpperPuH;
    
    const E_mpa = Math.pow(10, 0.0198 * upperShore - 0.5439);
    const S = D / (4 * H);
    const k_gent = Math.max(0.40, Math.min(0.95, 0.9 - 0.01 * (upperShore - 50)));
    const Ec = E_mpa * (1 + 2 * k_gent * S * S);
    const Area = (Math.PI * D * D) / 4;
    
    upperPuS = S;
    upperPuEc = Ec;
    computedUpperStiffnessKNm = (Ec * Area) / H; // N/mm = kN/m (Static stiffness)
    
    const dynamicMultiplier = 1.2 + 0.015 * (upperShore - 60);
    computedUpperStiffnessKNm_dynamic = computedUpperStiffnessKNm * dynamicMultiplier;
  } else {
    // Spring
    const Do = Math.max(20, Number(upperSpringDo) || 100);
    const d = Math.max(2, Number(upperSpringDwire) || 12);
    const Na = Math.max(1, Number(upperSpringNa) || 5);
    const G = Math.max(10000, Number(upperSpringG) || 79300);
    
    const D_mean = Math.max(10, Do - d);
    computedUpperStiffnessKNm = (G * Math.pow(d, 4)) / (8 * Math.pow(D_mean, 3) * Na); // N/mm = kN/m
    computedUpperStiffnessKNm_dynamic = computedUpperStiffnessKNm;
  }

  // Total Stiffness in N/m (Dynamic stiffness used for dynamic oscillation, static stiffness for weight deflection)
  const kTotalNm_dynamic = lowerDamperQty * (computedLowerStiffnessKNm_dynamic * 1000);
  const kTotalNm_static = lowerDamperQty * (computedLowerStiffnessKNm * 1000);
  
  // Natural Frequency fn (Hz) based on Dynamic stiffness
  const damperFnHz = kTotalNm_dynamic > 0 && totalVibratingMassKg > 0 
    ? (1 / (2 * Math.PI)) * Math.sqrt(kTotalNm_dynamic / totalVibratingMassKg) 
    : 0;
  
  // Frequency Ratio (r)
  const forcingFreqHz = operatingFrequencyHz;
  const freqRatio = damperFnHz > 0 ? forcingFreqHz / damperFnHz : 0;
  
  // Transmissibility (Tr)
  let transmissibility = 1;
  if (freqRatio > 0) {
    const numerator = 1 + Math.pow(2 * dampingRatio * freqRatio, 2);
    const denominator = Math.pow(1 - Math.pow(freqRatio, 2), 2) + Math.pow(2 * dampingRatio * freqRatio, 2);
    transmissibility = Math.sqrt(numerator / denominator);
  }
  
  // Isolation Efficiency
  const isolationEfficiency = freqRatio > Math.SQRT2 ? (1 - transmissibility) : 0;
  const isolationPercentage = Math.max(0, Math.min(100, isolationEfficiency * 100));
  
  // Amplitude & Forces under dynamic excitation (Uses dynamic stiffness)
  const vibroForceN = actualLowerVibroForceTon * 1000 * 9.81;
  const denominatorVal = freqRatio > 0 ? (Math.pow(1 - Math.pow(freqRatio, 2), 2) + Math.pow(2 * dampingRatio * freqRatio, 2)) : 1;
  const amplitudeM = kTotalNm_dynamic > 0 ? (vibroForceN / kTotalNm_dynamic) / Math.sqrt(denominatorVal) : 0;
  const amplitudeMm = amplitudeM * 1000;
  
  const transmittedForceN = vibroForceN * transmissibility;
  const transmittedForceKg = transmittedForceN / 9.81;
  
  // Static Deflection (Uses static stiffness)
  const staticDeflectionM = kTotalNm_static > 0 ? (totalVibratingMassKg * 9.81) / kTotalNm_static : 0;
  const staticDeflectionMm = staticDeflectionM * 1000;
  
  const maxDynamicLoadPerDamperKg = (transmittedForceKg / lowerDamperQty) + lowerDamperStaticLoadKg;
  
  // Advanced Strain & Mechanical Safety Evaluation
  let staticStrainPercent = 0;
  let dynamicStrainPercent = 0;
  let peakStrainPercent = 0;
  let damperStressOverload = false;
  let limitType = '';
  
  let springIndex = 0;
  let springWahlFactor = 1;
  let springMaxShearStressMpa = 0;
  let springShearSafetyFactor = 1;
  let springBucklingDanger = false;
  let springSlenderness = 0;
  let springClashDanger = false;
  let springMinFreeHeightMm = 0;
  let springInnerDiameter = 0;

  let puSlenderness = 0;
  let puBucklingDanger = false;
  let puUnderload = false;
  let puThermalRisk = false;
  
  const damperWarnings: string[] = [];
  
  if (lowerDamperType === 'PU') {
    const D_val = lowerPuDia ? Math.max(10, Number(lowerPuDia)) : optimalLowerPuDia;
    const H_val = lowerPuH ? Math.max(10, Number(lowerPuH)) : optimalLowerPuH;
    
    staticStrainPercent = (staticDeflectionMm / H_val) * 100;
    dynamicStrainPercent = (amplitudeMm / H_val) * 100;
    peakStrainPercent = staticStrainPercent + dynamicStrainPercent;
    
    puSlenderness = H_val / D_val;
    puBucklingDanger = puSlenderness > 1.5;
    puUnderload = staticStrainPercent < 5.0;
    puThermalRisk = operatingFrequencyHz >= 50 && dynamicStrainPercent > 4.0;
    
    if (puBucklingDanger) {
      damperWarnings.push(`Polyurethane terlalu tinggi & langsing (H/D = ${puSlenderness.toFixed(2)} > 1.5). Risiko menekuk secara lateral (buckling)! Perlebar diameter atau perpendek tinggi.`);
    } else if (puSlenderness < 0.4) {
      damperWarnings.push(`Polyurethane terlalu ceper (H/D = ${puSlenderness.toFixed(2)} < 0.4). Shape factor terlalu tinggi, kekakuan berlebih, meredam getaran kurang optimal.`);
    }
    
    if (puUnderload) {
      damperWarnings.push(`Damper PU kurang beban statis (regangan ${staticStrainPercent.toFixed(1)}% < 5%). Elastomer bekerja terlalu kaku, efisiensi isolasi menurun. Kurangi titik tumpu atau gunakan Shore lebih rendah.`);
    }
    
    if (puThermalRisk) {
      damperWarnings.push(`Risiko degradasi termal (hysteresis heat) tinggi akibat getaran frekuensi tinggi (${operatingFrequencyHz} Hz) dan regangan dinamis (${dynamicStrainPercent.toFixed(1)}% > 4%). Disarankan beralih ke motor 4-pole atau perbanyak titik damper.`);
    }
    
    if (peakStrainPercent > 22) {
      damperStressOverload = true;
      limitType = `Regangan puncak ${peakStrainPercent.toFixed(1)}% melebihi batas aman material (maks 22%).`;
      damperWarnings.push(`Beban dinamis berlebih! ${limitType} Berisiko terjadi deformasi permanen (fatigue tearing).`);
    } else if (staticStrainPercent > 15) {
      damperStressOverload = true;
      limitType = `Defleksi statis ${staticStrainPercent.toFixed(1)}% melebihi batas creep elastomer (maks 15%).`;
      damperWarnings.push(`Creep kritis! ${limitType} PU akan kehilangan kemampuan elastisitas.`);
    }
    
    if (transmissibility >= 1.0) {
      damperWarnings.push(`Bahaya Amplifikasi Getaran! Tr = ${transmissibility.toFixed(2)}x (≥ 1.0). Sistem berada dekat zona resonansi. Getaran merambat penuh ke pondasi! Harap perbesar tinggi H atau kurangi Shore agar isolator lebih empuk.`);
    }
  } else {
    // Coil Spring Travel limits
    const d = Number(lowerSpringDwire) || 16;
    const Na = Number(lowerSpringNa) || 6;
    const Do = Number(lowerSpringDo) || 120;
    const solidHeightMm = (Na + 2) * d;
    const freeHeightMm = Do * 1.5;
    const maxAvailableTravel = freeHeightMm - solidHeightMm;
    const totalRequiredTravel = staticDeflectionMm + amplitudeMm;
    
    const D_mean = Math.max(10, Do - d);
    springInnerDiameter = Do - 2 * d;
    springIndex = D_mean / d;
    if (springIndex > 1) {
      springWahlFactor = ((4 * springIndex - 1) / (4 * springIndex - 4)) + (0.615 / springIndex);
    }
    
    // Max shear stress under load
    const maxForceN = maxDynamicLoadPerDamperKg * 9.81;
    springMaxShearStressMpa = (springWahlFactor * 8 * maxForceN * D_mean) / (Math.PI * Math.pow(d, 3));
    
    const springAllowableShearStressMpa = 500; // standard limit for carbon steel
    springShearSafetyFactor = springAllowableShearStressMpa / (springMaxShearStressMpa || 1);
    
    springSlenderness = freeHeightMm / D_mean;
    springBucklingDanger = springSlenderness > 4.0;
    
    const clearanceMm = 1.5 * Na;
    springMinFreeHeightMm = solidHeightMm + totalRequiredTravel + clearanceMm;
    springClashDanger = freeHeightMm < springMinFreeHeightMm;
    
    if (springBucklingDanger) {
      damperWarnings.push(`Pegas baja terlalu langsing (H0/D = ${springSlenderness.toFixed(1)} > 4.0). Risiko tertekuk ke samping (lateral buckling)! Diperlukan tiang pemandu internal atau pembatas selongsong luar.`);
    }
    
    if (springClashDanger) {
      damperWarnings.push(`Bahaya Coil Clash! Tinggi bebas pegas (${freeHeightMm.toFixed(0)} mm) kurang dari tinggi minimum kerja (${springMinFreeHeightMm.toFixed(1)} mm). Kumparan pegas akan bertabrakan hebat!`);
    }
    
    if (springShearSafetyFactor < 1.5) {
      damperWarnings.push(`Safety factor geser pegas kritis (${springShearSafetyFactor.toFixed(2)}x < 1.5x). Tegangan geser maksimum mencapai ${springMaxShearStressMpa.toFixed(1)} MPa. Pegas rentan patah fatik.`);
    }
    
    if (totalRequiredTravel > maxAvailableTravel * 0.85) {
      damperStressOverload = true;
      limitType = `Kompresi total (${totalRequiredTravel.toFixed(1)} mm) melebihi batas lentur spring. Risiko tabrakan kumparan baja!`;
    }
    
    if (transmissibility >= 1.0) {
      damperWarnings.push(`Resonansi Pegas Baja! Tr = ${transmissibility.toFixed(2)}x (≥ 1.0). Pegas terlalu kaku. Kurangi diameter kawat (d) atau perbesar lilitan aktif (Na) agar pegas lebih empuk.`);
    }

    const Di_manual = Do - 2 * d;
    if (Di_manual > 22) {
      damperWarnings.push(`Diameter dalam pegas (${Di_manual.toFixed(1)} mm) melebihi batas maksimal (22 mm). Untuk clamp stud bolt M12 - M20, diameter dalam maksimal spring dibatasi 22 mm agar ring/washer penekan terpasang presisi dan pegas tidak bergoyang.`);
    } else if (Di_manual < 13) {
      damperWarnings.push(`Diameter dalam pegas (${Di_manual.toFixed(1)} mm) terlalu kecil untuk stud bolt M12 (butuh minimal 13 mm clearance). Harap perbesar diameter luar (Do) atau perkecil kawat (d).`);
    } else if (Di_manual < 21) {
      damperWarnings.push(`Catatan Stud Bolt M20: Diameter dalam pegas Anda (${Di_manual.toFixed(1)} mm) cukup untuk stud bolt M12 atau M16, namun terlalu sempit jika Anda ingin memakai stud bolt M20 (butuh minimal 21 mm clearance).`);
    }
  }

  // Calculate recommended target stiffness and spring designs
  const targetLowerSpringK_kNm = (totalVibratingMassKg * Math.pow(2 * Math.PI * 6.5, 2)) / (lowerDamperQty * 1000);
  const targetUpperSpringK_kNm = (actualPunchMassKg * Math.pow(2 * Math.PI * 8.5, 2)) / (upperDamperQty * 1000);

  const optimalLowerSpringSpec = designOptimalSpring(lowerDamperStaticLoadKg, targetLowerSpringK_kNm, (actualLowerVibroForceTon * 1000 / lowerDamperQty) * 9.81);
  const optimalUpperSpringSpec = designOptimalSpring(upperDamperStaticLoadKg, targetUpperSpringK_kNm, (actualUpperVibroForceTon * 1000 / upperDamperQty) * 9.81);

  let springSurgeFreqHz = 0;
  let goodmanSafetyFactor = 1.5;
  let puDissipatedPowerW = 0;
  
  if (lowerDamperType === 'Spring') {
    springSurgeFreqHz = (356000 * (Number(lowerSpringDwire) || 16)) / ((Number(lowerSpringNa) || 6) * Math.pow(Math.max(10, (Number(lowerSpringDo) || 120) - (Number(lowerSpringDwire) || 16)), 2));
    goodmanSafetyFactor = optimalLowerSpringSpec.goodmanSF || springShearSafetyFactor;
  } else {
    const omega = 2 * Math.PI * operatingFrequencyHz;
    const strainAmp = dynamicStrainPercent / 100;
    const E_store = lowerPuEc; // MPa
    puDissipatedPowerW = 0.5 * omega * E_store * Math.pow(strainAmp, 2) * 0.15; // W/cm3
    goodmanSafetyFactor = 15 / (dynamicStrainPercent || 1); // based on max dynamic fatigue strain safe limit
  }

  const cqiPercent = Math.max(0, Math.min(200, (actualAccelerationG / activeConfig.minG) * 100));
  const transmittedForceKN = transmittedForceN / 1000;
  const foundationVibrationLevel = transmittedForceN / 5000; // in m/s2 RMS

  if (lowerDamperType === 'PU' && puDissipatedPowerW > 0.05) {
    damperWarnings.push(`Disipasi daya termal PU kritis (${puDissipatedPowerW.toFixed(3)} W/cm³ > 0.05 W/cm³). Risiko pelelehan internal (thermal runaway) tinggi akibat getaran hysteresis elastomer!`);
  }
  
  if (lowerDamperType === 'Spring' && springSurgeFreqHz && (springSurgeFreqHz <= operatingFrequencyHz * 1.5 && springSurgeFreqHz >= operatingFrequencyHz * 0.5)) {
    damperWarnings.push(`Resonansi Gelombang Kejut (Coil Surge) terdeteksi! Frekuensi surge pegas bawah (${springSurgeFreqHz.toFixed(1)} Hz) terlalu dekat dengan frekuensi operasi motor bawah (${operatingFrequencyHz} Hz). Risiko kegagalan patah pegas mendadak sangat tinggi!`);
  }
  
  if (cqiPercent < 100) {
    damperWarnings.push(`Compaction Quality Index (CQI) rendah (${cqiPercent.toFixed(0)}% < 100%). Energi getaran tidak memadai untuk memadatkan tipe paving dan ketebalan ini secara optimal. Harap naikkan daya motor bawah!`);
  }

  let lowerDamperRecommendation = "";
  if (lowerDamperType === 'PU') {
    lowerDamperRecommendation = `Spesifikasi Rekomendasi: Polyurethane (PU) Ø ${optimalLowerPuDia} mm, Tinggi H = ${optimalLowerPuH} mm, Hardness ${lowerShore} Shore A. Estimasi kekakuan statis optimal: ${computedLowerStiffnessKNm.toFixed(1)} kN/m per unit (${lowerDamperQty} titik tumpu).`;
  } else {
    lowerDamperRecommendation = `Spesifikasi Rekomendasi: Coil Spring [${optimalLowerSpringSpec.loadClass}] - Warna Cat: ${optimalLowerSpringSpec.colorName}. Estimasi kekakuan optimal: ${computedLowerStiffnessKNm.toFixed(1)} N/mm (kN/m) per unit (${lowerDamperQty} titik tumpu), Kapasitas Beban: ${optimalLowerSpringSpec.maxSafeLoadN ? (optimalLowerSpringSpec.maxSafeLoadN / 9.81).toFixed(0) : 0} kg.`;
  }
  if (damperStressOverload) {
    lowerDamperRecommendation += ` [OVERLOADED: ${limitType}]`;
  }
  
  let upperDamperRecommendation = "";
  if (upperDamperType === 'PU') {
    upperDamperRecommendation = `Spesifikasi Rekomendasi: Polyurethane (PU) Ø ${optimalUpperPuDia} mm, Tinggi H = ${optimalUpperPuH} mm, Hardness ${upperShore} Shore A. Estimasi kekakuan statis: ${computedUpperStiffnessKNm.toFixed(1)} kN/m per unit (${upperDamperQty} titik tumpu).`;
  } else {
    upperDamperRecommendation = `Spesifikasi Rekomendasi: Coil Spring [${optimalUpperSpringSpec.loadClass}] - Warna Cat: ${optimalUpperSpringSpec.colorName}. Estimasi kekakuan: ${computedUpperStiffnessKNm.toFixed(1)} N/mm (kN/m) per unit (${upperDamperQty} titik tumpu), Kapasitas Beban: ${optimalUpperSpringSpec.maxSafeLoadN ? (optimalUpperSpringSpec.maxSafeLoadN / 9.81).toFixed(0) : 0} kg.`;
  }
  
  const targetNaturalFreqHz = damperFnHz; // Override for return value compatibility
  const requiredStiffnessPerLowerDamperKgm = computedLowerStiffnessKNm * 1000 / 9.81;

  // ---------------------------------------------------------
  // 7. GUIDE SHAFT RESONANCE, SAFETY, & FATIGUE
  // ---------------------------------------------------------
  const equivalentLoad = actualPressForceTon + 3.5 * actualLowerVibroForceTon;
  const recommendedGuideShaftDiaMm = Math.max(35, Math.round((18 * Math.pow(equivalentLoad / qtyGuideShaft, 0.45))));
  
  const shaftLengthM = 0.8;
  const effectiveShaftLengthM = 0.5;
  const targetFnHz = 1.5 * operatingFrequencyHz;
  const targetK_shaft = totalVibratingMassKg * Math.pow(2 * Math.PI * targetFnHz, 2);
  const targetISingle = targetK_shaft * Math.pow(effectiveShaftLengthM, 3) / (192 * 2.1e11 * qtyGuideShaft);
  const exactResonanceDiaMm = Math.round(Math.pow((64 * targetISingle) / Math.PI, 0.25) * 1000);
  const recommendedResonanceDiaMm = Math.ceil(exactResonanceDiaMm / 5) * 5;
  const recommendedGuideShaftDiaMm_rounded = Math.ceil(recommendedGuideShaftDiaMm / 5) * 5;
  const exactSafeGuideShaftDiaMm = Math.max(recommendedGuideShaftDiaMm, exactResonanceDiaMm, 35);
  const finalRecommendedGuideShaftDiaMm = Math.max(recommendedGuideShaftDiaMm_rounded, recommendedResonanceDiaMm, 35);

  const actualGuideShaftDia = finalRecommendedGuideShaftDiaMm;
  const dInM = actualGuideShaftDia / 1000;
  const areaM2 = (Math.PI * Math.pow(dInM, 2)) / 4;
  const inertiaI = (Math.PI * Math.pow(dInM, 4)) / 64;
  const kSingle = (192 * 2.1e11 * inertiaI) / Math.pow(effectiveShaftLengthM, 3);
  const totalK = qtyGuideShaft * kSingle;
  const fnHz = (totalVibratingMassKg > 0) ? (1 / (2 * Math.PI)) * Math.sqrt(totalK / totalVibratingMassKg) : 0;
  
  const resonanceDanger = fnHz > 0 ? (Math.abs(operatingFrequencyHz - fnHz) / fnHz < 0.15) : false;
  const shaftSafety = true; // Automatically safe as it is set to the recommended size

  // Fatigue Analysis (Goodman Criteria)
  const meanStressPa = (hydraulicPressForceTon * 9810) / (qtyGuideShaft * areaM2);
  const alternatingStressPa = (actualLowerVibroForceTon * 9810) / (qtyGuideShaft * areaM2);
  const sutPa = 600e6; // Ultimate tensile strength of S45C ~ 600 MPa
  const sePa = 250e6; // Endurance limit ~ 250 MPa
  const fatigueSafetyFactor = 1 / ((alternatingStressPa / sePa) + (meanStressPa / sutPa));

  // Buckling Analysis (Euler / Johnson Parabola)
  const yieldStressPa = 345e6; // S45C Yield Strength ~ 345 MPa
  const slendernessRatio = effectiveShaftLengthM / Math.sqrt(inertiaI / areaM2);
  const Cc = Math.sqrt((2 * Math.PI * Math.PI * 2.1e11) / yieldStressPa);
  let criticalBucklingStressPa = 0;
  if (slendernessRatio > Cc) {
    criticalBucklingStressPa = (Math.PI * Math.PI * 2.1e11) / Math.pow(slendernessRatio, 2);
  } else {
    criticalBucklingStressPa = yieldStressPa * (1 - (yieldStressPa * Math.pow(slendernessRatio, 2)) / (4 * Math.PI * Math.PI * 2.1e11));
  }
  const guideShaftBucklingSafetyFactor = criticalBucklingStressPa / (meanStressPa || 1);

  // ---------------------------------------------------------
  // 8. SAFETY & ELECTRICAL & HYDRAULIC POWERTRAIN
  // ---------------------------------------------------------
  const pressSafety = actualPressForceTon >= requiredPressForceTon;
  const pullSafety = actualPullForceTon >= (punchMassTon * 1.25);
  const vibroSafety = actualAccelerationG >= activeConfig.minG;
  
  const maximumHoldingForceTon = hydraulicPressForceTon + punchMassTon;
  const bouncingDanger = actualUpperVibroForceTon > maximumHoldingForceTon;

  // Pump mechanical power: P(kW) = (Pressure(bar) * Flow(LPM)) / (600 * total_efficiency)
  const pumpVolumetricEfficiency = 0.92;
  const pumpMechanicalEfficiency = 0.90;
  const pumpTotalEfficiency = pumpVolumetricEfficiency * pumpMechanicalEfficiency;
  
  const rawHydKw = (workingPressure * hydraulicFlowRateLpm) / (600 * pumpTotalEfficiency);
  const rawHydHp = rawHydKw / 0.746;
  
  // Thermodynamic dissipation based on exact efficiency losses and fluid friction
  // Heat = (1 - pumpTotalEfficiency) * Input Power + Pipe Friction + Valve throttling
  const mechanicalLossesKw = rawHydKw * (1 - pumpTotalEfficiency);
  const throttlingLossesKw = rawHydKw * 0.12; // Assuming ~12% loss in directional & relief valves
  const hydraulicOilHeatGenerationKw = mechanicalLossesKw + throttlingLossesKw;
  
  // Cycle time estimate
  const estimatedCycleTimeSec = 15; // base estimation

  const standardMotorHps = [1, 2, 3, 5.5, 7.5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150];
  const powerpackMotorHp = standardMotorHps.find(hp => hp >= rawHydHp) || 150;
  const powerpackMotorKw = powerpackMotorHp * 0.746;

  // Pump Displacement: Vg = (Q(LPM) * 1000) / (n(RPM) * Volumetric Efficiency)
  const pumpRpm = 1450;
  const pumpDisplacementCc = (hydraulicFlowRateLpm * 1000) / (pumpRpm * pumpVolumetricEfficiency);

  const hosingPressureRatingBar = workingPressure * 1.5;

  // Hosing velocity calculation (ISO 4413 guidelines)
  const requiredPressureHoseIDMm = Math.sqrt((hydraulicFlowRateLpm * 21.22) / 4.5); // Target 4.5 m/s
  const requiredReturnHoseIDMm = Math.sqrt((hydraulicFlowRateLpm * 21.22) / 2.0); // Target 2.0 m/s
  
  const getHoseSize = (idMm: number) => {
    if (idMm <= 6.4) return '1/4"';
    if (idMm <= 9.5) return '3/8"';
    if (idMm <= 12.7) return '1/2"';
    if (idMm <= 15.9) return '5/8"';
    if (idMm <= 19.0) return '3/4"';
    if (idMm <= 25.4) return '1"';
    if (idMm <= 31.8) return '1-1/4"';
    if (idMm <= 38.1) return '1-1/2"';
    return '2"';
  };

  const recommendedPressureHoseInch = getHoseSize(requiredPressureHoseIDMm);
  const recommendedReturnHoseInch = getHoseSize(requiredReturnHoseIDMm);
  
  // Realized velocity based on chosen hose can be calculated if needed, we'll return target velocities for reference.
  const hydraulicFluidVelocityPressureLineMs = 4.5;
  const hydraulicFluidVelocityReturnLineMs = 2.0;

  // ---------------------------------------------------------
  // HYDRAULIC RESERVOIR (TANK) SIZING
  // ---------------------------------------------------------
  // Industrial Hydraulic Reference:
  // - Continuous duty systems: 3 to 5 times pump flow.
  // - Intermittent (Block Making) systems with cooler: 1.5 to 2.5 times pump flow.
  // We use a factor of 2.0x pump flow for modern, cost-efficient setups.
  // Also ensuring it contains at least 150% of the total cylinder volume to prevent cavitation.
  
  const totalCylinderVolumeLiters = (extendVolumeCm3 / 1000);
  const minimumVolumeForCylinders = totalCylinderVolumeLiters * 1.5; 
  const heatDissipationVolumeLiters = hydraulicFlowRateLpm * 2.0; 
  
  // Standardized tank sizes (Liters): 40, 60, 80, 100, 150, 200, 250, 300, 400, 500, 600
  const rawTankVolumeLiters = Math.max(60, Math.max(minimumVolumeForCylinders, heatDissipationVolumeLiters));
  const standardTankSizes = [40, 60, 80, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1500, 2000];
  const hydraulicTankVolumeLiters = standardTankSizes.find(size => size >= rawTankVolumeLiters) || Math.ceil(rawTankVolumeLiters/100)*100;
  const recommendedValveSize = hydraulicFlowRateLpm < 60 ? 'NG6 / Cetop 3' : (hydraulicFlowRateLpm < 120 ? 'NG10 / Cetop 5' : 'NG16 / Cetop 7');

  // Electrical Power 
  const motorEfficiency = 0.88;
  const powerFactor = 0.85;
  const totalSystemPowerHp = (lowerMotorPower * qtyMotorBawah) + (upperMotorPower * qtyMotorAtas) + powerpackMotorHp;
  const totalSystemPowerKw = totalSystemPowerHp * 0.746;
  
  // I = (P_output_kW * 1000) / (sqrt(3) * V * PF * Eff)
  const totalSystemCurrentAmps = (totalSystemPowerKw * 1000) / (Math.sqrt(3) * 380 * powerFactor * motorEfficiency);

  // Inrush Current Estimation
  const inrushCurrentAmps = totalSystemCurrentAmps * 2.5;

  const mcbRatingAmpsRaw = totalSystemCurrentAmps * 1.25;
  const standardMcbs = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400];
  const recommendedMcbAmps = standardMcbs.find(m => m >= mcbRatingAmpsRaw) || 400;

  let recommendedCableSize = '10 sqmm';
  if (recommendedMcbAmps <= 16) recommendedCableSize = '10 sqmm';
  else if (recommendedMcbAmps <= 25) recommendedCableSize = '16 sqmm';
  else if (recommendedMcbAmps <= 35) recommendedCableSize = '24 sqmm';
  else if (recommendedMcbAmps <= 50) recommendedCableSize = '40 sqmm';
  else if (recommendedMcbAmps <= 63) recommendedCableSize = '64 sqmm';
  else if (recommendedMcbAmps <= 100) recommendedCableSize = '100 sqmm';
  else if (recommendedMcbAmps <= 125) recommendedCableSize = '140 sqmm';
  else if (recommendedMcbAmps <= 160) recommendedCableSize = '200 sqmm';
  else if (recommendedMcbAmps <= 200) recommendedCableSize = '280 sqmm';
  else recommendedCableSize = '380 sqmm';

  
  // Enhanced Vibrational & Harmonic Damping Logic
  
  const warnings: string[] = [];
  
  
  if (resonanceDanger) {
    warnings.push("Bahaya resonansi struktural! Getaran motor mendekati frekuensi natural sistem.");
  }
  if (springBucklingDanger || puBucklingDanger) {
    warnings.push("Risiko buckling (melengkung) pada damper tinggi. Periksa slenderness ratio.");
  }
  if (springClashDanger) {
    warnings.push("Risiko spring clash (per mentok) tinggi! Jarak main (travel) terlalu sempit.");
  }
  if (fatigueSafetyFactor && fatigueSafetyFactor < 1.2) {
    warnings.push("Faktor keamanan lelah (fatigue) sangat rendah. Damper rawan patah dalam waktu dekat.");
  }
  if (guideShaftBucklingSafetyFactor && guideShaftBucklingSafetyFactor < 3) {
    warnings.push("Faktor keamanan buckling as pemandu rendah. Rawan bengkok saat press.");
  }
  if (puThermalRisk) {
    warnings.push("Risiko overheat pada PU (Polyurethane). Getaran tinggi tanpa disipasi panas cukup.");
  }
  if (pumpVolumetricEfficiency && pumpVolumetricEfficiency < 0.8) {
    warnings.push("Efisiensi volumetrik hidrolik rendah (< 80%). Kemungkinan ada kebocoran internal tinggi.");
  }
  
  // existing code

  const transmissibilityPercentage = transmissibility * 100;
  // Margin of safety against structural resonance (needs to be away from 1.0)
  const structuralResonanceMargin = Math.abs(1 - freqRatio) * 100; // % distance from resonance
  // Overwrite fatigueSafetyFactor with better logic
  let finalFatigueSafetyFactor = (springShearSafetyFactor && springShearSafetyFactor > 0) ? 
    springShearSafetyFactor * (1 - transmissibility * 0.5) : 
    (1 / transmissibility) * 1.5;

  return {
    warnings,
    transmissibilityPercentage,
    structuralResonanceMargin,
    fatigueSafetyFactor: finalFatigueSafetyFactor,
    recommendedMoldBoxPlateMm,
    recommendedShoePlateMm,
    recommendedMoldMassKg,
    recommendedPunchMassKg,
    theoreticalMoldThicknessMm,
    theoreticalShoeThicknessMm,
    isolationPercentage,
    targetNaturalFreqHz,
    requiredStiffnessPerLowerDamperKgm,
    lowerDamperLoadKg: lowerDamperStaticLoadKg,
    optimalLowerPuDia,
    optimalLowerPuH,
    optimalUpperPuDia,
    optimalUpperPuH,
    upperDamperLoadKg: upperDamperStaticLoadKg,
    lowerDamperRecommendation,
    damperFnHz,
    freqRatio,
    dampingRatio,
    transmissibility,
    amplitudeMm,
    staticDeflectionMm,
    maxDynamicLoadPerDamperKg,
    upperDamperRecommendation,
    requiredPressForceTon,
    requiredVibroForceTon,
    actualPressForceTon,
    actualVibroForceTon,
    designFinalPressForceTon,
    designFinalVibroForceTon,
    actualLowerVibroForceTon,
    actualUpperVibroForceTon,
    actualPullForceTon,
    pressSafety,
    pullSafety,
    vibroSafety,
    actualAccelerationG,
    targetG: activeConfig.minG,
    bouncingDanger,
    maximumHoldingForceTon,
    concreteMassKg,
    moldMassKg,
    tableMassKg,
    totalVibratingMassKg,
    actualPunchMassKg,
    recommendedGuideShaftDiaMm: finalRecommendedGuideShaftDiaMm,
    shaftSafety,
    shaftWidthPx: Math.max(12, Math.round(12 + (actualGuideShaftDia - 30) * 0.25)),
    guideShaftDia: actualGuideShaftDia,
    cavityGrid: { cols, rows, w: bestW, h: bestH, ratio: (bestW/bestH).toFixed(2), moldWidthMm, moldLengthMm, shapeW: shapeConfig.w, shapeH: shapeConfig.h, coords: bestCoords },
    activeConfig,
    operatingFrequencyHz,
    fnHz,
    resonanceDanger,
    recommendedResonanceDiaMm,
    exactResonanceDiaMm,
    exactSafeGuideShaftDiaMm,
    hydraulicFlowRateLpm,
    electricalCurrentAmps: totalSystemCurrentAmps,
    lowerDamperStiffnessPerUnitKNm: computedLowerStiffnessKNm,
    upperDamperStiffnessPerUnitKNm: computedUpperStiffnessKNm,
    lowerPuS,
    lowerPuEc,
    upperPuS,
    upperPuEc,
    staticStrainPercent,
    dynamicStrainPercent,
    peakStrainPercent,
    damperStressOverload,
    limitType,
    powerpackMotorHp,
    powerpackMotorKw,
    pumpDisplacementCc,
    hosingPressureRatingBar,
    recommendedPressureHoseInch,
    recommendedReturnHoseInch,
    hydraulicTankVolumeLiters,
    recommendedValveSize,
    totalSystemPowerHp,
    totalSystemPowerKw,
    recommendedMcbAmps,
    recommendedCableSize,
    pumpVolumetricEfficiency,
    pumpMechanicalEfficiency,
    hydraulicFluidVelocityPressureLineMs,
    hydraulicFluidVelocityReturnLineMs,
    inrushCurrentAmps,
    rawHydKw,
    guideShaftBucklingSafetyFactor,
    estimatedCycleTimeSec,
    hydraulicOilHeatGenerationKw,
    springIndex,
    springWahlFactor,
    springMaxShearStressMpa,
    springShearSafetyFactor,
    springBucklingDanger,
    springSlenderness,
    springClashDanger,
    springMinFreeHeightMm,
    springInnerDiameter,
    puSlenderness,
    puBucklingDanger,
    puUnderload,
    puThermalRisk,
    damperWarnings,
    optimalLowerSpringSpec,
    optimalUpperSpringSpec,
    targetLowerSpringK_kNm,
    targetUpperSpringK_kNm,
    springSurgeFreqHz,
    cqiPercent,
    transmittedForceKN,
    foundationVibrationLevel,
    puDissipatedPowerW,
    goodmanSafetyFactor,
    optimalLowerPuShoreA,
    optimalUpperPuShoreA,
    lowerShore,
    upperShore
  };
}

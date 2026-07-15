
import { MixerEngineInput } from "./types";

export const GEARBOX_OPTIONS: { id: string; name: string; efficiency: number; desc: string }[] = [
  { id: "Planetary", name: "Planetary (Inline)", efficiency: 0.95, desc: "Sangat optimal, efisiensi tinggi, kompak, torsi besar" },
  { id: "Helical-Bevel", name: "Helical-Bevel (Right Angle)", efficiency: 0.92, desc: "Sangat optimal, efisiensi tinggi, tata letak ruang efisien" },
  { id: "Helical", name: "Helical (Inline)", efficiency: 0.90, desc: "Optimal, perpindahan daya halus, efisiensi baik" },
  { id: "Cycloidal", name: "Cycloidal (Inline)", efficiency: 0.85, desc: "Optimal, rasio tinggi 1-stage, tahan beban kejut" },
  { id: "Bevel", name: "Bevel (Right Angle)", efficiency: 0.80, desc: "Cukup optimal, mekanis right-angle sederhana" },
  { id: "Spur", name: "Spur (Inline)", efficiency: 0.75, desc: "Kurang optimal, bising, kapasitas torsi terbatas" },
  { id: "Worm Gear", name: "Worm Gear (Right Angle)", efficiency: 0.60, desc: "Paling tidak optimal, efisiensi sangat rendah, mudah panas" }
];

export const STARTING_OPTIONS = [
  { id: "Direct-On-Line (DOL)", name: "Direct-On-Line (DOL)", currentMultiplier: 6.5, desc: "Murah, hentakan listrik & mekanis sangat tinggi" },
  { id: "Star-Delta", name: "Star-Delta", currentMultiplier: 2.3, desc: "Cukup aman, torsi awal sangat drop" },
  { id: "VFD (Inverter / Soft Starter)", name: "VFD (Inverter / Soft Starter)", currentMultiplier: 1.5, desc: "Sangat aman, halus, mahal" }
];

export function calculateMixerEngine(input: MixerEngineInput) {
  const {
    kapasitasBatch, materialDensity, fillFactor, safetyFactor,
    tinggiTabungMm, diameterTabungMm, numReductionStage,
    motorPole, rasioStage1, rasioStage2, rasioStage3, cycleTimeSec,
    sistemProteksi, tipeRheology, tipeGearbox, metodeStarting, tingkatAbrasi
  } = input;
    
    const _kapasitasBatch = Math.max(1, Number(kapasitasBatch) || 250);
    const _materialDensity = Math.max(0.1, Number(materialDensity) || 2.2);
    const _fillFactor = Math.max(10, Math.min(95, Number(fillFactor) || 45));
    const _safetyFactor = Math.max(1.0, Number(safetyFactor) || 1.25);
    const _tinggiTabungMm = Math.max(100, Number(tinggiTabungMm) || 500);
    const _diameterTabungMm = Math.max(200, Number(diameterTabungMm) || 800);
    const _numReductionStage = Math.max(1, Math.min(3, Math.round(Number(numReductionStage) || 1)));
    const _motorPole = [2,4,6,8].includes(Number(motorPole)) ? Number(motorPole) : 4;
    const _rasioStage1 = Math.max(1, Number(rasioStage1) || 3);
    const _rasioStage2 = _numReductionStage >= 2 ? Math.max(1, Number(rasioStage2) || 2) : 1;
    const _rasioStage3 = _numReductionStage >= 3 ? Math.max(1, Number(rasioStage3) || 1.5) : 1;
    const _cycleTimeSec = Math.max(5, Number(cycleTimeSec) || 60);

    const rasioGearbox = _rasioStage1 * (_numReductionStage >= 2 ? _rasioStage2 : 1) * (_numReductionStage >= 3 ? _rasioStage3 : 1);

    // Bagian A: Dimensi Mekanis
    const volumeAdonanLiter = _kapasitasBatch / _materialDensity; // Default 2.2 kg/L
    const volumeTotalTabungLiter = volumeAdonanLiter / (_fillFactor / 100); // Default 45% spatial efficiency

    // Bagian B: Konstruksi Pelat (Baja)
    const tebalDindingMm = _kapasitasBatch < 400 ? 4 : (_kapasitasBatch <= 700 ? 6 : 8);
    const tebalDasarUtamaMm = _kapasitasBatch < 400 ? 6 : (_kapasitasBatch <= 700 ? 8 : 10);
    let tebalLinerMm = 0;
    if (sistemProteksi === "Ganda") {
      tebalLinerMm = _kapasitasBatch <= 700 ? 4 : 6;
    }
    const totalTebalDasarMm = tebalDasarUtamaMm + tebalLinerMm;

    // Advanced Concrete Rheology Calculations (Bingham Plastic Model)
    let coeffFriction = 0.65;
    let yieldStressPa = 750;
    let plasticViscosityPaS = 45; // Pascal-seconds (Dynamic Viscosity)
    if (tipeRheology === "Sangat Kering (Zero Slump)") {
      coeffFriction = 0.85;
      yieldStressPa = 1200;
      plasticViscosityPaS = 120;
    } else if (tipeRheology === "Basah (Beton Cair)") {
      coeffFriction = 0.45;
      yieldStressPa = 350;
      plasticViscosityPaS = 15;
    }

    // Bagian C: Powertrain & Torsi (Bingham Plastic Dynamic Shear Model)
    let motorRpmBase = 1440;
    if (_motorPole === 2) motorRpmBase = 2880;
    else if (_motorPole === 4) motorRpmBase = 1440;
    else if (_motorPole === 6) motorRpmBase = 960;
    else if (_motorPole === 8) motorRpmBase = 720;

    const outputRpm = motorRpmBase / rasioGearbox;
    const outputRps = outputRpm / 60; // Revolutions per second
    const omega = 2 * Math.PI * outputRps; // Rad/s

    // Radius in meters
    const radiusM = (_diameterTabungMm / 2) / 1000;
    const diameterM = _diameterTabungMm / 1000;

    // Advanced Fluid Dynamics & Scaling Parameters
    // 1. Froude Number (Fr) = omega^2 * R / g
    const froudeNumber = (Math.pow(omega, 2) * radiusM) / 9.81;

    // 2. Modified Reynolds Number (Re) for Bingham Plastic = (rho * N * D^2) / mu_p
    const materialDensityKgM3 = _materialDensity * 1000; // ton/m3 -> kg/m3
    const reynoldsNumber = (materialDensityKgM3 * outputRps * Math.pow(diameterM, 2)) / plasticViscosityPaS;

    // Mechanical Blade specs
    const jumlahBlade = _kapasitasBatch < 400 ? 3 : (_kapasitasBatch < 800 ? 4 : 6);
    const tebalBladeMm = _kapasitasBatch < 400 ? 12 : (_kapasitasBatch < 800 ? 16 : 20);
    const lebarBladeMm = _kapasitasBatch < 400 ? 120 : (_kapasitasBatch < 800 ? 150 : 200);
    const panjangBladeMm = Math.round((_diameterTabungMm / 2) * 0.35 / 5) * 5; // Approx 35% of radius, rounded to 5mm

    // Friction Torque: F_friction = mass * g * friction_coefficient
    const forceFrictionN = _kapasitasBatch * 9.81 * coeffFriction;
    const torsiFrictionNm = forceFrictionN * radiusM * 0.5; // acts on centroid

    // Advanced Bingham Plastic Dynamic Shear Calculation
    const effectiveRadiusM = radiusM * 0.8; // Center of pressure on the blade
    const velocityMs = omega * effectiveRadiusM;
    const clearanceGapM = 0.015; // 15mm standard clearance between blade and drum wall
    const shearRateS1 = velocityMs / clearanceGapM; // Shear rate (1/s)
    
    // Dynamic Shear Stress (tau = yield_stress + plastic_viscosity * shear_rate)
    const dynamicShearStressPa = yieldStressPa + (plasticViscosityPaS * shearRateS1);
    
    // Shear Torque: F_shear = blades * area * dynamic_shear_stress
    const bladeAreaM2 = (panjangBladeMm / 1000) * (lebarBladeMm / 1000);
    const shearForceN = jumlahBlade * bladeAreaM2 * dynamicShearStressPa;
    const torsiShearNm = shearForceN * effectiveRadiusM;

    // Blade Bending Stress Calculation (Cantilever Beam under uniform load)
    const bladeLengthM = panjangBladeMm / 1000;
    const forcePerBladeN = shearForceN / jumlahBlade; // approx load per blade
    const bendingMomentNm = (forcePerBladeN * bladeLengthM) / 2; // uniform load approximation
    // Section Modulus W = (b * h^2) / 6, where b = lebarBlade, h = tebalBlade (assuming bending on thickness)
    const wModulusM3 = (lebarBladeMm / 1000) * Math.pow(tebalBladeMm / 1000, 2) / 6;
    const bladeStressMpa = (bendingMomentNm / wModulusM3) / 1000000; // converted to MPa
    const steelYieldStrengthMpa = 250; // A36 standard steel
    const bladeSafetyFactor = steelYieldStrengthMpa / bladeStressMpa;

    // Advanced Blade Fatigue Calculation (Goodman Criteria)
    // Mixing blades experience fully reversed bending if material flows chaotically, or zero-to-max if steady.
    // Assume zero-to-max bending stress (Mean stress = alternating stress = bladeStressMpa / 2)
    const stressAmp = bladeStressMpa / 2;
    const stressMean = bladeStressMpa / 2;
    const enduranceLimitMpa = 0.5 * 400; // Se approx 0.5 * Ultimate Tensile Strength (Rm ~ 400 MPa for mild steel)
    const fatigueSafetyFactor = 1 / ((stressAmp / enduranceLimitMpa) + (stressMean / 400));
    const bladeFatigueSafe = fatigueSafetyFactor > 1.25;

    // Total Required Torque
    const torsiOutputNm = torsiFrictionNm + torsiShearNm;

    // Strict Volumetric Constraint Check
    // If user changes volume directly, verify if it exceeds the physical cylinder geometry
    const geometricVolumeLiter = (Math.PI * Math.pow(radiusM, 2) * (_tinggiTabungMm / 1000)) * 1000;
    const volumetricCapacityMismatch = volumeTotalTabungLiter > geometricVolumeLiter * 1.05; // 5% tolerance

    // Efficiency based on tipeGearbox
    const selectedGearbox = GEARBOX_OPTIONS.find(g => g.id === tipeGearbox);
    const efisiensiGear = selectedGearbox ? selectedGearbox.efficiency : 0.8;

    // Mechanical Power (Watts) = Torque * omega
    const powerWatts = torsiOutputNm * omega;
    const powerNumber = powerWatts / (materialDensityKgM3 * Math.pow(outputRps, 3) * Math.pow(diameterM, 5));

    // Power Required
    // P(kW) = (Torque * RPM) / (9550 * efficiency) * Safety Factor
    const dayaMotorKw = ((torsiOutputNm * outputRpm) / (9550 * efisiensiGear)) * _safetyFactor;
    const dayaMotorHp = dayaMotorKw / 0.746;

    // Electrical grid parameters (FLA at 380V Three-Phase)
    const fullLoadAmps = (dayaMotorKw * 1000) / (Math.sqrt(3) * 380 * 0.85 * 0.88); // Cos Phi = 0.85, Eff = 0.88
    
    let startingCurrentAmps = fullLoadAmps * 6.5;
    if (metodeStarting === "Star-Delta") {
      startingCurrentAmps = fullLoadAmps * 2.3;
    } else if (metodeStarting === "VFD (Inverter / Soft Starter)") {
      startingCurrentAmps = fullLoadAmps * 1.5;
    }

    const standardBreakers = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 400];
    const breakerMultiplier = metodeStarting === "Direct-On-Line (DOL)" ? 2.5 : 1.5;
    const mccbSizingAmps = standardBreakers.find(b => b >= fullLoadAmps * breakerMultiplier) || 400;

    let cableSizingMm2 = "4 x 1.5 mm²";
    if (fullLoadAmps > 60) cableSizingMm2 = "4 x 16 mm²";
    else if (fullLoadAmps > 42) cableSizingMm2 = "4 x 10 mm²";
    else if (fullLoadAmps > 32) cableSizingMm2 = "4 x 6 mm²";
    else if (fullLoadAmps > 24) cableSizingMm2 = "4 x 4 mm²";
    else if (fullLoadAmps > 15) cableSizingMm2 = "4 x 2.5 mm²";

    // Operational Wear Model
    let baseLifespanHours = 2500;
    if (tingkatAbrasi === "Tinggi (Pasir Silika / Abu Batu)") {
      baseLifespanHours = 1200;
    } else if (tingkatAbrasi === "Rendah (Kapur / Semen)") {
      baseLifespanHours = 4500;
    }

    const expectedLifespanHours = sistemProteksi === "Ganda" ? baseLifespanHours : baseLifespanHours * 0.4;
    const maintenanceDays = Math.round(expectedLifespanHours / 8);

    // Productivity calculations
    const pavingVolumeLiter = 1.2; // 1 standard paving block size
    const batakoVolumeLiter = 4.5; // 1 standard batako hollow block
    const jumlahPavingPerBatch = Math.floor(volumeAdonanLiter / pavingVolumeLiter);
    const jumlahBatakoPerBatch = Math.floor(volumeAdonanLiter / batakoVolumeLiter);

    const batchesPerHour = 3600 / _cycleTimeSec;
    const kapasitasPerJamKg = _kapasitasBatch * batchesPerHour;
    const volumePerJamLiter = volumeAdonanLiter * batchesPerHour;
    const pavingPerJam = jumlahPavingPerBatch * batchesPerHour;
    const batakoPerJam = jumlahBatakoPerBatch * batchesPerHour;

    // Cost Estimation (Enterprise Feature)
    // 1. Estimasi Berat Tabung (Sederhana)
    const beratDindingKg = (Math.PI * (_diameterTabungMm / 1000) * (_tinggiTabungMm / 1000) * (tebalDindingMm / 1000)) * 7850;
    const beratDasarKg = (Math.PI * Math.pow((_diameterTabungMm / 2) / 1000, 2) * (totalTebalDasarMm / 1000)) * 7850;
    const totalBeratBajaKg = beratDindingKg + beratDasarKg;
    
    // Harga asumsi Baja Mild Steel per Kg = Rp 18.000
    const estimasiHargaBaja = totalBeratBajaKg * 18000;
    
    // 2. Estimasi Harga Motor & Gearbox
    const estimasiHargaMotor = dayaMotorHp * 750000; // Asumsi Rp 750rb / HP
    const estimasiHargaGearbox = (torsiOutputNm / 100) * 1500000; // Asumsi Rp 1.5jt per 100 Nm

    // Total Estimasi
    const totalEstimasiHarga = estimasiHargaBaja + estimasiHargaMotor + estimasiHargaGearbox + 5000000; // +5jt biaya overhead/jasa

    // 3. Additional Mechanical Specs (Shaft)
    // --- ASME B106.1M Shaft Sizing Standard (Combined Torsion & Bending) ---
    // Calculate Bending Moment on Shaft due to material drag on blades
    // F_drag acts at effectiveRadiusM
    const totalDragForceN = forceFrictionN + shearForceN;
    // Assume shaft cantilever length (L) from lower bearing to center of blades
    const shaftCantileverLengthM = 0.4; // 400mm approx distance
    const bendingMomentShaftNm = totalDragForceN * shaftCantileverLengthM;
    
    // ASME shock & fatigue factors
    const Kb = 1.5; // Bending shock factor (minor to heavy shocks)
    const Kt = 1.0; // Torsion shock factor
    
    // Allowable shear stress for commercial steel shafting (e.g. AISI 1045)
    // S_s = 40 MPa (6000 psi) standard safe limit for shafts with keyways
    const allowableShearStressMpa = 40;
    
    // ASME Equation: d = [ (16 / (pi * Ss)) * sqrt( (Kb*Mb)^2 + (Kt*Mt)^2 ) ]^(1/3)
    const term1 = 16 / (Math.PI * allowableShearStressMpa * 1000000); // working in N, m, Pa
    const term2 = Math.sqrt(Math.pow(Kb * bendingMomentShaftNm, 2) + Math.pow(Kt * torsiOutputNm, 2));
    const calculatedShaftM = Math.cbrt(term1 * term2);
    
    const calculatedShaftMm = Math.ceil((calculatedShaftM * 1000 * _safetyFactor) / 5) * 5;
    const diameterShaftMm = Math.max(40, calculatedShaftMm);

    // Bending Stress on Blade Arms (Assuming square tube 50x50x4 for arms, Z ~ 12000 mm^3)
    const armLengthM = radiusM * 0.7; // average effective length
    const armForceN = forceFrictionN / jumlahBlade;
    const armBendingMomentNm = armForceN * armLengthM;
    // Arm thickness assumption based on capacity (e.g. 50x50x4 to 100x100x8)
    const armSizeMm = Math.max(50, Math.min(150, Math.round(_kapasitasBatch / 10)));
    const armThickMm = Math.max(4, Math.min(12, Math.round(armSizeMm / 10)));
    // Hollow square section modulus: Z = (B^4 - b^4) / (6 * B)
    const innerB = armSizeMm - 2 * armThickMm;
    const sectionModulusMm3 = (Math.pow(armSizeMm, 4) - Math.pow(innerB, 4)) / (6 * armSizeMm);
    const bladeArmBendingStressMpa = (armBendingMomentNm * 1000) / sectionModulusMm3;

    // Thermodynamic Concrete Temperature Rise (Adiabatic mixing assumption)
    // Heat capacity of semi-dry concrete ~ 800 J/kg°C
    const mechanicalEnergyJoules = powerWatts * _cycleTimeSec;
    const concreteMassKg = _kapasitasBatch;
    const concreteTempRisePerBatchC = mechanicalEnergyJoules / (concreteMassKg * 800);

    // Score & Warnings Calculation
    let score = 100;
    const warnings: string[] = [];

    if (bladeSafetyFactor < 2) {
      score -= 10;
      warnings.push("Faktor keamanan material blade rendah. Risiko patah lengan aduk tinggi.");
    }
    if (volumetricCapacityMismatch) {
      score -= 20;
      warnings.push("Kapasitas adonan melebihi volume aman tabung berdasarkan dimensi. Risiko tumpah saat operasi tinggi.");
    }

    if (concreteTempRisePerBatchC > 5) {
      score -= 10;
      warnings.push("Kenaikan suhu adonan > 5°C per batch. Dapat memicu hidrasi dini (flash set). Pertimbangkan chiller/es atau turunkan RPM.");
    }
    // 1. Tabung Proportions (Height vs Diameter)
    const ratio = _tinggiTabungMm / _diameterTabungMm;
    if (ratio < 0.25) {
      score -= 15;
      warnings.push("Tabung terlalu ceper (flat), adukan berisiko tumpah dan pencampuran kurang merata.");
    } else if (ratio > 1.0) {
      score -= 15;
      warnings.push("Tabung terlalu tinggi (silinder), motor akan bekerja terlalu berat memutar adonan di dasar.");
    }

    // 2. Gearbox / Powertrain
    if (rasioGearbox > 30 && _numReductionStage < 2) {
      score -= 20;
      warnings.push(`Rasio ${rasioGearbox.toFixed(1)}:1 terlalu tinggi untuk 1-Stage gearbox. Rawan jebol. Gunakan minimal 2-Stage.`);
    }
    if (rasioGearbox > 80 && _numReductionStage < 3) {
      score -= 20;
      warnings.push(`Rasio ekstrim ${rasioGearbox.toFixed(1)}:1 membutuhkan minimal 3-Stage gearbox.`);
    }
    if (rasioGearbox < 10 && _numReductionStage > 1) {
      score -= 10;
      warnings.push(`Rasio rendah ${rasioGearbox.toFixed(1)}:1 tidak butuh multi-stage gearbox (inefisien mekanis).`);
    }

    // 3. RPM
    if (outputRpm < 20) {
      score -= 10;
      warnings.push("RPM terlalu lambat (<20). Waktu aduk akan sangat lama dan tidak homogen.");
    } else if (outputRpm > 45) {
      score -= 15;
      warnings.push("RPM terlalu cepat (>45). Gesekan material sangat tinggi, pelat cepat aus.");
    }

    // 4. Cycle time
    if (_cycleTimeSec < 60) {
      score -= 15;
      warnings.push("Siklus aduk kurang dari 60 detik tidak cukup untuk homogenitas adonan beton.");
    } else if (_cycleTimeSec > 300) {
      score -= 10;
      warnings.push("Siklus aduk terlalu lama (>5 menit). Menurunkan produktivitas secara drastis.");
    }

    // Ensure score doesn't go below 0
    score = Math.max(0, score);

    
    // Advanced Kinematics (Planetary Mixing)
    const kinematicRatio = _rasioStage2 > 1 ? _rasioStage2 : 3.5; // Default planetary ratio if not specified
    const sweptAreaM2 = Math.PI * Math.pow(_diameterTabungMm / 2000, 2); // m^2
    const deadZonePercentage = Math.max(1, 15 - (jumlahBlade * 2) - (dayaMotorKw / volumeAdonanLiter * 100)); // Rough estimation
    const coriolisEffectFactor = 1 + (outputRpm * kinematicRatio) / 1000;

    return {
      kinematicRatio,
      sweptAreaM2,
      deadZonePercentage,
      coriolisEffectFactor,
      tinggiTabungMm: _tinggiTabungMm,
      volumeAdonanLiter,
      volumeTotalTabungLiter,
      diameterTabungMm: _diameterTabungMm,
      tebalDindingMm,
      tebalDasarUtamaMm,
      tebalLinerMm,
      totalTebalDasarMm,
      tipeGearbox,
      dayaMotorHp,
      dayaMotorKw,
      rasioGearbox,
      efisiensiGear,
      torsiOutputNm,
      requiredTorqueNm: torsiOutputNm,
      designTorqueNm: torsiOutputNm * _safetyFactor,
      outputRpm,
      jumlahPavingPerBatch,
      jumlahBatakoPerBatch,
      kapasitasPerJamKg,
      volumePerJamLiter,
      pavingPerJam,
      batakoPerJam,
      batchesPerHour,
      score,
      warnings,
      totalEstimasiHarga,
      totalBeratBajaKg,
      diameterShaftMm,
      jumlahBlade,
      tebalBladeMm,
      lebarBladeMm,
      panjangBladeMm,
      coeffFriction,
      yieldStressPa,
      fullLoadAmps,
      startingCurrentAmps,
      mccbSizingAmps,
      cableSizingMm2,
      expectedLifespanHours,
      maintenanceDays,
      bladeStressMpa,
      bladeSafetyFactor,
      volumetricCapacityMismatch,
      froudeNumber,
      reynoldsNumber,
      powerNumber,
      yieldStressBinghamPa: yieldStressPa,
      plasticViscosityPaS,
      shearStressPa: dynamicShearStressPa,
      torsiShearNm: torsiShearNm,
      torsiMotorNm: torsiOutputNm / rasioGearbox,
      kecepatanMotorRpm: motorRpmBase,
      dayaMekanisKw: powerWatts / 1000,
      dayaListrikKw: dayaMotorKw,
      dayaListrikHp: dayaMotorHp,
      totalCycleTimeMin: _cycleTimeSec / 60,
      cyclesPerHour: batchesPerHour,
      kapasitasPerJamTon: kapasitasPerJamKg / 1000,
      runningCurrentAmps: fullLoadAmps,
      concreteTempRisePerBatchC,
      bladeArmBendingStressMpa
    };
  

}

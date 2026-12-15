export type Gender = "male" | "female";
export type FitnessGoal = "recomp" | "fat_loss" | "lean_bulk" | "maintenance";

export interface BiometricInput {
  gender: Gender;
  age: number;
  heightCm: number;
  weightKg: number;
  activityRating: number; // 0-7 Jackson PA-R scale
  restingHeartRate?: number | null;
  neckCm?: number | null;
  waistCm?: number | null;
  hipCm?: number | null;
  goal: FitnessGoal;
}

export type ClinicalTone = "emerald" | "amber" | "coral" | "indigo" | "cyan";

export type Vo2Classification =
  | "Poor"
  | "Fair"
  | "Good"
  | "Excellent"
  | "Superior";

export type VisceralTier = "Healthy" | "Elevated" | "High";

export type BodyFatMethod = "US Navy" | "Deurenberg";

export interface MacroTargets {
  targetCalories: number;
  proteinGrams: number;
  fatGrams: number;
  carbGrams: number;
  proteinPct: number;
  fatPct: number;
  carbPct: number;
}

export interface BiometricResult {
  bmi: number;
  bmiCategory: "Underweight" | "Normal" | "Overweight" | "Obese";
  bmiTone: ClinicalTone;

  bodyFatPct: number;
  bodyFatMethod: BodyFatMethod;
  bodyFatCategory: string;
  bodyFatTone: ClinicalTone;

  leanBodyMassKg: number;
  fatMassKg: number;
  ffmi: number;
  normalizedFfmi: number;
  ffmiCategory: string;

  whtr: number | null;
  whtrCategory: "Healthy" | "Elevated" | "High" | "Needs Waist";
  whtrTone: ClinicalTone;

  visceralFatRating: number; // 1-59 scale
  visceralTier: VisceralTier;
  visceralTone: ClinicalTone;

  vo2MaxJackson: number;
  vo2MaxUth: number | null;
  vo2MaxPrimary: number;
  vo2Classification: Vo2Classification;
  vo2Tone: ClinicalTone;
  hrMaxEstimated: number;

  bmr: number;
  tdee: number;
  macros: MacroTargets;

  recommendedTags: string[];
  insights: string[];
}

const PA_R_MULTIPLIERS = [1.2, 1.3, 1.375, 1.46, 1.55, 1.65, 1.725, 1.85];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function classifyBmi(bmi: number): {
  category: BiometricResult["bmiCategory"];
  tone: ClinicalTone;
} {
  if (bmi < 18.5) return { category: "Underweight", tone: "amber" };
  if (bmi < 25) return { category: "Normal", tone: "emerald" };
  if (bmi < 30) return { category: "Overweight", tone: "amber" };
  return { category: "Obese", tone: "coral" };
}

function classifyBodyFat(
  bf: number,
  gender: Gender
): { category: string; tone: ClinicalTone } {
  if (gender === "male") {
    if (bf < 6) return { category: "Essential", tone: "amber" };
    if (bf <= 13) return { category: "Athletic", tone: "emerald" };
    if (bf <= 17) return { category: "Fitness", tone: "emerald" };
    if (bf <= 24) return { category: "Average", tone: "amber" };
    return { category: "Elevated", tone: "coral" };
  }
  if (bf < 14) return { category: "Essential", tone: "amber" };
  if (bf <= 20) return { category: "Athletic", tone: "emerald" };
  if (bf <= 24) return { category: "Fitness", tone: "emerald" };
  if (bf <= 31) return { category: "Average", tone: "amber" };
  return { category: "Elevated", tone: "coral" };
}

function classifyFfmi(ffmi: number, gender: Gender): string {
  if (gender === "male") {
    if (ffmi < 18) return "Below Average";
    if (ffmi < 20) return "Average";
    if (ffmi < 22) return "Above Average";
    if (ffmi <= 25) return "Muscular / Athletic";
    return "Elite Muscularity";
  }
  if (ffmi < 14) return "Below Average";
  if (ffmi < 16) return "Average";
  if (ffmi < 18) return "Above Average";
  if (ffmi <= 21) return "Muscular / Athletic";
  return "Elite Muscularity";
}

function classifyVo2Max(
  vo2: number,
  age: number,
  gender: Gender
): { classification: Vo2Classification; tone: ClinicalTone } {
  // Age-adjusted ACSM-aligned thresholds (simplified across 20-69+ bands)
  const ageOffset = Math.max(0, Math.floor((age - 25) / 10)) * 3.0;
  const base =
    gender === "male"
      ? { poor: 35, fair: 41, good: 46, excellent: 52 }
      : { poor: 29, fair: 35, good: 40, excellent: 46 };

  if (vo2 < base.poor - ageOffset) return { classification: "Poor", tone: "coral" };
  if (vo2 < base.fair - ageOffset) return { classification: "Fair", tone: "amber" };
  if (vo2 < base.good - ageOffset) return { classification: "Good", tone: "cyan" };
  if (vo2 < base.excellent - ageOffset)
    return { classification: "Excellent", tone: "indigo" };
  return { classification: "Superior", tone: "emerald" };
}

export function calculateBiometrics(input: BiometricInput): BiometricResult {
  const gender = input.gender;
  const age = clamp(input.age || 30, 14, 100);
  const heightCm = clamp(input.heightCm || 175, 120, 230);
  const weightKg = clamp(input.weightKg || 75, 30, 250);
  const paR = clamp(Math.round(input.activityRating ?? 3), 0, 7);
  const heightM = heightCm / 100;

  // 1. BMI
  const bmi = weightKg / (heightM * heightM);
  const bmiInfo = classifyBmi(bmi);

  // 2. Body Fat % (US Navy primary, Deurenberg fallback)
  let bodyFatPct: number;
  let bodyFatMethod: BodyFatMethod = "Deurenberg";

  const hasMaleNavy =
    gender === "male" &&
    typeof input.waistCm === "number" &&
    typeof input.neckCm === "number" &&
    input.waistCm > input.neckCm + 2;

  const hasFemaleNavy =
    gender === "female" &&
    typeof input.waistCm === "number" &&
    typeof input.hipCm === "number" &&
    typeof input.neckCm === "number" &&
    input.waistCm + input.hipCm > input.neckCm + 2;

  if (hasMaleNavy) {
    const diff = (input.waistCm as number) - (input.neckCm as number);
    bodyFatPct =
      495 /
        (1.0324 -
          0.19077 * Math.log10(diff) +
          0.15456 * Math.log10(heightCm)) -
      450;
    bodyFatMethod = "US Navy";
  } else if (hasFemaleNavy) {
    const sum =
      (input.waistCm as number) +
      (input.hipCm as number) -
      (input.neckCm as number);
    bodyFatPct =
      495 /
        (1.29579 -
          0.35004 * Math.log10(sum) +
          0.221 * Math.log10(heightCm)) -
      450;
    bodyFatMethod = "US Navy";
  } else {
    const sexVal = gender === "male" ? 1 : 0;
    bodyFatPct = 1.2 * bmi + 0.23 * age - 10.8 * sexVal - 5.4;
    bodyFatMethod = "Deurenberg";
  }

  bodyFatPct = clamp(bodyFatPct, 3.5, 60);
  const bfInfo = classifyBodyFat(bodyFatPct, gender);

  // 3. Body Composition Split & FFMI
  const fatMassKg = weightKg * (bodyFatPct / 100);
  const leanBodyMassKg = Math.max(20, weightKg - fatMassKg);
  const ffmi = leanBodyMassKg / (heightM * heightM);
  const normalizedFfmi = ffmi + 6.1 * (1.8 - heightM);
  const ffmiCategory = classifyFfmi(ffmi, gender);

  // 4. Visceral Fat & Waist-to-Height Ratio
  const hasWaist = typeof input.waistCm === "number" && input.waistCm > 40;
  const whtr = hasWaist ? (input.waistCm as number) / heightCm : null;

  let whtrCategory: BiometricResult["whtrCategory"] = "Needs Waist";
  let whtrTone: ClinicalTone = "cyan";
  if (whtr !== null) {
    if (whtr < 0.5) {
      whtrCategory = "Healthy";
      whtrTone = "emerald";
    } else if (whtr < 0.6) {
      whtrCategory = "Elevated";
      whtrTone = "amber";
    } else {
      whtrCategory = "High";
      whtrTone = "coral";
    }
  }

  // Visceral Fat Rating (1-59 clinical bioimpedance-aligned regression)
  const effectiveWaist = hasWaist
    ? (input.waistCm as number)
    : gender === "male"
      ? 0.45 * heightCm + (bmi - 22) * 2.1
      : 0.42 * heightCm + (bmi - 22) * 1.9;

  const rawVisceral =
    gender === "male"
      ? 0.26 * effectiveWaist + 0.14 * age + 0.42 * bmi - 25.5
      : 0.21 * effectiveWaist + 0.12 * age + 0.36 * bmi - 22.0;

  const visceralFatRating = Math.round(clamp(rawVisceral, 1, 59));
  let visceralTier: VisceralTier = "Healthy";
  let visceralTone: ClinicalTone = "emerald";
  if (visceralFatRating > 15) {
    visceralTier = "High";
    visceralTone = "coral";
  } else if (visceralFatRating >= 13) {
    visceralTier = "Elevated";
    visceralTone = "amber";
  }

  // 5. Cardiorespiratory Fitness (VO2 max)
  const sexCoef = gender === "male" ? 1 : 0;
  const vo2MaxJackson = clamp(
    56.363 + 1.921 * paR - 0.381 * age - 0.754 * bmi + 10.987 * sexCoef,
    18,
    80
  );

  const hrMaxEstimated = 208 - 0.7 * age;
  const hasRhr =
    typeof input.restingHeartRate === "number" &&
    input.restingHeartRate >= 32 &&
    input.restingHeartRate <= 130;

  const vo2MaxUth = hasRhr
    ? clamp(
        15.3 * (hrMaxEstimated / (input.restingHeartRate as number)),
        20,
        85
      )
    : null;

  const vo2MaxPrimary =
    vo2MaxUth !== null ? (vo2MaxJackson + vo2MaxUth) / 2 : vo2MaxJackson;

  const vo2Info = classifyVo2Max(vo2MaxPrimary, age, gender);

  // 6. Metabolic Rate (Mifflin-St Jeor) & Macros
  const bmr =
    10 * weightKg +
    6.25 * heightCm -
    5 * age +
    (gender === "male" ? 5 : -161);
  const tdee = bmr * PA_R_MULTIPLIERS[paR];

  let targetCalories = tdee;
  let proteinPerKg = 1.8;
  let fatShare = 0.28;

  switch (input.goal) {
    case "fat_loss":
      targetCalories = Math.max(bmr * 1.05, tdee - 450);
      proteinPerKg = 2.1;
      fatShare = 0.28;
      break;
    case "recomp":
      targetCalories = tdee - 150;
      proteinPerKg = 2.2;
      fatShare = 0.27;
      break;
    case "lean_bulk":
      targetCalories = tdee + 275;
      proteinPerKg = 2.0;
      fatShare = 0.25;
      break;
    case "maintenance":
    default:
      targetCalories = tdee;
      proteinPerKg = 1.7;
      fatShare = 0.3;
      break;
  }

  const proteinGrams = Math.round(
    clamp(proteinPerKg * leanBodyMassKg * 1.15, 70, 320)
  );
  const proteinCals = proteinGrams * 4;
  const fatCals = targetCalories * fatShare;
  const fatGrams = Math.round(fatCals / 9);
  const remainingCals = Math.max(200, targetCalories - proteinCals - fatCals);
  const carbGrams = Math.round(remainingCals / 4);
  const totalMacroCals = proteinCals + fatGrams * 9 + carbGrams * 4;

  const macros: MacroTargets = {
    targetCalories: Math.round(targetCalories),
    proteinGrams,
    fatGrams,
    carbGrams,
    proteinPct: Math.round((proteinCals / totalMacroCals) * 100),
    fatPct: Math.round(((fatGrams * 9) / totalMacroCals) * 100),
    carbPct: Math.round(((carbGrams * 4) / totalMacroCals) * 100),
  };

  // 7. Biometric-Aware Recommendation Tags & Clinical Insights
  const recommendedTags: string[] = [];
  const insights: string[] = [];

  if (visceralFatRating >= 13 || (whtr !== null && whtr >= 0.5)) {
    recommendedTags.push("HIGH_VISCERAL_FAT");
    insights.push(
      "Central adiposity markers are elevated. Aerobic Zone 2 volume paired with soluble fiber intake preferentially clears visceral fat."
    );
  }

  if (
    vo2Info.classification === "Poor" ||
    vo2Info.classification === "Fair"
  ) {
    recommendedTags.push("LOW_VO2_MAX");
    insights.push(
      `Estimated VO2 max (${vo2MaxPrimary.toFixed(1)} ml/kg/min) sits below optimal longevity percentiles. Adding 1–2 weekly 4×4 interval sessions rapidly raises stroke volume.`
    );
  }

  if (input.goal === "recomp" || input.goal === "fat_loss") {
    recommendedTags.push("RECOMP");
  }

  if (
    bmi >= 25 &&
    ((gender === "male" && ffmi >= 21 && bodyFatPct <= 18) ||
      (gender === "female" && ffmi >= 17.5 && bodyFatPct <= 25))
  ) {
    insights.push(
      `BMI (${bmi.toFixed(1)}) classifies as ${bmiInfo.category}, yet FFMI (${ffmi.toFixed(1)} kg/m²) indicates substantial lean muscle mass rather than excess adiposity.`
    );
  }

  if (recommendedTags.length === 0) {
    recommendedTags.push("OPTIMAL");
    insights.push(
      "Core cardiometabolic and body composition markers are in optimal range. Focus on progressive overload and maintaining aerobic capacity."
    );
  }

  return {
    bmi,
    bmiCategory: bmiInfo.category,
    bmiTone: bmiInfo.tone,
    bodyFatPct,
    bodyFatMethod,
    bodyFatCategory: bfInfo.category,
    bodyFatTone: bfInfo.tone,
    leanBodyMassKg,
    fatMassKg,
    ffmi,
    normalizedFfmi,
    ffmiCategory,
    whtr,
    whtrCategory,
    whtrTone,
    visceralFatRating,
    visceralTier,
    visceralTone,
    vo2MaxJackson,
    vo2MaxUth,
    vo2MaxPrimary,
    vo2Classification: vo2Info.classification,
    vo2Tone: vo2Info.tone,
    hrMaxEstimated,
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    macros,
    recommendedTags,
    insights,
  };
}

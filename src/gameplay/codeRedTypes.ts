export type CodeRedPerspective = 'external_body' | 'internal_dive';

export type CodeRedActionId =
  | 'oxygen_mask'
  | 'epinephrine_iv'
  | 'chest_compression'
  | 'tourniquet_pressure';

export type CodeRedMicroTarget = 'alveoli' | 'vessel' | 'skin';

export interface CodeRedActionConfig {
  id: CodeRedActionId;
  nameFa: string;
  nameEn: string;
  shortNameFa: string;
  shortNameEn: string;
  targetMicroScene: CodeRedMicroTarget;
  targetAnatomyId: string;
  targetOrganFa: string;
  targetOrganEn: string;
  reactionFa: string;
  reactionEn: string;
  vitalImpactFa: string;
  vitalImpactEn: string;
  colorHex: string;
  badgeHex: string;
  accentBorder: string;
  accentGlow: string;
}

export const CODE_RED_ACTIONS: Record<CodeRedActionId, CodeRedActionConfig> = {
  oxygen_mask: {
    id: 'oxygen_mask',
    nameFa: 'ماسک اکسیژن ۱۰۰٪',
    nameEn: 'High-Flow O₂ Mask',
    shortNameFa: 'ماسک اکسیژن',
    shortNameEn: 'Oxygen Mask',
    targetMicroScene: 'alveoli',
    targetAnatomyId: 'alveoli',
    targetOrganFa: 'حبابچه‌های ریه',
    targetOrganEn: 'Pulmonary Alveoli',
    reactionFa:
      'مولکول‌های اکسیژن با فشار وارد حبابچه‌ها شده و گلبول‌های قرمز تیره را در کسری از ثانیه به قرمز روشن اکسیژن‌دار تبدیل می‌کنند.',
    reactionEn:
      'High-flow O₂ floods the alveoli, rapidly re-oxygenating venous red blood cells passing through pulmonary capillaries.',
    vitalImpactFa: 'افزایش اشباع اکسیژن خون شریانی (SpO₂ ↑)',
    vitalImpactEn: 'Blood O₂ Saturation Surge (SpO₂ ↑)',
    colorHex: '#06b6d4',
    badgeHex: '#0891b2',
    accentBorder: 'border-cyan-400/40 hover:border-cyan-300',
    accentGlow: 'shadow-[0_0_24px_rgba(6,182,212,0.22)]',
  },
  epinephrine_iv: {
    id: 'epinephrine_iv',
    nameFa: 'تزریق اپی‌نفرین',
    nameEn: 'Epinephrine IV',
    shortNameFa: 'اپی‌نفرین وریدی',
    shortNameEn: 'Epinephrine IV',
    targetMicroScene: 'vessel',
    targetAnatomyId: 'rbc',
    targetOrganFa: 'رگ خونی و گردش شریانی',
    targetOrganEn: 'Blood Vessel & Arterial Flow',
    reactionFa:
      'آدرنالین در جریان خون آزاد شد؛ ضربان قلب تندتر شده و جریان گلبول‌ها برای نجات اندام‌های حیاتی شتاب می‌گیرد.',
    reactionEn:
      'Epinephrine surges through the bloodstream, accelerating heart rate and blood flow to perfuse vital organs.',
    vitalImpactFa: 'شتاب انقباض قلبی و افزایش فشار خون شریانی',
    vitalImpactEn: 'Cardiac Inotropy & Arterial Blood Pressure Surge',
    colorHex: '#f59e0b',
    badgeHex: '#d97706',
    accentBorder: 'border-amber-400/40 hover:border-amber-300',
    accentGlow: 'shadow-[0_0_24px_rgba(245,158,11,0.22)]',
  },
  chest_compression: {
    id: 'chest_compression',
    nameFa: 'ماساژ قلبی (CPR)',
    nameEn: 'Chest Compressions',
    shortNameFa: 'احیا و ماساژ CPR',
    shortNameEn: 'CPR Compressions',
    targetMicroScene: 'vessel',
    targetAnatomyId: 'rbc',
    targetOrganFa: 'رگ خونی و خون‌رسانی مغزی',
    targetOrganEn: 'Blood Vessel & Cerebral Perfusion',
    reactionFa:
      'فشار ریتمیک قفسه سینه پمپاژ مصنوعی ایجاد کرده و گلبول‌های قرمز حامل اکسیژن را به سمت نورون‌های مغز می‌راند.',
    reactionEn:
      'Rhythmic chest compressions generate artificial forward flow, pushing oxygenated RBCs up to starving brain neurons.',
    vitalImpactFa: 'برقراری پرفیوژن مغزی و گرادیان پرفشار عروقی',
    vitalImpactEn: 'Restores Cerebral Perfusion & Forward Vascular Gradient',
    colorHex: '#ef4444',
    badgeHex: '#dc2626',
    accentBorder: 'border-rose-400/40 hover:border-rose-300',
    accentGlow: 'shadow-[0_0_24px_rgba(239,68,68,0.22)]',
  },
  tourniquet_pressure: {
    id: 'tourniquet_pressure',
    nameFa: 'تورنیکت و فشار مستقیم',
    nameEn: 'Tourniquet & Pressure',
    shortNameFa: 'تورنیکت و پانسمان',
    shortNameEn: 'Tourniquet & Pressure',
    targetMicroScene: 'skin',
    targetAnatomyId: 'epidermis',
    targetOrganFa: 'لایه‌های پوست و عروق سطحی',
    targetOrganEn: 'Skin Layers & Dermal Capillaries',
    reactionFa:
      'فشار موضعی جریان نشت خون را مهار کرده و به پلاکت‌ها فرصت می‌دهد شبکه فیبرین را برای بستن زخم ببافند.',
    reactionEn:
      'Direct pressure slows arterial hemorrhage, giving platelets time to weave a stabilizing fibrin clot.',
    vitalImpactFa: 'کاهش خونریزی فعال و تثبیت حجم در گردش',
    vitalImpactEn: 'Hemorrhage Arrest & Circulatory Volume Preservation',
    colorHex: '#10b981',
    badgeHex: '#059669',
    accentBorder: 'border-emerald-400/40 hover:border-emerald-300',
    accentGlow: 'shadow-[0_0_24px_rgba(16,185,129,0.22)]',
  },
};

export const CODE_RED_ACTION_LIST: readonly CodeRedActionConfig[] = [
  CODE_RED_ACTIONS.oxygen_mask,
  CODE_RED_ACTIONS.epinephrine_iv,
  CODE_RED_ACTIONS.chest_compression,
  CODE_RED_ACTIONS.tourniquet_pressure,
] as const;

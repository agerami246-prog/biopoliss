import type { SystemId } from '../scene/systemRegistry';
import type { CutawayAxis, VisualJuicePulseType } from './v2ExpansionStore';

/**
 * Phase 119: 3-Minute Sponsor & Showcase Auto-Demo Tour
 * Cycles through BioPolis's highest-impact "Show, Don't Tell" scenes with live 3D camera flights.
 */

export interface DemoTourStop {
  id: string;
  durationSec: number;
  titleFa: string;
  titleEn: string;
  highlightFa: string;
  highlightEn: string;
  anatomyId: string;
  systemId: SystemId;
  scale: 'macro' | 'meso' | 'micro';
  cutawayAxis: CutawayAxis;
  xrayFocus: boolean;
  pulseType: VisualJuicePulseType;
}

export const SPONSOR_DEMO_STOPS: readonly DemoTourStop[] = [
  {
    id: 'demo_heart_cutaway',
    durationSec: 35,
    titleFa: '۱. کالبدشناسی زنده و برش چهارحفره‌ای قلب',
    titleEn: '1. Live 3D Anatomy & 4-Chamber Heart Cutaway',
    highlightFa: '۱۰۰٪ رویه‌ای، آفلاین و بهینه برای ۶۰ فریم موبایل — بدون فایل سنگین خارجی',
    highlightEn: '100% procedural, offline-first, mobile 60fps — zero heavy external media',
    anatomyId: 'heart',
    systemId: 'circulatory',
    scale: 'meso',
    cutawayAxis: 'coronal',
    xrayFocus: false,
    pulseType: 'oxygen',
  },
  {
    id: 'demo_xray_lungs',
    durationSec: 35,
    titleFa: '۲. حالت شفاف‌سازی X-Ray و تبادل گاز آلوئولی',
    titleEn: '2. X-Ray Focus & Alveolar Gas Exchange',
    highlightFa: 'الگوبرداری از استانداردهای اطلس ۳D جهان برای آموزش بصری «نگو و نشان بده»',
    highlightEn: 'World-class 3D atlas cutaway patterns built for Show-Don’t-Tell learning',
    anatomyId: 'alveoli',
    systemId: 'respiratory',
    scale: 'micro',
    cutawayAxis: 'off',
    xrayFocus: true,
    pulseType: 'oxygen',
  },
  {
    id: 'demo_immune_battle',
    durationSec: 35,
    titleFa: '۳. گیم‌پلی قهرمانان سلولی و نبرد نوتروفیل',
    titleEn: '3. Cellular Heroes & Neutrophil Defense',
    highlightFa: 'تبدیل فیزیولوژی پیچیده ایمنی به تجربه اکشن، علمی و انگیزه‌بخش',
    highlightEn: 'Turning complex immunology into high-energy, motivating interactive gameplay',
    anatomyId: 'bacteria_pathogen',
    systemId: 'lymphatic',
    scale: 'micro',
    cutawayAxis: 'off',
    xrayFocus: false,
    pulseType: 'shock',
  },
  {
    id: 'demo_neuro_synapse',
    durationSec: 35,
    titleFa: '۴. شکاف سیناپسی، لیگ کنکور و اورژانس ۱۱۵',
    titleEn: '4. Synaptic Cleft, Biology League & 115 EMS',
    highlightFa: 'مخاطب چهارگانه: دانشجویان فوریت/پرستاری، کنکوری‌ها، کودکان اوتیسم و عموم',
    highlightEn: 'Four audiences: EMS/nursing students, exam learners, autism care & general public',
    anatomyId: 'synapse_neurotransmitters',
    systemId: 'nervous',
    scale: 'micro',
    cutawayAxis: 'off',
    xrayFocus: false,
    pulseType: 'neural',
  },
  {
    id: 'demo_traditional_bridge',
    durationSec: 40,
    titleFa: '۵. پل علمی طب ایرانی و فیزیولوژی مدرن (جلد سوم)',
    titleEn: '5. Traditional Medicine & Modern Physiology Bridge (Vol. 3)',
    highlightFa: 'نخستین شبیه‌ساز دوزبانه متصل‌کننده حکمت بوعلی سینا به فیزیولوژی مبتنی بر شواهد',
    highlightEn: 'First bilingual 3D simulator bridging Avicenna’s insights with evidence-based physiology',
    anatomyId: 'hepatic_lobule',
    systemId: 'digestive',
    scale: 'micro',
    cutawayAxis: 'off',
    xrayFocus: false,
    pulseType: 'heal',
  },
];

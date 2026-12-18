import type { LayerId } from './geo';

/* ==========================================================================
   Section 03 · State of Abu Dhabi's Environment — Verified Observatory Data
   - Achievements reflect verified EAD figures with reporting years & sources.
   - Monitoring indicators cite published EAD scopes & counts.
   - Includes a clearly labeled demonstration advisory for interactive map preview.
   ========================================================================== */

export interface ObservatoryAchievement {
  id: string;
  target: number;
  decimals?: number;
  suffix: string;
  labelEn: string;
  labelAr: string;
  unitEn: string;
  unitAr: string;
  periodEn: string;
  periodAr: string;
  sourceEn: string;
  sourceAr: string;
}

export interface ObservatoryMonitor {
  id: 'aqi' | 'marine' | 'groundwater' | 'waste';
  nameEn: string;
  nameAr: string;
  metricEn: string;
  metricAr: string;
}

export interface ObservatoryActiveAlert {
  id: string;
  titleEn: string;
  titleAr: string;
  locationEn: string;
  locationAr: string;
  tagEn: string;
  tagAr: string;
  severity: 'amber' | 'mint';
  mapFocus: {
    center: [number, number];
    zoom: number;
    layer: LayerId;
    label: string;
  };
}

export const OBSERVATORY_ACHIEVEMENTS: ObservatoryAchievement[] = [
  {
    id: 'fisheries',
    target: 100,
    decimals: 0,
    suffix: '%',
    labelEn: 'Sustainable Fisheries',
    labelAr: 'استدامة المصائد السمكية',
    unitEn: 'Sustainable Fisheries Exploitation Index',
    unitAr: 'مؤشر استغلال المصائد السمكية المستدام',
    periodEn: '2025 Reporting Cycle',
    periodAr: 'دورة تقارير 2025',
    sourceEn: 'Source: Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'المصدر: هيئة البيئة – أبوظبي',
  },
  {
    id: 'mangroves',
    target: 40,
    decimals: 0,
    suffix: 'M',
    labelEn: 'Mangroves Planted',
    labelAr: 'أشجار القرم المزروعة',
    unitEn: 'Cumulative Restoration Achievement',
    unitAr: 'إنجاز استعادة تراكمي',
    periodEn: 'Cumulative Restoration · Reported 2023',
    periodAr: 'استعادة تراكمية · تقرير 2023',
    sourceEn: 'Source: Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'المصدر: هيئة البيئة – أبوظبي',
  },
  {
    id: 'protected-areas',
    target: 19,
    decimals: 0,
    suffix: '',
    labelEn: 'Protected Areas',
    labelAr: 'المناطق المحمية',
    unitEn: 'Terrestrial & Marine Reserves',
    unitAr: 'محمية برية وبحرية',
    periodEn: 'Sheikh Zayed Protected Areas Network · Pending Expansion Confirmation',
    periodAr: 'شبكة زايد للمحميات الطبيعية · بانتظار تأكيد التوسعة',
    sourceEn: 'Source: Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'المصدر: هيئة البيئة – أبوظبي',
  },
];

export const OBSERVATORY_MONITORS: ObservatoryMonitor[] = [
  {
    id: 'aqi',
    nameEn: 'Air Quality Index',
    nameAr: 'مؤشر جودة الهواء',
    metricEn: 'Ambient Monitoring Network',
    metricAr: 'شبكة رصد جودة الهواء المحيط',
  },
  {
    id: 'marine',
    nameEn: 'Marine Water Quality',
    nameAr: 'جودة المياه البحرية',
    metricEn: 'Coastal & Offshore Survey',
    metricAr: 'مسح المياه الساحلية والبحرية',
  },
  {
    id: 'groundwater',
    nameEn: 'Groundwater',
    nameAr: 'المياه الجوفية',
    metricEn: '1,544 Monitoring Wells',
    metricAr: '1,544 بئر مراقبة',
  },
  {
    id: 'waste',
    nameEn: 'Waste Management',
    nameAr: 'إدارة النفايات',
    metricEn: 'Emirate Waste Registry',
    metricAr: 'سجل إدارة النفايات في الإمارة',
  },
];

export const OBSERVATORY_ACTIVE_ALERTS: ObservatoryActiveAlert[] = [
  {
    id: 'alert-dust-advisory',
    titleEn: 'Ambient Dust & Air Quality Advisory',
    titleAr: 'تنبيه الغبار وجودة الهواء المحيط',
    locationEn: 'Abu Dhabi Urban & Coastal Corridor',
    locationAr: 'الممر الحضري والساحلي لأبوظبي',
    tagEn: 'Active Advisory · Demo',
    tagAr: 'تنبيه نشط · تجريبي',
    severity: 'amber',
    mapFocus: {
      center: [54.37, 24.48],
      zoom: 10.6,
      layer: 'air',
      label: 'Abu Dhabi Urban Air Monitoring Zone',
    },
  },
];

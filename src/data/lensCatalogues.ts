import { APPLICATIONS } from './resources';
import type { LayerId } from './geo';

/* ==========================================================================
   Environmental Data Lens — Verified Theme & Catalogue Content
   - No fabricated dataset counts, observation years, update frequencies,
     or unconfirmed AI model associations.
   - Preview on Map is enabled only for catalogues with spatial layers
     available in the GIS explorer (src/data/geo.ts).
   ========================================================================== */

export type EnvironmentalTheme = 'all' | 'air' | 'water' | 'land' | 'wildlife' | 'waste';

export interface LensThemeMeta {
  id: EnvironmentalTheme;
  index: string;
  en: string;
  ar: string;
  lensLabelEn: string;
  lensLabelAr: string;
  descEn: string;
  descAr: string;
  image: string;
  accent: string;
  accentSoft: string;
  angleDeg: number;
}

export interface LensApplicationLink {
  id: string;
  en: string;
  ar: string;
}

export interface LensCatalogueItem {
  id: string;
  sourceCatId: string;
  theme: Exclude<EnvironmentalTheme, 'all'>;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  image: string;
  /** Displayed only where spatial coverage is confirmed */
  coverageEn?: string;
  coverageAr?: string;
  ownerEn: string;
  ownerAr: string;
  /** Displayed only where AI model associations are confirmed */
  aiModels?: { en: string; ar: string }[];
  /** Confirmed related EDP applications */
  applications?: LensApplicationLink[];
  /** Present only for catalogues with available spatial layers */
  mapFocus?: {
    center: [number, number];
    zoom: number;
    layer: LayerId;
    label: string;
  };
}

export const LENS_THEMES: Record<EnvironmentalTheme, LensThemeMeta> = {
  all: {
    id: 'all',
    index: '00',
    en: 'Our Environment',
    ar: 'بيئتنا',
    lensLabelEn: 'Environmental Overview',
    lensLabelAr: 'نظرة بيئية شاملة',
    descEn:
      'Discover environmental information across atmospheric, marine, terrestrial and ecological domains.',
    descAr:
      'اكتشف المعلومات البيئية عبر المجالات الجوية والبحرية والبرية والبيئية.',
    image: '/images/lens-overview.jpg',
    accent: '#26D0CE',
    accentSoft: 'rgba(38, 208, 206, 0.28)',
    angleDeg: 0,
  },
  air: {
    id: 'air',
    index: '01',
    en: 'Air',
    ar: 'الهواء',
    lensLabelEn: 'Atmospheric Environment',
    lensLabelAr: 'البيئة الجوية',
    descEn:
      'Ambient air quality monitoring, pollutant observations and atmospheric information across Abu Dhabi.',
    descAr:
      'مراقبة جودة الهواء المحيط ورصد الملوثات والمعلومات الجوية عبر إمارة أبوظبي.',
    image: '/images/lens-air.jpg',
    accent: '#56B4E9',
    accentSoft: 'rgba(86, 180, 233, 0.28)',
    angleDeg: 0,
  },
  water: {
    id: 'water',
    index: '02',
    en: 'Water',
    ar: 'المياه',
    lensLabelEn: 'Marine & Water Environment',
    lensLabelAr: 'البيئة البحرية والمياه',
    descEn:
      'Coastal marine water quality, sustainable fisheries and groundwater aquifer information.',
    descAr:
      'جودة المياه البحرية الساحلية والثروة السمكية المستدامة ومعلومات خزانات المياه الجوفية.',
    image: '/images/lens-marine.jpg',
    accent: '#26D0CE',
    accentSoft: 'rgba(38, 208, 206, 0.28)',
    angleDeg: 288,
  },
  waste: {
    id: 'waste',
    index: '05',
    en: 'Waste',
    ar: 'النفايات',
    lensLabelEn: 'Waste & Circular Systems',
    lensLabelAr: 'النفايات والاقتصاد الدائري',
    descEn:
      'Waste stream monitoring, material recovery infrastructure and environmental compliance information.',
    descAr:
      'متابعة تدفقات النفايات وبنية استرداد المواد ومعلومات الامتثال البيئي.',
    image: '/images/hero-coast.jpg',
    accent: '#A48CEB',
    accentSoft: 'rgba(164, 140, 235, 0.26)',
    angleDeg: 216,
  },
  land: {
    id: 'land',
    index: '03',
    en: 'Land',
    ar: 'الأراضي',
    lensLabelEn: 'Land & Soil Environment',
    lensLabelAr: 'الأراضي والتربة',
    descEn:
      'Desert terrain, soil classifications and terrestrial land cover information across the emirate.',
    descAr:
      'التضاريس الصحراوية وتصنيفات التربة ومعلومات الغطاء الأرضي عبر الإمارة.',
    image: '/images/desert.jpg',
    accent: '#D9B26A',
    accentSoft: 'rgba(217, 178, 106, 0.26)',
    angleDeg: 72,
  },
  wildlife: {
    id: 'wildlife',
    index: '04',
    en: 'Wildlife',
    ar: 'الحياة الفطرية',
    lensLabelEn: 'Habitats & Protected Areas',
    lensLabelAr: 'الموائل والمناطق المحمية',
    descEn:
      'Mangrove ecosystems, native wildlife habitats and designated protected areas across Abu Dhabi.',
    descAr:
      'أنظمة أشجار القرم وموائل الحياة الفطرية الأصيلة والمناطق المحمية في إمارة أبوظبي.',
    image: '/images/mangroves.jpg',
    accent: '#5CD68D',
    accentSoft: 'rgba(92, 214, 141, 0.26)',
    angleDeg: 144,
  },
};

export const RADIAL_THEMES: Exclude<EnvironmentalTheme, 'all'>[] = [
  'air',
  'water',
  'waste',
  'land',
  'wildlife',
];

function pickApplications(ids: string[]): LensApplicationLink[] {
  return ids
    .map((id) => APPLICATIONS.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a))
    .map((a) => ({ id: a.id, en: a.name, ar: a.nameAr }));
}

export const LENS_CATALOGUES: LensCatalogueItem[] = [
  {
    id: 'air-quality',
    sourceCatId: 'cat-1',
    theme: 'air',
    nameEn: 'Air Quality',
    nameAr: 'جودة الهواء',
    descEn:
      'Explore ambient air quality monitoring records, pollutant observations and associated environmental information.',
    descAr:
      'استكشف سجلات رصد جودة الهواء المحيط وملاحظات الملوثات والمعلومات البيئية المرتبطة بها.',
    image: '/images/lens-air.jpg',
    coverageEn: 'Emirate of Abu Dhabi',
    coverageAr: 'إمارة أبوظبي',
    ownerEn: 'Environment Agency – Abu Dhabi (EAD)',
    ownerAr: 'هيئة البيئة – أبوظبي',
    applications: pickApplications(['app-1', 'app-2', 'app-3']),
    mapFocus: {
      center: [54.45, 24.45],
      zoom: 9.4,
      layer: 'air',
      label: 'Air Quality Stations',
    },
  },
  {
    id: 'marine-water-quality',
    sourceCatId: 'cat-2',
    theme: 'water',
    nameEn: 'Marine Water Quality',
    nameAr: 'جودة المياه البحرية',
    descEn:
      'Explore coastal and offshore marine water quality observations, physico-chemical indicators and marine survey records.',
    descAr:
      'استكشف ملاحظات جودة المياه البحرية الساحلية والبحرية والمؤشرات الفيزيائية والكيميائية وسجلات المسوحات البحرية.',
    image: '/images/lens-marine.jpg',
    coverageEn: 'Coastal & Marine Waters of Abu Dhabi',
    coverageAr: 'المياه الساحلية والبحرية لإمارة أبوظبي',
    ownerEn: 'Environment Agency – Abu Dhabi (EAD)',
    ownerAr: 'هيئة البيئة – أبوظبي',
    aiModels: [
      { en: 'Oil Spill Monitoring', ar: 'رصد التسربات النفطية' },
      { en: 'Marine Debris', ar: 'النفايات البحرية' },
      { en: 'Algal Bloom', ar: 'ازدهار الطحالب' },
      { en: 'Outfall Monitoring', ar: 'مراقبة المصبات البحرية' },
      { en: 'Dredging Detection', ar: 'رصد أعمال التجريف' },
      { en: 'Fish Species Identification', ar: 'تحديد أنواع الأسماك' },
      { en: 'Jaywan Habitat', ar: 'موائل جيوان' },
    ],
    applications: pickApplications(['app-4', 'app-5', 'app-8']),
    mapFocus: {
      center: [53.25, 24.28],
      zoom: 8.6,
      layer: 'protected',
      label: 'Marawah Marine Biosphere Reserve',
    },
  },
  {
    id: 'fisheries',
    sourceCatId: 'cat-2',
    theme: 'water',
    nameEn: 'Fisheries',
    nameAr: 'الثروة السمكية',
    descEn:
      'Explore fisheries resource assessments, catch statistics and sustainable marine management information.',
    descAr:
      'استكشف تقييمات الموارد السمكية وإحصاءات الصيد ومعلومات الإدارة البحرية المستدامة.',
    image: '/images/lens-marine.jpg',
    coverageEn: 'Abu Dhabi Marine Waters',
    coverageAr: 'المياه البحرية لإمارة أبوظبي',
    ownerEn: 'Environment Agency – Abu Dhabi (EAD)',
    ownerAr: 'هيئة البيئة – أبوظبي',
    applications: pickApplications(['app-7', 'app-6']),
  },
  {
    id: 'groundwater',
    sourceCatId: 'cat-3',
    theme: 'water',
    nameEn: 'Groundwater',
    nameAr: 'المياه الجوفية',
    descEn:
      'Explore observation well records, aquifer characteristics and groundwater monitoring information.',
    descAr:
      'استكشف سجلات آبار المراقبة وخصائص الخزانات الجوفية ومعلومات رصد المياه الجوفية.',
    image: '/images/groundwater.jpg',
    coverageEn: 'Emirate of Abu Dhabi',
    coverageAr: 'إمارة أبوظبي',
    ownerEn: 'Environment Agency – Abu Dhabi (EAD)',
    ownerAr: 'هيئة البيئة – أبوظبي',
    applications: pickApplications(['app-9', 'app-10']),
    mapFocus: {
      center: [53.78, 23.12],
      zoom: 8.2,
      layer: 'groundwater',
      label: 'Groundwater Observation Wells',
    },
  },
  {
    id: 'soil',
    sourceCatId: 'cat-7',
    theme: 'land',
    nameEn: 'Soil',
    nameAr: 'التربة',
    descEn:
      'Explore soil classification, land cover characteristics and terrestrial survey information.',
    descAr:
      'استكشف تصنيفات التربة وخصائص الغطاء الأرضي ومعلومات المسوحات البرية.',
    image: '/images/desert.jpg',
    coverageEn: 'Emirate of Abu Dhabi',
    coverageAr: 'إمارة أبوظبي',
    ownerEn: 'Environment Agency – Abu Dhabi (EAD)',
    ownerAr: 'هيئة البيئة – أبوظبي',
    applications: pickApplications(['app-19', 'app-20', 'app-21']),
  },
  {
    id: 'ecosystem',
    sourceCatId: 'cat-4',
    theme: 'wildlife',
    nameEn: 'Ecosystem',
    nameAr: 'النظم البيئية',
    descEn:
      'Explore coastal and terrestrial habitats, mangrove ecosystems and species distribution information.',
    descAr:
      'استكشف الموائل الساحلية والبرية وأنظمة أشجار القرم ومعلومات توزيع الأنواع.',
    image: '/images/mangroves.jpg',
    coverageEn: 'Emirate of Abu Dhabi',
    coverageAr: 'إمارة أبوظبي',
    ownerEn: 'Environment Agency – Abu Dhabi (EAD)',
    ownerAr: 'هيئة البيئة – أبوظبي',
    applications: pickApplications(['app-11', 'app-13', 'app-14']),
    mapFocus: {
      center: [54.46, 24.49],
      zoom: 10.2,
      layer: 'mangroves',
      label: 'Mangrove Extent',
    },
  },
  {
    id: 'protected-area',
    sourceCatId: 'cat-4',
    theme: 'wildlife',
    nameEn: 'Protected Area',
    nameAr: 'المناطق المحمية',
    descEn:
      'Explore designated terrestrial and marine protected areas, conservation boundaries and management zones.',
    descAr:
      'استكشف المناطق المحمية البرية والبحرية المعتمدة وحدود الحماية ومناطق الإدارة.',
    image: '/images/mangroves.jpg',
    coverageEn: 'Emirate of Abu Dhabi',
    coverageAr: 'إمارة أبوظبي',
    ownerEn: 'Environment Agency – Abu Dhabi (EAD)',
    ownerAr: 'هيئة البيئة – أبوظبي',
    applications: pickApplications(['app-12', 'app-15']),
    mapFocus: {
      center: [54.61, 24.26],
      zoom: 9.8,
      layer: 'protected',
      label: 'Protected Areas',
    },
  },
  {
    id: 'waste-management',
    sourceCatId: 'cat-6',
    theme: 'waste',
    nameEn: 'Waste Management',
    nameAr: 'إدارة النفايات',
    descEn:
      'Explore waste stream monitoring, recovery infrastructure and environmental compliance information.',
    descAr:
      'استكشف متابعة تدفقات النفايات وبنية الاسترداد ومعلومات الامتثال البيئي.',
    image: '/images/hero-coast.jpg',
    coverageEn: 'Emirate of Abu Dhabi',
    coverageAr: 'إمارة أبوظبي',
    ownerEn: 'Environment Agency – Abu Dhabi (EAD)',
    ownerAr: 'هيئة البيئة – أبوظبي',
    applications: pickApplications(['app-22', 'app-23', 'app-24']),
  },
];

/* ==========================================================================
   Section 05 · AI Environmental Intelligence — Models & Guided Platform Q&A
   - Proposed AI model categories aligned with EAD environmental domains.
   - Clearly labelled demonstration imagery and detection overlays until
     verified live AI inference endpoints are connected.
   - Zero fabricated AI telemetry, accuracy percentages, or synthetic live data.
   ========================================================================== */

import type { LayerId } from './geo';

export type AiModelId = 'oil-spill' | 'algal-bloom' | 'change' | 'vegetation' | 'dredging';

export interface AiCapability {
  id: 'detect' | 'map' | 'track' | 'classify' | 'compare' | 'monitor';
  labelEn: string;
  labelAr: string;
}

export interface AiDetectionPolygon {
  d: string;
  fill: string;
  stroke: string;
}

export interface AiModelDef {
  id: AiModelId;
  titleEn: string;
  titleAr: string;
  shortEn: string;
  shortAr: string;
  descEn: string;
  descAr: string;
  image: string;
  capabilities: AiCapability[];
  overlayAccent: string;
  overlayTint: string;
  polygons: AiDetectionPolygon[];
  relatedCatalogueId: string;
  mapFocus: {
    center: [number, number];
    zoom: number;
    layer: LayerId;
    label: string;
  };
}

export interface SuggestedQuestion {
  id: string;
  icon: 'air' | 'marine' | 'biodiversity' | 'land';
  modelId?: AiModelId;
  questionEn: string;
  questionAr: string;
  summaryEn: string;
  summaryAr: string;
  catalogueId: string;
  catalogueLabelEn: string;
  catalogueLabelAr: string;
  sourceEn: string;
  sourceAr: string;
  mapFocus: {
    center: [number, number];
    zoom: number;
    layer: LayerId;
    label: string;
  };
}

export const AI_MODELS: AiModelDef[] = [
  {
    id: 'oil-spill',
    titleEn: 'Oil Spill Detection',
    titleAr: 'كشف التسرب النفطي',
    shortEn: 'Oil Spill Detection',
    shortAr: 'كشف التسرب النفطي',
    descEn:
      'Analyses marine satellite imagery to flag potential surface oil slicks and support rapid coastal response coordination.',
    descAr:
      'يحلل الصور الفضائية البحرية لرصد البقع النفطية المحتملة ودعم سرعة الاستجابة الساحلية.',
    image: '/images/hero-coast.jpg',
    capabilities: [
      { id: 'detect', labelEn: 'Detect', labelAr: 'كشف' },
      { id: 'map', labelEn: 'Map', labelAr: 'تخطيط' },
      { id: 'track', labelEn: 'Track', labelAr: 'تتبع' },
    ],
    overlayAccent: '#F59E0B',
    overlayTint: 'rgba(245, 158, 11, 0.24)',
    polygons: [
      {
        d: 'M 58 29 C 64 23, 74 24, 79 32 C 82 39, 77 47, 68 46 C 59 45, 53 36, 58 29 Z',
        fill: 'rgba(245, 158, 11, 0.36)',
        stroke: '#FCD34D',
      },
      {
        d: 'M 75 53 C 81 48, 89 51, 91 58 C 92 64, 84 68, 77 64 C 72 61, 72 56, 75 53 Z',
        fill: 'rgba(251, 146, 60, 0.32)',
        stroke: '#FDBA74',
      },
    ],
    relatedCatalogueId: 'cat-marine',
    mapFocus: {
      center: [53.48, 24.16],
      zoom: 9.8,
      layer: 'protected',
      label: 'Marine Monitoring Sector',
    },
  },
  {
    id: 'algal-bloom',
    titleEn: 'Algal Bloom Detection',
    titleAr: 'كشف ازدهار الطحالب',
    shortEn: 'Algal Bloom Detection',
    shortAr: 'كشف ازدهار الطحالب',
    descEn:
      'Identifies and maps potential algal blooms from satellite imagery to support marine ecosystem monitoring.',
    descAr:
      'يحدد ويرسم خرائط ازدهار الطحالب المحتمل عبر الصور الفضائية لدعم مراقبة النظم البيئية البحرية.',
    image: '/images/lens-overview.jpg',
    capabilities: [
      { id: 'detect', labelEn: 'Detect', labelAr: 'كشف' },
      { id: 'map', labelEn: 'Map', labelAr: 'تخطيط' },
      { id: 'track', labelEn: 'Track', labelAr: 'تتبع' },
    ],
    overlayAccent: '#34F599',
    overlayTint: 'rgba(52, 245, 153, 0.28)',
    polygons: [
      {
        d: 'M 51 58 C 56 50, 68 49, 74 56 C 78 63, 74 74, 63 76 C 53 77, 46 66, 51 58 Z',
        fill: 'rgba(52, 245, 153, 0.42)',
        stroke: '#86EFAC',
      },
      {
        d: 'M 67 27 C 74 20, 86 22, 90 31 C 93 40, 86 49, 75 46 C 66 43, 62 33, 67 27 Z',
        fill: 'rgba(34, 211, 153, 0.4)',
        stroke: '#6EE7B7',
      },
      {
        d: 'M 56 34 C 59 30, 65 31, 66 36 C 67 40, 61 42, 57 40 C 54 38, 54 36, 56 34 Z',
        fill: 'rgba(74, 222, 128, 0.36)',
        stroke: '#A7F3D0',
      },
    ],
    relatedCatalogueId: 'cat-marine',
    mapFocus: {
      center: [54.41, 24.58],
      zoom: 10.6,
      layer: 'protected',
      label: 'Abu Dhabi Coastal Marine Sector',
    },
  },
  {
    id: 'change',
    titleEn: 'Change Detection',
    titleAr: 'رصد التغير البيئي',
    shortEn: 'Change Detection',
    shortAr: 'رصد التغير البيئي',
    descEn:
      'Compares multi-temporal satellite scenes to highlight land-cover transitions and coastal shoreline evolution.',
    descAr:
      'يقارن المشاهد الفضائية متعددة الفترات الزمنية لإبراز تغيرات الغطاء الأرضي وتطور السواحل.',
    image: '/images/abudhabi-sat.jpg',
    capabilities: [
      { id: 'compare', labelEn: 'Compare', labelAr: 'مقارنة' },
      { id: 'map', labelEn: 'Map', labelAr: 'تخطيط' },
      { id: 'track', labelEn: 'Track', labelAr: 'تتبع' },
    ],
    overlayAccent: '#38BDF8',
    overlayTint: 'rgba(56, 189, 248, 0.26)',
    polygons: [
      {
        d: 'M 54 31 C 61 26, 71 28, 74 37 C 76 45, 66 50, 58 47 C 51 44, 50 35, 54 31 Z',
        fill: 'rgba(56, 189, 248, 0.34)',
        stroke: '#7DD3FC',
      },
      {
        d: 'M 71 55 C 78 49, 89 51, 92 60 C 94 68, 84 74, 75 70 C 68 67, 67 59, 71 55 Z',
        fill: 'rgba(99, 102, 241, 0.3)',
        stroke: '#A5B4FC',
      },
    ],
    relatedCatalogueId: 'cat-land',
    mapFocus: {
      center: [54.42, 24.47],
      zoom: 10.6,
      layer: 'protected',
      label: 'Abu Dhabi Island & Coast',
    },
  },
  {
    id: 'vegetation',
    titleEn: 'Vegetation Monitoring',
    titleAr: 'مراقبة الغطاء النباتي',
    shortEn: 'Vegetation Monitoring',
    shortAr: 'مراقبة الغطاء النباتي',
    descEn:
      'Assesses coastal mangrove canopies and terrestrial vegetation coverage to support habitat conservation planning.',
    descAr:
      'يقيّم كثافة أشجار القرم الساحلية والغطاء النباتي البري لدعم تخطيط صون الموائل الطبيعية.',
    image: '/images/mangroves.jpg',
    capabilities: [
      { id: 'classify', labelEn: 'Classify', labelAr: 'تصنيف' },
      { id: 'map', labelEn: 'Map', labelAr: 'تخطيط' },
      { id: 'monitor', labelEn: 'Monitor', labelAr: 'مراقبة' },
    ],
    overlayAccent: '#4ADE80',
    overlayTint: 'rgba(74, 222, 128, 0.28)',
    polygons: [
      {
        d: 'M 52 27 C 60 19, 76 20, 82 31 C 86 42, 76 52, 62 49 C 51 46, 47 34, 52 27 Z',
        fill: 'rgba(74, 222, 128, 0.36)',
        stroke: '#86EFAC',
      },
      {
        d: 'M 63 59 C 72 52, 87 54, 91 65 C 93 74, 81 80, 68 76 C 59 73, 57 64, 63 59 Z',
        fill: 'rgba(52, 211, 153, 0.34)',
        stroke: '#6EE7B7',
      },
    ],
    relatedCatalogueId: 'cat-biodiversity',
    mapFocus: {
      center: [54.43, 24.44],
      zoom: 11.2,
      layer: 'mangroves',
      label: 'Mangrove National Park',
    },
  },
  {
    id: 'dredging',
    titleEn: 'Dredging Detection',
    titleAr: 'رصد أعمال التجريف',
    shortEn: 'Dredging Detection',
    shortAr: 'رصد أعمال التجريف',
    descEn:
      'Highlights nearshore sediment plumes and marine dredging activity to support coastal environmental oversight.',
    descAr:
      'يبرز تيارات الرواسب القريبة من الشاطئ وأنشطة التجريف البحري لدعم الرقابة البيئية الساحلية.',
    image: '/images/marine.jpg',
    capabilities: [
      { id: 'detect', labelEn: 'Detect', labelAr: 'كشف' },
      { id: 'map', labelEn: 'Map', labelAr: 'تخطيط' },
      { id: 'monitor', labelEn: 'Monitor', labelAr: 'مراقبة' },
    ],
    overlayAccent: '#22D3EE',
    overlayTint: 'rgba(34, 211, 238, 0.26)',
    polygons: [
      {
        d: 'M 55 43 C 63 35, 78 36, 84 45 C 88 54, 79 62, 66 60 C 55 58, 50 49, 55 43 Z',
        fill: 'rgba(34, 211, 238, 0.34)',
        stroke: '#67E8F9',
      },
      {
        d: 'M 75 23 C 81 19, 89 20, 92 27 C 93 33, 86 36, 79 34 C 74 32, 72 26, 75 23 Z',
        fill: 'rgba(56, 189, 248, 0.32)',
        stroke: '#7DD3FC',
      },
    ],
    relatedCatalogueId: 'cat-marine',
    mapFocus: {
      center: [54.41, 24.58],
      zoom: 10.6,
      layer: 'protected',
      label: 'Abu Dhabi Coastal Marine Sector',
    },
  },
];

export const SUGGESTED_QUESTIONS: SuggestedQuestion[] = [
  {
    id: 'q-air',
    icon: 'air',
    questionEn: 'What air quality data is available?',
    questionAr: 'ما بيانات جودة الهواء المتوفرة؟',
    summaryEn:
      'EDP provides access to EAD’s Ambient Air Quality Catalogue, covering regional monitoring coverage, pollutant records and spatial observation zones across Abu Dhabi.',
    summaryAr:
      'توفر المنصة الوصول إلى فهرس جودة الهواء المحيط لدى هيئة البيئة – أبوظبي، بما يشمل تغطية الرصد وسجلات الملوثات ونطاقات المراقبة المكانية.',
    catalogueId: 'cat-air',
    catalogueLabelEn: 'Air Quality Catalogue',
    catalogueLabelAr: 'فهرس جودة الهواء',
    sourceEn: 'Source: Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'المصدر: هيئة البيئة – أبوظبي',
    mapFocus: {
      center: [54.37, 24.48],
      zoom: 10.6,
      layer: 'air',
      label: 'Abu Dhabi Urban Air Monitoring Zone',
    },
  },
  {
    id: 'q-marine',
    icon: 'marine',
    questionEn: 'Explore marine monitoring.',
    questionAr: 'استكشف الرصد البحري.',
    summaryEn:
      'Marine monitoring resources include coastal and offshore water quality sectors, fisheries assessments and satellite-assisted algal bloom and coastal oversight catalogues.',
    summaryAr:
      'تشمل موارد الرصد البحري قطاعات جودة المياه الساحلية والبحرية وتقييمات المصائد وفهارس المراقبة الساحلية عبر الأقمار الصناعية.',
    catalogueId: 'cat-marine',
    catalogueLabelEn: 'Marine Water Quality Catalogue',
    catalogueLabelAr: 'فهرس جودة المياه البحرية',
    sourceEn: 'Source: Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'المصدر: هيئة البيئة – أبوظبي',
    mapFocus: {
      center: [54.41, 24.58],
      zoom: 10.4,
      layer: 'protected',
      label: 'Abu Dhabi Coastal Marine Sector',
    },
  },
  {
    id: 'q-biodiversity',
    icon: 'biodiversity',
    questionEn: 'Find biodiversity information.',
    questionAr: 'ابحث عن معلومات التنوع البيولوجي.',
    summaryEn:
      'Explore the Biodiversity Catalogue covering the Sheikh Zayed Protected Areas Network, coastal mangrove ecosystems, Ramsar wetlands and terrestrial reserves across Abu Dhabi.',
    summaryAr:
      'استكشف فهرس التنوع البيولوجي الذي يغطي شبكة زايد للمحميات الطبيعية ونظم القرم الساحلية والأراضي الرطبة والمحميات البرية في أبوظبي.',
    catalogueId: 'cat-biodiversity',
    catalogueLabelEn: 'Biodiversity Catalogue',
    catalogueLabelAr: 'فهرس التنوع البيولوجي',
    sourceEn: 'Source: Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'المصدر: هيئة البيئة – أبوظبي',
    mapFocus: {
      center: [53.25, 24.28],
      zoom: 9.6,
      layer: 'protected',
      label: 'Marawah Marine Biosphere Reserve',
    },
  },
];

export const MODEL_QUESTIONS: Record<AiModelId, SuggestedQuestion[]> = {
  'oil-spill': [
    {
      id: 'q-oil-1',
      icon: 'marine',
      modelId: 'oil-spill',
      questionEn: 'How are oil spills detected?',
      questionAr: 'كيف يتم كشف التسرب النفطي؟',
      summaryEn:
        'Satellite-assisted marine oversight helps identify potential surface slick anomalies across Abu Dhabi’s coastal waters to support EAD’s marine monitoring workflows.',
      summaryAr:
        'تساعد المراقبة البحرية عبر الأقمار الصناعية في رصد البقع السطحية المحتملة عبر المياه الساحلية لأبوظبي لدعم عمليات الرصد البحري.',
      catalogueId: 'marine-water-quality',
      catalogueLabelEn: 'Marine Water Quality Catalogue',
      catalogueLabelAr: 'فهرس جودة المياه البحرية',
      sourceEn: 'Source: Environment Agency – Abu Dhabi (EAD)',
      sourceAr: 'المصدر: هيئة البيئة – أبوظبي',
      mapFocus: {
        center: [53.48, 24.16],
        zoom: 9.8,
        layer: 'protected',
        label: 'Al Mirfa Marine Monitoring Sector',
      },
    },
    SUGGESTED_QUESTIONS[1],
    SUGGESTED_QUESTIONS[2],
  ],
  'algal-bloom': [
    {
      id: 'q-algal-1',
      icon: 'marine',
      modelId: 'algal-bloom',
      questionEn: 'How are algal blooms tracked?',
      questionAr: 'كيف تتم مراقبة ازدهار الطحالب؟',
      summaryEn:
        'EDP connects satellite optical imagery with EAD’s Marine Water Quality monitoring sectors to track coastal water conditions and flag potential algal bloom zones.',
      summaryAr:
        'تربط المنصة الصور الفضائية بقطاعات رصد جودة المياه البحرية لدى هيئة البيئة – أبوظبي لمتابعة حالة المياه الساحلية ورصد مناطق ازدهار الطحالب.',
      catalogueId: 'marine-water-quality',
      catalogueLabelEn: 'Marine Water Quality Catalogue',
      catalogueLabelAr: 'فهرس جودة المياه البحرية',
      sourceEn: 'Source: Environment Agency – Abu Dhabi (EAD)',
      sourceAr: 'المصدر: هيئة البيئة – أبوظبي',
      mapFocus: {
        center: [54.41, 24.58],
        zoom: 10.6,
        layer: 'protected',
        label: 'Abu Dhabi Coastal Marine Sector',
      },
    },
    SUGGESTED_QUESTIONS[0],
    SUGGESTED_QUESTIONS[2],
  ],
  change: [
    {
      id: 'q-change-1',
      icon: 'land',
      modelId: 'change',
      questionEn: 'How is land change tracked?',
      questionAr: 'كيف يتم تتبع تغيرات الأراضي؟',
      summaryEn:
        'Multi-temporal satellite analysis highlights shoreline evolution and land-cover transitions, linking directly with EAD’s Soil and geospatial reference catalogues.',
      summaryAr:
        'يبرز التحليل الفضائي متعدد الفترات تطور السواحل وتحولات الغطاء الأرضي، مع الربط المباشر بفهارس التربة والمراجع الجغرافية لدى هيئة البيئة.',
      catalogueId: 'soil',
      catalogueLabelEn: 'Soil Catalogue',
      catalogueLabelAr: 'فهرس التربة',
      sourceEn: 'Source: Environment Agency – Abu Dhabi (EAD)',
      sourceAr: 'المصدر: هيئة البيئة – أبوظبي',
      mapFocus: {
        center: [54.42, 24.47],
        zoom: 10.6,
        layer: 'protected',
        label: 'Abu Dhabi Island & Coast',
      },
    },
    SUGGESTED_QUESTIONS[0],
    SUGGESTED_QUESTIONS[1],
  ],
  vegetation: [
    {
      id: 'q-veg-1',
      icon: 'biodiversity',
      modelId: 'vegetation',
      questionEn: 'How are mangroves monitored?',
      questionAr: 'كيف تتم مراقبة أشجار القرم؟',
      summaryEn:
        'Remote-sensing vegetation monitoring supports EAD’s coastal mangrove conservation and the Sheikh Zayed Protected Areas Network across intertidal and terrestrial habitats.',
      summaryAr:
        'تدعم مراقبة الغطاء النباتي بالاستشعار عن بُعد جهود صون أشجار القرم الساحلية وشبكة زايد للمحميات الطبيعية عبر الموائل البحرية والبرية.',
      catalogueId: 'protected-area',
      catalogueLabelEn: 'Protected Areas Catalogue',
      catalogueLabelAr: 'فهرس المناطق المحمية',
      sourceEn: 'Source: Environment Agency – Abu Dhabi (EAD)',
      sourceAr: 'المصدر: هيئة البيئة – أبوظبي',
      mapFocus: {
        center: [54.43, 24.44],
        zoom: 11.2,
        layer: 'mangroves',
        label: 'Mangrove National Park',
      },
    },
    SUGGESTED_QUESTIONS[2],
    SUGGESTED_QUESTIONS[1],
  ],
  dredging: [
    {
      id: 'q-dredge-1',
      icon: 'marine',
      modelId: 'dredging',
      questionEn: 'How is dredging monitored?',
      questionAr: 'كيف تتم مراقبة أعمال التجريف؟',
      summaryEn:
        'Satellite coastal imagery helps identify nearshore sediment plumes and dredging footprints to support EAD’s coastal water quality and marine habitat oversight.',
      summaryAr:
        'تساعد الصور الفضائية الساحلية في رصد تيارات الرواسب وأنشطة التجريف لدعم مراقبة جودة المياه والموائل البحرية.',
      catalogueId: 'marine-water-quality',
      catalogueLabelEn: 'Marine Water Quality Catalogue',
      catalogueLabelAr: 'فهرس جودة المياه البحرية',
      sourceEn: 'Source: Environment Agency – Abu Dhabi (EAD)',
      sourceAr: 'المصدر: هيئة البيئة – أبوظبي',
      mapFocus: {
        center: [54.41, 24.58],
        zoom: 10.6,
        layer: 'protected',
        label: 'Abu Dhabi Coastal Marine Sector',
      },
    },
    SUGGESTED_QUESTIONS[1],
    SUGGESTED_QUESTIONS[0],
  ],
};

/** Identify if a natural-language question corresponds to a specific AI Studio model.
 *  Returns null for unrelated questions so the current visualization is preserved. */
export function detectModelFromQuestion(rawQuery: string): AiModelId | null {
  const q = rawQuery.trim().toLowerCase();
  if (/oil\s*spill|oil\b|slick|hydrocarbon|نفط|تسرب/.test(q)) return 'oil-spill';
  if (/algal|algae|bloom|red\s*tide|chlorophyll|طحالب|ازدهار/.test(q)) return 'algal-bloom';
  if (/change\s*detect|land[\s-]*cover|shoreline|urban\s*change|تغير|السواحل|الغطاء الأرضي/.test(q)) return 'change';
  if (/vegetation|mangrove|canopy|plant|flora|غطاء نباتي|قرم/.test(q)) return 'vegetation';
  if (/dredg|sediment|plume|تجريف|رواسب/.test(q)) return 'dredging';
  return null;
}

/** Route a custom user query to the closest verified EDP domain without fabricating AI answers. */
export function resolveGuidedResponse(rawQuery: string): {
  response: SuggestedQuestion;
  matchedModel: AiModelId | null;
} {
  const matchedModel = detectModelFromQuestion(rawQuery);
  if (matchedModel) {
    return { response: MODEL_QUESTIONS[matchedModel][0], matchedModel };
  }
  const q = rawQuery.trim().toLowerCase();
  if (/air|aqi|pm|dust|emission|هواء|غبار/.test(q)) {
    return { response: SUGGESTED_QUESTIONS[0], matchedModel: null };
  }
  if (/marine|water|sea|coast|fish|بحر|مياه/.test(q)) {
    return { response: SUGGESTED_QUESTIONS[1], matchedModel: null };
  }
  if (/bio|wildlife|protected|oryx|species|reserve|تنوع|محمية/.test(q)) {
    return { response: SUGGESTED_QUESTIONS[2], matchedModel: null };
  }
  return { response: SUGGESTED_QUESTIONS[0], matchedModel: null };
}

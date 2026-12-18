/* ==========================================================================
   Section 04 · Spatial Exploration — Approved Environmental Layers & Features
   Authoritative EAD environmental classifications and verified geographic
   context only. No fabricated measurements or unverified metadata.
   ========================================================================== */

import type { LayerId as LegacyLayerId } from './geo';

export type SpatialLayerId =
  | 'air'
  | 'marine'
  | 'groundwater'
  | 'biodiversity'
  | 'soil'
  | 'imagery';

export type BasemapId = 'satellite' | 'hybrid' | 'dark-gray-vector' | 'oceans';

export type MarkerShape = 'circle' | 'diamond' | 'square' | 'triangle' | 'hexagon' | 'boundary';

export interface SpatialLayerDef {
  id: SpatialLayerId;
  name: string;
  nameAr: string;
  summary: string;
  summaryAr: string;
  color: string;
  glow: string;
  shape: MarkerShape;
  defaultVisible: boolean;
  catalogueId: string;
}

export interface SpatialBasemapDef {
  id: BasemapId;
  label: string;
  labelAr: string;
}

export interface SpatialFeature {
  id: string;
  layer: SpatialLayerId;
  name: string;
  nameAr: string;
  region: string;
  regionAr: string;
  coords: [number, number]; // [lng, lat]
  radiusKm?: number;
  zoom: number;
  tilt: number;
  context: string;
  contextAr: string;
  attributes: { label: string; labelAr: string; value: string; valueAr: string }[];
  source: string;
  sourceAr: string;
  statusNote: string;
  statusNoteAr: string;
  resourceId: string;
  resourceTitle: string;
  resourceTitleAr: string;
  keywords: string[];
}

export interface SpatialRegion {
  id: string;
  name: string;
  nameAr: string;
  coords: [number, number];
  zoom: number;
  tilt: number;
  heading: number;
  keywords: string[];
}

export const DEFAULT_CAMERA = {
  center: [54.05, 24.08] as [number, number],
  zoom: 8.15,
  tilt: 40,
  heading: 5,
};

export const INTRO_CAMERA = {
  center: [54.05, 24.02] as [number, number],
  zoom: 7.95,
  tilt: 26,
  heading: 0,
};

/** Permitted geographic navigation bounds framing Abu Dhabi Emirate */
export const PERMITTED_EXTENT = {
  minLng: 51.3,
  maxLng: 56.4,
  minLat: 22.45,
  maxLat: 25.45,
  minAltitude: 1800,
  maxAltitude: 525000,
  minZoomDesktop: 8.05,
  minZoomMobile: 7.1,
  maxZoom: 15.5,
};

export const SPATIAL_BASEMAPS: SpatialBasemapDef[] = [
  { id: 'satellite', label: 'Satellite', labelAr: 'أقمار صناعية' },
  { id: 'hybrid', label: 'Hybrid', labelAr: 'هجين' },
  { id: 'dark-gray-vector', label: 'Dark Atlas', labelAr: 'أطلس داكن' },
  { id: 'oceans', label: 'Marine', labelAr: 'بحري' },
];

export const SPATIAL_LAYERS: SpatialLayerDef[] = [
  {
    id: 'air',
    name: 'Air Quality',
    nameAr: 'جودة الهواء',
    summary: 'Ambient air quality monitoring coverage',
    summaryAr: 'تغطية رصد جودة الهواء المحيط',
    color: '#6CE5C5',
    glow: 'rgba(108, 229, 197, 0.38)',
    shape: 'circle',
    defaultVisible: true,
    catalogueId: 'cat-air',
  },
  {
    id: 'marine',
    name: 'Marine Water Quality',
    nameAr: 'جودة المياه البحرية',
    summary: 'Coastal and marine water monitoring sectors',
    summaryAr: 'قطاعات رصد جودة المياه الساحلية والبحرية',
    color: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.38)',
    shape: 'diamond',
    defaultVisible: true,
    catalogueId: 'cat-marine',
  },
  {
    id: 'biodiversity',
    name: 'Biodiversity',
    nameAr: 'التنوع البيولوجي',
    summary: 'Protected areas and coastal mangrove habitats',
    summaryAr: 'المحميات الطبيعية وموائل القرم الساحلية',
    color: '#34D399',
    glow: 'rgba(52, 211, 153, 0.36)',
    shape: 'hexagon',
    defaultVisible: true,
    catalogueId: 'cat-biodiversity',
  },
  {
    id: 'groundwater',
    name: 'Groundwater',
    nameAr: 'المياه الجوفية',
    summary: 'Aquifer basins and observation network',
    summaryAr: 'أحواض المياه الجوفية وشبكة المراقبة',
    color: '#818CF8',
    glow: 'rgba(129, 140, 248, 0.38)',
    shape: 'triangle',
    defaultVisible: false,
    catalogueId: 'cat-groundwater',
  },
  {
    id: 'soil',
    name: 'Soil',
    nameAr: 'التربة',
    summary: 'Abu Dhabi soil survey classifications',
    summaryAr: 'تصنيفات مسح التربة في أبوظبي',
    color: '#F5B95A',
    glow: 'rgba(245, 185, 90, 0.36)',
    shape: 'square',
    defaultVisible: false,
    catalogueId: 'cat-soil',
  },
  {
    id: 'imagery',
    name: 'Imagery',
    nameAr: 'الصور الفضائية',
    summary: 'Abu Dhabi Emirate administrative boundary',
    summaryAr: 'الحدود الإدارية لإمارة أبوظبي',
    color: '#94F2E8',
    glow: 'rgba(148, 242, 232, 0.34)',
    shape: 'boundary',
    defaultVisible: true,
    catalogueId: 'cat-land',
  },
];

export function mapLegacyLayer(layer?: LegacyLayerId): SpatialLayerId | undefined {
  if (!layer) return undefined;
  switch (layer) {
    case 'air':
      return 'air';
    case 'groundwater':
      return 'groundwater';
    case 'protected':
    case 'mangroves':
      return 'biodiversity';
    default:
      return undefined;
  }
}

export const SPATIAL_REGIONS: SpatialRegion[] = [
  {
    id: 'reg-emirate',
    name: 'Abu Dhabi Emirate',
    nameAr: 'إمارة أبوظبي',
    coords: DEFAULT_CAMERA.center,
    zoom: DEFAULT_CAMERA.zoom,
    tilt: DEFAULT_CAMERA.tilt,
    heading: DEFAULT_CAMERA.heading,
    keywords: ['emirate', 'abu dhabi', 'all', 'overview', 'إمارة', 'أبوظبي'],
  },
  {
    id: 'reg-city',
    name: 'Abu Dhabi Island & Coast',
    nameAr: 'جزيرة أبوظبي والساحل',
    coords: [54.42, 24.47],
    zoom: 10.6,
    tilt: 46,
    heading: 10,
    keywords: ['city', 'island', 'saadiyat', 'jubail', 'corniche', 'مدينة', 'جزيرة', 'السعديات'],
  },
  {
    id: 'reg-dhafra',
    name: 'Al Dhafra Region',
    nameAr: 'منطقة الظفرة',
    coords: [53.35, 23.85],
    zoom: 8.6,
    tilt: 42,
    heading: 4,
    keywords: ['dhafra', 'western', 'ruwais', 'liwa', 'marawah', 'الظفرة', 'ليوا', 'مروح'],
  },
  {
    id: 'reg-ain',
    name: 'Al Ain Region',
    nameAr: 'منطقة العين',
    coords: [55.74, 24.21],
    zoom: 10.2,
    tilt: 46,
    heading: -8,
    keywords: ['al ain', 'ain', 'jebel hafeet', 'oasis', 'العين', 'جبل حفيت'],
  },
];

export const SPATIAL_FEATURES: SpatialFeature[] = [
  {
    id: 'feat-marawah',
    layer: 'biodiversity',
    name: 'Marawah Marine Biosphere Reserve',
    nameAr: 'محمية مروح البحرية للمحيط الحيوي',
    region: 'Al Dhafra Coast',
    regionAr: 'ساحل الظفرة',
    coords: [53.25, 24.28],
    radiusKm: 22,
    zoom: 9.6,
    tilt: 46,
    context: 'UNESCO-designated marine biosphere reserve protecting coastal seagrass beds, coral reefs and marine habitats.',
    contextAr: 'محمية محيط حيوي بحرية مصنفة من اليونسكو تحمي الأعشاب البحرية والشعاب المرجانية والموائل البحرية.',
    attributes: [
      { label: 'Designation', labelAr: 'التصنيف', value: 'UNESCO Marine Biosphere', valueAr: 'محمية محيط حيوي – اليونسكو' },
      { label: 'Network', labelAr: 'الشبكة', value: 'Sheikh Zayed Protected Areas Network', valueAr: 'شبكة زايد للمحميات الطبيعية' },
      { label: 'Domain', labelAr: 'المجال', value: 'Marine Biodiversity', valueAr: 'التنوع البيولوجي البحري' },
    ],
    source: 'Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'هيئة البيئة – أبوظبي',
    statusNote: 'Authoritative GIS Reference',
    statusNoteAr: 'مرجع جغرافي معتمد',
    resourceId: 'cat-biodiversity',
    resourceTitle: 'Biodiversity Catalogue',
    resourceTitleAr: 'فهرس التنوع البيولوجي',
    keywords: ['marawah', 'marine', 'biosphere', 'biodiversity', 'protected', 'مروح', 'محمية'],
  },
  {
    id: 'feat-eastern-mangroves',
    layer: 'biodiversity',
    name: 'Mangrove National Park',
    nameAr: 'منتزه القرم الوطني',
    region: 'Abu Dhabi Island',
    regionAr: 'جزيرة أبوظبي',
    coords: [54.43, 24.44],
    radiusKm: 3.4,
    zoom: 11.4,
    tilt: 48,
    context: 'Protected coastal mangrove forest supporting intertidal ecosystems and blue-carbon conservation.',
    contextAr: 'غابة قرم ساحلية محمية تدعم النظم البيئية المدّية وحفظ الكربون الأزرق.',
    attributes: [
      { label: 'Designation', labelAr: 'التصنيف', value: 'Marine Protected Area', valueAr: 'محمية بحرية' },
      { label: 'Initiative', labelAr: 'المبادرة', value: 'Abu Dhabi Mangrove Initiative', valueAr: 'مبادرة أبوظبي للقرم' },
      { label: 'Domain', labelAr: 'المجال', value: 'Coastal Ecosystems', valueAr: 'النظم البيئية الساحلية' },
    ],
    source: 'Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'هيئة البيئة – أبوظبي',
    statusNote: 'Authoritative GIS Reference',
    statusNoteAr: 'مرجع جغرافي معتمد',
    resourceId: 'cat-biodiversity',
    resourceTitle: 'Biodiversity Catalogue',
    resourceTitleAr: 'فهرس التنوع البيولوجي',
    keywords: ['mangrove', 'mangroves', 'eastern', 'biodiversity', 'القرم', 'منتزه'],
  },
  {
    id: 'feat-al-wathba',
    layer: 'biodiversity',
    name: 'Al Wathba Wetland Reserve',
    nameAr: 'محمية الوثبة للأراضي الرطبة',
    region: 'Abu Dhabi Mainland',
    regionAr: 'بر أبوظبي الرئيسي',
    coords: [54.61, 24.26],
    radiusKm: 4.2,
    zoom: 11.2,
    tilt: 48,
    context: 'Internationally recognized Ramsar wetland supporting migratory waterbirds and inland wetland biodiversity.',
    contextAr: 'أرض رطبة مصنفة ضمن اتفاقية رامسار تدعم الطيور المائية المهاجرة والتنوع البيولوجي.',
    attributes: [
      { label: 'Designation', labelAr: 'التصنيف', value: 'Ramsar Wetland Site', valueAr: 'موقع رامسار للأراضي الرطبة' },
      { label: 'Network', labelAr: 'الشبكة', value: 'Sheikh Zayed Protected Areas Network', valueAr: 'شبكة زايد للمحميات الطبيعية' },
      { label: 'Domain', labelAr: 'المجال', value: 'Wetland Biodiversity', valueAr: 'التنوع البيولوجي للأراضي الرطبة' },
    ],
    source: 'Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'هيئة البيئة – أبوظبي',
    statusNote: 'Authoritative GIS Reference',
    statusNoteAr: 'مرجع جغرافي معتمد',
    resourceId: 'cat-biodiversity',
    resourceTitle: 'Biodiversity Catalogue',
    resourceTitleAr: 'فهرس التنوع البيولوجي',
    keywords: ['wathba', 'wetland', 'ramsar', 'birds', 'biodiversity', 'الوثبة'],
  },
  {
    id: 'feat-arabian-oryx',
    layer: 'biodiversity',
    name: 'Arabian Oryx Protected Area',
    nameAr: 'محمية المها العربي',
    region: 'Al Dhafra Interior',
    regionAr: 'داخلية الظفرة',
    coords: [54.0, 23.25],
    radiusKm: 20,
    zoom: 9.4,
    tilt: 44,
    context: 'Terrestrial desert reserve dedicated to conserving native desert habitats and the Arabian oryx.',
    contextAr: 'محمية صحراوية برية مخصصة لحماية الموائل الصحراوية والمها العربي.',
    attributes: [
      { label: 'Designation', labelAr: 'التصنيف', value: 'Terrestrial Protected Area', valueAr: 'محمية برية' },
      { label: 'Network', labelAr: 'الشبكة', value: 'Sheikh Zayed Protected Areas Network', valueAr: 'شبكة زايد للمحميات الطبيعية' },
      { label: 'Domain', labelAr: 'المجال', value: 'Terrestrial Biodiversity', valueAr: 'التنوع البيولوجي البري' },
    ],
    source: 'Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'هيئة البيئة – أبوظبي',
    statusNote: 'Authoritative GIS Reference',
    statusNoteAr: 'مرجع جغرافي معتمد',
    resourceId: 'cat-biodiversity',
    resourceTitle: 'Biodiversity Catalogue',
    resourceTitleAr: 'فهرس التنوع البيولوجي',
    keywords: ['oryx', 'arabian', 'terrestrial', 'desert', 'wildlife', 'biodiversity', 'المها'],
  },
  {
    id: 'feat-air-city',
    layer: 'air',
    name: 'Abu Dhabi Urban Air Monitoring Zone',
    nameAr: 'نطاق رصد جودة الهواء – مدينة أبوظبي',
    region: 'Abu Dhabi City',
    regionAr: 'مدينة أبوظبي',
    coords: [54.37, 24.48],
    zoom: 11.1,
    tilt: 48,
    context: 'Urban coverage area within EAD’s ambient air quality monitoring network.',
    contextAr: 'نطاق تغطية حضري ضمن شبكة هيئة البيئة – أبوظبي لرصد جودة الهواء المحيط.',
    attributes: [
      { label: 'Domain', labelAr: 'المجال', value: 'Ambient Air Quality', valueAr: 'جودة الهواء المحيط' },
      { label: 'Scope', labelAr: 'النطاق', value: 'Urban Monitoring Coverage', valueAr: 'تغطية الرصد الحضري' },
    ],
    source: 'Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'هيئة البيئة – أبوظبي',
    statusNote: 'Live Telemetry Standby',
    statusNoteAr: 'بانتظار ربط البث المباشر',
    resourceId: 'cat-air',
    resourceTitle: 'Air Quality Catalogue',
    resourceTitleAr: 'فهرس جودة الهواء',
    keywords: ['air', 'quality', 'aqi', 'city', 'هواء', 'جودة الهواء'],
  },
  {
    id: 'feat-air-al-ain',
    layer: 'air',
    name: 'Al Ain Ambient Air Monitoring Zone',
    nameAr: 'نطاق رصد جودة الهواء – العين',
    region: 'Al Ain Region',
    regionAr: 'منطقة العين',
    coords: [55.76, 24.22],
    zoom: 10.8,
    tilt: 48,
    context: 'Inland ambient air monitoring coverage across Al Ain Region.',
    contextAr: 'تغطية رصد جودة الهواء المحيط في منطقة العين.',
    attributes: [
      { label: 'Domain', labelAr: 'المجال', value: 'Ambient Air Quality', valueAr: 'جودة الهواء المحيط' },
      { label: 'Scope', labelAr: 'النطاق', value: 'Inland Monitoring Coverage', valueAr: 'تغطية الرصد الداخلي' },
    ],
    source: 'Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'هيئة البيئة – أبوظبي',
    statusNote: 'Live Telemetry Standby',
    statusNoteAr: 'بانتظار ربط البث المباشر',
    resourceId: 'cat-air',
    resourceTitle: 'Air Quality Catalogue',
    resourceTitleAr: 'فهرس جودة الهواء',
    keywords: ['al ain', 'air', 'quality', 'العين', 'هواء'],
  },
  {
    id: 'feat-air-ruwais',
    layer: 'air',
    name: 'Al Dhafra Coastal Air Monitoring Zone',
    nameAr: 'نطاق رصد جودة الهواء – ساحل الظفرة',
    region: 'Al Dhafra Coast',
    regionAr: 'ساحل الظفرة',
    coords: [52.73, 24.11],
    zoom: 10.4,
    tilt: 46,
    context: 'Western coastal ambient air quality monitoring coverage in Al Dhafra.',
    contextAr: 'تغطية رصد جودة الهواء المحيط على الساحل الغربي في منطقة الظفرة.',
    attributes: [
      { label: 'Domain', labelAr: 'المجال', value: 'Ambient Air Quality', valueAr: 'جودة الهواء المحيط' },
      { label: 'Scope', labelAr: 'النطاق', value: 'Coastal Monitoring Coverage', valueAr: 'تغطية الرصد الساحلي' },
    ],
    source: 'Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'هيئة البيئة – أبوظبي',
    statusNote: 'Live Telemetry Standby',
    statusNoteAr: 'بانتظار ربط البث المباشر',
    resourceId: 'cat-air',
    resourceTitle: 'Air Quality Catalogue',
    resourceTitleAr: 'فهرس جودة الهواء',
    keywords: ['ruwais', 'dhafra', 'air', 'coast', 'الرويس', 'الظفرة'],
  },
  {
    id: 'feat-marine-saadiyat',
    layer: 'marine',
    name: 'Abu Dhabi Coastal Marine Sector',
    nameAr: 'القطاع البحري الساحلي – أبوظبي',
    region: 'Abu Dhabi Coastal Waters',
    regionAr: 'المياه الساحلية لأبوظبي',
    coords: [54.41, 24.58],
    radiusKm: 9.5,
    zoom: 10.6,
    tilt: 48,
    context: 'Coastal marine water quality monitoring sector along Abu Dhabi Island and offshore islands.',
    contextAr: 'قطاع رصد جودة المياه البحرية الساحلية على امتداد جزيرة أبوظبي والجزر المجاورة.',
    attributes: [
      { label: 'Domain', labelAr: 'المجال', value: 'Marine Water Quality', valueAr: 'جودة المياه البحرية' },
      { label: 'Scope', labelAr: 'النطاق', value: 'Coastal & Nearshore Waters', valueAr: 'المياه الساحلية والقريبة من الشاطئ' },
    ],
    source: 'Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'هيئة البيئة – أبوظبي',
    statusNote: 'Live Telemetry Standby',
    statusNoteAr: 'بانتظار ربط البث المباشر',
    resourceId: 'cat-marine',
    resourceTitle: 'Marine Water Quality Catalogue',
    resourceTitleAr: 'فهرس جودة المياه البحرية',
    keywords: ['marine', 'water', 'saadiyat', 'coastal', 'بحري', 'السعديات'],
  },
  {
    id: 'feat-marine-mirfa',
    layer: 'marine',
    name: 'Al Mirfa Marine Monitoring Sector',
    nameAr: 'قطاع الرصد البحري – المرفأ',
    region: 'Al Dhafra Marine Waters',
    regionAr: 'مياه الظفرة البحرية',
    coords: [53.48, 24.16],
    radiusKm: 13,
    zoom: 9.8,
    tilt: 46,
    context: 'Western marine water monitoring sector supporting coastal water quality and marine ecosystem oversight.',
    contextAr: 'قطاع رصد المياه البحرية الغربي لدعم مراقبة جودة المياه الساحلية والنظم البحرية.',
    attributes: [
      { label: 'Domain', labelAr: 'المجال', value: 'Marine Water Quality', valueAr: 'جودة المياه البحرية' },
      { label: 'Scope', labelAr: 'النطاق', value: 'Coastal & Offshore Waters', valueAr: 'المياه الساحلية والبحرية' },
    ],
    source: 'Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'هيئة البيئة – أبوظبي',
    statusNote: 'Live Telemetry Standby',
    statusNoteAr: 'بانتظار ربط البث المباشر',
    resourceId: 'cat-marine',
    resourceTitle: 'Marine Water Quality Catalogue',
    resourceTitleAr: 'فهرس جودة المياه البحرية',
    keywords: ['mirfa', 'marine', 'water', 'dhafra', 'المرفأ', 'بحرية'],
  },
  {
    id: 'feat-gw-liwa',
    layer: 'groundwater',
    name: 'Liwa Aquifer Observation Zone',
    nameAr: 'نطاق مراقبة خزان ليوا الجوفي',
    region: 'Liwa, Al Dhafra',
    regionAr: 'ليوا، الظفرة',
    coords: [53.78, 23.12],
    zoom: 10.0,
    tilt: 46,
    context: 'Groundwater observation coverage supporting sustainable aquifer management in Liwa.',
    contextAr: 'تغطية مراقبة المياه الجوفية لدعم الإدارة المستدامة للمخزون الجوفي في ليوا.',
    attributes: [
      { label: 'Domain', labelAr: 'المجال', value: 'Groundwater Resources', valueAr: 'موارد المياه الجوفية' },
      { label: 'Scope', labelAr: 'النطاق', value: 'Aquifer Observation Network', valueAr: 'شبكة مراقبة الخزانات الجوفية' },
    ],
    source: 'Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'هيئة البيئة – أبوظبي',
    statusNote: 'Live Telemetry Standby',
    statusNoteAr: 'بانتظار ربط البث المباشر',
    resourceId: 'cat-groundwater',
    resourceTitle: 'Groundwater Catalogue',
    resourceTitleAr: 'فهرس المياه الجوفية',
    keywords: ['liwa', 'groundwater', 'aquifer', 'water', 'ليوا', 'مياه جوفية'],
  },
  {
    id: 'feat-gw-al-ain',
    layer: 'groundwater',
    name: 'Al Ain Aquifer Observation Zone',
    nameAr: 'نطاق مراقبة الخزان الجوفي – العين',
    region: 'Al Ain Region',
    regionAr: 'منطقة العين',
    coords: [55.65, 24.12],
    zoom: 10.4,
    tilt: 46,
    context: 'Groundwater observation coverage tracking aquifer conditions across Al Ain Region.',
    contextAr: 'تغطية مراقبة المياه الجوفية لمتابعة حالة الخزانات الجوفية في منطقة العين.',
    attributes: [
      { label: 'Domain', labelAr: 'المجال', value: 'Groundwater Resources', valueAr: 'موارد المياه الجوفية' },
      { label: 'Scope', labelAr: 'النطاق', value: 'Aquifer Observation Network', valueAr: 'شبكة مراقبة الخزانات الجوفية' },
    ],
    source: 'Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'هيئة البيئة – أبوظبي',
    statusNote: 'Live Telemetry Standby',
    statusNoteAr: 'بانتظار ربط البث المباشر',
    resourceId: 'cat-groundwater',
    resourceTitle: 'Groundwater Catalogue',
    resourceTitleAr: 'فهرس المياه الجوفية',
    keywords: ['al ain', 'groundwater', 'aquifer', 'العين', 'جوفية'],
  },
  {
    id: 'feat-soil-al-ain',
    layer: 'soil',
    name: 'Al Ain Soil Survey Zone',
    nameAr: 'نطاق مسح التربة – العين',
    region: 'Al Ain Region',
    regionAr: 'منطقة العين',
    coords: [55.52, 24.28],
    radiusKm: 15,
    zoom: 9.8,
    tilt: 44,
    context: 'Soil classification zone mapped under the Abu Dhabi Soil Survey to inform land-use planning.',
    contextAr: 'نطاق تصنيف تربة ضمن مسح التربة في أبوظبي لدعم تخطيط استخدامات الأراضي.',
    attributes: [
      { label: 'Domain', labelAr: 'المجال', value: 'Soil & Land Resources', valueAr: 'موارد التربة والأراضي' },
      { label: 'Reference', labelAr: 'المرجع', value: 'Abu Dhabi Soil Survey', valueAr: 'مسح التربة في أبوظبي' },
    ],
    source: 'Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'هيئة البيئة – أبوظبي',
    statusNote: 'Authoritative GIS Reference',
    statusNoteAr: 'مرجع جغرافي معتمد',
    resourceId: 'cat-soil',
    resourceTitle: 'Soil Catalogue',
    resourceTitleAr: 'فهرس التربة',
    keywords: ['soil', 'land', 'al ain', 'survey', 'التربة', 'الأراضي'],
  },
  {
    id: 'feat-soil-dhafra',
    layer: 'soil',
    name: 'Al Dhafra Soil Survey Zone',
    nameAr: 'نطاق مسح التربة – الظفرة',
    region: 'Al Dhafra Region',
    regionAr: 'منطقة الظفرة',
    coords: [53.15, 23.82],
    radiusKm: 18,
    zoom: 9.4,
    tilt: 44,
    context: 'Coastal sabkha and desert soil classification area mapped under the Abu Dhabi Soil Survey.',
    contextAr: 'نطاق تصنيف السبخات الساحلية والتربة الصحراوية ضمن مسح التربة في أبوظبي.',
    attributes: [
      { label: 'Domain', labelAr: 'المجال', value: 'Soil & Land Resources', valueAr: 'موارد التربة والأراضي' },
      { label: 'Reference', labelAr: 'المرجع', value: 'Abu Dhabi Soil Survey', valueAr: 'مسح التربة في أبوظبي' },
    ],
    source: 'Environment Agency – Abu Dhabi (EAD)',
    sourceAr: 'هيئة البيئة – أبوظبي',
    statusNote: 'Authoritative GIS Reference',
    statusNoteAr: 'مرجع جغرافي معتمد',
    resourceId: 'cat-soil',
    resourceTitle: 'Soil Catalogue',
    resourceTitleAr: 'فهرس التربة',
    keywords: ['soil', 'sabkha', 'dune', 'dhafra', 'land', 'تربة', 'الظفرة'],
  },
];

export function buildOrganicRing([lng, lat]: [number, number], radiusKm: number, steps = 44): [number, number][] {
  const ring: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const r = radiusKm * (1 + 0.12 * Math.sin(angle * 3 + lng) + 0.07 * Math.cos(angle * 5 + lat));
    const dLat = (r / 111) * Math.sin(angle);
    const dLng = (r / (111 * Math.cos((lat * Math.PI) / 180))) * Math.cos(angle);
    ring.push([lng + dLng, lat + dLat]);
  }
  return ring;
}

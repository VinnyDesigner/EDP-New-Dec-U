/* ==========================================================================
   ILLUSTRATIVE PROTOTYPE CONTENT
   Resource names, descriptions and attributes below are placeholders for
   visual prototyping only. They must be replaced with the approved EDP
   resource register (≈25 applications, 8 data catalogues) before release.
   ========================================================================== */

export type Theme = 'air' | 'marine' | 'water' | 'biodiversity' | 'land' | 'climate' | 'waste';

export interface Resource {
  id: string;
  kind: 'app' | 'catalogue';
  name: string;
  nameAr: string;
  theme: Theme;
  summary: string;
  /** Apps: capabilities · Catalogues: collections */
  primary: string[];
  /** Apps: available information · Catalogues: coverage */
  secondary: { label: string; value: string }[];
  access: { audience: string; format: string; updated: string };
}

export const THEME_IMAGE: Record<Theme, string> = {
  air: '/images/air.jpg',
  marine: '/images/marine.jpg',
  water: '/images/groundwater.jpg',
  biodiversity: '/images/mangroves.jpg',
  land: '/images/desert.jpg',
  climate: '/images/hero-coast.jpg',
  waste: '/images/desert.jpg',
};

export const THEMES: { id: Theme; en: string; ar: string }[] = [
  { id: 'air', en: 'Air', ar: 'الهواء' },
  { id: 'marine', en: 'Marine & coastal', ar: 'البيئة البحرية والساحلية' },
  { id: 'water', en: 'Water', ar: 'المياه' },
  { id: 'biodiversity', en: 'Biodiversity', ar: 'التنوع البيولوجي' },
  { id: 'land', en: 'Land & soil', ar: 'الأراضي والتربة' },
  { id: 'climate', en: 'Climate', ar: 'المناخ' },
  { id: 'waste', en: 'Waste', ar: 'النفايات' },
];

type AppSeed = [string, string, Theme, string];

const APP_SEEDS: AppSeed[] = [
  ['Air Quality Monitor', 'مراقب جودة الهواء', 'air', 'Live and historical readings from the ambient air quality network, with health-based index guidance.'],
  ['Industrial Emissions', 'الانبعاثات الصناعية', 'air', 'Stack emission reporting and compliance tracking for permitted industrial facilities.'],
  ['Noise Monitoring', 'رصد الضوضاء', 'air', 'Environmental noise levels across urban corridors, airports and industrial zones.'],
  ['Marine Water Quality', 'جودة المياه البحرية', 'marine', 'Physico-chemical and biological indicators sampled across coastal and offshore stations.'],
  ['Coastal Habitat Mapper', 'خرائط الموائل الساحلية', 'marine', 'Seagrass, coral reef and intertidal habitat extents mapped from survey and remote sensing.'],
  ['Dugong & Turtle Tracking', 'تتبع الأطوم والسلاحف', 'marine', 'Movement corridors and population surveys for flagship marine species.'],
  ['Fisheries Resource Portal', 'بوابة الموارد السمكية', 'marine', 'Stock assessments, landings and fishing-effort statistics for sustainable management.'],
  ['Oil Spill Response', 'الاستجابة للتسربات النفطية', 'marine', 'Sensitivity maps and response resources to support coastal emergency planning.'],
  ['Groundwater Atlas', 'أطلس المياه الجوفية', 'water', 'Aquifer extents, well levels and salinity trends across the emirate.'],
  ['Water Resources Balance', 'ميزان الموارد المائية', 'water', 'Supply and demand balance across desalinated, ground and recycled water.'],
  ['Biodiversity Explorer', 'مستكشف التنوع البيولوجي', 'biodiversity', 'Species occurrence records, red-list status and habitat associations.'],
  ['Protected Areas Network', 'شبكة المناطق المحمية', 'biodiversity', 'Boundaries, management zones and designations of terrestrial and marine protected areas.'],
  ['Mangrove Watch', 'رصد أشجار القرم', 'biodiversity', 'Mangrove extent, canopy health and restoration planting progress.'],
  ['Wildlife Species Atlas', 'أطلس الأنواع البرية', 'biodiversity', 'Distribution maps for mammals, birds and reptiles from long-term monitoring.'],
  ['Ghaf Tree Census', 'تعداد أشجار الغاف', 'biodiversity', 'Location and condition of the national tree across desert and urban landscapes.'],
  ['Blue Carbon Explorer', 'مستكشف الكربون الأزرق', 'climate', 'Carbon stocks held in mangroves, saltmarsh and seagrass ecosystems.'],
  ['Climate Change Indicators', 'مؤشرات تغير المناخ', 'climate', 'Temperature, sea level and extreme-event indicators with long-term trends.'],
  ['GHG Inventory', 'جرد غازات الدفيئة', 'climate', 'Emirate-wide greenhouse gas emissions by sector and gas.'],
  ['Soil Survey Viewer', 'عارض مسح التربة', 'land', 'Soil classification, properties and suitability from the emirate soil survey.'],
  ['Land Use Change', 'تغير استخدامات الأراضي', 'land', 'Multi-decade land cover change derived from satellite imagery.'],
  ['Sand Dune Dynamics', 'ديناميكيات الكثبان الرملية', 'land', 'Dune migration and sand encroachment monitoring near infrastructure.'],
  ['Waste Management Tracker', 'متتبع إدارة النفايات', 'waste', 'Waste generation, collection and diversion rates by stream and region.'],
  ['Hazardous Materials Registry', 'سجل المواد الخطرة', 'waste', 'Registered storage and transport of hazardous materials and chemicals.'],
  ['Environmental Permitting', 'التصاريح البيئية', 'waste', 'Permit applications, conditions and status for regulated activities.'],
  ['Environmental Incidents', 'الحوادث البيئية', 'waste', 'Reported incidents, response status and resolution timelines.'],
];

const CAPABILITIES: Record<Theme, string[]> = {
  air: ['Real-time station readings', 'Health index and advisories', 'Pollutant trend comparison', 'Exceedance alerts'],
  marine: ['Station and survey map', 'Seasonal trend analysis', 'Habitat extent layers', 'Download survey records'],
  water: ['Well and aquifer map', 'Level and salinity trends', 'Scenario comparison', 'Export time series'],
  biodiversity: ['Species and habitat search', 'Protected area boundaries', 'Occurrence heatmaps', 'Conservation status filters'],
  land: ['Classification layers', 'Change detection viewer', 'Area statistics', 'Parcel-level query'],
  climate: ['Indicator dashboards', 'Long-term trend charts', 'Sector breakdowns', 'Scenario projections'],
  waste: ['Facility and permit lookup', 'Stream breakdowns', 'Status tracking', 'Regional comparison'],
};

export const APPLICATIONS: Resource[] = APP_SEEDS.map(([name, nameAr, theme, summary], i) => ({
  id: `app-${i + 1}`,
  kind: 'app',
  name,
  nameAr,
  theme,
  summary,
  primary: CAPABILITIES[theme],
  secondary: [
    { label: 'Spatial layers', value: `${4 + ((i * 3) % 9)}` },
    { label: 'Indicators', value: `${6 + ((i * 7) % 18)}` },
    { label: 'Records from', value: `${2004 + (i % 12)}` },
  ],
  access: {
    audience: i % 4 === 0 ? 'Public · registered users for downloads' : 'Public',
    format: 'Web application · OGC WMS / WFS',
    updated: i % 3 === 0 ? 'Hourly' : i % 3 === 1 ? 'Monthly' : 'Quarterly',
  },
}));

type CatSeed = [string, string, Theme, string, string[]];

const CAT_SEEDS: CatSeed[] = [
  ['Air Quality Data', 'بيانات جودة الهواء', 'air', 'Validated ambient air quality observations and emissions inventories.', ['Station observations', 'Emission inventories', 'Modelled concentrations']],
  ['Marine & Coastal Data', 'البيانات البحرية والساحلية', 'marine', 'Water quality, habitat and species survey datasets for the coastal zone.', ['Water quality surveys', 'Habitat extents', 'Species surveys']],
  ['Groundwater & Hydrology', 'المياه الجوفية والهيدرولوجيا', 'water', 'Well monitoring, aquifer properties and water balance datasets.', ['Well monitoring', 'Aquifer properties', 'Abstraction records']],
  ['Biodiversity & Habitats', 'التنوع البيولوجي والموائل', 'biodiversity', 'Species occurrences, habitat maps and protected area boundaries.', ['Species occurrences', 'Habitat maps', 'Protected areas']],
  ['Climate & GHG', 'المناخ وغازات الدفيئة', 'climate', 'Climate indicators, projections and greenhouse gas inventories.', ['Climate indicators', 'GHG inventory', 'Projections']],
  ['Waste & Circular Economy', 'النفايات والاقتصاد الدائري', 'waste', 'Waste generation, facilities and diversion statistics.', ['Generation statistics', 'Facility register', 'Diversion rates']],
  ['Soil & Land', 'التربة والأراضي', 'land', 'Soil survey, land cover and land use change datasets.', ['Soil survey', 'Land cover', 'Change detection']],
  ['Environmental Licensing', 'التراخيص البيئية', 'waste', 'Permits, inspections and compliance records for regulated activities.', ['Permits', 'Inspections', 'Compliance']],
];

export const CATALOGUES: Resource[] = CAT_SEEDS.map(([name, nameAr, theme, summary, collections], i) => ({
  id: `cat-${i + 1}`,
  kind: 'catalogue',
  name,
  nameAr,
  theme,
  summary,
  primary: collections,
  secondary: [
    { label: 'Datasets', value: `${18 + i * 11}` },
    { label: 'Geographic coverage', value: 'Emirate of Abu Dhabi' },
    { label: 'Temporal coverage', value: `${1998 + i * 2} – present` },
  ],
  access: {
    audience: i % 3 === 0 ? 'Open data · CC BY 4.0' : 'Open data · registered API key',
    format: 'CSV · GeoJSON · OGC API',
    updated: i % 2 === 0 ? 'Monthly' : 'Quarterly',
  },
}));

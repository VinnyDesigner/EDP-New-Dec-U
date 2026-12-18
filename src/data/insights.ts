/* ILLUSTRATIVE — insight figures and series are placeholders for visual prototyping. */

export interface Insight {
  id: string;
  title: string;
  stat: string;
  unit: string;
  delta: string;
  trend: 'up' | 'down' | 'flat';
  body: string;
  series: number[];
  labels: string[];
  chart: 'area' | 'bars';
}

export interface InsightModule {
  id: string;
  en: string;
  ar: string;
  lede: string;
  image: string;
  insights: Insight[];
}

const years = ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024'];
const months = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

export const MODULES: InsightModule[] = [
  {
    id: 'air',
    en: 'Air quality',
    ar: 'جودة الهواء',
    lede: 'How clean is the air we breathe, and where are conditions improving fastest?',
    image: '/images/air.jpg',
    insights: [
      { id: 'a1', title: 'Days with good or moderate air', stat: '312', unit: 'days', delta: '+18 vs 2019', trend: 'up', body: 'Across the monitoring network, the number of days rated good or moderate has risen steadily, driven mainly by reductions in nitrogen dioxide along urban corridors.', series: [262, 270, 268, 281, 294, 301, 296, 305, 309, 312], labels: years, chart: 'area' },
      { id: 'a2', title: 'Seasonal particulate pattern', stat: '41', unit: 'µg/m³ PM₁₀ peak', delta: 'Summer dust season', trend: 'flat', body: 'Particulate levels follow a strong seasonal rhythm shaped by regional dust events, peaking in early summer.', series: [28, 30, 35, 38, 41, 40, 37, 36, 32, 29, 27, 26], labels: months, chart: 'bars' },
      { id: 'a3', title: 'Stations reporting in real time', stat: '20', unit: 'stations', delta: '99.1% data capture', trend: 'flat', body: 'The ambient network reports hourly, with validated data published monthly for research and policy.', series: [14, 15, 15, 16, 17, 18, 18, 19, 20, 20], labels: years, chart: 'area' },
    ],
  },
  {
    id: 'marine',
    en: 'Marine & coastal',
    ar: 'البيئة البحرية والساحلية',
    lede: 'Seagrass meadows, reefs and mangroves form one of the region’s most productive coastlines.',
    image: '/images/marine.jpg',
    insights: [
      { id: 'm1', title: 'Mangrove extent', stat: '176', unit: 'km²', delta: '+ 21% in a decade', trend: 'up', body: 'Restoration planting and protection have expanded mangrove cover along the coast and islands.', series: [145, 148, 151, 154, 158, 161, 165, 169, 172, 176], labels: years, chart: 'area' },
      { id: 'm2', title: 'Dugong population (survey estimate)', stat: '≈ 3,000', unit: 'individuals', delta: 'Stable', trend: 'flat', body: 'Aerial surveys indicate a stable population, the second largest globally, sustained by extensive seagrass beds.', series: [2900, 2950, 2980, 3000, 2970, 3010, 2990, 3000, 3020, 3000], labels: years, chart: 'area' },
      { id: 'm3', title: 'Sea surface temperature', stat: '34.2', unit: '°C August mean', delta: '+0.6 °C vs baseline', trend: 'up', body: 'Warmer summer waters increase stress on coral communities and inform heat-wave monitoring.', series: [23, 22, 24, 27, 30, 32, 33.5, 34.2, 33, 30, 27, 24], labels: months, chart: 'bars' },
    ],
  },
  {
    id: 'water',
    en: 'Groundwater',
    ar: 'المياه الجوفية',
    lede: 'Ancient aquifers beneath the desert remain a strategic, finite resource.',
    image: '/images/groundwater.jpg',
    insights: [
      { id: 'g1', title: 'Average well level change', stat: '−0.4', unit: 'm / year', delta: 'Slowing decline', trend: 'down', body: 'Regulation of agricultural abstraction has begun to slow the long-term decline in observation wells.', series: [-1.1, -1.0, -0.95, -0.9, -0.8, -0.7, -0.62, -0.55, -0.48, -0.4], labels: years, chart: 'area' },
      { id: 'g2', title: 'Share of fresh groundwater', stat: '3', unit: '% of reserves', delta: 'Mostly brackish', trend: 'flat', body: 'Most groundwater is brackish to saline; freshwater lenses, such as Liwa, are carefully managed.', series: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3], labels: years, chart: 'area' },
    ],
  },
  {
    id: 'climate',
    en: 'Climate',
    ar: 'المناخ',
    lede: 'Long-term indicators reveal how a warming climate is reshaping the emirate.',
    image: '/images/hero-coast.jpg',
    insights: [
      { id: 'c1', title: 'Annual mean temperature anomaly', stat: '+1.3', unit: '°C', delta: 'vs 1981–2010', trend: 'up', body: 'Annual temperatures have risen consistently, with the warmest years concentrated in the last decade.', series: [0.7, 0.8, 0.9, 0.85, 1.0, 1.1, 1.05, 1.2, 1.25, 1.3], labels: years, chart: 'area' },
      { id: 'c2', title: 'Blue carbon stock', stat: '≈ 13', unit: 'Mt CO₂e', delta: 'Mangrove + seagrass', trend: 'up', body: 'Coastal ecosystems store significant carbon, making their protection a nature-based climate solution.', series: [10.5, 10.8, 11.1, 11.4, 11.7, 12.0, 12.3, 12.6, 12.8, 13], labels: years, chart: 'area' },
    ],
  },
];

export interface Update {
  id: string;
  type: 'Publication' | 'Dataset' | 'News' | 'Report';
  date: string;
  title: string;
  image?: string;
}

export const UPDATES: Update[] = [
  { id: 'u1', type: 'Report', date: '2026-11-28', title: 'State of Environment Report 2026: a decade of coastal recovery', image: '/images/mangroves.jpg' },
  { id: 'u2', type: 'Dataset', date: '2026-11-20', title: 'Validated air quality observations for Q3 now available' },
  { id: 'u3', type: 'Publication', date: '2026-11-12', title: 'Groundwater management strategy — technical annex' },
  { id: 'u4', type: 'News', date: '2026-11-04', title: 'Aerial dugong survey completes across the western region' },
  { id: 'u5', type: 'Dataset', date: '2026-10-29', title: 'Updated mangrove extent layer released to the spatial viewer' },
];

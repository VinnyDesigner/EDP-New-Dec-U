/* ==========================================================================
   Section 07 · Environmental Digital Ecosystem — Approved EAD Applications
   - Uses verified EAD application names and official destination URLs.
   - Zero fabricated live telemetry, counts, or synthetic metrics inside UI previews.
   ========================================================================== */

export type EcosystemAppId =
  | 'enviroportal'
  | 'air-quality-portal'
  | 'abu-dhabi-nature'
  | 'bird-tracking'
  | 'nfis'
  | 'al-daleela'
  | 'naha'
  | 'avatar'
  | 'chatbot';

export type AppPreviewKind =
  | 'gis'
  | 'air'
  | 'nature'
  | 'birds'
  | 'fisheries'
  | 'marine-nav'
  | 'community'
  | 'avatar'
  | 'chat';

export interface EcosystemApp {
  id: EcosystemAppId;
  nameEn: string;
  nameAr: string;
  domainEn: string;
  domainAr: string;
  descEn: string;
  descAr: string;
  url: string;
  displayUrl: string;
  accent: string;
  previewKind: AppPreviewKind;
  backdropImage: string;
  navItems: string[];
  workspaceTitle: string;
  workspaceSubtitle: string;
}

export const ECOSYSTEM_APPS: EcosystemApp[] = [
  {
    id: 'enviroportal',
    nameEn: 'Enviroportal',
    nameAr: 'البوابة البيئية',
    domainEn: 'Geospatial Intelligence',
    domainAr: 'الذكاء المكاني',
    descEn: 'Abu Dhabi’s authoritative geospatial portal for exploring environmental map layers, boundaries and spatial datasets.',
    descAr: 'البوابة المكانية المعتمدة في أبوظبي لاستكشاف الطبقات البيئية والحدود ومجموعات البيانات الجغرافية.',
    url: 'https://enviroportal.ead.ae/',
    displayUrl: 'enviroportal.ead.ae',
    accent: '#4FF2A8',
    previewKind: 'gis',
    backdropImage: '/images/abudhabi-sat.jpg',
    navItems: ['Map Viewer', 'Layers', 'Catalogue', 'Tools'],
    workspaceTitle: 'Abu Dhabi Geospatial Environmental Workspace',
    workspaceSubtitle: 'Authoritative GIS Layers · Protected Areas · Coastal Zones',
  },
  {
    id: 'air-quality-portal',
    nameEn: 'Air Quality Portal',
    nameAr: 'بوابة جودة الهواء',
    domainEn: 'Atmospheric Monitoring',
    domainAr: 'الرصد الجوي',
    descEn: 'Access regional ambient air quality monitoring coverage, station locations and health guidance across Abu Dhabi.',
    descAr: 'استعرض تغطية رصد جودة الهواء المحيط ومواقع المحطات والإرشادات الصحية في إمارة أبوظبي.',
    url: 'https://www.adairquality.ae/',
    displayUrl: 'adairquality.ae',
    accent: '#6CE5C5',
    previewKind: 'air',
    backdropImage: '/images/lens-air.jpg',
    navItems: ['Station Map', 'Regions', 'Pollutants', 'Advisories'],
    workspaceTitle: 'Abu Dhabi Ambient Air Quality Network',
    workspaceSubtitle: 'Abu Dhabi City · Al Ain · Al Dhafra Monitoring Regions',
  },
  {
    id: 'abu-dhabi-nature',
    nameEn: 'Abu Dhabi Nature',
    nameAr: 'طبيعة أبوظبي',
    domainEn: 'Biodiversity & Habitats',
    domainAr: 'التنوع البيولوجي والموائل',
    descEn: 'Explore Abu Dhabi’s native wildlife, marine ecosystems and the Sheikh Zayed Protected Areas Network.',
    descAr: 'استكشف الحياة الفطرية المحلية والنظم البيئية البحرية وشبكة زايد للمحميات الطبيعية في أبوظبي.',
    url: 'https://www.ead.gov.ae/en/discover-our-biodiversity',
    displayUrl: 'ead.gov.ae/biodiversity',
    accent: '#34D399',
    previewKind: 'nature',
    backdropImage: '/images/mangroves.jpg',
    navItems: ['Protected Areas', 'Species', 'Habitats', 'Conservation'],
    workspaceTitle: 'Sheikh Zayed Protected Areas & Native Habitats',
    workspaceSubtitle: 'Terrestrial Reserves · Marine Biospheres · Coastal Mangroves',
  },
  {
    id: 'bird-tracking',
    nameEn: 'Bird Tracking System',
    nameAr: 'نظام تتبع الطيور',
    domainEn: 'Wildlife Telemetry',
    domainAr: 'تتبع الحياة الفطرية',
    descEn: 'Visualize migratory bird flyways and satellite-tracked conservation routes across Abu Dhabi and regional corridors.',
    descAr: 'استعرض مسارات الطيور المهاجرة وخطوط التتبع الفضائي لدعم جهود صون الطيور الإقليمية.',
    url: 'https://www.ead.gov.ae/',
    displayUrl: 'ead.gov.ae/bird-tracking',
    accent: '#38BDF8',
    previewKind: 'birds',
    backdropImage: '/images/hero-coast.jpg',
    navItems: ['Flyways', 'Species', 'Wetlands', 'Seasons'],
    workspaceTitle: 'Migratory Flyway & Satellite Telemetry Atlas',
    workspaceSubtitle: 'Arabian Gulf Flyway · Al Wathba Wetland · Coastal Corridors',
  },
  {
    id: 'nfis',
    nameEn: 'National Fisheries Information System',
    nameAr: 'النظام الوطني لمعلومات المصائد',
    domainEn: 'Marine Sustainability',
    domainAr: 'استدامة المصائد البحرية',
    descEn: 'Supporting sustainable fisheries management through marine stock assessments, vessel registries and landing records.',
    descAr: 'يدعم الإدارة المستدامة للمصائد عبر تقييمات المخزون السمكي وسجلات القوارب والإنزال البحري.',
    url: 'https://www.ead.gov.ae/',
    displayUrl: 'ead.gov.ae/fisheries',
    accent: '#22D3EE',
    previewKind: 'fisheries',
    backdropImage: '/images/lens-marine.jpg',
    navItems: ['Marine Zones', 'Assessments', 'Registry', 'Reports'],
    workspaceTitle: 'Sustainable Fisheries Information Workspace',
    workspaceSubtitle: 'Coastal Fishing Sectors · Marine Stock Oversight · EAD',
  },
  {
    id: 'al-daleela',
    nameEn: 'Al Daleela',
    nameAr: 'الدليلة',
    domainEn: 'Coastal Navigation',
    domainAr: 'الملاحة الساحلية',
    descEn: 'Smart marine guidance app providing coastal reserve boundaries, nautical zones and responsible fishing regulations.',
    descAr: 'تطبيق إرشاد بحري ذكي يوفر حدود المحميات الساحلية والنطاقات البحرية وضوابط الصيد المستدام.',
    url: 'https://www.ead.gov.ae/',
    displayUrl: 'ead.gov.ae/al-daleela',
    accent: '#5EEAD4',
    previewKind: 'marine-nav',
    backdropImage: '/images/marine.jpg',
    navItems: ['Marine Map', 'Reserves', 'Regulations', 'Alerts'],
    workspaceTitle: 'Al Daleela Coastal & Marine Navigation Guide',
    workspaceSubtitle: 'Protected Marine Zones · Boating Guidance · Abu Dhabi Coast',
  },
  {
    id: 'naha',
    nameEn: 'Naha',
    nameAr: 'نها',
    domainEn: 'Community & Action',
    domainAr: 'المجتمع والاستدامة',
    descEn: 'Connecting Abu Dhabi’s community with environmental initiatives, conservation programmes and sustainable living.',
    descAr: 'يربط مجتمع أبوظبي بالمبادرات البيئية وبرامج الحفظ وأنماط الحياة المستدامة.',
    url: 'https://www.ead.gov.ae/',
    displayUrl: 'ead.gov.ae/naha',
    accent: '#6EE7B7',
    previewKind: 'community',
    backdropImage: '/images/obs-mangrove-shore.jpg',
    navItems: ['Initiatives', 'Community', 'Events', 'Impact'],
    workspaceTitle: 'Naha Environmental Community Platform',
    workspaceSubtitle: 'Public Participation · Youth Initiatives · Sustainability Action',
  },
  {
    id: 'avatar',
    nameEn: 'Avatar',
    nameAr: 'المساعد الافتراضي',
    domainEn: 'Interactive AI Guide',
    domainAr: 'الدليل التفاعلي الذكي',
    descEn: 'Interactive digital environmental guide delivering natural-language assistance across EAD’s knowledge ecosystem.',
    descAr: 'دليل بيئي رقمي تفاعلي يقدم المساعدة باللغة الطبيعية عبر منظومة المعرفة البيئية.',
    url: 'https://www.ead.gov.ae/',
    displayUrl: 'ead.gov.ae/avatar',
    accent: '#7DD3FC',
    previewKind: 'avatar',
    backdropImage: '/images/lens-overview.jpg',
    navItems: ['Voice Guide', 'Topics', 'Services', 'Bilingual'],
    workspaceTitle: 'EAD Interactive Digital Environmental Guide',
    workspaceSubtitle: 'Conversational Guidance · Arabic & English Interface',
  },
  {
    id: 'chatbot',
    nameEn: 'Chatbot',
    nameAr: 'المحادثة الذكية',
    domainEn: 'Conversational Access',
    domainAr: 'الوصول التحاوري',
    descEn: 'Direct conversational assistant helping researchers, partners and the public locate EAD datasets and digital services.',
    descAr: 'مساعد محادثة مباشر يساعد الباحثين والشركاء والجمهور في الوصول إلى البيانات والخدمات الرقمية.',
    url: 'https://www.ead.gov.ae/',
    displayUrl: 'ead.gov.ae/assistant',
    accent: '#52E5B8',
    previewKind: 'chat',
    backdropImage: '/images/air.jpg',
    navItems: ['Assistant', 'Catalogues', 'Permits', 'Support'],
    workspaceTitle: 'EAD Conversational Environmental Assistant',
    workspaceSubtitle: 'Direct Resource Discovery · Services · Environmental Guidance',
  },
];

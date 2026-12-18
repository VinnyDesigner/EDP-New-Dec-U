/* ==========================================================================
   ILLUSTRATIVE SPATIAL CONTENT — prototype only.
   Approximate locations used to demonstrate the interaction model.
   Production must consume approved EAD GIS services (e.g. OGC WMS/WFS,
   ArcGIS REST) — no shapes here represent authoritative boundaries.
   ========================================================================== */

export type LayerId = 'protected' | 'mangroves' | 'air' | 'groundwater';

export interface LayerDef {
  id: LayerId;
  en: string;
  ar: string;
  color: string;
  kind: 'fill' | 'point';
  note: string;
}

export const LAYERS: LayerDef[] = [
  { id: 'protected', en: 'Protected areas', ar: 'المناطق المحمية', color: '#5cc3ab', kind: 'fill', note: 'Designated terrestrial & marine reserves' },
  { id: 'mangroves', en: 'Mangrove extent', ar: 'امتداد أشجار القرم', color: '#a8e6cf', kind: 'fill', note: 'Intertidal mangrove canopy' },
  { id: 'air', en: 'Air quality stations', ar: 'محطات جودة الهواء', color: '#d9b26a', kind: 'point', note: 'Ambient monitoring network' },
  { id: 'groundwater', en: 'Groundwater wells', ar: 'آبار المياه الجوفية', color: '#5aa9c9', kind: 'point', note: 'Observation well network' },
];

export interface Place {
  name: string;
  layer: LayerId;
  center: [number, number]; // lng, lat
  radiusKm?: number;
  attrs: { label: string; value: string }[];
}

export const PLACES: Place[] = [
  { name: 'Marawah Marine Biosphere Reserve', layer: 'protected', center: [53.25, 24.28], radiusKm: 26, attrs: [{ label: 'Designation', value: 'UNESCO Biosphere' }, { label: 'Area', value: '≈ 4,255 km²' }, { label: 'Key species', value: 'Dugong, green turtle' }] },
  { name: 'Al Wathba Wetland Reserve', layer: 'protected', center: [54.61, 24.26], radiusKm: 4, attrs: [{ label: 'Designation', value: 'Ramsar site' }, { label: 'Area', value: '≈ 5 km²' }, { label: 'Key species', value: 'Greater flamingo' }] },
  { name: 'Arabian Oryx Protected Area', layer: 'protected', center: [54.0, 23.25], radiusKm: 22, attrs: [{ label: 'Designation', value: 'Terrestrial reserve' }, { label: 'Habitat', value: 'Gravel plains, dunes' }, { label: 'Key species', value: 'Arabian oryx' }] },
  { name: 'Eastern Mangroves', layer: 'mangroves', center: [54.43, 24.44], radiusKm: 3, attrs: [{ label: 'Canopy condition', value: 'Good' }, { label: 'Dominant species', value: 'Avicennia marina' }, { label: 'Trend (5 yr)', value: '+ extent' }] },
  { name: 'Jubail Island Mangroves', layer: 'mangroves', center: [54.49, 24.54], radiusKm: 3.5, attrs: [{ label: 'Canopy condition', value: 'Good' }, { label: 'Dominant species', value: 'Avicennia marina' }, { label: 'Trend (5 yr)', value: 'Stable' }] },
  { name: 'Ras Ghanada Mangroves', layer: 'mangroves', center: [54.78, 24.82], radiusKm: 3, attrs: [{ label: 'Canopy condition', value: 'Moderate' }, { label: 'Dominant species', value: 'Avicennia marina' }, { label: 'Trend (5 yr)', value: '+ restoration' }] },
  { name: 'Hamdan Street Station', layer: 'air', center: [54.36, 24.49], attrs: [{ label: 'Index (sample)', value: 'Moderate' }, { label: 'Dominant', value: 'PM₁₀' }, { label: 'Updated', value: 'Hourly' }] },
  { name: 'Mussafah Station', layer: 'air', center: [54.5, 24.35], attrs: [{ label: 'Index (sample)', value: 'Moderate' }, { label: 'Dominant', value: 'NO₂' }, { label: 'Updated', value: 'Hourly' }] },
  { name: 'Khalifa City Station', layer: 'air', center: [54.58, 24.42], attrs: [{ label: 'Index (sample)', value: 'Good' }, { label: 'Dominant', value: 'O₃' }, { label: 'Updated', value: 'Hourly' }] },
  { name: 'Al Ain Islamic Institute Station', layer: 'air', center: [55.76, 24.22], attrs: [{ label: 'Index (sample)', value: 'Good' }, { label: 'Dominant', value: 'PM₂.₅' }, { label: 'Updated', value: 'Hourly' }] },
  { name: 'Ruwais Station', layer: 'air', center: [52.73, 24.1], attrs: [{ label: 'Index (sample)', value: 'Moderate' }, { label: 'Dominant', value: 'SO₂' }, { label: 'Updated', value: 'Hourly' }] },
  { name: 'Liwa Observation Well', layer: 'groundwater', center: [53.78, 23.12], attrs: [{ label: 'Aquifer', value: 'Liwa freshwater lens' }, { label: 'Level trend', value: 'Declining' }, { label: 'Salinity', value: 'Low' }] },
  { name: 'Al Khatim Observation Well', layer: 'groundwater', center: [55.02, 24.2], attrs: [{ label: 'Aquifer', value: 'Surficial' }, { label: 'Level trend', value: 'Stable' }, { label: 'Salinity', value: 'Moderate' }] },
  { name: 'Al Ain Observation Well', layer: 'groundwater', center: [55.65, 24.12], attrs: [{ label: 'Aquifer', value: 'Alluvial' }, { label: 'Level trend', value: 'Recovering' }, { label: 'Salinity', value: 'Low' }] },
  { name: 'Madinat Zayed Observation Well', layer: 'groundwater', center: [53.7, 23.68], attrs: [{ label: 'Aquifer', value: 'Surficial' }, { label: 'Level trend', value: 'Declining' }, { label: 'Salinity', value: 'High' }] },
];

export interface CameraPreset { id: string; en: string; ar: string; center: [number, number]; zoom: number }
export const CAMERAS: CameraPreset[] = [
  { id: 'emirate', en: 'Emirate', ar: 'الإمارة', center: [54.2, 23.75], zoom: 6.6 },
  { id: 'city', en: 'Abu Dhabi', ar: 'أبوظبي', center: [54.45, 24.45], zoom: 9.6 },
  { id: 'dhafra', en: 'Al Dhafra', ar: 'الظفرة', center: [53.4, 23.7], zoom: 7.6 },
  { id: 'ain', en: 'Al Ain', ar: 'العين', center: [55.7, 24.2], zoom: 9.4 },
];

function circle([lng, lat]: [number, number], km: number, steps = 48): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    // gentle organic wobble so shapes do not read as perfect circles
    const r = km * (1 + 0.14 * Math.sin(a * 3 + lng) + 0.08 * Math.cos(a * 5 + lat));
    const dLat = (r / 111) * Math.sin(a);
    const dLng = (r / (111 * Math.cos((lat * Math.PI) / 180))) * Math.cos(a);
    out.push([lng + dLng, lat + dLat]);
  }
  return out;
}

export function layerGeoJSON(layer: LayerId) {
  return {
    type: 'FeatureCollection' as const,
    features: PLACES.filter((p) => p.layer === layer).map((p, i) => ({
      type: 'Feature' as const,
      id: i,
      properties: { name: p.name, layer: p.layer },
      geometry: p.radiusKm
        ? { type: 'Polygon' as const, coordinates: [circle(p.center, p.radiusKm)] }
        : { type: 'Point' as const, coordinates: p.center },
    })),
  };
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import EsriMap from '@arcgis/core/Map';
import SceneView from '@arcgis/core/views/SceneView';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';
import Graphic from '@arcgis/core/Graphic';
import Polygon from '@arcgis/core/geometry/Polygon';
import Point from '@arcgis/core/geometry/Point';
import SimpleFillSymbol from '@arcgis/core/symbols/SimpleFillSymbol';
import SimpleLineSymbol from '@arcgis/core/symbols/SimpleLineSymbol';
import SimpleMarkerSymbol from '@arcgis/core/symbols/SimpleMarkerSymbol';
import PictureMarkerSymbol from '@arcgis/core/symbols/PictureMarkerSymbol';
import '@arcgis/core/assets/esri/themes/dark/main.css';

import { useApp } from '../i18n';
import { EASE_SETTLE, MOTION, useExplore } from '../motion';
import { ABU_DHABI_POLYGONS } from '../data/abudhabiBoundary';
import {
  DEFAULT_CAMERA,
  INTRO_CAMERA,
  PERMITTED_EXTENT,
  SPATIAL_BASEMAPS,
  SPATIAL_FEATURES,
  SPATIAL_LAYERS,
  SPATIAL_REGIONS,
  buildOrganicRing,
  mapLegacyLayer,
  type BasemapId,
  type MarkerShape,
  type SpatialFeature,
  type SpatialLayerId,
  type SpatialRegion,
} from '../data/spatialLayers';
import { IconArrowUpRight, IconChevronDown, IconClose, IconLayers, IconSearch } from './Icons';
import '../styles/spatial.css';

function hexToRgba(hex: string, alpha: number): [number, number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b, alpha];
}

/** Build a crisp SVG data-URI marker matching the layer's distinct shape and colour. */
function buildMarkerSvgDataUrl(shape: MarkerShape, color: string): string {
  const shapes: Record<MarkerShape, string> = {
    circle: `<circle cx="18" cy="18" r="7.5" fill="${color}" stroke="#F4FFFC" stroke-width="2.2"/>`,
    diamond: `<polygon points="18,8.5 27.5,18 18,27.5 8.5,18" fill="${color}" stroke="#F4FFFC" stroke-width="2.2" stroke-linejoin="round"/>`,
    hexagon: `<polygon points="18,8.5 26,13.2 26,22.8 18,27.5 10,22.8 10,13.2" fill="${color}" stroke="#F4FFFC" stroke-width="2.1" stroke-linejoin="round"/>`,
    triangle: `<polygon points="18,9 27.5,25.5 8.5,25.5" fill="${color}" stroke="#F4FFFC" stroke-width="2.1" stroke-linejoin="round"/>`,
    square: `<rect x="10.5" y="10.5" width="15" height="15" rx="3.2" fill="${color}" stroke="#F4FFFC" stroke-width="2.1"/>`,
    boundary: `<circle cx="18" cy="18" r="7" fill="none" stroke="${color}" stroke-width="2.2" stroke-dasharray="3 2"/>`,
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
    <circle cx="18" cy="18" r="15.5" fill="${color}" fill-opacity="0.18" stroke="${color}" stroke-opacity="0.6" stroke-width="1.2"/>
    ${shapes[shape]}
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Synchronized distinct symbol glyph used in Layer Dropdown, Dynamic Legend & Feature Chip. */
function LayerGlyph({ shape, color }: { shape: MarkerShape; color: string }) {
  return (
    <svg className="spx__glyph" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      {shape === 'circle' && (
        <circle cx="8" cy="8" r="4.6" fill={color} stroke="rgba(244,255,252,0.88)" strokeWidth="1.4" />
      )}
      {shape === 'diamond' && (
        <polygon points="8,2.2 13.8,8 8,13.8 2.2,8" fill={color} stroke="rgba(244,255,252,0.88)" strokeWidth="1.3" strokeLinejoin="round" />
      )}
      {shape === 'hexagon' && (
        <polygon points="8,2.2 13,5.1 13,10.9 8,13.8 3,10.9 3,5.1" fill={color} stroke="rgba(244,255,252,0.88)" strokeWidth="1.3" strokeLinejoin="round" />
      )}
      {shape === 'triangle' && (
        <polygon points="8,2.5 13.8,12.8 2.2,12.8" fill={color} stroke="rgba(244,255,252,0.88)" strokeWidth="1.3" strokeLinejoin="round" />
      )}
      {shape === 'square' && (
        <rect x="3" y="3" width="10" height="10" rx="2.2" fill={color} stroke="rgba(244,255,252,0.88)" strokeWidth="1.3" />
      )}
      {shape === 'boundary' && (
        <rect x="2.6" y="2.6" width="10.8" height="10.8" rx="2.6" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="2.5 2" />
      )}
    </svg>
  );
}

function animateLayerOpacity(layer: GraphicsLayer, show: boolean, reduced: boolean) {
  if (reduced) {
    layer.visible = show;
    layer.opacity = show ? 1 : 0;
    return;
  }
  const start = performance.now();
  const duration = 420;
  const from = layer.visible ? layer.opacity : 0;
  const to = show ? 1 : 0;
  if (show) layer.visible = true;

  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    layer.opacity = from + (to - from) * eased;
    if (t < 1) {
      requestAnimationFrame(tick);
    } else if (!show) {
      layer.visible = false;
    }
  };
  requestAnimationFrame(tick);
}

export function Spatial() {
  const { lang, reduced } = useApp();
  const isAr = lang === 'ar';
  const { mapFocus, selectResource } = useExplore();

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const mapHostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<SceneView | null>(null);
  const mapRef = useRef<EsriMap | null>(null);
  const layerRefs = useRef<Partial<Record<SpatialLayerId, GraphicsLayer>>>({});
  const pulseLayerRef = useRef<GraphicsLayer | null>(null);
  const highlightLayerRef = useRef<GraphicsLayer | null>(null);
  const introPlayedRef = useRef(false);

  const inViewOnce = useInView(sectionRef, { once: true, amount: 0.16 });
  const isVisible = useInView(sectionRef, { amount: 0.06 });

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [basemap, setBasemap] = useState<BasemapId>('satellite');
  const [activeLayers, setActiveLayers] = useState<Record<SpatialLayerId, boolean>>(() =>
    Object.fromEntries(SPATIAL_LAYERS.map((l) => [l.id, l.defaultVisible])) as Record<SpatialLayerId, boolean>,
  );
  const [layersOpen, setLayersOpen] = useState(false);
  const [basemapOpen, setBasemapOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<SpatialFeature | null>(null);
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activeLayerCount = useMemo(
    () => SPATIAL_LAYERS.filter((l) => activeLayers[l.id]).length,
    [activeLayers],
  );

  const activeLayerDefs = useMemo(
    () => SPATIAL_LAYERS.filter((l) => activeLayers[l.id]),
    [activeLayers],
  );

  const goToCamera = useCallback(
    (target: { center: [number, number]; zoom: number; tilt?: number; heading?: number }, duration = 1250) => {
      const view = viewRef.current;
      if (!view) return;
      const isNarrow = window.innerWidth < 720;
      const minZoom = isNarrow ? PERMITTED_EXTENT.minZoomMobile : PERMITTED_EXTENT.minZoomDesktop;
      const adjustedZoom = Math.min(
        PERMITTED_EXTENT.maxZoom,
        Math.max(minZoom, isNarrow ? target.zoom - 0.7 : target.zoom),
      );
      const clampedLng = Math.min(PERMITTED_EXTENT.maxLng, Math.max(PERMITTED_EXTENT.minLng, target.center[0]));
      const clampedLat = Math.min(PERMITTED_EXTENT.maxLat, Math.max(PERMITTED_EXTENT.minLat, target.center[1]));
      view
        .goTo(
          {
            center: [clampedLng, clampedLat],
            zoom: adjustedZoom,
            tilt: target.tilt ?? DEFAULT_CAMERA.tilt,
            heading: target.heading ?? DEFAULT_CAMERA.heading,
          },
          reduced ? { animate: false } : { duration, easing: 'in-out-cubic' },
        )
        .catch(() => { });
    },
    [reduced],
  );

  const selectFeature = useCallback(
    (feat: SpatialFeature, move = true) => {
      setSelectedFeature(feat);
      setDetailsExpanded(false);
      setActiveLayers((prev) => (prev[feat.layer] ? prev : { ...prev, [feat.layer]: true }));
      if (move) {
        goToCamera({ center: feat.coords, zoom: feat.zoom, tilt: feat.tilt, heading: 6 }, 1350);
      }
    },
    [goToCamera],
  );

  const selectRegion = useCallback(
    (region: SpatialRegion) => {
      setSelectedFeature(null);
      setDetailsExpanded(false);
      goToCamera(
        { center: region.coords, zoom: region.zoom, tilt: region.tilt, heading: region.heading },
        1350,
      );
    },
    [goToCamera],
  );

  /* ---------- Initialize ArcGIS 3D SceneView ---------- */
  useEffect(() => {
    const container = mapHostRef.current;
    if (!container) return;

    let view: SceneView | null = null;
    try {
      const esriMap = new EsriMap({
        basemap: 'satellite',
        ground: 'world-elevation',
      });
      mapRef.current = esriMap;

      const createdLayers: Partial<Record<SpatialLayerId, GraphicsLayer>> = {};

      // 1. Emirate administrative boundary (Imagery overlay)
      const imageryLayer = new GraphicsLayer({
        id: 'edp-layer-imagery',
        visible: true,
        opacity: 1,
      });
      for (const ring of ABU_DHABI_POLYGONS) {
        imageryLayer.add(
          new Graphic({
            geometry: new Polygon({
              rings: [ring],
              spatialReference: { wkid: 4326 },
            }),
            symbol: new SimpleFillSymbol({
              color: [16, 132, 118, 0.06],
              outline: new SimpleLineSymbol({
                color: [148, 242, 232, 0.88],
                width: 1.6,
              }),
            }),
            attributes: { isBoundary: true },
          }),
        );
      }
      createdLayers.imagery = imageryLayer;
      esriMap.add(imageryLayer);

      // 2. Subtle animated pulse ring layer for active markers
      const pulseLayer = new GraphicsLayer({
        id: 'edp-layer-pulse',
        visible: true,
        opacity: 0.72,
      });
      esriMap.add(pulseLayer);
      pulseLayerRef.current = pulseLayer;

      // 3. Environmental feature layers with distinct colours & shapes
      for (const def of SPATIAL_LAYERS) {
        if (def.id === 'imagery') continue;
        const gLayer = new GraphicsLayer({
          id: `edp-layer-${def.id}`,
          visible: def.defaultVisible,
          opacity: def.defaultVisible ? 1 : 0,
        });

        const markerUrl = buildMarkerSvgDataUrl(def.shape, def.color);
        const features = SPATIAL_FEATURES.filter((f) => f.layer === def.id);

        for (const feat of features) {
          if (feat.radiusKm) {
            gLayer.add(
              new Graphic({
                geometry: new Polygon({
                  rings: [buildOrganicRing(feat.coords, feat.radiusKm)],
                  spatialReference: { wkid: 4326 },
                }),
                symbol: new SimpleFillSymbol({
                  color: hexToRgba(def.color, 0.18),
                  outline: new SimpleLineSymbol({
                    color: hexToRgba(def.color, 0.92),
                    width: 1.6,
                  }),
                }),
                attributes: { featureId: feat.id, layerId: def.id },
              }),
            );
          }

          const pt = new Point({
            longitude: feat.coords[0],
            latitude: feat.coords[1],
            spatialReference: { wkid: 4326 },
          });

          gLayer.add(
            new Graphic({
              geometry: pt,
              symbol: new PictureMarkerSymbol({
                url: markerUrl,
                width: '28px',
                height: '28px',
              }),
              attributes: { featureId: feat.id, layerId: def.id },
            }),
          );
        }

        createdLayers[def.id] = gLayer;
        esriMap.add(gLayer);
      }

      // 4. Selection highlight layer
      const highlightLayer = new GraphicsLayer({ id: 'edp-layer-highlight' });
      esriMap.add(highlightLayer);
      highlightLayerRef.current = highlightLayer;
      layerRefs.current = createdLayers;

      const startCam = reduced ? DEFAULT_CAMERA : INTRO_CAMERA;
      const isNarrow = window.innerWidth < 720;

      view = new SceneView({
        container,
        map: esriMap,
        center: startCam.center,
        zoom: isNarrow ? Math.max(PERMITTED_EXTENT.minZoomMobile, startCam.zoom - 0.7) : startCam.zoom,
        camera: {
          position: {
            longitude: startCam.center[0],
            latitude: startCam.center[1] - (reduced ? 1.8 : 2.15),
            z: reduced ? 162000 : 285000,
          },
          tilt: startCam.tilt,
          heading: startCam.heading,
        },
        constraints: {
          altitude: {
            min: PERMITTED_EXTENT.minAltitude,
            max: isNarrow ? PERMITTED_EXTENT.maxAltitude * 1.25 : PERMITTED_EXTENT.maxAltitude,
          },
          tilt: {
            max: 66,
          },
        },
        ui: { components: [] },
        alphaCompositingEnabled: false,
        environment: {
          background: { type: 'color', color: [5, 19, 25, 1] },
          atmosphereEnabled: true,
          starsEnabled: false,
          lighting: {
            type: 'sun',
            date: new Date('2026-03-21T07:30:00Z'),
            directShadowsEnabled: false,
          },
        },
        qualityProfile: 'high',
      });

      viewRef.current = view;

      // Enforce permitted geographic panning & zoom-out bounds smoothly after interaction settles
      let clamping = false;
      view.watch('stationary', (isStationary) => {
        if (!isStationary || !view || clamping) return;
        const c = view.center;
        if (!c || typeof c.longitude !== 'number' || typeof c.latitude !== 'number') return;
        const clampedLng = Math.min(PERMITTED_EXTENT.maxLng, Math.max(PERMITTED_EXTENT.minLng, c.longitude));
        const clampedLat = Math.min(PERMITTED_EXTENT.maxLat, Math.max(PERMITTED_EXTENT.minLat, c.latitude));
        const minZ = window.innerWidth < 720 ? PERMITTED_EXTENT.minZoomMobile : PERMITTED_EXTENT.minZoomDesktop;
        const needsClamp =
          Math.abs(clampedLng - c.longitude) > 0.04 ||
          Math.abs(clampedLat - c.latitude) > 0.04 ||
          (typeof view.zoom === 'number' && view.zoom < minZ - 0.12);
        if (needsClamp) {
          clamping = true;
          view
            .goTo(
              {
                center: [clampedLng, clampedLat],
                zoom: Math.max(minZ, view.zoom || DEFAULT_CAMERA.zoom),
              },
              reduced ? { animate: false } : { duration: 420, easing: 'ease-out' },
            )
            .catch(() => { })
            .finally(() => {
              clamping = false;
            });
        }
      });

      view.when(
        () => setReady(true),
        () => setFailed(true),
      );

      view.on('click', (event) => {
        if (!view) return;
        const interactiveLayers = Object.entries(layerRefs.current)
          .filter(([k]) => k !== 'imagery')
          .map(([, l]) => l)
          .filter((l): l is GraphicsLayer => Boolean(l));

        view
          .hitTest(event, { include: interactiveLayers })
          .then((res) => {
            const hit = res.results.find(
              (r): r is __esri.GraphicHit => r.type === 'graphic' && Boolean(r.graphic?.attributes?.featureId),
            );
            if (hit) {
              const featId = hit.graphic.attributes.featureId as string;
              const feat = SPATIAL_FEATURES.find((f) => f.id === featId);
              if (feat) selectFeature(feat, true);
            }
          })
          .catch(() => { });
      });

      let hoverTimer: number | null = null;
      view.on('pointer-move', (event) => {
        if (!view || hoverTimer) return;
        hoverTimer = window.setTimeout(() => {
          hoverTimer = null;
          if (!view) return;
          const interactiveLayers = Object.entries(layerRefs.current)
            .filter(([k]) => k !== 'imagery')
            .map(([, l]) => l)
            .filter((l): l is GraphicsLayer => Boolean(l));
          view
            .hitTest(event, { include: interactiveLayers })
            .then((res) => {
              const hasHit = res.results.some(
                (r): r is __esri.GraphicHit => r.type === 'graphic' && Boolean(r.graphic?.attributes?.featureId),
              );
              if (view?.container) {
                view.container.style.cursor = hasHit ? 'pointer' : 'grab';
              }
            })
            .catch(() => { });
        }, 70);
      });
    } catch {
      setFailed(true);
    }

    return () => {
      if (view) view.destroy();
      viewRef.current = null;
      mapRef.current = null;
      layerRefs.current = {};
      pulseLayerRef.current = null;
      highlightLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- Cinematic Entrance Camera Glide ---------- */
  useEffect(() => {
    if (!ready || !inViewOnce || introPlayedRef.current) return;
    introPlayedRef.current = true;
    if (!reduced) {
      goToCamera(DEFAULT_CAMERA, 2000);
    }
  }, [ready, inViewOnce, reduced, goToCamera]);

  /* ---------- Animated Layer Visibility & Pulse Ring Sync ---------- */
  useEffect(() => {
    if (!ready) return;
    for (const def of SPATIAL_LAYERS) {
      const layer = layerRefs.current[def.id];
      if (!layer) continue;
      animateLayerOpacity(layer, activeLayers[def.id], reduced);
    }

    const pulse = pulseLayerRef.current;
    if (!pulse) return;
    pulse.removeAll();
    for (const feat of SPATIAL_FEATURES) {
      if (!activeLayers[feat.layer]) continue;
      const def = SPATIAL_LAYERS.find((l) => l.id === feat.layer);
      if (!def) continue;
      pulse.add(
        new Graphic({
          geometry: new Point({
            longitude: feat.coords[0],
            latitude: feat.coords[1],
            spatialReference: { wkid: 4326 },
          }),
          symbol: new SimpleMarkerSymbol({
            style: 'circle',
            size: 32,
            color: hexToRgba(def.color, 0.08),
            outline: new SimpleLineSymbol({
              color: hexToRgba(def.color, 0.55),
              width: 1.2,
            }),
          }),
        }),
      );
    }
  }, [activeLayers, ready, reduced]);

  /* ---------- Subtle Marker Pulse Animation (Pauses Off-Screen & Reduced Motion) ---------- */
  useEffect(() => {
    const pulse = pulseLayerRef.current;
    if (!ready || !pulse || !isVisible || reduced) return;
    let raf = 0;
    const tick = (now: number) => {
      // Gentle breathing opacity wave (0.28 -> 0.85) over 3.2s
      const phase = (Math.sin((now / 3200) * Math.PI * 2) + 1) * 0.5;
      pulse.opacity = 0.25 + phase * 0.6;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready, isVisible, reduced]);

  /* ---------- Selection Highlight Ring ---------- */
  useEffect(() => {
    const hl = highlightLayerRef.current;
    if (!hl) return;
    hl.removeAll();
    if (!selectedFeature) return;

    const layerDef = SPATIAL_LAYERS.find((l) => l.id === selectedFeature.layer);
    const accent = layerDef?.color ?? '#6CE5C5';

    const pt = new Point({
      longitude: selectedFeature.coords[0],
      latitude: selectedFeature.coords[1],
      spatialReference: { wkid: 4326 },
    });

    hl.add(
      new Graphic({
        geometry: pt,
        symbol: new SimpleMarkerSymbol({
          style: 'circle',
          size: 42,
          color: hexToRgba(accent, 0.16),
          outline: new SimpleLineSymbol({
            color: [242, 255, 252, 0.96],
            width: 2.2,
          }),
        }),
      }),
    );

    if (selectedFeature.radiusKm) {
      hl.add(
        new Graphic({
          geometry: new Polygon({
            rings: [buildOrganicRing(selectedFeature.coords, selectedFeature.radiusKm)],
            spatialReference: { wkid: 4326 },
          }),
          symbol: new SimpleFillSymbol({
            color: hexToRgba(accent, 0.28),
            outline: new SimpleLineSymbol({
              color: [236, 255, 250, 0.96],
              width: 2.2,
            }),
          }),
        }),
      );
    }
  }, [selectedFeature]);

  /* ---------- Basemap Switching ---------- */
  const handleBasemapChange = useCallback((id: BasemapId) => {
    setBasemap(id);
    setBasemapOpen(false);
    const map = mapRef.current;
    if (map) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (map as any).basemap = id;
    }
  }, []);

  /* ---------- External mapFocus Sync ---------- */
  useEffect(() => {
    if (!mapFocus) return;
    const mappedLayer = mapLegacyLayer(mapFocus.layer);
    if (mappedLayer) {
      setActiveLayers((prev) => ({ ...prev, [mappedLayer]: true }));
    }

    const matched = SPATIAL_FEATURES.find((f) => {
      const dist = Math.hypot(f.coords[0] - mapFocus.center[0], f.coords[1] - mapFocus.center[1]);
      return dist < 0.28 || (mappedLayer && f.layer === mappedLayer && dist < 0.7);
    });

    const timer = window.setTimeout(() => {
      if (matched) {
        selectFeature(matched, true);
      } else {
        setSelectedFeature(null);
        setDetailsExpanded(false);
        goToCamera({ center: mapFocus.center, zoom: Math.max(8.2, mapFocus.zoom), tilt: 44, heading: 6 }, 1350);
      }
    }, ready ? 320 : 1000);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapFocus]);

  /* ---------- Fullscreen Listener ---------- */
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  /* ---------- Close Popovers on Outside Click ---------- */
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (!target.closest('.spx__layers-wrap')) setLayersOpen(false);
      if (!target.closest('.spx__basemap-wrap')) setBasemapOpen(false);
      if (!target.closest('.spx__search-wrap')) setSearchOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  /* ---------- Search Filtering ---------- */
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const regions = SPATIAL_REGIONS.filter(
      (r) =>
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.nameAr.includes(q) ||
        r.keywords.some((k) => k.toLowerCase().includes(q)),
    );
    const features = SPATIAL_FEATURES.filter(
      (f) =>
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.nameAr.includes(q) ||
        f.region.toLowerCase().includes(q) ||
        f.keywords.some((k) => k.toLowerCase().includes(q)),
    );
    return { regions: regions.slice(0, 3), features: features.slice(0, 5) };
  }, [query]);

  /* ---------- Map Control Actions ---------- */
  const handleZoom = (delta: number) => {
    const view = viewRef.current;
    if (!view) return;
    const minZ = window.innerWidth < 720 ? PERMITTED_EXTENT.minZoomMobile : PERMITTED_EXTENT.minZoomDesktop;
    const nextZoom = Math.min(PERMITTED_EXTENT.maxZoom, Math.max(minZ, (view.zoom || DEFAULT_CAMERA.zoom) + delta));
    view
      .goTo({ zoom: nextZoom }, reduced ? { animate: false } : { duration: 480, easing: 'ease-out' })
      .catch(() => { });
  };

  const handleResetExtent = () => {
    setSelectedFeature(null);
    setDetailsExpanded(false);
    goToCamera(DEFAULT_CAMERA, 1200);
  };

  const handleToggleFullscreen = () => {
    const stage = stageRef.current;
    if (!stage) return;
    if (!document.fullscreenElement) {
      stage.requestFullscreen?.().catch(() => { });
    } else {
      document.exitFullscreen?.().catch(() => { });
    }
  };

  const resetLensToCenter = () => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.classList.remove('is-lens-tracking');
    stage.style.setProperty('--lx', '50%');
    stage.style.setProperty('--ly', '50%');
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType === 'touch') return;
    const stage = stageRef.current;
    if (!stage) return;
    const overControl = Boolean(
      (e.target as HTMLElement | null)?.closest(
        '.spx__top-left, .spx__top-right, .spx__rail, .spx__legend, .spx__info',
      ),
    );
    if (overControl) {
      resetLensToCenter();
      return;
    }
    const r = stage.getBoundingClientRect();
    stage.classList.add('is-lens-tracking');
    stage.style.setProperty('--lx', `${e.clientX - r.left}px`);
    stage.style.setProperty('--ly', `${e.clientY - r.top}px`);
  };

  const handleStagePointerLeave = () => {
    resetLensToCenter();
  };

  const toggleLayer = (id: SpatialLayerId) => {
    setActiveLayers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleOpenCatalogue = (resourceId: string) => {
    selectResource(resourceId);
    const target = document.getElementById('explore');
    target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  const selectedLayerDef = selectedFeature
    ? SPATIAL_LAYERS.find((l) => l.id === selectedFeature.layer) ?? null
    : null;

  const currentBasemapDef = SPATIAL_BASEMAPS.find((b) => b.id === basemap) ?? SPATIAL_BASEMAPS[0];

  return (
    <section
      id="spatial"
      ref={sectionRef}
      className="spx on-dark"
      aria-labelledby="spatial-title"
    >
      <div className="container spx__inner">
        {/* ---------- Editorial Split Header ---------- */}
        <motion.header
          className="spx__head"
          initial={{ opacity: 0, y: reduced ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={MOTION.surface}
        >
          <div className="spx__head-copy">
            <span className="spx__eyebrow">
              {isAr ? 'الاستكشاف المكاني' : 'Spatial Exploration'}
            </span>
            <h2 id="spatial-title" className="spx__title">
              <span className="spx__title-base">
                {isAr ? 'استكشف ' : 'Explore Environmental '}
              </span>
              <span className="spx__title-accent">
                {isAr ? 'الخرائط البيئية' : 'Maps'}
              </span>
            </h2>
            <p className="spx__lead">
              {isAr
                ? 'اكتشف المعلومات البيئية وسياقها الجغرافي عبر خرائط تفاعلية متقدمة.'
                : 'Discover environmental information and its geographic context through interactive maps.'}
            </p>
          </div>
        </motion.header>

        {/* ---------- Immersive Full-Width Satellite Map Stage ---------- */}
        <motion.div
          ref={stageRef}
          className={`spx__stage${isFullscreen ? ' is-fullscreen' : ''}`}
          initial={{ opacity: 0, y: reduced ? 0 : 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.85, ease: EASE_SETTLE }}
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStagePointerLeave}
        >
          {/* ArcGIS 3D Satellite SceneView Host */}
          <div
            ref={mapHostRef}
            className="spx__canvas"
            role="region"
            aria-label={isAr ? 'خريطة بيئية تفاعلية لأبوظبي' : 'Interactive environmental satellite map of Abu Dhabi'}
          />

          {/* Interactive Optical Glass Lens Ring (Zero background dimming or pointer interference) */}
          <div ref={lensRef} className="spx__lens-ring" aria-hidden="true" />

          {/* Perimeter Atmospheric Edge Integration */}
          <div className="spx__vignette" aria-hidden="true" />

          {/* Graceful Fallback */}
          {failed && (
            <div className="spx__fallback" role="status">
              <div className="spx__fallback-card">
                <h3>{isAr ? 'خدمة الخرائط غير متاحة حالياً' : 'Satellite Map Service Unavailable'}</h3>
                <p>
                  {isAr
                    ? 'تعذر تحميل عرض الخريطة ثلاثي الأبعاد في هذه البيئة. ترتبط المنصة في بيئة الإنتاج بخدمات ArcGIS المعتمدة لدى هيئة البيئة – أبوظبي.'
                    : 'Unable to initialize the 3D ArcGIS SceneView in this environment. Production connects directly to approved EAD GIS services.'}
                </p>
              </div>
            </div>
          )}

          {/* ---------- Top-Left Controls: Location Search + Layers Multi-Select ---------- */}
          <div className="spx__top-left">
            <div className="spx__search-wrap">
              <div className={`spx__search${searchOpen ? ' is-focused' : ''}`}>
                <IconSearch className="spx__search-icon" width={16} height={16} />
                <input
                  type="search"
                  className="spx__search-input"
                  value={query}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder={isAr ? 'ابحث عن موقع أو معلم…' : 'Search location or feature…'}
                  aria-label={isAr ? 'البحث في الخريطة' : 'Search locations on map'}
                />
                {query && (
                  <button
                    type="button"
                    className="spx__search-clear"
                    aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                    onClick={() => {
                      setQuery('');
                      setSearchOpen(false);
                    }}
                  >
                    <IconClose width={14} height={14} />
                  </button>
                )}
              </div>

              <AnimatePresence>
                {searchOpen && (searchResults.regions.length > 0 || searchResults.features.length > 0) && (
                  <motion.div
                    className="spx__popover spx__search-drop"
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.22, ease: EASE_SETTLE }}
                    role="listbox"
                  >
                    {searchResults.regions.length > 0 && (
                      <div className="spx__drop-group">
                        <span className="spx__drop-label">
                          {isAr ? 'المناطق' : 'Regions'}
                        </span>
                        {searchResults.regions.map((reg) => (
                          <button
                            key={reg.id}
                            type="button"
                            className="spx__drop-item"
                            onClick={() => {
                              selectRegion(reg);
                              setQuery(isAr ? reg.nameAr : reg.name);
                              setSearchOpen(false);
                            }}
                          >
                            <span className="spx__drop-dot spx__drop-dot--region" />
                            <span className="spx__drop-title">{isAr ? reg.nameAr : reg.name}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.features.length > 0 && (
                      <div className="spx__drop-group">
                        <span className="spx__drop-label">
                          {isAr ? 'المعالم البيئية' : 'Environmental Features'}
                        </span>
                        {searchResults.features.map((feat) => {
                          const layerDef = SPATIAL_LAYERS.find((l) => l.id === feat.layer);
                          return (
                            <button
                              key={feat.id}
                              type="button"
                              className="spx__drop-item"
                              onClick={() => {
                                selectFeature(feat, true);
                                setQuery(isAr ? feat.nameAr : feat.name);
                                setSearchOpen(false);
                              }}
                            >
                              {layerDef && <LayerGlyph shape={layerDef.shape} color={layerDef.color} />}
                              <span className="spx__drop-copy">
                                <span className="spx__drop-title">{isAr ? feat.nameAr : feat.name}</span>
                                <span className="spx__drop-sub">
                                  {isAr ? layerDef?.nameAr : layerDef?.name} · {isAr ? feat.regionAr : feat.region}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Environmental Layers Multi-Select Dropdown (Collapsed by Default) */}
            <div className="spx__layers-wrap">
              <button
                type="button"
                className={`spx__ctrl-pill${layersOpen ? ' is-open' : ''}`}
                aria-expanded={layersOpen}
                aria-haspopup="true"
                onClick={() => {
                  setLayersOpen((o) => !o);
                  setBasemapOpen(false);
                }}
              >
                <IconLayers width={16} height={16} />
                <span>{isAr ? 'الطبقات البيئية' : 'Environmental Layers'}</span>
                <span className="spx__count-badge">{activeLayerCount}</span>
                <IconChevronDown className={`spx__chev${layersOpen ? ' is-open' : ''}`} width={14} height={14} />
              </button>

              <AnimatePresence>
                {layersOpen && (
                  <motion.div
                    className="spx__popover spx__layers-drop"
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={{ duration: 0.24, ease: EASE_SETTLE }}
                    role="dialog"
                    aria-label={isAr ? 'اختيار الطبقات البيئية' : 'Select Environmental Layers'}
                  >
                    <div className="spx__layers-head">
                      <span className="spx__layers-heading">
                        {isAr ? 'الطبقات البيئية' : 'Environmental Layers'}
                      </span>
                      <div className="spx__layers-actions">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveLayers(
                              Object.fromEntries(SPATIAL_LAYERS.map((l) => [l.id, true])) as Record<
                                SpatialLayerId,
                                boolean
                              >,
                            )
                          }
                        >
                          {isAr ? 'الكل' : 'All'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveLayers(
                              Object.fromEntries(
                                SPATIAL_LAYERS.map((l) => [l.id, l.id === 'imagery']),
                              ) as Record<SpatialLayerId, boolean>,
                            )
                          }
                        >
                          {isAr ? 'مسح' : 'Clear'}
                        </button>
                      </div>
                    </div>

                    <ul className="spx__layer-list">
                      {SPATIAL_LAYERS.map((layer) => {
                        const checked = activeLayers[layer.id];
                        return (
                          <li key={layer.id}>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={checked}
                              className={`spx__layer-row${checked ? ' is-active' : ''}`}
                              onClick={() => toggleLayer(layer.id)}
                            >
                              <LayerGlyph shape={layer.shape} color={layer.color} />
                              <span className="spx__layer-text">
                                <span className="spx__layer-name">
                                  {isAr ? layer.nameAr : layer.name}
                                </span>
                                <span className="spx__layer-sub">
                                  {isAr ? layer.summaryAr : layer.summary}
                                </span>
                              </span>
                              <span className={`spx__toggle${checked ? ' is-on' : ''}`} aria-hidden="true">
                                <span />
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ---------- Top-Right Control: Basemap Selector ---------- */}
          <div className="spx__top-right">
            <div className="spx__basemap-wrap">
              <button
                type="button"
                className={`spx__ctrl-pill${basemapOpen ? ' is-open' : ''}`}
                aria-expanded={basemapOpen}
                aria-haspopup="listbox"
                onClick={() => {
                  setBasemapOpen((o) => !o);
                  setLayersOpen(false);
                }}
              >
                <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden="true">
                  <rect x="3" y="3" width="8" height="8" rx="1.8" />
                  <rect x="13" y="3" width="8" height="8" rx="1.8" />
                  <rect x="3" y="13" width="8" height="8" rx="1.8" />
                  <rect x="13" y="13" width="8" height="8" rx="1.8" />
                </svg>
                <span>{isAr ? currentBasemapDef.labelAr : currentBasemapDef.label}</span>
                <IconChevronDown className={`spx__chev${basemapOpen ? ' is-open' : ''}`} width={14} height={14} />
              </button>

              <AnimatePresence>
                {basemapOpen && (
                  <motion.div
                    className="spx__popover spx__basemap-drop"
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={{ duration: 0.22, ease: EASE_SETTLE }}
                    role="listbox"
                    aria-label={isAr ? 'خريطة الأساس' : 'Select Basemap'}
                  >
                    {SPATIAL_BASEMAPS.map((bm) => (
                      <button
                        key={bm.id}
                        type="button"
                        role="option"
                        aria-selected={basemap === bm.id}
                        className={`spx__bm-item${basemap === bm.id ? ' is-active' : ''}`}
                        onClick={() => handleBasemapChange(bm.id)}
                      >
                        <span className={`spx__bm-thumb spx__bm-thumb--${bm.id}`} aria-hidden="true" />
                        <span>{isAr ? bm.labelAr : bm.label}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ---------- Right Vertical Floating Glass Rail: Zoom, Reset, Fullscreen ---------- */}
          <div className="spx__rail" role="group" aria-label={isAr ? 'أدوات التحكم بالخريطة' : 'Map navigation controls'}>
            <button
              type="button"
              className="spx__rail-btn"
              onClick={() => handleZoom(1.1)}
              aria-label={isAr ? 'تكبير' : 'Zoom In'}
              title={isAr ? 'تكبير' : 'Zoom In'}
            >
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
            <button
              type="button"
              className="spx__rail-btn"
              onClick={() => handleZoom(-1.1)}
              aria-label={isAr ? 'تصغير' : 'Zoom Out'}
              title={isAr ? 'تصغير' : 'Zoom Out'}
            >
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
                <path d="M5 12h14" />
              </svg>
            </button>
            <span className="spx__rail-sep" aria-hidden="true" />
            <button
              type="button"
              className="spx__rail-btn"
              onClick={handleResetExtent}
              aria-label={isAr ? 'إعادة ضبط نطاق الخريطة' : 'Reset Map Extent'}
              title={isAr ? 'إعادة ضبط نطاق الخريطة' : 'Reset Map Extent'}
            >
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                <circle cx="12" cy="12" r="7" strokeOpacity="0.45" />
              </svg>
            </button>
            <button
              type="button"
              className="spx__rail-btn"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? (isAr ? 'إنهاء ملء الشاشة' : 'Exit Fullscreen') : (isAr ? 'ملء الشاشة' : 'Fullscreen')}
              title={isFullscreen ? (isAr ? 'إنهاء ملء الشاشة' : 'Exit Fullscreen') : (isAr ? 'ملء الشاشة' : 'Fullscreen')}
            >
              {isFullscreen ? (
                <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3" />
                </svg>
              ) : (
                <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3" />
                </svg>
              )}
            </button>
          </div>

          {/* ---------- Bottom-Left: Synchronized Dynamic Legend ---------- */}
          <div className="spx__legend" aria-label={isAr ? 'مفتاح الخريطة الديناميكي' : 'Dynamic Map Legend'}>
            <div className="spx__legend-head">
              <span className="spx__legend-pulse" aria-hidden="true" />
              <span className="spx__legend-title">
                {isAr ? 'الطبقات النشطة' : 'Active Layers'}
              </span>
            </div>
            {activeLayerDefs.length > 0 ? (
              <ul className="spx__legend-list">
                {activeLayerDefs.map((layer) => (
                  <li key={layer.id} className="spx__legend-item">
                    <LayerGlyph shape={layer.shape} color={layer.color} />
                    <span>{isAr ? layer.nameAr : layer.name}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="spx__legend-empty">
                {isAr ? 'لا توجد طبقات نشطة' : 'No active layers selected'}
              </p>
            )}
          </div>

          {/* ---------- Bottom-Right: Compact Contextual Panel (Hidden by Default, Inline Expansion) ---------- */}
          <AnimatePresence mode="wait">
            {selectedFeature && selectedLayerDef && (
              <motion.aside
                key={selectedFeature.id}
                className="spx__info"
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.97 }}
                transition={MOTION.settle}
                aria-live="polite"
              >
                <div className="spx__info-top">
                  <span className="spx__info-chip">
                    <LayerGlyph shape={selectedLayerDef.shape} color={selectedLayerDef.color} />
                    <span>{isAr ? selectedLayerDef.nameAr : selectedLayerDef.name}</span>
                  </span>
                  <button
                    type="button"
                    className="spx__info-close"
                    aria-label={isAr ? 'إغلاق لوحة المعلومات' : 'Close feature panel'}
                    onClick={() => {
                      setSelectedFeature(null);
                      setDetailsExpanded(false);
                    }}
                  >
                    <IconClose width={15} height={15} />
                  </button>
                </div>

                <h3 className="spx__info-title">
                  {isAr ? selectedFeature.nameAr : selectedFeature.name}
                </h3>
                <p className="spx__info-region">
                  {isAr ? selectedFeature.regionAr : selectedFeature.region}
                </p>

                <p className="spx__info-desc">
                  {isAr ? selectedFeature.contextAr : selectedFeature.context}
                </p>

                {/* Inline Expandable Details */}
                <AnimatePresence initial={false}>
                  {detailsExpanded && (
                    <motion.div
                      className="spx__info-extra"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: EASE_SETTLE }}
                      style={{ overflow: 'hidden' }}
                    >
                      <dl className="spx__info-attrs">
                        {selectedFeature.attributes.map((attr) => (
                          <div key={attr.label} className="spx__info-attr">
                            <dt>{isAr ? attr.labelAr : attr.label}</dt>
                            <dd>{isAr ? attr.valueAr : attr.value}</dd>
                          </div>
                        ))}
                        <div className="spx__info-attr">
                          <dt>{isAr ? 'المصدر' : 'Data Source'}</dt>
                          <dd>{isAr ? selectedFeature.sourceAr : selectedFeature.source}</dd>
                        </div>
                        <div className="spx__info-attr">
                          <dt>{isAr ? 'الإحداثيات' : 'Coordinates'}</dt>
                          <dd className="t-num">
                            {selectedFeature.coords[1].toFixed(2)}° N, {selectedFeature.coords[0].toFixed(2)}° E
                          </dd>
                        </div>
                      </dl>
                      <span className="spx__info-status">
                        {isAr ? selectedFeature.statusNoteAr : selectedFeature.statusNote}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="spx__info-foot">
                  <button
                    type="button"
                    className="spx__info-more"
                    aria-expanded={detailsExpanded}
                    onClick={() => setDetailsExpanded((v) => !v)}
                  >
                    <span>
                      {detailsExpanded
                        ? isAr
                          ? 'تفاصيل أقل'
                          : 'Less Details'
                        : isAr
                          ? 'المزيد من التفاصيل'
                          : 'More Details'}
                    </span>
                    <IconChevronDown className={`spx__chev${detailsExpanded ? ' is-open' : ''}`} width={13} height={13} />
                  </button>

                  <button
                    type="button"
                    className="spx__info-link"
                    onClick={() => handleOpenCatalogue(selectedFeature.resourceId)}
                  >
                    <span>{isAr ? selectedFeature.resourceTitleAr : selectedFeature.resourceTitle}</span>
                    <IconArrowUpRight width={14} height={14} />
                  </button>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

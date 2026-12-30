<script setup lang="ts">
import {
  type Path,
  type LatLngBoundsExpression,
  GeoJSON,
  LatLngBounds,
  LeafletMap,
  TileLayer,
} from "leaflet";
import { bbox } from "@turf/turf";
import "leaflet/styles.css";
import { nextTick, onMounted, onBeforeUnmount } from "vue";
import countryBounds from "../assets/countryBounds.json";
import provinceGeoJSON from "../assets/provinceBoounds.json";

type GeoData = ConstructorParameters<typeof GeoJSON>[0];
const emit = defineEmits<{
  select: [name: string];
  error: [message: string];
}>();
function getBounds(geojson: Parameters<typeof bbox>[0]) {
  const [west, south, east, north] = bbox(geojson, { recompute: true });
  return new LatLngBounds([south!, west!], [north!, east!]);
}

const maxBounds = getBounds(countryBounds as Parameters<typeof bbox>[0]);
const boundaryStyle = {
  color: "#57d9ec",
  weight: 1,
  opacity: 0.8,
  fill: true,
  fillColor: "#57d9ec",
  fillOpacity: 0.05,
};
let map: LeafletMap;
let provinceLayer: GeoJSON;
let detailLayer: GeoJSON | null = null;
let request: AbortController | null = null;
type MaskGeometry = { type: string; coordinates: unknown };
let currentBounds: LatLngBoundsExpression = maxBounds;
let maskGeometry = countryBounds.features[0]!.geometry as MaskGeometry;
let maskPath: SVGPathElement;
let resizeObserver: ResizeObserver;
let maskFrame = 0;
const maskId = `map-tile-mask-${Math.random().toString(36).slice(2)}`;

function updateMask() {
  const polygons =
    maskGeometry.type === "Polygon"
      ? [maskGeometry.coordinates as number[][][]]
      : (maskGeometry.coordinates as number[][][][]);
  maskPath.setAttribute(
    "d",
    polygons
      .flatMap((polygon) =>
        polygon.map(
          (ring) =>
            ring
              .map(([lng, lat], index) => {
                const point = map.latLngToLayerPoint([lat!, lng!]);
                return `${index ? "L" : "M"}${point.x} ${point.y}`;
              })
              .join(" ") + " Z",
        ),
      )
      .join(" "),
  );
}

function scheduleMaskUpdate() {
  if (maskFrame) return;
  maskFrame = requestAnimationFrame(() => {
    maskFrame = 0;
    updateMask();
  });
}

function fitCurrentBounds(animate = false) {
  const container = map.getContainer();
  const rect = container.getBoundingClientRect();
  const page = container.closest(".screen-page");
  const left = page
    ?.querySelector(".side-column--left")
    ?.getBoundingClientRect();
  const right = page
    ?.querySelector(".side-column--right")
    ?.getBoundingClientRect();
  const header = page?.querySelector(".screen-header")?.getBoundingClientRect();
  const overlaps = (element: DOMRect | undefined) =>
    element && element.bottom > rect.top && element.top < rect.bottom;
  const leftPadding = overlaps(left) ? Math.max(0, left!.right - rect.left) : 0;
  const rightPadding = overlaps(right)
    ? Math.max(0, rect.right - right!.left)
    : 0;
  const topPadding = overlaps(header)
    ? Math.max(0, header!.bottom - rect.top)
    : 0;
  const options = {
    paddingTopLeft: [leftPadding + 24, topPadding + 24] as [number, number],
    paddingBottomRight: [rightPadding + 24, 48] as [number, number],
  };
  if (
    animate &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    map.flyToBounds(currentBounds, { ...options, duration: 0.8 });
  } else {
    map.fitBounds(currentBounds, { ...options, animate: false });
  }
}

function setMask(geometry: MaskGeometry) {
  maskGeometry = geometry;
  updateMask();
}

function addName(layer: GeoJSON | Path, name: unknown) {
  if (typeof name !== "string" || !name) return;
  const label = document.createElement("span");
  label.textContent = name;
  layer.bindTooltip(label, {
    permanent: true,
    direction: "center",
    className: "map-region-label",
    interactive: false,
  });
}

onMounted(() => {
  map = new LeafletMap("map", {
    maxZoom: 18,
    minZoom: 3,
    zoomSnap: 0.1,
    zoomControl: false,
  });
  const svgNamespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNamespace, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  const clip = document.createElementNS(svgNamespace, "clipPath");
  clip.id = maskId;
  clip.setAttribute("clipPathUnits", "userSpaceOnUse");
  maskPath = document.createElementNS(svgNamespace, "path");
  maskPath.setAttribute("clip-rule", "evenodd");
  clip.appendChild(maskPath);
  svg.appendChild(clip);
  map.getContainer().appendChild(svg);
  map.on("zoomend moveend viewreset", updateMask);
  map.on("zoom", scheduleMaskUpdate);
  fitCurrentBounds();
  updateMask();
  resizeObserver = new ResizeObserver(() => {
    map.invalidateSize({ pan: false });
    fitCurrentBounds();
    updateMask();
  });
  resizeObserver.observe(map.getContainer());
  const tiles = new TileLayer(
    "https://webst01.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}",
    {
      zIndex: 0,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    },
  ).addTo(map);
  // Keep the clip inside the animated tile layer so both share its zoom transform.
  tiles.getContainer()!.style.clipPath = `url(#${maskId})`;
  provinceLayer = new GeoJSON(provinceGeoJSON as GeoData, {
    style: boundaryStyle,
    onEachFeature(feature, layer) {
      const path = layer as Path;
      const { name, adcode } = feature.properties ?? {};
      if (!name || typeof adcode !== "number") return;
      addName(path, name);
      layer.on("pointerover", () => {
        path.setStyle({
          color: "#a8f0ff",
          weight: 2,
          opacity: 1,
          fillOpacity: 0.25,
        });
        path.bringToFront();
      });
      layer.on("pointerout", () => provinceLayer.resetStyle(layer));
      layer.on("click", () => {
        if (request || detailLayer) return;
        const bounds = getBounds(feature);
        provinceLayer.resetStyle(layer);
        map.removeLayer(provinceLayer);
        detailLayer = new GeoJSON(feature, {
          style: boundaryStyle,
          interactive: false,
        }).addTo(map);
        currentBounds = bounds;
        setMask(feature.geometry as MaskGeometry);
        emit("select", String(name));
        void nextTick(() => fitCurrentBounds(true));
        emit("error", "");
        const controller = new AbortController();
        request = controller;
        void loadCities(adcode, controller);
      });
    },
  }).addTo(map);
});

async function loadCities(adcode: number, controller: AbortController) {
  try {
    const response = await fetch(
      `https://geo.datav.aliyun.com/areas_v3/bound/${adcode}_full.json`,
      { signal: controller.signal },
    );
    if (!response.ok) throw new Error("Failed to load city boundaries");
    const data = await response.json();
    if (controller.signal.aborted) return;
    if (!Array.isArray(data.features) || !data.features.length)
      throw new Error("No city boundaries");
    const cities = new GeoJSON(data as GeoData, {
      style: boundaryStyle,
      onEachFeature(feature, layer) {
        addName(layer as Path, feature.properties?.name);
      },
    });
    if (detailLayer) map.removeLayer(detailLayer);
    detailLayer = cities.addTo(map);
  } catch {
    if (!controller.signal.aborted)
      emit("error", "市级边界加载失败，请返回全国后重试");
  } finally {
    if (request === controller) request = null;
  }
}
function zoomIn() {
  map?.zoomIn();
}
function zoomOut() {
  map?.zoomOut();
}
function resetView() {
  fitCurrentBounds(true);
}
function backToNational() {
  request?.abort();
  request = null;
  if (detailLayer) map.removeLayer(detailLayer);
  detailLayer = null;
  provinceLayer?.addTo(map);
  emit("error", "");
  currentBounds = maxBounds;
  setMask(countryBounds.features[0]!.geometry as MaskGeometry);
  void nextTick(resetView);
}
defineExpose({ zoomIn, zoomOut, resetView, backToNational });
onBeforeUnmount(() => {
  request?.abort();
  resizeObserver?.disconnect();
  cancelAnimationFrame(maskFrame);
  map?.remove();
});
</script>

<template><div id="map"></div></template>

<style scoped>
#map {
  width: 100%;
  height: 100%;
}
:deep(.map-region-label) {
  padding: 0;
  border: 0;
  color: #e1f9ff;
  background: transparent;
  box-shadow: none;
  font-size: 12px;
  text-shadow:
    0 1px 3px #061321,
    0 0 5px #061321;
}
</style>

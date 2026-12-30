<script setup lang="ts">
import {
  type Path,
  type Point,
  GeoJSON,
  LatLngBounds,
  LeafletMap,
  TileLayer,
} from "leaflet";
import "leaflet/styles.css";
import { nextTick, onMounted, onBeforeUnmount } from "vue";
import countryBounds from "../assets/countryBounds.json";
import provinceGeoJSON from "../assets/provinceBoounds.json";

type GeoData = ConstructorParameters<typeof GeoJSON>[0];
const emit = defineEmits<{
  select: [name: string];
  error: [message: string];
}>();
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
type Mask = { path: string; origin: Point; bounds: LatLngBounds };
const nationalGeometry = countryBounds.features[0]!.geometry;
const masks = new WeakMap<MaskGeometry, Mask>();
const cityLayers = new Map<number, GeoJSON>();
const maskZoom = 10;
let currentMask: Mask;
let maskPath: SVGPathElement;
let resizeObserver: ResizeObserver;
const maskId = `map-tile-mask-${Math.random().toString(36).slice(2)}`;

function getMask(geometry: MaskGeometry): Mask {
  const cached = masks.get(geometry);
  if (cached) return cached;

  const polygons =
    geometry.type === "Polygon"
      ? [geometry.coordinates as number[][][]]
      : (geometry.coordinates as number[][][][]);
  const bounds = new LatLngBounds();
  const commands: string[] = [];
  // Anchor coordinates near the region to retain SVG precision at high zoom.
  let origin: Point | undefined;
  for (const polygon of polygons) {
    for (const ring of polygon) {
      for (const [index, [lng, lat]] of ring.entries()) {
        const coords: [number, number] = [lat!, lng!];
        bounds.extend(coords);
        const point = map.project(coords, maskZoom);
        origin ??= point;
        commands.push(`${index ? "L" : "M"}${point.x - origin.x} ${point.y - origin.y}`);
      }
      commands.push("Z");
    }
  }
  const mask = { path: commands.join(" "), origin: origin!, bounds };
  masks.set(geometry, mask);
  return mask;
}

function updateMaskTransform() {
  const scale = map.getZoomScale(map.getZoom(), maskZoom);
  const offset = currentMask.origin.multiplyBy(scale).subtract(map.getPixelOrigin());
  const transform = `translate(${offset.x} ${offset.y}) scale(${scale})`;
  if (maskPath.getAttribute("transform") !== transform)
    maskPath.setAttribute("transform", transform);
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
    map.flyToBounds(currentMask.bounds, { ...options, duration: 0.8 });
  } else {
    map.fitBounds(currentMask.bounds, { ...options, animate: false });
  }
}

function setMask(geometry: MaskGeometry) {
  currentMask = getMask(geometry);
  maskPath.setAttribute("d", currentMask.path);
  if (map.getZoom() != null) updateMaskTransform();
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
    trackResize: false,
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
  setMask(nationalGeometry);
  map.on("zoom moveend", updateMaskTransform);
  fitCurrentBounds();
  let size = map.getSize();
  resizeObserver = new ResizeObserver(() => {
    const container = map.getContainer();
    if (size.x === container.clientWidth && size.y === container.clientHeight) return;
    map.invalidateSize({ pan: false });
    size = map.getSize();
    fitCurrentBounds();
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
        provinceLayer.resetStyle(layer);
        map.removeLayer(provinceLayer);
        const cached = cityLayers.get(adcode);
        const detail = cached ?? new GeoJSON(feature, {
          style: boundaryStyle,
          interactive: false,
        });
        detailLayer = detail.addTo(map);
        setMask(feature.geometry as MaskGeometry);
        emit("select", String(name));
        void nextTick(() => fitCurrentBounds(true));
        emit("error", "");
        if (cached) return;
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
      `/geo-api/areas_v3/bound/${adcode}_full.json`,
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
    // Bound the number of detached layers and their permanent labels.
    if (cityLayers.size >= 3) cityLayers.delete(cityLayers.keys().next().value!);
    cityLayers.set(adcode, cities);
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
  setMask(nationalGeometry);
  void nextTick(resetView);
}
defineExpose({ zoomIn, zoomOut, resetView, backToNational });
onBeforeUnmount(() => {
  request?.abort();
  resizeObserver?.disconnect();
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

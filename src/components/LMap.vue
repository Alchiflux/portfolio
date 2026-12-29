<script setup lang="ts">
import { type LatLngTuple, type Path, type Polygon, GeoJSON, LatLngBounds, LeafletMap, TileLayer } from "leaflet";
import "leaflet/styles.css";
import { onMounted, onBeforeUnmount } from "vue";
import countryBounds from "../assets/countryBounds.json";
import provinceGeoJSON from "../assets/provinceBoounds.json";

type ProvinceData = ConstructorParameters<typeof GeoJSON>[0];
const emit = defineEmits<{ select: [name: string] }>();
const maxBounds = new LatLngBounds(countryBounds.features.flatMap((feature) => feature.geometry.coordinates).flat(2).map(([lng, lat]): LatLngTuple => [lat, lng]));
let map: LeafletMap;
let provinceLayer: GeoJSON;
let selected: Path | null = null;

onMounted(() => {
  map = new LeafletMap("map", { maxBounds, maxBoundsViscosity: 1, maxZoom: 18, minZoom: 3, zoomControl: false }).fitBounds(maxBounds);
  new TileLayer("https://webst01.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}", { zIndex: 0, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
  provinceLayer = new GeoJSON(provinceGeoJSON as ProvinceData, {
    style: { color: "#57d9ec", weight: 1, opacity: 0.6, fill: true, fillColor: "#57d9ec", fillOpacity: 0.05 },
    onEachFeature(feature, layer) {
      const path = layer as Path;
      layer.on("pointerover", () => {
        path.setStyle({ color: "#a8f0ff", weight: 2, opacity: 1, fillOpacity: 0.25 });
        path.bringToFront();
      });
      layer.on("pointerout", () => {
        if (selected !== path) provinceLayer.resetStyle(layer);
      });
      layer.on("click", () => {
        if (selected) provinceLayer.resetStyle(selected);
        selected = path;
        path.setStyle({ color: "#a8f0ff", weight: 2, opacity: 1, fillOpacity: 0.25 });
        map.fitBounds((layer as Polygon).getBounds(), { padding: [40, 40], maxZoom: 7 });
        emit("select", String(feature.properties?.name ?? ""));
      });
    },
  }).addTo(map);
});
function zoomIn() { map?.zoomIn(); }
function zoomOut() { map?.zoomOut(); }
function resetView() {
  if (selected) provinceLayer.resetStyle(selected);
  selected = null;
  map?.fitBounds(maxBounds);
}
defineExpose({ zoomIn, zoomOut, resetView });
onBeforeUnmount(() => map?.remove());
</script>

<template><div id="map"></div></template>

<style scoped>
#map { width: 100%; height: 100%; }
</style>

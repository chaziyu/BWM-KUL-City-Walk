import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { VECTOR_STYLE_URL, VECTOR_ATTRIBUTION } from './basemap';
import { offlineStyle, type MapPack } from '../../services/offline-map';

export function VectorBasemap({ onFallback, pack }: { onFallback: () => void; pack?: MapPack }) {
  const map = useMap();
  useEffect(() => {
    let disposed = false;
    let layer: ReturnType<typeof import('@maplibre/maplibre-gl-leaflet').maplibreGL> | undefined;
    let canvas: HTMLCanvasElement | undefined;
    let loaded = false;
    let errorTimer: ReturnType<typeof setTimeout> | undefined;
    const fallback = () => {
      if (!disposed) onFallback();
    };
    const timer = setTimeout(fallback, 8000);
    const stopTimer = () => {
      clearTimeout(timer);
      clearTimeout(errorTimer);
    };
    void import('@maplibre/maplibre-gl-leaflet').then(({ maplibreGL }) => {
      if (disposed) return;
      layer = maplibreGL({
        style: pack ? offlineStyle(pack) : VECTOR_STYLE_URL,
        attributionControl: { customAttribution: VECTOR_ATTRIBUTION },
        maxZoom: 22,
        renderWorldCopies: false,
      });
      layer.addTo(map);
      const gl = layer.getMaplibreMap();
      canvas = gl.getCanvas();
      canvas.addEventListener('webglcontextlost', fallback);
      gl.on('load', () => {
        if (disposed) return;
        loaded = true;
        stopTimer();
        map.getContainer().dataset.vectorReady = 'true';
      });
      // Some initialization errors are recoverable. Give the renderer a short
      // chance to finish loading before switching to raster.
      gl.on('error', () => {
        if (!disposed && !loaded && errorTimer === undefined) {
          errorTimer = setTimeout(() => { if (!loaded) fallback(); }, 1500);
        }
      });
    }).catch(fallback);
    return () => {
      disposed = true;
      stopTimer();
      delete map.getContainer().dataset.vectorReady;
      canvas?.removeEventListener('webglcontextlost', fallback);
      if (layer && map.hasLayer(layer)) {
        try { map.removeLayer(layer); } catch { /* A failed WebGL constructor may leave a partial layer. */ }
      }
    };
  }, [map, onFallback, pack]);
  return null;
}

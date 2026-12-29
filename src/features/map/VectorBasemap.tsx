import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { VECTOR_STYLE_URL, VECTOR_ATTRIBUTION } from './basemap';

export function VectorBasemap({ onFallback }: { onFallback: () => void }) {
  const map = useMap();
  useEffect(() => {
    let disposed = false;
    let layer: ReturnType<typeof import('@maplibre/maplibre-gl-leaflet').maplibreGL> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let canvas: HTMLCanvasElement | undefined;
    let loaded = false;
    const fallback = () => {
      if (!disposed) onFallback();
    };
    const stopTimer = () => { if (timer !== undefined) clearTimeout(timer); };
    timer = setTimeout(fallback, 8000);
    void import('@maplibre/maplibre-gl-leaflet').then(({ maplibreGL }) => {
      if (disposed) return;
      layer = maplibreGL({
        style: VECTOR_STYLE_URL,
        attributionControl: { customAttribution: VECTOR_ATTRIBUTION },
        maxZoom: 22,
        renderWorldCopies: false,
      });
      layer.addTo(map);
      const gl = layer.getMaplibreMap();
      canvas = gl.getCanvas();
      canvas.addEventListener('webglcontextlost', fallback);
      gl.on('load', () => { loaded = true; stopTimer(); });
      gl.on('error', () => { if (!loaded) fallback(); });
    }).catch(fallback);
    return () => {
      disposed = true;
      stopTimer();
      canvas?.removeEventListener('webglcontextlost', fallback);
      if (layer && map.hasLayer(layer)) {
        try { map.removeLayer(layer); } catch { /* A failed WebGL constructor may leave a partial layer. */ }
      }
    };
  }, [map, onFallback]);
  return null;
}

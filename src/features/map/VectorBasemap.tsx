import { useEffect, useLayoutEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { VECTOR_STYLE_URL, VECTOR_ATTRIBUTION } from './basemap';
import { offlineStyle, readOfflineTile, type MapPack } from '../../services/offline-map';

let protocolRegistered = false;
export function VectorBasemap({ onFallback, onReady, visible, pack }: { onFallback: () => void; onReady: () => void; visible: boolean; pack?: MapPack }) {
  const map = useMap();
  const containerRef = useRef<HTMLElement | null>(null);
  const visibility = useRef(visible);
  visibility.current = visible;
  useLayoutEffect(() => {
    if (containerRef.current) containerRef.current.style.opacity = visible ? '1' : '0';
  }, [visible]);
  useEffect(() => {
    let disposed = false;
    let layer: ReturnType<typeof import('@maplibre/maplibre-gl-leaflet').maplibreGL> | undefined;
    let canvas: HTMLCanvasElement | undefined;
    let loaded = false;
    let recentErrors: number[] = [];
    let failed = false;
    let transportFailed = false;
    let errorTimer: ReturnType<typeof setTimeout> | undefined;
    const fallback = () => {
      if (!disposed && !failed) { failed = true; onFallback(); }
    };
    const timer = setTimeout(fallback, 8000);
    const stopTimer = () => {
      clearTimeout(timer);
      clearTimeout(errorTimer);
    };
    void Promise.all([import('@maplibre/maplibre-gl-leaflet'), import('maplibre-gl')]).then(([{ maplibreGL }, { addProtocol, setWorkerUrl }]) => {
      if (disposed || failed) return;
      if (!protocolRegistered) {
        // MapLibre 6 ships a separate module worker. Vite must bundle and emit
        // its dependencies instead of resolving the default URL beside an app chunk.
        setWorkerUrl(new URL(workerUrl, window.location.href).href);
        addProtocol('bwm-offline', (params, abort) => readOfflineTile(params.url, abort.signal));
        protocolRegistered = true;
      }
      layer = maplibreGL({
        style: pack ? offlineStyle(pack) : VECTOR_STYLE_URL,
        attributionControl: { customAttribution: VECTOR_ATTRIBUTION },
        maxZoom: 22,
        renderWorldCopies: false,
      });
      layer.addTo(map);
      const gl = layer.getMaplibreMap();
      containerRef.current = gl.getContainer();
      containerRef.current.style.opacity = visibility.current ? '1' : '0';
      canvas = gl.getCanvas();
      canvas.addEventListener('webglcontextlost', fallback);
      // Leaflet can continuously synchronize the camera, delaying global idle.
      // Promote only after a completed frame with the style and visible tiles ready.
      const ready = () => {
        if (disposed || failed || loaded || transportFailed || !gl.isStyleLoaded() || !gl.areTilesLoaded()) return;
        loaded = true;
        stopTimer();
        onReady();
      };
      gl.on('render', ready);
      gl.on('load', ready);
      gl.on('idle', ready);
      // Some initialization errors are recoverable. Give the renderer a short
      // chance to finish loading before switching to raster.
      gl.on('error', event => {
        const message = event.error?.message || '';
        const transport = /fetch|network|timeout|failed to load|(?:HTTP|status)\s*(?:429|[45]\d\d)|offline tile/i.test(message);
        if (!loaded && transport) transportFailed = true;
        if (!disposed && !loaded && errorTimer === undefined) {
          errorTimer = setTimeout(() => { if (!loaded) fallback(); }, 1500);
        } else if (!disposed && loaded && !pack) {
          // A renderer may have loaded successfully before the network degrades.
          // Ignore style/validation warnings; switch only on repeated transport failures.
          if (!transport) return;
          const now = Date.now();
          recentErrors = recentErrors.filter(time => now - time < 10000);
          recentErrors.push(now);
          if (recentErrors.length >= 3) fallback();
        }
      });
    }).catch(error => {
      if (!disposed) console.warn('Vector basemap initialization failed', error);
      fallback();
    });
    return () => {
      disposed = true;
      stopTimer();
      containerRef.current = null;
      canvas?.removeEventListener('webglcontextlost', fallback);
      if (layer && map.hasLayer(layer)) {
        try { map.removeLayer(layer); } catch { /* A failed WebGL constructor may leave a partial layer. */ }
      }
    };
  }, [map, onFallback, onReady, pack]);
  return null;
}

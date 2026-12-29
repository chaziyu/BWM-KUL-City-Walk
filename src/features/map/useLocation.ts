import { useEffect, useRef, useState } from 'react';
import type { Coordinates } from '../../types/domain';
interface Location { center: Coordinates; accuracy: number }
export function useLocation(onStatus: (message: string) => void) {
  const [enabled, setEnabled] = useState(false);
  const [position, setPosition] = useState<Location | null>(null);
  const status = useRef(onStatus);
  status.current = onStatus;
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    if (!navigator.geolocation) {
      status.current('Location is unavailable in this browser.');
      setEnabled(false);
      return;
    }
    let watchId: number | undefined;
    try {
      watchId = navigator.geolocation.watchPosition(value => {
        if (!active) return;
        setPosition({ center: [value.coords.latitude, value.coords.longitude], accuracy: value.coords.accuracy });
      }, error => {
        if (!active) return;
        status.current(error.code === 1 ? 'Location permission is off. You can still browse the trail.' : 'Unable to determine your location. Try again or browse without GPS.');
        setEnabled(false);
        setPosition(null);
      }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 });
    } catch {
      status.current('Location is unavailable.');
      setEnabled(false);
    }
    return () => {
      active = false;
      if (watchId !== undefined) navigator.geolocation.clearWatch(watchId);
    };
  }, [enabled]);
  function toggle() {
    if (enabled) setPosition(null);
    setEnabled(!enabled);
  }
  return { enabled, position, toggle };
}

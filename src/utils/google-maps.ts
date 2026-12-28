export function buildWalkingDirectionsUrl(lat: number, lng: number) {
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) throw new RangeError('Invalid latitude coordinate.');
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) throw new RangeError('Invalid longitude coordinate.');
  const url = new URL('https://www.google.com/maps/dir/');
  url.searchParams.set('api', '1');
  url.searchParams.set('destination', `${lat},${lng}`);
  url.searchParams.set('travelmode', 'walking');
  return url.toString();
}

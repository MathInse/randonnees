import { countRequest } from './requests.js';

export async function getAltitudes(coordinates) {
  const geometry = { type: 'LineString', coordinates: coordinates };
  countRequest();
  const response = await fetch('https://api3.geo.admin.ch/rest/services/profile.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'geom=' + encodeURIComponent(JSON.stringify(geometry)) + '&sr=2056&nb_points=2'
  });
  if (!response.ok) {
    throw new Error('Erreur HTTP ' + response.status);
  }
  const points = await response.json();
  return points.map((point) => point.alts.DTM2);
}
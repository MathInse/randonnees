import { Vertex } from './Vertex.js';
import { Trail } from './Trail.js';
import { getAltitudes } from './altitudes.js';
import { countRequest } from './requests.js';

const PAGE_SIZE = 200;

export async function loadTrails(area) {
  const rectangle = area.xMin + ',' + area.yMin + ',' + area.xMax + ',' + area.yMax;
  let trails = [];
  let offset = 0;
  let results;
  do {
    countRequest();
    const response = await fetch('https://api3.geo.admin.ch/rest/services/api/MapServer/identify'
      + '?layers=all:ch.swisstopo.swisstlm3d-wanderwege'
      + '&geometryType=esriGeometryEnvelope'
      + '&geometry=' + rectangle
      + '&mapExtent=' + rectangle
      + '&imageDisplay=1000,1000,96'
      + '&tolerance=0'
      + '&sr=2056'
      + '&returnGeometry=true'
      + '&geometryFormat=geojson'
      + '&limit=' + PAGE_SIZE
      + '&offset=' + offset);
    if (!response.ok) {
      throw new Error('Erreur HTTP ' + response.status);
    }
    const data = await response.json();
    results = data.results;
    trails = trails.concat(results);
    offset = offset + PAGE_SIZE;
  } while (results.length === PAGE_SIZE);
  return trails;
}

export function toTrail(result, altitudes) {
  const geometry = result.geometry;
  if (!geometry || geometry.type !== 'LineString' || geometry.coordinates.length !== altitudes.length) {
    throw new Error('Géométrie invalide pour le chemin ' + result.id);
  }
  const vertices = geometry.coordinates.map((coordinate, index) => new Vertex(coordinate[0], coordinate[1], altitudes[index]));
  return new Trail(result.id, result.properties.hikingtype, vertices);
}

export async function loadTrailsWithAltitudes(area) {
  const results = await loadTrails(area);
  const promises = results.map(async (result) => {
    const altitudes = await getAltitudes(result.geometry.coordinates);
    return toTrail(result, altitudes);
  });
  return Promise.all(promises);
}
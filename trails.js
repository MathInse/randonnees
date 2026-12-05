export async function loadTrails(area) {
  const rectangle = area.xMin + ',' + area.yMin + ',' + area.xMax + ',' + area.yMax;
  let trails = [];
  let offset = 0;
  let results;
  do {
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
      + '&limit=200'
      + '&offset=' + offset);
    if (!response.ok) {
      throw new Error('Erreur HTTP ' + response.status);
    }
    const data = await response.json();
    results = data.results;
    trails = trails.concat(results);
    offset = offset + 200;
  } while (results.length === 200);
  return trails;
}
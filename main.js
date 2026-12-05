import './style.css';
import { map } from './map.js';
import { getAltitudes } from './altitudes.js';
import { loadTrails } from './trails.js';

const coordinatesElement = document.getElementById('coordinates');

map.on('click', (event) => {
  coordinatesElement.textContent = Math.round(event.coordinate[0]) + ', ' + Math.round(event.coordinate[1]);
});

getAltitudes([[2568089.6, 1130826.9], [2567800, 1130500], [2567500, 1130300]]).then((altitudes) => console.log(altitudes));
loadTrails({ xMin: 2600000, yMin: 1200000, xMax: 2601000, yMax: 1201000 }).then((trails) => console.log('Rectangle 1 :', trails.length));
loadTrails({ xMin: 2597000, yMin: 1197000, xMax: 2603000, yMax: 1203000 }).then((trails) => console.log('Rectangle 2 :', trails.length));
async function measureAltitudesOfTrails() {
  const start = performance.now();
  const trails = await loadTrails({ xMin: 2597000, yMin: 1197000, xMax: 2603000, yMax: 1203000 });
  let points = 0;
  for (const trail of trails) {
    await getAltitudes(trail.geometry.coordinates);
    points = points + trail.geometry.coordinates.length;
  }
  console.log('Chemins :', trails.length, '- Points :', points, '- Requêtes :', 2 + trails.length, '- Temps :', (performance.now() - start) / 1000, 's');
}

measureAltitudesOfTrails();
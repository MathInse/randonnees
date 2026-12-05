import './style.css';
import { map } from './map.js';
import { getAltitudes } from './altitudes.js';
import { loadTrails, toTrail } from './trails.js';

const coordinatesElement = document.getElementById('coordinates');

map.on('click', (event) => {
  coordinatesElement.textContent = Math.round(event.coordinate[0]) + ', ' + Math.round(event.coordinate[1]);
});

async function testConversion() {
  const results = await loadTrails({ xMin: 2597000, yMin: 1197000, xMax: 2603000, yMax: 1203000 });
  const trails = [];
  for (const result of results) {
    const altitudes = await getAltitudes(result.geometry.coordinates);
    trails.push(toTrail(result, altitudes));
  }
  console.log('Chemins convertis sans erreur :', trails.length, trails);
}

testConversion();
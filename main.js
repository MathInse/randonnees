import './style.css';
import { map } from './map.js';
import { getAltitudes } from './altitudes.js';

const coordinatesElement = document.getElementById('coordinates');

map.on('click', (event) => {
  coordinatesElement.textContent = Math.round(event.coordinate[0]) + ', ' + Math.round(event.coordinate[1]);
});

getAltitudes([[2568089.6, 1130826.9], [2567800, 1130500], [2567500, 1130300]]).then((altitudes) => console.log(altitudes));
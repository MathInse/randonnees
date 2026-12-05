import './style.css';
import { map } from './map.js';

const coordinatesElement = document.getElementById('coordinates');

map.on('click', (event) => {
  coordinatesElement.textContent = Math.round(event.coordinate[0]) + ', ' + Math.round(event.coordinate[1]);
});
// Tiny Town's stock, built in the shop's own frame from tinyTown().
import { pi } from '../render.js';
import { lightSwitch } from '../works.js';
import { robot } from './robot.js';
import { windowBoard } from './window.js';
import { animalWall, kites } from './walls.js';
import { den, penguin } from './floor.js';
import { topShelf } from './top-shelf.js';

export function toyShop() {
  robot();
  windowBoard();
  animalWall();
  kites();
  den();
  penguin(-0.35, -3.3);
  topShelf();
  // By the door, on the left wall, for the chandelier.
  lightSwitch(-4.925, 1.405, -0.45, pi / 2, { into: 2.5, within: 4 });
}

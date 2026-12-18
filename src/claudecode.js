// Small details added on the claude-code branch. Each detail lives in its
// own cc-*.js module and is built from here, so the branch touches only two
// lines of an existing file (an import and one call in main.js) and merges
// cleanly with upstream and with the claude-duet branch.
//
// To add a detail: write src/cc-<name>.js exporting one function, then add
// its import and its call below, in the order they were added.
// notes/claude-code.md explains the rules and how to check a detail.
//
// Errors are not caught here on purpose: a detail that throws part way
// through a group() or section() leaves the engine's transform stack wrong,
// so a broken detail must be found and fixed, not skipped.

import { alarmClock } from './cc-alarm-clock.js';
import { tuningFork } from './cc-tuning-fork.js';
import { tapeMarks } from './cc-tape-marks.js';
import { sparrows } from './cc-sparrows.js';
import { diamondScratches } from './cc-diamond-scratches.js';
import { windowCat } from './cc-window-cat.js';
import { wagonDog } from './cc-wagon-dog.js';
import { payStationCup } from './cc-pay-station-cup.js';
import { trickOrTreat } from './cc-trick-or-treat.js';
import { rainGauge } from './cc-rain-gauge.js';
import { cyanotype } from './cc-cyanotype.js';
import { theoTape } from './cc-theo-tape.js';
import { shuttlecock } from './cc-shuttlecock.js';
import { louTooth } from './cc-lou-tooth.js';
import { kaySort } from './cc-kay-sort.js';
import { salRoll } from './cc-sal-roll.js';
import { shipsBell } from './cc-ships-bell.js';
import { printWash } from './cc-print-wash.js';
import { irisSketch } from './cc-iris-sketch.js';
import { zoeRug } from './cc-zoe-rug.js';
import { beansNose } from './cc-beans-nose.js';
import { moonLog } from './cc-moon-log.js';
import { salAnts } from './cc-sal-ants.js';
import { perryTransfer } from './cc-perry-transfer.js';
import { rustStreaks } from './cc-rust-streaks.js';
import { wiperLeaf } from './cc-wiper-leaf.js';

export function claudecode() {
  alarmClock();
  tuningFork();
  tapeMarks();
  sparrows();
  diamondScratches();
  windowCat();
  wagonDog();
  payStationCup();
  trickOrTreat();
  rainGauge();
  cyanotype();
  theoTape();
  shuttlecock();
  louTooth();
  kaySort();
  salRoll();
  shipsBell();
  printWash();
  irisSketch();
  zoeRug();
  beansNose();
  moonLog();
  salAnts();
  perryTransfer();
  rustStreaks();
  wiperLeaf();
}

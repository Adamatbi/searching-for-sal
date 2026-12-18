// Small additions made on the claude-duet branch. Each detail lives in its
// own duet-*.js module and is built from here, so the branch touches only
// one line of an existing file (the call in main.js) and merges cleanly.
import { mailboxGarden } from './duet-mailbox-garden.js';
import { airliner } from './duet-airliner.js';
import { cafeChange } from './duet-cafe-change.js';
import { bellCufflink } from './duet-bell-cufflink.js';
import { redGlove } from './duet-red-glove.js';
import { geese } from './duet-geese.js';
import { paperAirplane } from './duet-paper-airplane.js';
import { gumPainting } from './duet-gum-painting.js';
import { squirrel } from './duet-squirrel.js';
import { purslane } from './duet-purslane.js';
import { balloons } from './duet-balloons.js';
import { drawbridge } from './duet-drawbridge.js';
import { canary } from './duet-canary.js';
import { fortune } from './duet-fortune.js';
import { moths } from './duet-moths.js';
import { pawprints } from './duet-pawprints.js';
import { umbrella } from './duet-umbrella.js';
import { sugarTower } from './duet-sugar-tower.js';
import { teaParty } from './duet-tea-party.js';
import { spaldeen } from './duet-spaldeen.js';
import { washMe } from './duet-wash-me.js';
import { dogBowl } from './duet-dog-bowl.js';
import { windChime } from './duet-wind-chime.js';
import { paperGhost } from './duet-paper-ghost.js';
import { mantis } from './duet-mantis.js';
import { fireEscapeGarden } from './duet-fire-escape-garden.js';
import { signNest } from './duet-sign-nest.js';
import { stoopBook } from './duet-stoop-book.js';
import { crossword } from './duet-crossword.js';
import { sneakers } from './duet-sneakers.js';
import { goldfish } from './duet-goldfish.js';

export function duet() {
  mailboxGarden();
  airliner();
  cafeChange();
  bellCufflink();
  redGlove();
  geese();
  paperAirplane();
  gumPainting();
  squirrel();
  purslane();
  balloons();
  drawbridge();
  canary();
  fortune();
  moths();
  pawprints();
  umbrella();
  sugarTower();
  teaParty();
  spaldeen();
  washMe();
  dogBowl();
  windChime();
  paperGhost();
  mantis();
  fireEscapeGarden();
  signNest();
  stoopBook();
  crossword();
  sneakers();
  goldfish();
}

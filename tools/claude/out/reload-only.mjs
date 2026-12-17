// Navigate the review tab fresh without rebuilding, and report the world build time.
import { connect, gamePage } from '../lib.mjs';
const browser = await connect();
try {
  for (let k = 0; k < Number(process.argv[2] || 1); k++) await gamePage(browser, { reload: true });
} finally {
  browser.disconnect();
}

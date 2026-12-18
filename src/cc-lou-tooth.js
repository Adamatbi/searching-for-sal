// Lou Park's tooth. It had been loose for a week and came out on
// Thursday coming in from school, somewhere between the street door and
// the stairs, and nobody could find it. It is in the corner where the
// lobby floor of 45 meets the partition wall, just inside the door, lying
// on its side: a milk tooth, a lower front one, its root all but gone.
// To a person it is a grain of rice in a dark corner. At 8 mm it is a
// white stone as tall as you are.
import { add, ball, group, section, pi } from './render.js';
import { touch } from './touch.js';
import { worked } from './works.js';
import { lens } from './lens.js';

const enamel = 0xf2eee1;

function tooth() {
  // The crown, a flattened spade, lying on its labial face.
  add('pebble', 0, 0.0018, 0, 0.0055, 0.0034, 0.0064, enamel, 'white', 0, 0, 0, 'lit');
  // The three little bumps of a front tooth that has never bitten much.
  for (const x of [-0.0016, 0, 0.0016])
    ball(x, 0.0021, 0.0031, 0.0018, 0.0016, 0.0012, enamel, 'white', 'lit');
  // Where the root was, worn hollow and a shade darker.
  add('pebble', 0, 0.0017, -0.0031, 0.0036, 0.0022, 0.0018, 0xd9ceb4, 'white', 0, 0, 0, 'lit');
}

export function louTooth() {
  // 45's lobby in the shop frame: the partition wall's lobby face is at
  // x 3.544 and the floor at y 0.004; the jamb at the street ends at
  // z -0.15. The tooth is in the corner a little inside it.
  group(15.35, 0, 12, -pi / 2, () =>
    section(-1, false, 'shop', () =>
      group(3.5525, 0.004, -0.36, 0.5, () => {
        tooth();
        let found = 0;
        touch(
          0,
          0.002,
          0,
          0.006,
          0.06,
          'A tooth',
          (audio, notify) => {
            notify?.(
              'A milk tooth, a front one. Lou Park lost it coming in from school on Thursday. The envelope for the tooth fairy upstairs is still empty.',
            );
            if (!found++)
              worked.listen?.('egg', {
                id: 'cc-lou-tooth',
                name: 'For the fairy',
                line: 'Found the tooth Lou Park lost in the lobby at 45.',
              });
          },
          () => lens.height < 0.4,
        );
      }),
    ),
  );
}

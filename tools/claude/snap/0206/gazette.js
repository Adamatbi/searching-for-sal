import { canvas, textures } from './render.js';

// A two-page extra. The press is on this block, which is how a sighting
// at four makes the paper in time for the five o'clock readers.
export function gazette() {
  canvas(
    'eveningPaper',
    1280,
    864,
    (c) => {
      const black = '#272320',
        cream = '#f2ebdb',
        red = '#8e2f26',
        gray = '#635548';
      const rect = (x, y, w, h, col = black) => {
        c.fillStyle = col;
        c.fillRect(x, y, w, h);
      };
      const print = (txt, x, y, font, w, col = black, align = 'left') => {
        c.font = font;
        c.textAlign = align;
        c.fillStyle = col;
        c.fillText(txt, x, y, w);
      };
      const centre = (txt, x, y, font, w, col) => print(txt, x, y, font, w, col, 'center');
      const column = (x, y, lines, w = 177, step = 19, size = 18) => {
        for (const [j, txt] of lines.split('|').entries())
          print(txt, x, y + j * step, size + 'px Georgia', w);
      };
      rect(0, 0, 1280, 864, cream);
      for (const x of [26, 666]) {
        rect(x, 28, 586, 3);
        rect(x, 823, 586, 2);
        rect(x, 102, 586, 2);
        rect(x, 137, 586, 3);
      }
      centre('Village Gazette', 318, 90, 'bold 66px Georgia', 573);
      centre(
        'THURSDAY    •    OCTOBER 29, 2026    •    NEW YORK    •    LATE EXTRA',
        318,
        126,
        'bold 16px Arial',
        579,
      );
      centre('Where did Sal go?', 316, 206, 'bold 71px Georgia', 579);
      centre('METER LEFT RUNNING ON HUDSON STREET', 318, 242, 'bold 23px Arial', 574, red);
      rect(26, 257, 368, 285, gray);
      c.drawImage(textures.sal.image, 83, 0, 208, 160, 31, 262, 358, 275);
      print('Cab 8G47 on location today.     Photo by Hal', 29, 562, 'italic 17px Georgia', 361);
      print('By Mel, at the window', 25, 592, 'bold 17px Georgia', 193);
      column(
        25,
        616,
        'He had one line in|Night Fare. “Keep|the change.” By take|six, even the grips|were saying it with|him. Then the door|of the cab swung|open. By the time I|got downstairs the|seat was empty.',
      );
      column(
        222,
        594,
        'The door was still|warm. A small boy|in a swan costume|was counting the|seconds on the|meter. He got to a|minute and said,|“If he takes much|longer I’ll have to|walk home.”',
      );
      column(
        418,
        273,
        'A runner reported|a scatter of pearls|at ten to five. One|half of a clasp is|in the gutter, she|said. The other|was in the cab.|The driver, last|seen buying coffee,|has yet to claim|either one.',
      );
      rect(416, 485, 194, 3);
      print('HEIRLOOM WATCH', 417, 514, 'bold 19px Arial', 192, red);
      print('Still no word', 417, 549, 'bold 27px Georgia', 186);
      column(
        418,
        578,
        'Two weeks after a|repeater vanished|from Brass & Bell,|a piece of brass|has turned up. It|is the third one|since Sunday. All|three are buttons.|The watch strikes|minutes. Its owner|can identify it by|ear.',
      );
      centre('After Five', 959, 88, 'italic bold 61px Georgia', 556);
      centre('THE VILLAGE AT PLAY     •     MUSIC, LETTERS & THE STAGE', 958, 126, 'bold 16px Arial', 568);
      for (let k = 0; k < 3; k++) {
        const x = 669 + k * 199;
        rect(x, 158, 183, 192, black);
        const img = textures['print' + (2 * k + 1)]?.image;
        if (img && img.width > 2) c.drawImage(img, x + 2, 160, 179, 188);
        const [head, story] = [
          [
            'The late set',
            'Park Row Trio|tries a new room.|The new drummer|is the old pianist|and nobody has|told the bass.|Night Owl. No|cover till eight.',
          ],
          [
            'Hold the line',
            'A film company|has borrowed the|Charles Street|corner. If you live|upstairs, check|your washing. It|may have landed|a speaking part.',
          ],
          [
            'Saturday',
            'The swans will|be in the parade.|Their feet have|proved too wide|for the bus. Join|the slow walk to|Sixth Avenue.|Meet at 48.',
          ],
        ][k];
        print(head, x, 384, 'bold 28px Georgia', 187);
        column(x, 412, story);
      }
      rect(666, 573, 586, 3);
      print('The Thursday square', 667, 612, 'bold 31px Georgia', 374);
      print('From Sunnyside', 1052, 611, 'italic 23px Georgia', 182, red);
      // The printers share a key with the envelope in Mel's studio.
      const puzzle = ['W######', 'A#W####', 'B#A#G#S', 'ASTORIA', 'S#C#E#L', 'H#H#E##', '####N##'];
      let n = 1;
      puzzle.forEach((row, i) =>
        [...row].forEach((ch, j) => {
          const x = 669 + j * 25,
            y = 630 + i * 25;
          rect(x, y, 26, 26);
          if (ch === '#') return;
          rect(x + 1, y + 1, 24, 24, cream);
          if (
            ((!i || puzzle[i - 1][j] === '#') && puzzle[i + 1]?.[j] && puzzle[i + 1][j] !== '#') ||
            ((!j || row[j - 1] === '#') && row[j + 1] && row[j + 1] !== '#')
          )
            print(String(n++), x + 2, y + 11, '11px Arial', 15);
        }),
      );
      column(
        865,
        647,
        'ACROSS    5. Where you lost|your good coat, Mel|DOWN    1. Ohio tributary|2. A pocket timekeeper|3. Color of that same coat|4. Driver on page one',
        354,
        22,
        20,
      );
      print('Answers next Thursday', 865, 803, 'italic 19px Georgia', 322, red);
      // The reader folds the sheet on his way down the stairs.
      rect(0, 436, 1280, 4, 'rgba(115,82,52,.13)');
      rect(0, 441, 1280, 3, 'rgba(255,255,255,.33)');
      rect(631, 0, 11, 864, 'rgba(86,54,37,.093)');
    },
    false,
    892000,
  );
}

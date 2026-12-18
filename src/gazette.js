import { canvas, lettering } from './render.js';
import { set, flow, rule, photo } from './newsprint.js';

// The Village Gazette, the neighbourhood weekly, out on Thursdays. It is
// edited on the fourth floor of 49 Hudson and printed in Long Island City.
// This week's issue: the front page lies about in the shops; the inside
// spread, pages 6 and 7, is what people on the street read.

const serif = (px, w = '') => `${w} ${px}px Georgia`.trim();
const sans = (px, w = 'bold') => `${w} ${px}px Arial`;

// Page one, one ink on newsprint. `burn` makes the rand() calls of the
// sheet it replaced.
export function gazetteFront(burn) {
  lettering('gazette', 352, 452, '#eee2c7', '#281f18', (c, w) => {
    const INK = '#fff';
    set(c, 'Village Gazette', 12, 44, w - 24, 0, serif(40, 'bold'), INK, { align: 'center' });
    rule(c, 12, 52, w - 24, 1);
    set(c, 'THURSDAY, OCTOBER 29, 2026   •   VOL. LXI, NO. 44   •   $1', 12, 63, w - 24, 0, sans(8.5), INK, { align: 'center' });
    rule(c, 12, 68, w - 24, 2.5);
    set(c, 'WEEKEND  Rain Friday, clearing for the parade Saturday, 54°', 12, 80, w - 24, 0, serif(9.5, 'italic'), INK, {
      align: 'center',
    });
    set(c, 'Main to be fixed by Tuesday,', 12, 104, 214, 0, serif(18, 'bold'));
    set(c, 'DEP tells Hudson St.', 12, 124, 214, 0, serif(18, 'bold'));
    photo(c, 12, 132, 214, 100, 'dig', (a) => `rgba(255,255,255,${a})`);
    set(c, 'Hudson at Perry, Monday afternoon.', 12, 243, 214, 0, serif(9.5, 'italic'));
    flow(
      c,
      [
        ['By NORA FEENEY', sans(9), 12, INK, 1],
        'The 20-inch cast-iron main under Hudson Street at Perry, laid in 1911, split shortly after 11 p.m. Sunday and put water into the cellars of four buildings.',
        'Crews from the Department of Environmental Protection have cut a 30-foot trench across the northbound lanes. A sleeve was fitted Wednesday. The road stays closed between Perry and Charles until the patch cures, which DEP puts at Tuesday morning.',
        '“We pumped till four,” said W. Brannigan, superintendent of 44 to 51 Hudson. Tenants with damage should keep receipts and write to Carmody Estates, 31 Chambers St.',
      ],
      [
        [12, 256, 440],
        [122, 256, 440],
      ],
      104,
      11.6,
      serif(10.5),
      INK,
    );
    rule(c, 232, 92, 1, 348);
    flow(
      c,
      [
        ['Board 2 asks for a cap on film shoots', serif(13, 'bold'), 14, INK, 3],
        'The Arts and Institutions Committee voted 7–2 Monday to ask the Mayor’s film office to limit shoots to 10 days a year on any one block. Charles St. between Hudson and Bleecker has had 23 this year. Full board votes Nov. 19.',
        ['Teresa Lupo, 94', serif(13, 'bold'), 14, INK, 3],
        'Born in 1932 over her father’s barbershop at 47 Hudson, she kept its books until it closed in 1966. Mass Saturday, 10 a.m., Our Lady of Pompeii.',
        ['GRADES POSTED', sans(9), 12, INK, 1],
        'Luca’s Pizza, 47 Hudson, A.  Lucky Star, 9 Charles, B.  Perla, 14 Perry, pending.',
        ['ALTERNATE SIDE', sans(9), 12, INK, 1],
        'Suspended Tuesday, Nov. 3, Election Day.',
      ],
      [[238, 104, 446]],
      102,
      11.4,
      serif(10),
      INK,
    );
    burn();
  });
}

// Pages 6 and 7, the inside spread: the precinct, the board, the
// listings, the classifieds and the crossword.
export function gazette() {
  canvas(
    'eveningPaper',
    1280,
    864,
    (c) => {
      const black = '#272320',
        cream = '#f2ebdb',
        red = '#8e2f26';
      const tone = (a) => `rgba(39,35,32,${a})`;
      c.fillStyle = cream;
      c.fillRect(0, 0, 1280, 864);
      c.fillStyle = black;
      for (const x of [26, 666]) {
        rule(c, x, 28, 586, 3);
        rule(c, x, 823, 586, 2);
      }
      set(c, '6     VILLAGE GAZETTE     THURSDAY, OCTOBER 29, 2026', 26, 48, 586, 0, sans(14));
      set(c, 'THURSDAY, OCTOBER 29, 2026     VILLAGE GAZETTE     7', 666, 48, 586, 0, sans(14), black, { align: 'right' });
      rule(c, 26, 56, 586, 1);
      rule(c, 666, 56, 586, 1);

      // Page 6: the precinct, letters, the board's calendar.
      set(c, 'Sixth Precinct', 26, 92, 370, 0, serif(30, 'bold'));
      set(c, 'From the blotter, Oct. 20 – 26', 26, 116, 370, 0, serif(17, 'italic'));
      flow(
        c,
        [
          'Oct. 20, 3:10 a.m., Bank St. near Greenwich: catalytic converter cut from a parked 2011 Prius.',
          'Oct. 21, 6:45 p.m., Christopher St. station: a man was arrested for jumping the turnstile and found to have three open warrants.',
          'Oct. 22, Hudson St. at Charles: a bicycle locked to a lamp post since August was tagged by Sanitation and removed.',
          'Oct. 23, 1 a.m., Bleecker St.: two men argued over a parking space and one drove into the other’s car. Both were issued summonses.',
          'Oct. 24, 51 Hudson St.: a 1922 gold repeater locket left for repair was reported taken from a workbench tray on Oct. 14. No arrest. Case 26-104.',
          'Oct. 26, Perry St.: copper pipe and a toolbox taken from a DEP truck at the water main dig. Detectives are reviewing camera footage from the corner.',
        ],
        [
          [26, 146, 540],
          [222, 146, 540],
        ],
        180,
        20,
        serif(17),
        black,
      );
      rule(c, 26, 556, 376, 2);
      set(c, 'Deaths', 26, 586, 370, 0, serif(24, 'bold'));
      flow(
        c,
        [
          'LUPO — Teresa (née Ferrara), on Oct. 22, at 94. Wife of the late Vincent, mother of Paul and Frances, grandmother of five. Mass Sat. 10 a.m., Our Lady of Pompeii, Carmine St.',
          'KOWALSKI — Stanley J., on Oct. 25, at 81, of Perry St. Retired from Local 3, I.B.E.W. Wired half the lobbies on Hudson. Visiting Fri. 4–8, Greenwich Village Funeral Home.',
        ],
        [
          [26, 610, 800],
          [222, 610, 800],
        ],
        180,
        19,
        serif(15.5),
        black,
      );
      rule(c, 412, 70, 1, 740);
      set(c, 'Letters', 424, 92, 188, 0, serif(30, 'bold'));
      flow(
        c,
        [
          'To the Editor: The new bike corral on Hudson took four parking spaces and gave them to eleven bicycles, three of which have not moved since June. Is that the plan?',
          ['Frank Petrocelli, Charles St.', serif(15, 'italic'), 18, black, 8],
          'To the Editor: Thank you to whoever has been leaving the Ledger crossword on the bench at Abingdon Square, finished in pen. You are wrong about 14 Down.',
          ['Rosalind Ash, Bethune St.', serif(15, 'italic'), 18, black, 8],
          ['BOARD 2 THIS WEEK', sans(14), 18, red, 3],
          'Mon. 2, 6:30 p.m. Landmarks: 12 Perry, new rooftop bulkhead.  Wed. 4, Transportation: Hudson St. loading zones.  All at 2 Lafayette St., 6th floor.',
        ],
        [[424, 122, 800]],
        188,
        20,
        serif(17),
        black,
      );

      // Page 7: listings, classifieds, the crossword.
      set(c, 'This Week', 666, 92, 300, 0, serif(30, 'bold'));
      photo(c, 666, 104, 284, 170, 'parade', tone, cream);
      set(c, 'Puppeteers test the Sixth Avenue route, Monday night.', 666, 292, 284, 0, serif(14, 'italic'));
      flow(
        c,
        [
          ['MUSIC', sans(14), 18, red, 2],
          'Night Owl, 49 Hudson. June Lee Trio, Thursdays at 9; late set at 11. Sunday jam 6 to 9. No cover before 8.',
          ['FILM', sans(14), 18, red, 2],
          'Film Forum, Houston St. A week of Ozu, through Nov. 5.',
          ['PARADE', sans(14), 18, red, 2],
          'Sat. 31, 7 p.m. Sixth Ave., Spring to 16th St. Marchers in costume line up on Sixth below Canal from 6:30. No floats north of 14th.',
          ['P.S. 3', sans(14), 18, red, 2],
          'The fifth grade needs a pickup truck for its float, 5 to 9 p.m. Saturday. Call the office, (212) 555-0193.',
        ],
        [[666, 322, 800]],
        284,
        20,
        serif(17),
        black,
      );
      rule(c, 958, 70, 1, 450);
      set(c, 'Classified', 968, 92, 284, 0, serif(30, 'bold'));
      flow(
        c,
        [
          ['APARTMENTS', sans(13), 17, black, 2],
          'Charles St., single room, third floor walk-up, share bath, $1,150 incl. heat. Call 5–7 p.m., (212) 555-0141.',
          ['FOR SALE', sans(13), 17, black, 2],
          'Upright piano, Kohler & Campbell, 1926, held tune. You move it. Ask at the Night Owl.',
          'Nikon F2, two lenses, $400. (917) 555-0128.',
          ['SERVICES', sans(13), 17, black, 2],
          'Alterations, Saturdays only. 48 Hudson, 4th floor. Buzz and wait.',
          ['WANTED', sans(13), 17, black, 2],
          'Bass player for Friday nights, standards, must read. (212) 555-0124.',
          ['SITUATIONS WANTED', sans(13), 17, black, 2],
          'Short-order cook, eggs and grill, 20 years on Bleecker. Mornings. Hector, (646) 555-0117.',
          ['GARAGE', sans(13), 17, black, 2],
          'Monthly space, Morton St., $650. (212) 555-0150.',
        ],
        [[968, 120, 512]],
        284,
        19,
        serif(15.5),
        black,
      );

      // The crossword, answers next week.
      rule(c, 958, 520, 294, 2);
      set(c, 'The Thursday Square', 968, 552, 284, 0, serif(24, 'bold'));
      const puzzle = ['W######', 'A#W####', 'B#A#G#S', 'ASTORIA', 'S#C#E#L', 'H#H#E##', '####N##'];
      let n = 1;
      puzzle.forEach((row, i) =>
        [...row].forEach((ch, j) => {
          const x = 970 + j * 22,
            y = 574 + i * 22;
          c.fillStyle = black;
          c.fillRect(x, y, 23, 23);
          if (ch === '#') return;
          c.fillStyle = cream;
          c.fillRect(x + 1, y + 1, 21, 21);
          if (
            ((!i || puzzle[i - 1][j] === '#') && puzzle[i + 1]?.[j] && puzzle[i + 1][j] !== '#') ||
            ((!j || row[j - 1] === '#') && row[j + 1] && row[j + 1] !== '#')
          )
            set(c, String(n++), x + 2, y + 10, 14, 0, '10px Arial', black);
        }),
      );
      flow(
        c,
        [
          ['ACROSS', sans(12), 15, black, 1],
          '5 Queens neighborhood south of Ditmars Blvd.',
          ['DOWN', sans(12), 15, black, 1],
          '1 It joins the Ohio at the Illinois line',
          '2 Night ___, the late police shift',
          '3 ___-Wood, Brooklyn cemetery',
          '4 Erie Canal mule in the song',
        ],
        [[1130, 586, 800]],
        124,
        16,
        serif(13.5),
        black,
      );
      set(c, 'Answers next Thursday.', 968, 752, 284, 0, serif(14, 'italic'), red);
      set(c, 'Published at 49 Hudson Street, New York, NY 10014. Printed in Long Island City.', 666, 815, 586, 0, sans(10, ''), black);
      // The reader folds the sheet on his way down the stairs.
      c.fillStyle = 'rgba(115,82,52,.13)';
      c.fillRect(0, 436, 1280, 4);
      c.fillStyle = 'rgba(255,255,255,.33)';
      c.fillRect(0, 441, 1280, 3);
      c.fillStyle = 'rgba(86,54,37,.093)';
      c.fillRect(631, 0, 11, 864);
    },
    false,
    892000,
  );
}

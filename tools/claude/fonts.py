# Remake the faces in art/fonts from the files Google Fonts serves.
#
#   python3 tools/claude/fonts.py            every face
#   python3 tools/claude/fonts.py Kalam      one face, by file name
#
# Needs fonttools and brotli (pip install fonttools brotli) and a network
# that reaches fonts.googleapis.com and fonts.gstatic.com. Each face is
# cut down to the characters the game writes (add to HAND or TYPED below
# when a text needs another one), loses its hinting and the layout it does
# not use, and is written as woff2. docs/fonts.md lists the faces: change
# both together.
import os, re, sys, subprocess, tempfile, urllib.parse
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

BASIC = ''.join(chr(c) for c in range(0x20, 0x7F))
HAND = BASIC + '¢£°·º½¼¾×÷' + 'ÁÉÓÖØÑÜÇ' + 'àáâäçèéêëíîïñóôöøúùûü' + '‘’“”–—…•' + '€′″←↑→↓✓'
TYPED = BASIC + '¢½¼°§é’“”—–•…'
# File name, family as Google Fonts names it, layout features kept.
FACES = [
    ('ReenieBeanie', 'Reenie Beanie', ['kern']),
    ('NothingYouCouldDo', 'Nothing You Could Do', ['kern']),
    ('Zeyada', 'Zeyada', ['kern']),
    ('Kalam', 'Kalam', ['kern', 'liga']),
    ('ArchitectsDaughter', 'Architects Daughter', ['kern']),
    ('CedarvilleCursive', 'Cedarville Cursive', ['kern']),
    # Served as one variable file. The joins survive without its
    # contextual alternates, which would add fourteen kilobytes.
    ('PlaywriteUSTrad', 'Playwrite US Trad', ['kern']),
    ('LaBelleAurore', 'La Belle Aurore', ['kern']),
    ('PermanentMarker', 'Permanent Marker', ['kern']),
    ('JustMeAgainDownHere', 'Just Me Again Down Here', ['kern']),
    ('Schoolbell', 'Schoolbell', ['kern']),
    ('SquarePeg', 'Square Peg', ['kern', 'liga']),
    ('Solitreo', 'Solitreo', ['kern', 'liga']),
    ('ShadowsIntoLight', 'Shadows Into Light', ['kern']),
    ('PatrickHand', 'Patrick Hand', ['kern']),
    # Served as one variable file, fixed at its regular weight.
    ('Caveat', 'Caveat', ['kern']),
    ('SpecialElite', 'Special Elite', ['kern']),
]
# Google Fonts answers a current browser with woff2 in Unicode ranges.
AGENT = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art', 'fonts')


def fetch(url):
    return subprocess.run(['curl', '-sSf', '-m', '60', '-A', AGENT, url], capture_output=True, check=True).stdout


total = 0
for file, family, features in FACES:
    if sys.argv[1:] and file not in sys.argv[1:]:
        continue
    css = fetch('https://fonts.googleapis.com/css2?family=' + urllib.parse.quote_plus(family)).decode()
    blocks = dict(re.findall(r'/\* ([a-z0-9-]+) \*/\s*@font-face \{(.*?)\}', css, re.S))
    # The Latin range, or the whole font where it comes in one piece.
    block = blocks.get('latin') or blocks.get('fallback') or css
    url = re.search(r'url\((https://fonts\.gstatic\.com/[^)]+\.woff2)\)', block).group(1)
    with tempfile.NamedTemporaryFile(suffix='.woff2') as raw:
        raw.write(fetch(url))
        raw.flush()
        font = TTFont(raw.name)
        if 'fvar' in font:
            # The regular weight of a variable face.
            font = instancer.instantiateVariableFont(font, {a.axisTag: 400 if a.axisTag == 'wght' else a.defaultValue for a in font['fvar'].axes})
        cmap = font.getBestCmap()
        o = subset.Options()
        o.flavor = 'woff2'
        o.layout_features = features
        o.hinting = False
        o.desubroutinize = True
        # Family, style, version, copyright and licence stay in the file.
        o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
        o.name_languages = [0x409]
        o.notdef_outline = True
        o.glyph_names = False
        o.drop_tables += ['DSIG', 'STAT', 'meta']
        s = subset.Subsetter(o)
        s.populate(text=''.join(c for c in (TYPED if file == 'SpecialElite' else HAND) if ord(c) in cmap))
        s.subset(font)
        to = os.path.join(out, file + '.woff2')
        # The same input gives the same file, byte for byte.
        font.recalcTimestamp = False
        font.save(to)
    size = os.path.getsize(to)
    total += size
    print(f'{file:22s} {size:6d} bytes')
print('total', total, 'bytes;', (total + 2) // 3 * 4, 'as base64')

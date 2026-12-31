# Generates the Khatri Zone logo files. All letters are drawn as paths, so no font is needed.
# Run: python3 build.py
NAVY, INK, WHITE, BLUE = '#0B1020', '#111827', '#F4F6FA', '#5B7CFA'

# name: (width, path) on a 100-unit cap height
G = {
 'K': (98,  'M0 0H26V39L63 0H97L51 47L98 100H64L26 56V100H0Z'),
 'H': (94,  'M0 0H26V38H68V0H94V100H68V61H26V100H0Z'),
 'A': (112, 'M41 0H71L112 100H83L76 81H36L29 100H0ZM56 27L45 59H67Z'),
 'T': (88,  'M0 0H88V23H57V100H31V23H0Z'),
 'R': (96,  'M0 0H62C83 0 94 12 94 31C94 46 86 56 74 60L96 100H67L48 63H26V100H0ZM26 22V42H59C65 42 68 38 68 32C68 26 65 22 59 22Z'),
 'I': (26,  'M0 0H26V100H0Z'),
 'Z': (92,  'M3 0H92V21L36 77H92V100H0V79L56 23H3Z'),
 'O': (110, 'M55 -1C88 -1 110 20 110 50C110 80 88 101 55 101C22 101 0 80 0 50C0 20 22 -1 55 -1ZM55 23C38 23 27 34 27 50C27 66 38 77 55 77C72 77 83 66 83 50C83 34 72 23 55 23Z'),
 'N': (96,  'M0 0H28L70 61V0H96V100H68L26 39V100H0Z'),
 'E': (82,  'M0 0H82V22H26V39H76V60H26V78H82V100H0Z'),
}

def word(text, x, y, h, fill, gaps):
    s, out, cx = h / 100, [], x
    for i, c in enumerate(text):
        w, d = G[c]
        out.append(f'<path transform="translate({cx:.2f} {y}) scale({s})" fill="{fill}" fill-rule="evenodd" d="{d}"/>')
        cx += w * s + (gaps[i] if i < len(gaps) else 0)
    return ''.join(out), cx - x

K_GAPS = [13, 3, 0, 9, 13]          # optical spacing for KHATRI

def wordmark(x, y, fill, accent):
    top, W = word('KHATRI', x, y, 100, fill, K_GAPS)
    h, g = 44, 26                    # ZONE: centred, evenly tracked, framed by two rules
    zw = sum(G[c][0] for c in 'ZONE') * h / 100 + 3 * g
    zx = x + (W - zw) / 2
    bot, _ = word('ZONE', zx, y + 122, h, fill, [g] * 3)
    for rx in (x, zx + zw + 30):
        bot += f'<rect x="{rx:.2f}" y="{y + 139}" width="{zx - x - 30:.2f}" height="10" fill="{accent}"/>'
    return top + bot, W, 166

def mark(x, y, size, tile=NAVY, fill=WHITE, accent=BLUE):
    s = size / 512
    k, _ = word('K', 92, 164, 160, fill, [])
    z, _ = word('Z', 273, 164, 160, fill, [])
    return (f'<g transform="translate({x} {y}) scale({s})"><rect width="512" height="512" rx="112" fill="{tile}"/>'
            f'{k}{z}<rect x="92" y="352" width="328" height="20" fill="{accent}"/></g>')

def svg(name, w, h, body, bg=None):
    b = f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ''
    open(name, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}" role="img" aria-label="Khatri Zone">{b}{body}</svg>\n')

_, W, H = wordmark(0, 0, WHITE, BLUE)
for tone, fg in (('dark-bg', WHITE), ('light-bg', INK)):
    svg(f'logo-stacked-{tone}.svg', W + 40, H + 40, wordmark(20, 20, fg, BLUE)[0])
    svg(f'logo-horizontal-{tone}.svg', W + 250, 206, mark(20, 20, 166, NAVY) + wordmark(230, 20, fg, BLUE)[0])
svg('app-icon.svg', 512, 512, mark(0, 0, 512).replace('rx="112"', 'rx="0"'))

# presentation sheet
def panel(x, y, w, h, c): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="20" fill="{c}"/>'
sheet = (panel(30, 30, 1140, 460, NAVY) + wordmark(600 - W / 2, 179, WHITE, BLUE)[0]
    + panel(30, 510, 560, 300, '#FFFFFF') + f'<g transform="translate({310 - (W+210)*.6/2:.0f} 611) scale(.6)">' + mark(0, 0, 166) + wordmark(210, 0, INK, BLUE)[0] + '</g>'
    + panel(610, 510, 560, 300, '#D9DEE9') + mark(670, 560, 200) + mark(930, 612, 96) + mark(1062, 640, 40))
svg('preview.svg', 1200, 840, sheet, '#EEF1F6')

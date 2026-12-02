# Green B design tokens

Ink: `--rs-ink: #1F3125`; `--rs-ink-gradient: radial-gradient(120% 140% at 12% 0%, #2C4636 0%, #1F3125 42%, #15221A 100%)`.
Mid-green: `--rs-green-gradient: radial-gradient(120% 140% at 12% 0%, #4A6E57 0%, #41644F 50%, #365442 100%)`.

The isolated `.rs-ink-band` and `.rs-green-band` use the mock's inline SVG fractal noise (180px tile, frequency .85, two octaves) behind content, with opacity .08 and .07 respectively. The overlay never intercepts input.

WCAG contrast ratios for solid text against the ink gradient stops (before the subtle grain):

| Role | Color | Lightest #2C4636 | Darkest #15221A |
| --- | --- | --- | --- |
| Default | #E7ECE8 | 8.62:1 | 13.77:1 |
| Headings / CTA | #FFFCFB | 10.10:1 | 16.12:1 |
| Eyebrow | #B6C5B9 | 5.73:1 | 9.15:1 |
| Body | #DCE3DE | 7.90:1 | 12.61:1 |
| Secondary | #C9D3CB | 6.71:1 | 10.71:1 |
| Source | #B9C4BC | 5.74:1 | 9.16:1 |
| Stone accent | #D8CCC4 | 6.56:1 | 10.47:1 |
| Deep sage accent | #9BB1A1 | 4.52:1 | 7.21:1 |

All mid-green text, including labels and descendants, must be `#FFFCFB`: 5.62:1 against its lightest stop and 8.22:1 against its darkest. Do not use lighter-grey ink-band text roles there.

Use the existing 8px scale `--space-1` through `--space-10`, plus `--space-12: 96px`. New section padding is 96px desktop / 64px mobile. Large media radius is 16px; thumbnails are 10px. Focus outlines are 2px sage with 4px offset; decorative borders and type metrics are not spacing tokens.

Muted labels on sand/cream use `#6D6057`, replacing only `text-[#8F7E73]`: 5.32:1 on #F4EFEC and 5.94:1 on #FFFCFB. Existing borders/dividers are unchanged.

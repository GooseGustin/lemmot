# Berom font subsets

`public/fonts/*-berom.woff2` are subsets of Noto Sans (400, 500, 600) and Noto Serif (600),
licensed under the SIL Open Font License (`public/fonts/OFL.txt`).

Why custom subsets: the stock web-font subsets (Google Fonts, Fontsource) split combining
marks by language and leave out U+0302 (circumflex) and U+030C (caron). Falling and rising
tones would then render in a fallback font and stacked marks would misalign.

Rebuild (needs `pip install fonttools brotli` and the full TTFs, e.g. from the
`@expo-google-fonts/noto-sans` and `@expo-google-fonts/noto-serif` packages):

```sh
R="U+0000-00FF,U+0100-024F,U+0250-02AF,U+02B0-02FF,U+0300-036F,U+1E00-1EFF,U+2000-206F,U+2190-2193,U+2212,U+00D7,U+20A6,U+2715"
pyftsubset NotoSans_600SemiBold.ttf --unicodes="$R" --layout-features='*' --flavor=woff2 \
  --output-file=public/fonts/NotoSans-600-berom.woff2
```

When the council approves the orthography, add any extra letters it uses to the range,
rebuild, and check every letter + tone mark combination on the Type page of the design.

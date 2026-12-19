// Pixel sprites as text rows. '.' is transparent; other characters look up the sprite's palette.

export const SPR = {
  tree: {
    rows: ['..gg..', '.gGLg.', 'gGGLGg', 'gGGGGg', '..kk..', '......'],
    pal: { g: '#2a5530', G: '#3a7a3e', L: '#56a04a', k: '#5a3d24' },
  },
  mountain: {
    rows: ['..oo..', '.oLDo.', 'oLLLDo', 'oLLLDD', 'LLLLDD', '......'],
    pal: { o: '#3d3a36', L: '#a39c8c', D: '#6e685e' },
  },
  snow: {
    rows: ['..oo..', '.oSSo.', 'oSSsDo', 'oSsLDo', 'sLLLDD', '......'],
    pal: { o: '#3d3a36', S: '#f6f9fb', s: '#c8d6e2', L: '#a39c8c', D: '#6e685e' },
  },
  hill: {
    rows: ['......', '..oo..', '.oGHo.', 'oGGHGo', 'GGGGGG', '......'],
    pal: { o: '#5c7d3a', G: '#8aac55', H: '#a8c96e' },
  },
  cactus: {
    rows: ['..C.', 'C.C.', 'CCC.', '..C.', '..C.'],
    pal: { C: '#4f8a4a' },
  },
  reed: {
    rows: ['r..r', 'rr.r', '.rr.', '.k..'],
    pal: { r: '#a4b872', k: '#6b5a3a' },
  },
  town: {
    rows: [
      '...oo.......',
      '..oRRo..oo..',
      '.oRRRRo.oRRo',
      'oRRRrRRooRRo',
      'oWWWWWWooWWo',
      'oWyWWdWooWyo',
      'oWWWWdWooWWo',
      'oooooooooooo',
    ],
    pal: { o: '#2a1d17', R: '#c24b32', r: '#9a3724', W: '#ecdfbc', y: '#f4c24e', d: '#5a3d24' },
  },
  startFlag: {
    rows: ['pFFFFF..', 'pFFFFFF.', 'pFFFFF..', 'p.......', 'p.......', 'p.......'],
    pal: { p: '#4a3320', F: '#ffc83d' },
  },
  destFlag: {
    rows: ['pKWKWK..', 'pWKWKW..', 'pKWKWK..', 'p.......', 'p.......', 'p.......'],
    pal: { p: '#4a3320', K: '#1a1a22', W: '#f4f1e6' },
  },
  caravan: {
    rows: [
      '..oooooo..',
      '.oTTTTTTo.',
      'oTTtTTtTTo',
      'oTTTTTTTTo',
      'okkkkkkkko',
      '..ww..ww..',
      '..ww..ww..',
    ],
    pal: { o: '#2a1d17', T: '#f1e8d0', t: '#cdbd9a', k: '#7a5532', w: '#2a1d17' },
  },
};

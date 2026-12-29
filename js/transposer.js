// Pure JavaScript Chord Transposer & Capo Calculator
(function (global) {
  'use strict';

  const CHROMATIC_SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const CHROMATIC_FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

  const ALL_KEYS = [
    'C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B',
  ];

  const COMMON_KEYS = ['C', 'D', 'Eb', 'E', 'F', 'G', 'Ab', 'A', 'Bb', 'B'];

  const NOTE_TO_SEMITONE = {
    C: 0, 'B#': 0,
    'C#': 1, Db: 1,
    D: 2,
    'D#': 3, Eb: 3,
    E: 4, Fb: 4,
    F: 5, 'E#': 5,
    'F#': 6, Gb: 6,
    G: 7,
    'G#': 8, Ab: 8,
    A: 9,
    'A#': 10, Bb: 10,
    B: 11, Cb: 11,
  };

  function prefersFlats(key) {
    return ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Dm', 'Gm', 'Cm', 'Fm'].includes(key);
  }

  function normalizeSemitone(n) {
    return ((n % 12) + 12) % 12;
  }

  function getSemitoneDistance(fromKey, toKey) {
    const from = NOTE_TO_SEMITONE[fromKey];
    const to = NOTE_TO_SEMITONE[toKey];
    if (from === undefined || to === undefined) return 0;
    return normalizeSemitone(to - from);
  }

  function transposeNote(note, semitones, useFlats) {
    const current = NOTE_TO_SEMITONE[note];
    if (current === undefined) return note;
    const scale = useFlats ? CHROMATIC_FLATS : CHROMATIC_SHARPS;
    return scale[normalizeSemitone(current + semitones)];
  }

  function transposeChord(chord, semitones, targetKeyHint) {
    if (semitones === 0) return chord;
    const useFlats = prefersFlats(targetKeyHint || 'C');

    if (chord.includes('/')) {
      const parts = chord.split('/');
      if (parts.length === 2) {
        return transposeChord(parts[0], semitones, targetKeyHint) + '/' + transposeNote(parts[1], semitones, useFlats);
      }
    }

    const match = chord.match(/^([A-G][#b]?)(.*)$/);
    if (!match) return chord;
    return transposeNote(match[1], semitones, useFlats) + match[2];
  }

  function transposeBracketedLine(line, semitones, targetKeyHint) {
    if (semitones === 0) return line;
    return line.replace(/\[([^\]]+)\]/g, function (_, chord) {
      return '[' + transposeChord(chord.trim(), semitones, targetKeyHint) + ']';
    });
  }

  function transposeRawText(rawText, fromKey, toKey) {
    const semitones = getSemitoneDistance(fromKey, toKey);
    if (semitones === 0) return rawText;
    return rawText
      .split('\n')
      .map((line) => transposeBracketedLine(line, semitones, toKey))
      .join('\n');
  }

  function stripChordsFromText(text) {
    return (text || '')
      .replace(/\[([^\]]+)\]/g, '')
      .replace(/[ \t]+/g, ' ')
      .replace(/^ +/gm, '')
      .replace(/ +$/gm, '');
  }

  function parseChordsAndLyrics(line) {
    const chords = [];
    let cleanLyrics = '';
    let inBracket = false;
    let currentChord = '';

    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '[') {
        inBracket = true;
        currentChord = '';
      } else if (ch === ']' && inBracket) {
        inBracket = false;
        chords.push({ chord: currentChord.trim(), position: cleanLyrics.length });
        currentChord = '';
      } else if (inBracket) {
        currentChord += ch;
      } else {
        cleanLyrics += ch;
      }
    }

    return { lyrics: cleanLyrics, chords };
  }

  function getCapoOptions(targetKey) {
    const targetSemitone = NOTE_TO_SEMITONE[targetKey];
    if (targetSemitone === undefined) return [];
    const shapes = ['C', 'G', 'D', 'A', 'E'];
    const options = [];

    for (let i = 0; i < shapes.length; i++) {
      const shape = shapes[i];
      const fret = normalizeSemitone(targetSemitone - NOTE_TO_SEMITONE[shape]);
      if (fret === 0) {
        options.push({ capoFret: 0, openChordShape: shape, notes: 'No Capo' });
      } else if (fret <= 7) {
        options.push({ capoFret: fret, openChordShape: shape, notes: 'Capo ' + fret });
      }
    }

    return options.sort((a, b) => a.capoFret - b.capoFret);
  }

  const CHORD_TOKEN_REGEX =
    /^[A-G](?:#|b)?(?:maj7|maj9|maj|min7|min|m7|m9|m11|m6|madd9|m|dim7|dim|aug|sus4|sus2|sus|add9|add2|6|7|9|11|13|5)?(?:(?:sus[24]|add[0-9]{1,2}|b5|#5|b9|#9))?(?:\/[A-G](?:#|b)?)?$/;

  function isChordToken(token) {
    if (!token) return false;
    return CHORD_TOKEN_REGEX.test(String(token).trim());
  }

  function isChordLine(line) {
    if (!line || line.indexOf('[') !== -1 || line.indexOf(']') !== -1) return false;
    const trimmed = line.trim();
    if (!trimmed) return false;
    const rawTokens = trimmed.split(/\s+/);
    const chordTokens = [];
    for (let i = 0; i < rawTokens.length; i++) {
      const tok = rawTokens[i].replace(/^\|+|\|+$/g, '');
      if (!tok || tok === '|' || tok === '/') continue;
      if (!isChordToken(tok)) return false;
      chordTokens.push(tok);
    }
    if (chordTokens.length === 0) return false;
    if (chordTokens.length === 1 && chordTokens[0] === 'A' && !/^\s{2,}/.test(line)) {
      return false;
    }
    return true;
  }

  function mergeChordAndLyricLines(chordLine, lyricLine) {
    const matches = [];
    const regex = /\S+/g;
    let m;
    while ((m = regex.exec(chordLine)) !== null) {
      const tok = m[0].replace(/^\|+|\|+$/g, '');
      if (isChordToken(tok)) {
        matches.push({ chord: tok, col: m.index });
      }
    }
    if (matches.length === 0) return lyricLine;

    let result = String(lyricLine || '');
    const maxCol = matches[matches.length - 1].col;
    if (maxCol > result.length) {
      result = result + ' '.repeat(maxCol - result.length);
    }
    for (let i = matches.length - 1; i >= 0; i--) {
      const item = matches[i];
      const pos = Math.max(0, Math.min(result.length, item.col));
      result = result.slice(0, pos) + '[' + item.chord + ']' + result.slice(pos);
    }
    return result.replace(/\s+$/, '');
  }

  function convertChordLinesToBracketed(rawText) {
    const lines = String(rawText || '').split('\n');
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      const cur = lines[i];
      if (isChordLine(cur)) {
        const next = i + 1 < lines.length ? lines[i + 1] : '';
        if (next && next.trim().length > 0 && !isChordLine(next) && next.indexOf('[') === -1) {
          out.push(mergeChordAndLyricLines(cur, next));
          i++;
        } else {
          const tokens = cur
            .trim()
            .split(/\s+/)
            .map((t) => t.replace(/^\|+|\|+$/g, ''))
            .filter((t) => isChordToken(t));
          out.push(tokens.map((t) => '[' + t + ']').join('   '));
        }
      } else {
        out.push(cur);
      }
    }
    return out.join('\n');
  }

  const SECTION_PROGRESSIONS_IN_C = {
    verse: ['C', 'G', 'Am', 'F'],
    chorus: ['F', 'C', 'G', 'Am'],
    'pre-chorus': ['Dm7', 'C/E', 'F', 'G'],
    bridge: ['F', 'G', 'Am', 'C/E'],
    interlude: ['C', 'G/B', 'Am7', 'F'],
    intro: ['C', 'G/B', 'Am7', 'F'],
    outro: ['F', 'G', 'C', 'C'],
    tag: ['F', 'G', 'C', 'C'],
  };

  function autoAddChordsToRawText(rawText, songKey, sectionType, sectionIndex) {
    const converted = convertChordLinesToBracketed(rawText);
    if (converted.indexOf('[') !== -1) {
      return converted;
    }

    const key = ALL_KEYS.includes(songKey) ? songKey : 'G';
    const baseProg = SECTION_PROGRESSIONS_IN_C[String(sectionType || '').toLowerCase()] || SECTION_PROGRESSIONS_IN_C.verse;
    const semitones = getSemitoneDistance('C', key);
    const prog = baseProg.map((c) => transposeChord(c, semitones, key));

    const lines = converted.split('\n');
    const nonEmptyCount = lines.filter((l) => l.trim().length > 0).length;
    if (nonEmptyCount === 0) {
      const secTypeLower = String(sectionType || '').toLowerCase();
      if (secTypeLower === 'interlude' || secTypeLower === 'intro') {
        return prog.map((c) => '[' + c + ']').join('   ');
      }
      return converted;
    }

    let lineIdx = 0;
    const offset = (Number(sectionIndex) || 0) % 2;
    return lines
      .map((line) => {
        const trimmed = line.trim();
        if (!trimmed) return line;
        const c1 = prog[(lineIdx * 2 + offset) % prog.length];
        const c2 = prog[(lineIdx * 2 + 1 + offset) % prog.length];
        lineIdx++;

        const words = trimmed.split(/\s+/);
        if (words.length >= 4) {
          const mid = Math.floor(words.length / 2);
          words[0] = '[' + c1 + '] ' + words[0];
          words[mid] = '[' + c2 + '] ' + words[mid];
          return words.join(' ');
        }
        return '[' + c1 + '] ' + trimmed;
      })
      .join('\n');
  }

  const OPEN_GUITAR_SHAPES = {
    C: 'x32010',
    Cm: 'x35543',
    C7: 'x32310',
    Cmaj7: 'x32000',
    Cm7: 'x35343',
    Csus4: 'x33011',
    Cadd9: 'x32030',
    'C/E': '032010',
    'C/G': '332010',
    D: 'xx0232',
    Dm: 'xx0231',
    D7: 'xx0212',
    Dmaj7: 'xx0222',
    Dm7: 'xx0211',
    Dsus4: 'xx0233',
    Dsus2: 'xx0230',
    'D/F#': '200232',
    E: '022100',
    Em: '022000',
    E7: '020100',
    Emaj7: '021100',
    Em7: '022030',
    Esus4: '022200',
    F: '133211',
    Fm: '133111',
    Fmaj7: 'xx3210',
    Fm7: '131111',
    'F/A': 'x03211',
    G: '320003',
    Gm: '355333',
    G7: '320001',
    Gmaj7: '320002',
    Gm7: '353333',
    Gsus4: '330013',
    'G/B': 'x20033',
    'G/D': 'xx0003',
    A: 'x02220',
    Am: 'x02210',
    A7: 'x02020',
    Amaj7: 'x02120',
    Am7: 'x02010',
    Asus4: 'x02230',
    Asus2: 'x02200',
    'A/C#': 'x42220',
    B: 'x24442',
    Bm: 'x24432',
    B7: 'x21202',
    Bm7: 'x24232',
    Bb: 'x13331',
    Bbm: 'x13321',
    Bbmaj7: 'x13231',
    Eb: 'x68886',
    Ebm: 'x68876',
    Ab: '466544',
    Db: 'x46664',
    Gb: '244322',
  };

  function formatFret(n) {
    return n > 9 ? String(n) : String(n);
  }

  function getGuitarShapeForChord(chord) {
    const clean = String(chord || '').trim();
    if (!clean) return '';
    if (OPEN_GUITAR_SHAPES[clean]) return OPEN_GUITAR_SHAPES[clean];

    const baseChord = clean.split('/')[0];
    if (OPEN_GUITAR_SHAPES[baseChord]) return OPEN_GUITAR_SHAPES[baseChord];

    const match = baseChord.match(/^([A-G][#b]?)(.*)$/);
    if (!match) return '';
    const semi = NOTE_TO_SEMITONE[match[1]];
    if (semi === undefined) return '';
    const qual = match[2] || '';

    // E-shape barre from fret 1 (F = semi 5)
    const eFret = normalizeSemitone(semi - 4);
    if (eFret >= 1 && eFret <= 9) {
      const f = eFret;
      if (qual.startsWith('m7')) return [f, f + 2, f, f, f, f].map(formatFret).join(' ');
      if (qual.startsWith('m')) return [f, f + 2, f + 2, f, f, f].map(formatFret).join(' ');
      if (qual === '7') return [f, f + 2, f, f + 1, f, f].map(formatFret).join(' ');
      return [f, f + 2, f + 2, f + 1, f, f].map(formatFret).join(' ');
    }

    // A-shape barre from fret 1 (Bb = semi 10)
    const aFret = normalizeSemitone(semi - 9);
    if (aFret >= 1 && aFret <= 9) {
      const f = aFret;
      if (qual.startsWith('m7')) return ['x', f, f + 2, f, f + 1, f].map(formatFret).join(' ');
      if (qual.startsWith('m')) return ['x', f, f + 2, f + 2, f + 1, f].map(formatFret).join(' ');
      if (qual === '7') return ['x', f, f + 2, f, f + 2, f].map(formatFret).join(' ');
      return ['x', f, f + 2, f + 2, f + 2, f].map(formatFret).join(' ');
    }

    return '';
  }

  function getPianoNotesForChord(chord, keyHint) {
    const clean = String(chord || '').trim();
    if (!clean) return '';
    const slashParts = clean.split('/');
    const base = slashParts[0];
    const bass = slashParts[1] || '';

    const match = base.match(/^([A-G][#b]?)(.*)$/);
    if (!match) return '';
    const root = match[1];
    const qual = match[2] || '';
    const rootSemi = NOTE_TO_SEMITONE[root];
    if (rootSemi === undefined) return '';

    const useFlats = prefersFlats(keyHint || root) || root.indexOf('b') !== -1;
    const scale = useFlats ? CHROMATIC_FLATS : CHROMATIC_SHARPS;

    let intervals = [0, 4, 7];
    if (/^m(?!aj)/.test(qual) || /^min/.test(qual)) {
      intervals = [0, 3, 7];
    } else if (/^sus4/.test(qual)) {
      intervals = [0, 5, 7];
    } else if (/^sus2/.test(qual)) {
      intervals = [0, 2, 7];
    } else if (/^dim/.test(qual)) {
      intervals = [0, 3, 6];
    } else if (/^aug/.test(qual)) {
      intervals = [0, 4, 8];
    } else if (qual === '5') {
      intervals = [0, 7];
    }

    if (/maj7/.test(qual)) intervals.push(11);
    else if (/dim7/.test(qual)) intervals.push(9);
    else if (/7/.test(qual)) intervals.push(10);
    else if (/6/.test(qual)) intervals.push(9);
    if (/add9|9/.test(qual)) intervals.push(2);

    const notes = intervals.map((iv) => scale[normalizeSemitone(rootSemi + iv)]);
    const rightHand = notes.join(' · ');
    return bass ? bass + ' / ' + rightHand : rightHand;
  }

  function getGuitarAndPianoChordsForText(sections, fromKey, toKey) {
    const seen = {};
    const list = [];
    const activeKey = toKey || fromKey || 'C';

    (sections || []).forEach((sec) => {
      let text = sec && sec.rawText ? sec.rawText : '';
      if (fromKey && activeKey && fromKey !== activeKey) {
        text = transposeRawText(text, fromKey, activeKey);
      }
      const matches = text.match(/\[([^\]]+)\]/g) || [];
      matches.forEach((raw) => {
        const ch = raw.slice(1, -1).trim();
        if (!ch || seen[ch]) return;
        seen[ch] = true;
        list.push({
          chord: ch,
          guitar: getGuitarShapeForChord(ch),
          piano: getPianoNotesForChord(ch, activeKey),
        });
      });
    });

    return list;
  }

  global.SanctuaryTransposer = {
    ALL_KEYS,
    COMMON_KEYS,
    getSemitoneDistance,
    transposeNote,
    transposeChord,
    transposeBracketedLine,
    transposeRawText,
    stripChordsFromText,
    parseChordsAndLyrics,
    getCapoOptions,
    isChordToken,
    isChordLine,
    convertChordLinesToBracketed,
    autoAddChordsToRawText,
    getGuitarShapeForChord,
    getPianoNotesForChord,
    getGuitarAndPianoChordsForText,
  };
})(window);

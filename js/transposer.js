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
  };
})(window);

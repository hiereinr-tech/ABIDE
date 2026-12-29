/* ABIDE Worship — Service Types & Section Builder (Empty initial library so user adds their own songs) */
(function (global) {
  'use strict';

  var SERVICE_TYPES = [
    'Morning Worship',
    'Afternoon Service',
    'Evening Service',
    'Midweek Prayer',
    'Youth Service',
    'Special Event',
  ];

  function buildSection(id, name, type, rawText) {
    var transposer = global.SanctuaryTransposer;
    var lines = String(rawText || '').split('\n').map(function (line) {
      return transposer ? transposer.parseChordsAndLyrics(line) : { lyrics: line, chords: [] };
    });

    return {
      id: id,
      name: name,
      type: type,
      rawText: String(rawText || '').trim(),
      lines: lines,
    };
  }

  var DEFAULT_SONGS = [];
  var DEFAULT_SETLISTS = [];

  global.SanctuaryData = {
    SERVICE_TYPES: SERVICE_TYPES,
    DEFAULT_SONGS: DEFAULT_SONGS,
    DEFAULT_SETLISTS: DEFAULT_SETLISTS,
    buildSection: buildSection,
  };
})(window);

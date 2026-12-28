/* ABIDE Worship — Pure JavaScript Text & PDF 1.4 Exporter (Zero Dependencies) */
(function (global) {
  'use strict';

  function findSong(songs, id) {
    for (var i = 0; i < songs.length; i++) {
      if (songs[i].id === id) return songs[i];
    }
    return null;
  }

  function findSection(song, name) {
    for (var i = 0; i < song.sections.length; i++) {
      var s = song.sections[i];
      if (s.name.toLowerCase() === String(name).toLowerCase() || s.id === name) {
        return s;
      }
    }
    return null;
  }

  function generateSetlistText(setlist, songs, includeChords) {
    var transposer = global.SanctuaryTransposer;
    var output = '';
    output += '====================================================\n';
    output += String(setlist.name || '').toUpperCase() + '\n';
    output += 'Date: ' + (setlist.date || '') + ' | Service: ' + (setlist.serviceType || '') + '\n';
    if (setlist.theme) output += 'Theme: ' + setlist.theme + '\n';
    output += '====================================================\n\n';

    output += 'ORDER OF SERVICE:\n';
    (setlist.items || []).forEach(function (item, idx) {
      output += idx + 1 + '. [' + String(item.type || '').toUpperCase() + '] ' + item.title;
      if (item.targetKey) output += ' (Key: ' + item.targetKey + ')';
      if (item.leadSinger) output += ' - Lead: ' + item.leadSinger;
      if (item.durationMinutes) output += ' [' + item.durationMinutes + ' min]';
      output += '\n';
    });
    output += '\n----------------------------------------------------\n\n';

    (setlist.items || []).forEach(function (item, idx) {
      if (item.type === 'song' && item.songId) {
        var song = findSong(songs, item.songId);
        if (!song) return;

        var key = item.targetKey || song.defaultKey;
        output += '====================================================\n';
        output += '#' + (idx + 1) + ' SONG: ' + String(song.title || '').toUpperCase() + '\n';
        output += 'Artist: ' + (song.artist || '') + ' | Key: ' + key + ' | BPM: ' + (song.tempo || 'N/A') + '\n';
        if (song.ccli) output += 'CCLI: ' + song.ccli + '\n';
        if (item.notes) output += 'Service Notes: ' + item.notes + '\n';
        output += '====================================================\n\n';

        var sequence =
          song.sequence && song.sequence.length > 0
            ? song.sequence
            : song.sections.map(function (s) {
                return s.name;
              });

        sequence.forEach(function (sectionName) {
          var section = findSection(song, sectionName);
          if (!section) return;

          output += '[' + section.name + ']\n';
          var text = section.rawText || '';
          if (transposer && key !== song.defaultKey) {
            text = transposer.transposeRawText(text, song.defaultKey, key);
          }
          if (!includeChords && transposer) {
            text = transposer.stripChordsFromText(text);
          }
          output += text + '\n\n';
        });

        output += '\n';
      } else if (item.content) {
        output += '----------------------------------------------------\n';
        output += '[' + String(item.type || '').toUpperCase() + '] ' + item.title + '\n';
        output += item.content + '\n\n';
      }
    });

    return output;
  }

  function downloadTextFile(filename, content) {
    var blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /* --------------------------------------------------------------------------
     Zero-dependency Pure JavaScript PDF 1.4 Writer (A4 portrait, Type1 fonts)
     -------------------------------------------------------------------------- */
  function sanitizePdfAscii(str) {
    return String(str == null ? '' : str)
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/\u2022/g, '*')
      .replace(/\u00A9/g, '(c)')
      .replace(/[^\x20-\x7E]/g, ' ');
  }

  function pdfEscape(str) {
    return sanitizePdfAscii(str)
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function wrapLine(text, maxChars) {
    var clean = sanitizePdfAscii(text);
    if (clean.length <= maxChars) return [clean];
    var words = clean.split(' ');
    var lines = [];
    var current = '';
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (!current) {
        current = w;
      } else if (current.length + 1 + w.length <= maxChars) {
        current += ' ' + w;
      } else {
        lines.push(current);
        current = w;
      }
    }
    if (current) lines.push(current);
    return lines.length > 0 ? lines : [''];
  }

  function createPdfDocument() {
    var pageWidth = 595.28; // A4 pt
    var pageHeight = 841.89;
    var pages = [];
    var current = [];

    function addPage() {
      current = [];
      pages.push(current);
    }

    addPage();

    return {
      width: pageWidth,
      height: pageHeight,
      addPage: addPage,
      pages: pages,
      setPage: function (index) {
        current = pages[index];
      },
      rectFill: function (x, yTop, w, h, r, g, b) {
        var yBottom = pageHeight - yTop - h;
        current.push(
          r.toFixed(3) + ' ' + g.toFixed(3) + ' ' + b.toFixed(3) + ' rg\n' +
          x.toFixed(2) + ' ' + yBottom.toFixed(2) + ' ' + w.toFixed(2) + ' ' + h.toFixed(2) + ' re f\n'
        );
      },
      line: function (x1, y1Top, x2, y2Top, r, g, b, width) {
        var y1 = pageHeight - y1Top;
        var y2 = pageHeight - y2Top;
        current.push(
          (width || 0.75).toFixed(2) + ' w ' +
          r.toFixed(3) + ' ' + g.toFixed(3) + ' ' + b.toFixed(3) + ' RG\n' +
          x1.toFixed(2) + ' ' + y1.toFixed(2) + ' m ' +
          x2.toFixed(2) + ' ' + y2.toFixed(2) + ' l S\n'
        );
      },
      text: function (str, x, yTop, fontKey, fontSize, r, g, b) {
        var y = pageHeight - yTop;
        current.push(
          'BT\n' +
          '/' + fontKey + ' ' + fontSize.toFixed(1) + ' Tf\n' +
          r.toFixed(3) + ' ' + g.toFixed(3) + ' ' + b.toFixed(3) + ' rg\n' +
          x.toFixed(2) + ' ' + y.toFixed(2) + ' Td\n' +
          '(' + pdfEscape(str) + ') Tj\n' +
          'ET\n'
        );
      },
      buildBlob: function () {
        var objects = [];
        function addObj(body) {
          objects.push(body);
          return objects.length; // 1-based object number
        }

        var fontF1 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
        var fontF2 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
        var fontF3 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>');
        var fontF4 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique >>');

        var pagesObjNum = objects.length + 1;
        objects.push(''); // placeholder

        var kidRefs = [];
        for (var p = 0; p < pages.length; p++) {
          var streamStr = pages[p].join('');
          var contentObjNum = addObj(
            '<< /Length ' + streamStr.length + ' >>\nstream\n' + streamStr + 'endstream'
          );
          var pageObjNum = addObj(
            '<< /Type /Page /Parent ' + pagesObjNum + ' 0 R ' +
            '/MediaBox [0 0 ' + pageWidth.toFixed(2) + ' ' + pageHeight.toFixed(2) + '] ' +
            '/Resources << /Font << ' +
            '/F1 ' + fontF1 + ' 0 R ' +
            '/F2 ' + fontF2 + ' 0 R ' +
            '/F3 ' + fontF3 + ' 0 R ' +
            '/F4 ' + fontF4 + ' 0 R ' +
            '>> >> ' +
            '/Contents ' + contentObjNum + ' 0 R >>'
          );
          kidRefs.push(pageObjNum + ' 0 R');
        }

        objects[pagesObjNum - 1] =
          '<< /Type /Pages /Kids [' + kidRefs.join(' ') + '] /Count ' + pages.length + ' >>';

        var catalogObjNum = addObj('<< /Type /Catalog /Pages ' + pagesObjNum + ' 0 R >>');

        var pdf = '%PDF-1.4\n';
        var offsets = [0];
        for (var i = 0; i < objects.length; i++) {
          offsets.push(pdf.length);
          pdf += (i + 1) + ' 0 obj\n' + objects[i] + '\nendobj\n';
        }

        var xrefStart = pdf.length;
        pdf += 'xref\n0 ' + (objects.length + 1) + '\n';
        pdf += '0000000000 65535 f \n';
        for (var k = 1; k < offsets.length; k++) {
          var offStr = String(offsets[k]);
          while (offStr.length < 10) offStr = '0' + offStr;
          pdf += offStr + ' 00000 n \n';
        }

        pdf +=
          'trailer\n<< /Size ' + (objects.length + 1) + ' /Root ' + catalogObjNum + ' 0 R >>\n' +
          'startxref\n' + xrefStart + '\n%%EOF';

        var bytes = new Uint8Array(pdf.length);
        for (var b = 0; b < pdf.length; b++) {
          bytes[b] = pdf.charCodeAt(b) & 0xff;
        }
        return new Blob([bytes], { type: 'application/pdf' });
      },
    };
  }

  function exportSetlistAsPDF(setlist, songs, includeChords) {
    var transposer = global.SanctuaryTransposer;
    var doc = createPdfDocument();
    var margin = 40;
    var contentWidth = doc.width - margin * 2;
    var cursorY = margin + 12;

    function checkPageBreak(needed) {
      if (cursorY + needed > doc.height - margin - 24) {
        doc.addPage();
        cursorY = margin + 12;
        return true;
      }
      return false;
    }

    // Header
    doc.text(setlist.name || 'Service Setlist', margin, cursorY, 'F2', 20, 0.06, 0.09, 0.16);
    cursorY += 20;

    doc.text(
      'Date: ' + (setlist.date || '') +
      '   |   Service: ' + (setlist.serviceType || '') +
      '   |   Format: ' + (includeChords ? 'Musician Chord Booklet' : 'Vocalist & Projection Lyric Sheet'),
      margin,
      cursorY,
      'F1',
      9.5,
      0.39,
      0.45,
      0.55
    );
    cursorY += 12;

    doc.line(margin, cursorY, doc.width - margin, cursorY, 0.8, 0.84, 0.88, 1);
    cursorY += 20;

    // Order of service box
    doc.text('ORDER OF SERVICE SUMMARY', margin, cursorY, 'F2', 11, 0.12, 0.16, 0.23);
    cursorY += 16;

    (setlist.items || []).forEach(function (item, idx) {
      checkPageBreak(16);
      var line = (idx + 1) + '. ' + (item.title || '');
      if (item.targetKey) line += ' [Key: ' + item.targetKey + ']';
      if (item.leadSinger) line += ' (Lead: ' + item.leadSinger + ')';
      if (item.durationMinutes) line += ' (' + item.durationMinutes + ' min)';
      doc.text(line, margin + 8, cursorY, 'F1', 9.2, 0.2, 0.25, 0.33);
      cursorY += 14;
    });

    cursorY += 16;

    // Songs
    (setlist.items || []).forEach(function (item, itemIdx) {
      if (item.type !== 'song' || !item.songId) {
        if (item.content) {
          checkPageBreak(44);
          doc.rectFill(margin, cursorY - 10, contentWidth, 18, 0.96, 0.96, 0.98);
          doc.text(
            '[' + String(item.type || 'NOTE').toUpperCase() + '] ' + (item.title || ''),
            margin + 8,
            cursorY + 2,
            'F2',
            10,
            0.12,
            0.16,
            0.23
          );
          cursorY += 20;
          var wrappedNote = wrapLine(item.content, 92);
          wrappedNote.forEach(function (wline) {
            checkPageBreak(14);
            doc.text(wline, margin + 8, cursorY, 'F4', 9, 0.3, 0.35, 0.42);
            cursorY += 13;
          });
          cursorY += 10;
        }
        return;
      }

      var song = findSong(songs, item.songId);
      if (!song) return;
      var key = item.targetKey || song.defaultKey;

      if (cursorY > margin + 120) {
        doc.addPage();
        cursorY = margin + 12;
      }

      // Song header banner
      doc.rectFill(margin, cursorY - 12, contentWidth, 38, 0.945, 0.961, 0.976);
      doc.text((itemIdx + 1) + '. ' + (song.title || ''), margin + 10, cursorY + 4, 'F2', 13, 0.06, 0.09, 0.16);
      doc.text(
        'Artist: ' + (song.artist || '') +
        '   |   Key: ' + key + ' (Orig: ' + (song.defaultKey || '') + ')' +
        '   |   BPM: ' + (song.tempo || 'N/A') +
        '   |   CCLI: ' + (song.ccli || 'N/A'),
        margin + 10,
        cursorY + 19,
        'F1',
        8.6,
        0.28,
        0.33,
        0.41
      );
      cursorY += 42;

      if (item.notes) {
        checkPageBreak(16);
        doc.text('Worship Team Notes: ' + item.notes, margin + 10, cursorY, 'F4', 8.5, 0.71, 0.33, 0.04);
        cursorY += 14;
      }

      var sequence =
        song.sequence && song.sequence.length > 0
          ? song.sequence
          : song.sections.map(function (s) {
              return s.name;
            });

      sequence.forEach(function (sectionName) {
        var section = findSection(song, sectionName);
        if (!section) return;

        checkPageBreak(30);
        doc.text('[' + section.name + ']', margin, cursorY, 'F2', 10, 0.31, 0.27, 0.9);
        cursorY += 14;

        var sectionText = section.rawText || '';
        if (transposer && key !== song.defaultKey) {
          sectionText = transposer.transposeRawText(sectionText, song.defaultKey, key);
        }

        sectionText.split('\n').forEach(function (line) {
          if (includeChords && transposer) {
            var parsed = transposer.parseChordsAndLyrics(line);
            var lyricStr = sanitizePdfAscii(parsed.lyrics || '');
            var chordLine = '';
            (parsed.chords || []).forEach(function (c) {
              while (chordLine.length < c.position) chordLine += ' ';
              if (chordLine.length > 0 && chordLine[chordLine.length - 1] !== ' ') chordLine += ' ';
              chordLine += c.chord;
            });

            checkPageBreak(chordLine ? 28 : 14);
            // Monospace lyrics row on top so chord column indices align cleanly below
            doc.text(lyricStr, margin + 8, cursorY, 'F3', 9.0, 0.12, 0.16, 0.23);
            cursorY += 12;
            if (chordLine) {
              doc.text(chordLine, margin + 8, cursorY, 'F3', 8.6, 0.71, 0.33, 0.04);
              cursorY += 14;
            } else {
              cursorY += 2;
            }
          } else {
            var cleanLine = transposer ? transposer.stripChordsFromText(line) : line;
            var wrappedLyric = wrapLine(cleanLine, 96);
            wrappedLyric.forEach(function (wl) {
              checkPageBreak(14);
              doc.text(wl, margin + 8, cursorY, 'F1', 9.5, 0.12, 0.16, 0.23);
              cursorY += 13.5;
            });
          }
        });

        cursorY += 8;
      });

      cursorY += 14;
    });

    // Footer on every page
    var totalPages = doc.pages.length;
    for (var p = 0; p < totalPages; p++) {
      doc.setPage(p);
      var footerText =
        'ABIDE Worship  *  ' + (setlist.name || '') + '  *  Page ' + (p + 1) + ' of ' + totalPages;
      var approxWidth = footerText.length * 4.0;
      doc.text(
        footerText,
        Math.max(margin, (doc.width - approxWidth) / 2),
        doc.height - 20,
        'F1',
        8,
        0.58,
        0.64,
        0.72
      );
    }

    var blob = doc.buildBlob();
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    var safeName = String(setlist.name || 'worship_setlist').replace(/[^a-zA-Z0-9_-]/g, '_');
    link.href = url;
    link.download = safeName + (includeChords ? '_chord_sheet.pdf' : '_lyrics_sheet.pdf');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  global.SanctuaryExport = {
    generateSetlistText: generateSetlistText,
    downloadTextFile: downloadTextFile,
    exportSetlistAsPDF: exportSetlistAsPDF,
  };
})(window);

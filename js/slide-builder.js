/* ABIDE Worship — Slide Builder & Background Themes (Pure JavaScript) */
(function (global) {
  'use strict';

  var THEME_PRESETS = [
    {
      id: 'worship-glow',
      name: 'Worship Glow',
      background: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 50%, #0f172a 100%)',
      defaultTextColor: '#ffffff',
    },
    {
      id: 'deep-navy',
      name: 'Deep Navy',
      background: 'linear-gradient(180deg, #0f172a 0%, #172554 55%, #0c4a6e 100%)',
      defaultTextColor: '#ffffff',
    },
    {
      id: 'ocean-teal',
      name: 'Ocean Teal',
      background: 'linear-gradient(135deg, #042f2e 0%, #0f766e 55%, #164e63 100%)',
      defaultTextColor: '#ffffff',
    },
    {
      id: 'emerald-garden',
      name: 'Emerald Grove',
      background: 'linear-gradient(135deg, #052e16 0%, #14532d 50%, #0f766e 100%)',
      defaultTextColor: '#ffffff',
    },
    {
      id: 'warm-candle',
      name: 'Warm Candle',
      background: 'radial-gradient(circle at 50% 85%, #9a3412 0%, #451a03 50%, #0c0a09 100%)',
      defaultTextColor: '#fef3c7',
    },
    {
      id: 'sunrise-gold',
      name: 'Sunrise Gold',
      background: 'linear-gradient(135deg, #7c2d12 0%, #c2410c 45%, #f59e0b 100%)',
      defaultTextColor: '#ffffff',
    },
    {
      id: 'royal-crimson',
      name: 'Royal Velvet',
      background: 'linear-gradient(135deg, #450a0a 0%, #881337 55%, #3b0764 100%)',
      defaultTextColor: '#ffffff',
    },
    {
      id: 'ethereal-lights',
      name: 'Ethereal Sky',
      background: 'radial-gradient(ellipse at top, #1d4ed8 0%, #1e293b 55%, #020617 100%)',
      defaultTextColor: '#ffffff',
    },
    {
      id: 'soft-sky',
      name: 'Daylight Sky',
      background: 'linear-gradient(180deg, #e0f2fe 0%, #bae6fd 50%, #dbeafe 100%)',
      defaultTextColor: '#0f172a',
      isLight: true,
    },
    {
      id: 'clean-white',
      name: 'Clean White',
      background: '#f8fafc',
      defaultTextColor: '#0f172a',
      isLight: true,
    },
    {
      id: 'dark-sanctuary',
      name: 'Dark Sanctuary',
      background: 'linear-gradient(180deg, #020617 0%, #0f172a 50%, #020617 100%)',
      defaultTextColor: '#ffffff',
    },
    {
      id: 'classic-black',
      name: 'Pure Black',
      background: '#000000',
      defaultTextColor: '#ffffff',
    },
  ];

  function buildSlidesForSong(song, settings) {
    var transposer = global.SanctuaryTransposer;
    var slides = [];
    var maxLines = (settings && settings.maxLinesPerSlide) || 4;
    if (!song || !Array.isArray(song.sections)) return slides;

    var sequenceNames =
      song.sequence && song.sequence.length > 0
        ? song.sequence
        : song.sections.map(function (s) {
            return s.name;
          });

    var globalSlideIndex = 0;

    if (song.title && String(song.title).trim()) {
      var trimmedTitle = String(song.title).trim();
      slides.push({
        songId: song.id,
        songTitle: trimmedTitle,
        sectionName: 'Title',
        sectionType: 'title',
        isTitleSlide: true,
        slideIndex: 0,
        totalSlidesInSection: 1,
        globalSlideIndex: globalSlideIndex,
        text: trimmedTitle,
        lines: [trimmedTitle],
      });
      globalSlideIndex++;
    }

    for (var si = 0; si < sequenceNames.length; si++) {
      var seqName = sequenceNames[si];
      var section = null;
      for (var j = 0; j < song.sections.length; j++) {
        var cand = song.sections[j];
        if (cand.name.toLowerCase() === seqName.toLowerCase() || cand.id === seqName) {
          section = cand;
          break;
        }
      }
      if (!section) continue;

      var rawCleanLyrics = transposer
        ? transposer.stripChordsFromText(section.rawText || '')
        : String(section.rawText || '');

      var rawLines = rawCleanLyrics
        .split('\n')
        .map(function (l) {
          return l.trim();
        })
        .filter(function (l) {
          return l.length > 0;
        });

      var secTypeLower = String(section.type || '').toLowerCase();
      var secNameLower = String(section.name || '').toLowerCase();
      var isInterludeSec =
        secTypeLower === 'interlude' ||
        secTypeLower === 'intro' ||
        secNameLower.indexOf('interlude') !== -1 ||
        secNameLower.indexOf('instrumental') !== -1;

      if (rawLines.length === 0) {
        if (isInterludeSec) {
          var chordMatches = String(section.rawText || '').match(/\[([^\]]+)\]/g) || [];
          var chordCue = chordMatches
            .map(function (m) { return m.slice(1, -1).trim(); })
            .filter(Boolean)
            .join(' • ');
          slides.push({
            songId: song.id,
            songTitle: song.title,
            sectionId: section.id,
            sectionName: section.name || 'Interlude',
            sectionType: section.type || 'interlude',
            isInstrumental: true,
            slideIndex: 0,
            totalSlidesInSection: 1,
            lineStart: 0,
            lineCount: 0,
            globalSlideIndex: globalSlideIndex,
            text: '',
            lines: [],
            cueText: chordCue ? 'Instrumental (' + chordCue + ')' : 'Instrumental Interlude',
          });
          globalSlideIndex++;
        }
        continue;
      }

      var chunks = [];
      for (var i = 0; i < rawLines.length; i += maxLines) {
        chunks.push(rawLines.slice(i, i + maxLines));
      }

      for (var c = 0; c < chunks.length; c++) {
        slides.push({
          songId: song.id,
          songTitle: song.title,
          sectionId: section.id,
          sectionName: section.name,
          sectionType: section.type,
          slideIndex: c,
          totalSlidesInSection: chunks.length,
          lineStart: c * maxLines,
          lineCount: chunks[c].length,
          globalSlideIndex: globalSlideIndex,
          text: chunks[c].join('\n'),
          lines: chunks[c],
        });
        globalSlideIndex++;
      }
    }

    return slides;
  }

  function getThemeBackground(themeId) {
    for (var i = 0; i < THEME_PRESETS.length; i++) {
      if (THEME_PRESETS[i].id === themeId) {
        return THEME_PRESETS[i].background;
      }
    }
    return THEME_PRESETS[0].background;
  }

  function getPresentationBackgroundStyles(settings) {
    var mode = (settings && settings.backgroundMode) || 'preset';
    var textColor = (settings && settings.textColor) || '#ffffff';
    var dimOpacity = Math.max(0, Math.min(85, settings && settings.backgroundDim != null ? settings.backgroundDim : 35)) / 100;
    var blurPx = Math.max(0, Math.min(16, settings && settings.backgroundBlur != null ? settings.backgroundBlur : 0));

    if (mode === 'solid') {
      return {
        background: 'background:' + ((settings && settings.customBgColor) || '#1e3a8a') + ';',
        imageStyle: '',
        overlayStyle: '',
        textColor: textColor,
      };
    }

    if (mode === 'gradient') {
      var start = (settings && settings.gradientStart) || '#1e1b4b';
      var end = (settings && settings.gradientEnd) || '#0f766e';
      var bg = 'linear-gradient(135deg, ' + start + ' 0%, ' + end + ' 100%)';
      if (settings.gradientDirection === 'to-b') {
        bg = 'linear-gradient(180deg, ' + start + ' 0%, ' + end + ' 100%)';
      } else if (settings.gradientDirection === 'to-r') {
        bg = 'linear-gradient(90deg, ' + start + ' 0%, ' + end + ' 100%)';
      } else if (settings.gradientDirection === 'radial') {
        bg = 'radial-gradient(circle at center, ' + start + ' 0%, ' + end + ' 100%)';
      }
      return {
        background: 'background:' + bg + ';',
        imageStyle: '',
        overlayStyle: '',
        textColor: textColor,
      };
    }

    if (mode === 'image' && settings && settings.backgroundImage) {
      var safeUrl = String(settings.backgroundImage)
        .replace(/\\/g, '\\\\')
        .replace(/"/g, '%22')
        .replace(/'/g, '%27')
        .replace(/</g, '%3C')
        .replace(/>/g, '%3E')
        .replace(/\(/g, '%28')
        .replace(/\)/g, '%29');
      var imgCss =
        "background-image:url('" + safeUrl + "');" +
        'background-size:cover;background-position:center;';
      if (blurPx > 0) {
        imgCss += 'filter:blur(' + blurPx + 'px);transform:scale(1.06);';
      }
      return {
        background: 'background-color:#020617;',
        imageStyle: imgCss,
        overlayStyle: 'background-color:rgba(0,0,0,' + dimOpacity + ');',
        textColor: textColor,
      };
    }

    return {
      background: 'background:' + getThemeBackground(settings && settings.theme) + ';',
      imageStyle: '',
      overlayStyle: '',
      textColor: textColor,
    };
  }

  global.SanctuarySlides = {
    THEME_PRESETS: THEME_PRESETS,
    buildSlidesForSong: buildSlidesForSong,
    getThemeBackground: getThemeBackground,
    getPresentationBackgroundStyles: getPresentationBackgroundStyles,
  };
})(window);

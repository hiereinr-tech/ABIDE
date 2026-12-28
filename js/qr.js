/* ABIDE Worship — Offline-First Website QR Code Generator & Exporter */
(function (global) {
  'use strict';

  function getLib() {
    return global.SanctuaryQRCode || null;
  }

  function createMatrix(text) {
    var lib = getLib();
    var value = String(text || '').trim() || (global.location ? global.location.origin + global.location.pathname : 'https://abide.worship');
    if (!lib || typeof lib.create !== 'function') {
      return null;
    }
    try {
      return lib.create(value, { errorCorrectionLevel: 'M' });
    } catch (err) {
      return null;
    }
  }

  function renderSvgString(text, opts) {
    var options = opts || {};
    var margin = typeof options.margin === 'number' ? options.margin : 2;
    var fg = options.fg || '#0f172a';
    var bg = options.bg || '#ffffff';
    var qr = createMatrix(text);
    if (!qr || !qr.modules) {
      return '';
    }
    var size = qr.modules.size;
    var data = qr.modules.data;
    var total = size + margin * 2;
    var paths = [];

    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        if (data[r * size + c]) {
          paths.push('M' + (c + margin) + ',' + (r + margin) + 'h1v1h-1z');
        }
      }
    }

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" ' +
      'shape-rendering="crispEdges" role="img" aria-label="QR code for website">' +
      '<rect width="' + total + '" height="' + total + '" fill="' + bg + '" />' +
      '<path d="' + paths.join('') + '" fill="' + fg + '" />' +
      '</svg>'
    );
  }

  function downloadSvg(text, filename) {
    var svg = renderSvgString(text, { margin: 4 });
    if (!svg) return false;
    var blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename || 'abide-worship-qr.svg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    return true;
  }

  function downloadPng(text, filename, titleText) {
    var qr = createMatrix(text);
    if (!qr || !qr.modules) return false;

    var size = qr.modules.size;
    var data = qr.modules.data;
    var canvas = document.createElement('canvas');
    var cardWidth = 960;
    var qrBoxSize = 760;
    var headerHeight = 110;
    var footerHeight = 110;
    var cardHeight = headerHeight + qrBoxSize + footerHeight;

    canvas.width = cardWidth;
    canvas.height = cardHeight;
    var ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Crisp white card background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cardWidth, cardHeight);

    // Subtle border
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, cardWidth - 32, cardHeight - 32);

    // Header title
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.font = '800 38px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(titleText || 'ABIDE WORSHIP', cardWidth / 2, 76);

    ctx.fillStyle = '#64748b';
    ctx.font = '600 20px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('Scan with your phone camera to open the app', cardWidth / 2, 110);

    // Draw integer-aligned QR modules
    var marginModules = 3;
    var totalModules = size + marginModules * 2;
    var cellSize = Math.floor(qrBoxSize / totalModules);
    var actualQrPx = cellSize * totalModules;
    var offsetX = Math.floor((cardWidth - actualQrPx) / 2);
    var offsetY = headerHeight + Math.floor((qrBoxSize - actualQrPx) / 2);

    ctx.fillStyle = '#0f172a';
    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        if (data[r * size + c]) {
          ctx.fillRect(
            offsetX + (c + marginModules) * cellSize,
            offsetY + (r + marginModules) * cellSize,
            cellSize,
            cellSize
          );
        }
      }
    }

    // URL footer (truncate cleanly if very long)
    var displayUrl = String(text || '').trim();
    if (displayUrl.length > 62) {
      displayUrl = displayUrl.slice(0, 59) + '...';
    }
    ctx.fillStyle = '#475569';
    ctx.font = '500 20px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(displayUrl, cardWidth / 2, cardHeight - 54);

    canvas.toBlob(function (blob) {
      if (!blob) return;
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename || 'abide-worship-qr.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
    }, 'image/png');

    return true;
  }

  global.SanctuaryQR = {
    renderSvgString: renderSvgString,
    downloadPng: downloadPng,
    downloadSvg: downloadSvg,
  };
})(window);

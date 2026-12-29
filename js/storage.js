/* ABIDE Worship — Offline-First IndexedDB & Sync Storage (Pure JavaScript) */
(function (global) {
  'use strict';

  var DB_NAME = 'SanctuaryWorshipDB';
  var DB_VERSION = 1;

  var DEFAULT_PRESENTATION_SETTINGS = {
    fontSize: 48,
    fontFamily: 'sans',
    textAlign: 'center',
    uppercase: false,
    textShadow: true,
    lineSpacing: 'normal',
    theme: 'worship-glow',
    backgroundMode: 'preset',
    customBgColor: '#1e3a8a',
    gradientStart: '#1e1b4b',
    gradientEnd: '#0f766e',
    gradientDirection: 'to-br',
    backgroundImage: null,
    backgroundDim: 35,
    backgroundBlur: 0,
    textColor: '#ffffff',
    maxLinesPerSlide: 4,
    showSectionBadge: false,
    showSongTitle: false,
  };

  var worshipChannel =
    typeof global.BroadcastChannel === 'function'
      ? new global.BroadcastChannel('worship_sanctuary_sync')
      : null;

  var projectionChannel =
    typeof global.BroadcastChannel === 'function'
      ? new global.BroadcastChannel('worship_projection_live')
      : null;

  function broadcastDataChange(type) {
    if (worshipChannel) {
      try {
        worshipChannel.postMessage({ type: type, timestamp: Date.now() });
      } catch (e) {}
    }
  }

  function openDB() {
    return new Promise(function (resolve, reject) {
      if (typeof indexedDB === 'undefined') {
        return reject(new Error('IndexedDB not supported'));
      }
      var request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = function (event) {
        var db = event.target.result;
        if (!db.objectStoreNames.contains('songs')) {
          db.createObjectStore('songs', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('setlists')) {
          db.createObjectStore('setlists', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('metadata')) {
          db.createObjectStore('metadata', { keyPath: 'key' });
        }
      };

      request.onsuccess = function () {
        resolve(request.result);
      };
      request.onerror = function () {
        reject(request.error);
      };
    });
  }

  function detectDefaultDeviceName() {
    if (typeof navigator === 'undefined') return 'Worship Device';
    var ua = navigator.userAgent || '';
    if (/iPhone/i.test(ua)) return 'iPhone';
    if (/iPad/i.test(ua)) return 'iPad';
    if (/Android/i.test(ua)) {
      return /Mobile/i.test(ua) ? 'Android Phone' : 'Android Tablet';
    }
    if (/Macintosh|Mac OS/i.test(ua)) return 'Mac';
    if (/Windows/i.test(ua)) return 'Windows PC';
    if (/Linux/i.test(ua)) return 'Linux PC';
    return 'Worship Device';
  }

  function generateDeviceId() {
    var rand = Math.random().toString(36).slice(2, 8);
    var ts = Date.now().toString(36);
    return 'dev-' + ts + '-' + rand;
  }

  function getDeviceIdSync() {
    try {
      var id = localStorage.getItem('sanctuary_device_id');
      if (id && /^[a-zA-Z0-9_-]{4,64}$/.test(id)) return id;
      id = generateDeviceId();
      localStorage.setItem('sanctuary_device_id', id);
      return id;
    } catch (e) {
      return generateDeviceId();
    }
  }

  function getDeviceName() {
    try {
      var saved = localStorage.getItem('sanctuary_device_name');
      if (saved && saved.trim()) return saved.trim();
      var detected = detectDefaultDeviceName();
      localStorage.setItem('sanctuary_device_name', detected);
      return detected;
    } catch (e) {
      return detectDefaultDeviceName();
    }
  }

  function setDeviceName(name) {
    var clean = String(name || '').trim().slice(0, 80) || detectDefaultDeviceName();
    try {
      localStorage.setItem('sanctuary_device_name', clean);
    } catch (e) {}
    openDB()
      .then(function (db) {
        var tx = db.transaction('metadata', 'readwrite');
        tx.objectStore('metadata').put({ key: 'device_name', value: clean });
      })
      .catch(function () {});
    return clean;
  }

  function ensureDeviceIdentity() {
    var lsId = null;
    try {
      lsId = localStorage.getItem('sanctuary_device_id');
      if (lsId && !/^[a-zA-Z0-9_-]{4,64}$/.test(lsId)) lsId = null;
    } catch (e) {}

    return openDB()
      .then(function (db) {
        return new Promise(function (resolve) {
          var tx = db.transaction('metadata', 'readwrite');
          var store = tx.objectStore('metadata');
          var idReq = store.get('device_id');
          var nameReq = store.get('device_name');
          var resolvedId = lsId;
          var resolvedName = null;

          tx.oncomplete = function () {
            if (!resolvedName) resolvedName = getDeviceName();
            try {
              localStorage.setItem('sanctuary_device_id', resolvedId);
              localStorage.setItem('sanctuary_device_name', resolvedName);
            } catch (e) {}
            resolve({ deviceId: resolvedId, deviceName: resolvedName });
          };
          tx.onerror = function () {
            resolve({ deviceId: getDeviceIdSync(), deviceName: getDeviceName() });
          };

          idReq.onsuccess = function () {
            var dbId = idReq.result && idReq.result.value ? idReq.result.value : null;
            resolvedId = dbId || lsId || generateDeviceId();
            if (!dbId) {
              try {
                store.put({ key: 'device_id', value: resolvedId });
              } catch (e) {}
            }
          };

          nameReq.onsuccess = function () {
            var dbName = nameReq.result && nameReq.result.value ? nameReq.result.value : null;
            var lsName = null;
            try { lsName = localStorage.getItem('sanctuary_device_name'); } catch (e) {}
            resolvedName = (lsName && lsName.trim()) || (dbName && dbName.trim()) || detectDefaultDeviceName();
            if (!dbName) {
              try {
                store.put({ key: 'device_name', value: resolvedName });
              } catch (e) {}
            }
          };
        });
      })
      .catch(function () {
        return { deviceId: getDeviceIdSync(), deviceName: getDeviceName() };
      });
  }

  var SEED_SONG_IDS = [
    'song-way-maker',
    'song-goodness-of-god',
    'song-10000-reasons',
    'song-amazing-grace',
    'song-how-great-is-our-god',
    'song-build-my-life',
    'song-living-hope',
    'song-what-a-beautiful-name',
    'song-great-are-you-lord',
    'song-holy-forever',
    'song-in-christ-alone',
    'song-king-of-kings',
    'song-cornerstone',
    'song-how-great-thou-art',
    'song-it-is-well',
  ];
  var SEED_SETLIST_IDS = ['setlist-sunday-morning'];

  function isUntouchedSeedSong(song) {
    if (!song || SEED_SONG_IDS.indexOf(song.id) === -1) return false;
    var created = Number(song.createdAt) || 0;
    var updated = Number(song.updatedAt) || 0;
    return created > 0 && created <= 1710000020000 && updated === created;
  }

  function stripSeedSongsOnce(songs) {
    var list = Array.isArray(songs) ? songs : [];
    try {
      if (localStorage.getItem('abide_cleared_seed_songs_v1') === '1') {
        return { list: list, changed: false };
      }
      var changed = false;
      var filtered = list.filter(function (s) {
        if (isUntouchedSeedSong(s)) {
          changed = true;
          markPendingDeletion('song', s.id);
          return false;
        }
        return true;
      });
      localStorage.setItem('abide_cleared_seed_songs_v1', '1');
      if (changed) {
        try { localStorage.setItem('sanctuary_songs', JSON.stringify(filtered)); } catch (e) {}
      }
      return { list: filtered, changed: changed };
    } catch (e) {
      return { list: list, changed: false };
    }
  }

  function stripSeedSetlistsOnce(setlists) {
    var list = Array.isArray(setlists) ? setlists : [];
    try {
      if (localStorage.getItem('abide_cleared_seed_setlists_v1') === '1') {
        return { list: list, changed: false };
      }
      var changed = false;
      var filtered = list.filter(function (sl) {
        if (sl && SEED_SETLIST_IDS.indexOf(sl.id) !== -1) {
          changed = true;
          markPendingDeletion('setlist', sl.id);
          return false;
        }
        return true;
      });
      localStorage.setItem('abide_cleared_seed_setlists_v1', '1');
      if (changed) {
        try { localStorage.setItem('sanctuary_setlists', JSON.stringify(filtered)); } catch (e) {}
      }
      return { list: filtered, changed: changed };
    } catch (e) {
      return { list: list, changed: false };
    }
  }

  function ensureSongChords(songs) {
    if (!Array.isArray(songs)) return [];
    return songs.map(function (song) {
      if (!song || !Array.isArray(song.sections)) return song;
      var songKey = song.defaultKey || 'G';
      var modified = false;
      var newSections = song.sections.map(function (sec, idx) {
        var txt = sec.rawText || '';
        if (txt.trim() && txt.indexOf('[') === -1 && typeof global.SanctuaryTransposer !== 'undefined' && typeof global.SanctuaryTransposer.autoAddChordsToRawText === 'function') {
          modified = true;
          return Object.assign({}, sec, {
            rawText: global.SanctuaryTransposer.autoAddChordsToRawText(txt, songKey, sec.type, idx)
          });
        }
        return sec;
      });
      if (modified) {
        return Object.assign({}, song, { sections: newSections });
      }
      return song;
    });
  }

  function getLocalSongsFromStorage() {
    try {
      var cached = localStorage.getItem('sanctuary_songs');
      if (cached) {
        var parsed = JSON.parse(cached);
        var stripped = stripSeedSongsOnce(parsed).list;
        return ensureSongChords(stripped);
      }
      localStorage.setItem('sanctuary_songs', '[]');
      localStorage.setItem('abide_cleared_seed_songs_v1', '1');
      return [];
    } catch (e) {
      return [];
    }
  }

  function getLocalSongs() {
    return openDB()
      .then(function (db) {
        return new Promise(function (resolve) {
          var tx = db.transaction('songs', 'readonly');
          var store = tx.objectStore('songs');
          var request = store.getAll();
          request.onsuccess = function () {
            var results = Array.isArray(request.result) ? request.result : [];
            var cleaned = stripSeedSongsOnce(results);
            var finalSongs = ensureSongChords(cleaned.list);
            if (cleaned.changed) {
              saveLocalSongs(finalSongs).then(function () {
                resolve(finalSongs);
              });
            } else {
              resolve(finalSongs);
            }
          };
          request.onerror = function () {
            resolve(ensureSongChords(getLocalSongsFromStorage()));
          };
        });
      })
      .catch(function () {
        return ensureSongChords(getLocalSongsFromStorage());
      });
  }

  function saveLocalSongs(songs) {
    try {
      localStorage.setItem('sanctuary_songs', JSON.stringify(songs));
    } catch (e) {}

    return openDB()
      .then(function (db) {
        return new Promise(function (resolve) {
          var tx = db.transaction('songs', 'readwrite');
          var store = tx.objectStore('songs');
          store.clear();
          songs.forEach(function (song) {
            store.put(song);
          });
          tx.oncomplete = function () {
            broadcastDataChange('songs');
            resolve();
          };
          tx.onerror = function () {
            broadcastDataChange('songs');
            resolve();
          };
        });
      })
      .catch(function () {
        broadcastDataChange('songs');
      });
  }

  function saveLocalSong(song) {
    return getLocalSongs().then(function (songs) {
      var updated = Object.assign({}, song, { updatedAt: Date.now() });
      var idx = -1;
      for (var i = 0; i < songs.length; i++) {
        if (songs[i].id === song.id) {
          idx = i;
          break;
        }
      }
      if (idx >= 0) {
        songs[idx] = updated;
      } else {
        songs.unshift(updated);
      }
      markPendingChange('song', updated.id);
      return saveLocalSongs(songs).then(function () {
        return updated;
      });
    });
  }

  function deleteLocalSong(songId) {
    return getLocalSongs().then(function (songs) {
      var filtered = songs.filter(function (s) {
        return s.id !== songId;
      });
      markPendingDeletion('song', songId);
      return saveLocalSongs(filtered);
    });
  }

  function getLocalSetlistsFromStorage() {
    try {
      var cached = localStorage.getItem('sanctuary_setlists');
      if (cached) {
        return stripSeedSetlistsOnce(JSON.parse(cached)).list;
      }
      localStorage.setItem('sanctuary_setlists', '[]');
      localStorage.setItem('abide_cleared_seed_setlists_v1', '1');
      return [];
    } catch (e) {
      return [];
    }
  }

  function getLocalSetlists() {
    return openDB()
      .then(function (db) {
        return new Promise(function (resolve) {
          var tx = db.transaction('setlists', 'readonly');
          var store = tx.objectStore('setlists');
          var request = store.getAll();
          request.onsuccess = function () {
            var results = Array.isArray(request.result) ? request.result : [];
            var cleaned = stripSeedSetlistsOnce(results);
            if (cleaned.changed) {
              saveLocalSetlists(cleaned.list).then(function () {
                resolve(cleaned.list);
              });
            } else {
              resolve(cleaned.list);
            }
          };
          request.onerror = function () {
            resolve(getLocalSetlistsFromStorage());
          };
        });
      })
      .catch(function () {
        return getLocalSetlistsFromStorage();
      });
  }

  function saveLocalSetlists(setlists) {
    try {
      localStorage.setItem('sanctuary_setlists', JSON.stringify(setlists));
    } catch (e) {}

    return openDB()
      .then(function (db) {
        return new Promise(function (resolve) {
          var tx = db.transaction('setlists', 'readwrite');
          var store = tx.objectStore('setlists');
          store.clear();
          setlists.forEach(function (sl) {
            store.put(sl);
          });
          tx.oncomplete = function () {
            broadcastDataChange('setlists');
            resolve();
          };
          tx.onerror = function () {
            broadcastDataChange('setlists');
            resolve();
          };
        });
      })
      .catch(function () {
        broadcastDataChange('setlists');
      });
  }

  function saveLocalSetlist(setlist) {
    return getLocalSetlists().then(function (setlists) {
      var updated = Object.assign({}, setlist, { updatedAt: Date.now() });
      var idx = -1;
      for (var i = 0; i < setlists.length; i++) {
        if (setlists[i].id === setlist.id) {
          idx = i;
          break;
        }
      }
      if (idx >= 0) {
        setlists[idx] = updated;
      } else {
        setlists.unshift(updated);
      }
      markPendingChange('setlist', updated.id);
      return saveLocalSetlists(setlists).then(function () {
        return updated;
      });
    });
  }

  function deleteLocalSetlist(setlistId) {
    return getLocalSetlists().then(function (setlists) {
      var filtered = setlists.filter(function (sl) {
        return sl.id !== setlistId;
      });
      markPendingDeletion('setlist', setlistId);
      return saveLocalSetlists(filtered);
    });
  }

  function getPresentationSettings() {
    try {
      var saved = localStorage.getItem('sanctuary_presentation_settings');
      if (saved) {
        return Object.assign({}, DEFAULT_PRESENTATION_SETTINGS, JSON.parse(saved));
      }
    } catch (e) {}
    return Object.assign({}, DEFAULT_PRESENTATION_SETTINGS);
  }

  function getBackgroundImage() {
    return openDB()
      .then(function (db) {
        return new Promise(function (resolve) {
          var tx = db.transaction('metadata', 'readonly');
          var req = tx.objectStore('metadata').get('background_image');
          req.onsuccess = function () {
            resolve(req.result && req.result.value ? req.result.value : null);
          };
          req.onerror = function () {
            resolve(null);
          };
        });
      })
      .catch(function () {
        try {
          return localStorage.getItem('sanctuary_bg_image') || null;
        } catch (e) {
          return null;
        }
      });
  }

  function saveBackgroundImage(dataUrl) {
    return openDB()
      .then(function (db) {
        return new Promise(function (resolve, reject) {
          var tx = db.transaction('metadata', 'readwrite');
          var store = tx.objectStore('metadata');
          if (dataUrl) {
            store.put({ key: 'background_image', value: dataUrl });
          } else {
            store.delete('background_image');
          }
          tx.oncomplete = function () {
            try { localStorage.removeItem('sanctuary_bg_image'); } catch (e) {}
            broadcastDataChange('settings');
            resolve(true);
          };
          tx.onerror = function () {
            reject(tx.error || new Error('IndexedDB write failed'));
          };
        });
      })
      .catch(function () {
        try {
          if (dataUrl) {
            localStorage.setItem('sanctuary_bg_image', dataUrl);
          } else {
            localStorage.removeItem('sanctuary_bg_image');
          }
          broadcastDataChange('settings');
          return true;
        } catch (e) {
          return false;
        }
      });
  }

  function savePresentationSettings(settings) {
    try {
      var lightSettings = Object.assign({}, settings);
      delete lightSettings.backgroundImage;
      localStorage.setItem('sanctuary_presentation_settings', JSON.stringify(lightSettings));
      localStorage.setItem('sanctuary_settings_updated_at', String(Date.now()));
      broadcastDataChange('settings');
    } catch (e) {}
  }

  function syncBackgroundImageWithServer(dataUrl) {
    try {
      localStorage.setItem('sanctuary_pending_bg_sync', '1');
      localStorage.setItem('sanctuary_bg_updated_at', String(Date.now()));
    } catch (e) {}
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return Promise.resolve(false);
    }
    var deviceId = getDeviceIdSync();
    var deviceName = getDeviceName();
    return fetch('/api/background-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Device-Id': deviceId,
      },
      body: JSON.stringify({
        deviceId: deviceId,
        deviceName: deviceName,
        dataUrl: dataUrl || null,
      }),
    })
      .then(function (r) {
        if (!r.ok) throw new Error('BG upload HTTP ' + r.status);
        return r.json();
      })
      .then(function (res) {
        try {
          localStorage.removeItem('sanctuary_pending_bg_sync');
          if (res && res.updatedAt) {
            localStorage.setItem('sanctuary_bg_updated_at', String(res.updatedAt));
          }
        } catch (e) {}
        return true;
      })
      .catch(function () {
        return false;
      });
  }

  function getPendingQueue() {
    try {
      var saved = localStorage.getItem('sanctuary_pending_sync');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      modifiedSongIds: [],
      deletedSongIds: [],
      modifiedSetlistIds: [],
      deletedSetlistIds: [],
    };
  }

  function savePendingQueue(queue) {
    try {
      localStorage.setItem('sanctuary_pending_sync', JSON.stringify(queue));
    } catch (e) {}
  }

  function markPendingChange(type, id) {
    var queue = getPendingQueue();
    if (type === 'song') {
      if (queue.modifiedSongIds.indexOf(id) === -1) queue.modifiedSongIds.push(id);
      queue.deletedSongIds = queue.deletedSongIds.filter(function (dId) { return dId !== id; });
    } else {
      if (queue.modifiedSetlistIds.indexOf(id) === -1) queue.modifiedSetlistIds.push(id);
      queue.deletedSetlistIds = queue.deletedSetlistIds.filter(function (dId) { return dId !== id; });
    }
    savePendingQueue(queue);
  }

  function markPendingDeletion(type, id) {
    var queue = getPendingQueue();
    if (type === 'song') {
      if (queue.deletedSongIds.indexOf(id) === -1) queue.deletedSongIds.push(id);
      queue.modifiedSongIds = queue.modifiedSongIds.filter(function (mId) { return mId !== id; });
    } else {
      if (queue.deletedSetlistIds.indexOf(id) === -1) queue.deletedSetlistIds.push(id);
      queue.modifiedSetlistIds = queue.modifiedSetlistIds.filter(function (mId) { return mId !== id; });
    }
    savePendingQueue(queue);
  }

  function hasPendingChanges() {
    var q = getPendingQueue();
    return (
      q.modifiedSongIds.length > 0 ||
      q.deletedSongIds.length > 0 ||
      q.modifiedSetlistIds.length > 0 ||
      q.deletedSetlistIds.length > 0
    );
  }

  function getLastSyncTime() {
    try {
      var val = localStorage.getItem('sanctuary_last_sync_time');
      if (!val) return null;
      var parsed = parseInt(val, 10);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function syncWithServer() {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return Promise.resolve({
        success: false,
        message: 'Currently offline. Changes will sync when reconnected.',
      });
    }

    var pushPendingBg = Promise.resolve();
    try {
      if (localStorage.getItem('sanctuary_pending_bg_sync') === '1') {
        pushPendingBg = getBackgroundImage().then(function (imgData) {
          return syncBackgroundImageWithServer(imgData);
        });
      }
    } catch (e) {}

    return pushPendingBg
      .then(function () {
        return Promise.all([getLocalSongs(), getLocalSetlists()]);
      })
      .then(function (results) {
        var queue = getPendingQueue();
        var lightSettings = Object.assign({}, getPresentationSettings());
        delete lightSettings.backgroundImage;
        var deviceId = getDeviceIdSync();
        var deviceName = getDeviceName();
        var payload = {
          deviceId: deviceId,
          deviceName: deviceName,
          lastSyncTimestamp: parseInt(localStorage.getItem('sanctuary_last_sync_time') || '0', 10),
          clientRevision: parseInt(localStorage.getItem('sanctuary_client_revision') || '0', 10),
          songs: results[0],
          setlists: results[1],
          deletedSongIds: queue.deletedSongIds,
          deletedSetlistIds: queue.deletedSetlistIds,
          presentationSettings: lightSettings,
          presentationSettingsUpdatedAt: parseInt(localStorage.getItem('sanctuary_settings_updated_at') || '0', 10),
        };

        return fetch('/api/sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Device-Id': deviceId,
          },
          body: JSON.stringify(payload),
        });
      })
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Sync HTTP error: ' + response.status);
        }
        return response.json();
      })
      .then(function (data) {
        if (!data || !data.success) {
          return { success: false, message: 'Server reported sync issue' };
        }

        savePendingQueue({
          modifiedSongIds: [],
          deletedSongIds: [],
          modifiedSetlistIds: [],
          deletedSetlistIds: [],
        });

        var ops = [];
        if (Array.isArray(data.songs)) ops.push(saveLocalSongs(data.songs));
        if (Array.isArray(data.setlists)) ops.push(saveLocalSetlists(data.setlists));

        var localSettingsTime = parseInt(localStorage.getItem('sanctuary_settings_updated_at') || '0', 10);
        if (data.presentationSettings && (Number(data.presentationSettingsUpdatedAt) || 0) > localSettingsTime) {
          try {
            localStorage.setItem('sanctuary_presentation_settings', JSON.stringify(data.presentationSettings));
            localStorage.setItem('sanctuary_settings_updated_at', String(data.presentationSettingsUpdatedAt));
          } catch (e) {}
        }

        var localBgTime = parseInt(localStorage.getItem('sanctuary_bg_updated_at') || '0', 10);
        var pendingBg = false;
        try { pendingBg = localStorage.getItem('sanctuary_pending_bg_sync') === '1'; } catch (e) {}
        var fetchedBgPromise = Promise.resolve(undefined);
        if (!pendingBg && (Number(data.backgroundImageUpdatedAt) || 0) > localBgTime) {
          var bgDeviceId = getDeviceIdSync();
          fetchedBgPromise = fetch('/api/background-image?deviceId=' + encodeURIComponent(bgDeviceId), {
            headers: { 'X-Device-Id': bgDeviceId },
          })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (bgRes) {
              if (!bgRes) return undefined;
              return saveBackgroundImage(bgRes.dataUrl || null).then(function () {
                try { localStorage.setItem('sanctuary_bg_updated_at', String(bgRes.updatedAt || Date.now())); } catch (e) {}
                return bgRes.dataUrl || null;
              });
            })
            .catch(function () { return undefined; });
        }

        return Promise.all(ops).then(function () {
          return fetchedBgPromise;
        }).then(function (syncedBg) {
          localStorage.setItem('sanctuary_last_sync_time', String(data.serverTime || Date.now()));
          localStorage.setItem('sanctuary_client_revision', String(data.serverRevision || 1));
          return {
            success: true,
            message: 'Saved in "' + getDeviceName() + '" separate device file.',
            songs: data.songs,
            setlists: data.setlists,
            presentationSettings: data.presentationSettings || null,
            syncedBackgroundImage: syncedBg,
          };
        });
      })
      .catch(function (err) {
        var msg = err && err.message ? err.message : 'Server unreachable';
        return {
          success: false,
          message: 'Offline mode active: ' + msg,
        };
      });
  }

  function fetchSavedDevices() {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return Promise.resolve([]);
    }
    return fetch('/api/devices')
      .then(function (r) { return r.ok ? r.json() : { devices: [] }; })
      .then(function (data) { return Array.isArray(data.devices) ? data.devices : []; })
      .catch(function () { return []; });
  }

  function getDeviceExportUrl(deviceId) {
    return '/api/devices/' + encodeURIComponent(deviceId || getDeviceIdSync()) + '/export';
  }

  global.SanctuaryStorage = {
    DEFAULT_PRESENTATION_SETTINGS: DEFAULT_PRESENTATION_SETTINGS,
    worshipChannel: worshipChannel,
    projectionChannel: projectionChannel,
    broadcastDataChange: broadcastDataChange,
    getDeviceIdSync: getDeviceIdSync,
    getDeviceName: getDeviceName,
    setDeviceName: setDeviceName,
    ensureDeviceIdentity: ensureDeviceIdentity,
    fetchSavedDevices: fetchSavedDevices,
    getDeviceExportUrl: getDeviceExportUrl,
    getLocalSongs: getLocalSongs,
    saveLocalSongs: saveLocalSongs,
    saveLocalSong: saveLocalSong,
    deleteLocalSong: deleteLocalSong,
    getLocalSetlists: getLocalSetlists,
    saveLocalSetlists: saveLocalSetlists,
    saveLocalSetlist: saveLocalSetlist,
    deleteLocalSetlist: deleteLocalSetlist,
    getPresentationSettings: getPresentationSettings,
    savePresentationSettings: savePresentationSettings,
    getBackgroundImage: getBackgroundImage,
    saveBackgroundImage: saveBackgroundImage,
    syncBackgroundImageWithServer: syncBackgroundImageWithServer,
    getPendingQueue: getPendingQueue,
    hasPendingChanges: hasPendingChanges,
    getLastSyncTime: getLastSyncTime,
    syncWithServer: syncWithServer,
  };
})(window);

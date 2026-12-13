/**
 * 本地持久化层（localStorage）
 * 负责管理 PRO 完整图谱解锁状态、已阅记录以及「执线缝合」启示进度
 */

window.QiannianStorage = (function () {
  var keys = window.QIANNIAN_CONFIG.appMeta.storageKeys;

  function safeGet(key, fallback) {
    try {
      var val = window.localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (err) {
      return false;
    }
  }

  function safeRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (err) {
      // ignore storage errors in restricted environments
    }
  }

  function getIdList(storageKey) {
    var raw = safeGet(storageKey, '[]');
    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function appendUniqueId(storageKey, nodeId) {
    if (!nodeId) return false;
    var list = getIdList(storageKey);
    if (list.indexOf(nodeId) === -1) {
      list.push(nodeId);
      safeSet(storageKey, JSON.stringify(list));
      return true;
    }
    return false;
  }

  function isProUnlocked() {
    return safeGet(keys.unlocked, 'false') === 'true';
  }

  function unlockPro() {
    return safeSet(keys.unlocked, 'true');
  }

  function resetProForTest() {
    safeRemove(keys.unlocked);
  }

  function getReadIds() {
    return getIdList(keys.readIds);
  }

  function markNodeRead(nodeId) {
    return appendUniqueId(keys.readIds, nodeId);
  }

  function getStitchedIds() {
    return getIdList(keys.stitchedIds);
  }

  function isNodeStitched(nodeId) {
    return getStitchedIds().indexOf(nodeId) !== -1;
  }

  function markNodeStitched(nodeId) {
    return appendUniqueId(keys.stitchedIds, nodeId);
  }

  return {
    isProUnlocked: isProUnlocked,
    unlockPro: unlockPro,
    resetProForTest: resetProForTest,
    getReadIds: getReadIds,
    markNodeRead: markNodeRead,
    getStitchedIds: getStitchedIds,
    isNodeStitched: isNodeStitched,
    markNodeStitched: markNodeStitched
  };
})();

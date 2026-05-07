(function () {
  function storageGet(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function storageSet(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function uid(prefix) {
    return (prefix || "ID") + "-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  }

  function formatMoney(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2
    }).format(Number(value) || 0);
  }

  function parseNum(value, fallback) {
    var num = Number(value);
    return Number.isFinite(num) ? num : fallback;
  }

  function debounce(fn, wait) {
    var timeout;
    return function () {
      var ctx = this;
      var args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(function () {
        fn.apply(ctx, args);
      }, wait || 200);
    };
  }

  function byKey(list, key, dir) {
    var direction = dir === "desc" ? -1 : 1;
    return list.slice().sort(function (a, b) {
      if (a[key] < b[key]) return -1 * direction;
      if (a[key] > b[key]) return 1 * direction;
      return 0;
    });
  }

  function toDateInputValue(date) {
    return (date || new Date()).toISOString().slice(0, 10);
  }

  window.JBTSUtils = {
    storageGet: storageGet,
    storageSet: storageSet,
    uid: uid,
    formatMoney: formatMoney,
    parseNum: parseNum,
    debounce: debounce,
    byKey: byKey,
    toDateInputValue: toDateInputValue
  };
})();

$(function () {
  var data = window.BusinessToolsData || {};
  var utils = window.JBTSUtils;
  var pages = data.seoPages || [];
  var STORAGE_KEY = "jbts_seo_history";
  var state = {
    current: null,
    history: utils.storageGet(STORAGE_KEY, [])
  };
  var $notice = $("#seo-notice");

  function setNotice(message, type) {
    $notice.removeClass("error ok").addClass(type || "").text(message || "");
  }

  function scoreStatus(value, passMin, passMax, warnMin, warnMax) {
    if (value >= passMin && value <= passMax) return "Pass";
    if (value >= warnMin && value <= warnMax) return "Warn";
    return "Fail";
  }

  function runAudit(url) {
    var page = pages.find(function (item) {
      return item.url === url;
    });
    if (!page) {
      return null;
    }

    var checks = [
      {
        name: "Title length",
        value: page.titleLength + " chars",
        status: scoreStatus(page.titleLength, 50, 60, 40, 68),
        recommendation: "Keep title between 50 and 60 characters."
      },
      {
        name: "Meta description length",
        value: page.metaDescriptionLength + " chars",
        status: scoreStatus(page.metaDescriptionLength, 120, 160, 100, 180),
        recommendation: "Target 120-160 characters to improve CTR in search snippets."
      },
      {
        name: "H1 count",
        value: String(page.h1Count),
        status: page.h1Count === 1 ? "Pass" : page.h1Count === 2 ? "Warn" : "Fail",
        recommendation: "Use exactly one H1 for clear content hierarchy."
      },
      {
        name: "Images with alt text",
        value: page.imagesWithAltPct + "%",
        status: page.imagesWithAltPct >= 90 ? "Pass" : page.imagesWithAltPct >= 70 ? "Warn" : "Fail",
        recommendation: "Improve alt text coverage to at least 90%."
      },
      {
        name: "Page load time",
        value: page.loadTime + "s",
        status: page.loadTime <= 2.5 ? "Pass" : page.loadTime <= 4 ? "Warn" : "Fail",
        recommendation: "Keep load time below 2.5 seconds on key landing pages."
      },
      {
        name: "Broken links",
        value: String(page.brokenLinks),
        status: page.brokenLinks === 0 ? "Pass" : page.brokenLinks <= 2 ? "Warn" : "Fail",
        recommendation: "Fix all broken links or redirect outdated URLs."
      }
    ];

    var scoreMap = { Pass: 100, Warn: 60, Fail: 20 };
    var score = Math.round(
      checks.reduce(function (sum, check) {
        return sum + scoreMap[check.status];
      }, 0) / checks.length
    );

    return {
      id: utils.uid("SEO"),
      url: url,
      timestamp: new Date().toISOString(),
      score: score,
      checks: checks
    };
  }

  function statusBadge(status) {
    return '<span class="status-badge ' + status.toLowerCase() + '">' + status + "</span>";
  }

  function renderAudit() {
    var audit = state.current;
    var statusFilter = $("#status-filter").val();
    if (!audit) {
      $("#audit-body").html(
        '<tr><td colspan="4"><div class="empty-state">Run an audit to view SEO checks.</div></td></tr>'
      );
      $("#kpi-score, #kpi-pass, #kpi-warn, #kpi-fail").text("0");
      return;
    }

    var checks = audit.checks.filter(function (check) {
      return statusFilter === "All" || check.status === statusFilter;
    });

    var rows = checks
      .map(function (check) {
        return (
          "<tr>" +
          "<td>" + check.name + "</td>" +
          "<td>" + check.value + "</td>" +
          "<td>" + statusBadge(check.status) + "</td>" +
          "<td>" + check.recommendation + "</td>" +
          "</tr>"
        );
      })
      .join("");
    $("#audit-body").html(
      rows ||
        '<tr><td colspan="4"><div class="empty-state">No checks match this status filter.</div></td></tr>'
    );

    var pass = audit.checks.filter(function (c) { return c.status === "Pass"; }).length;
    var warn = audit.checks.filter(function (c) { return c.status === "Warn"; }).length;
    var fail = audit.checks.filter(function (c) { return c.status === "Fail"; }).length;

    $("#kpi-score").text(audit.score);
    $("#kpi-pass").text(pass);
    $("#kpi-warn").text(warn);
    $("#kpi-fail").text(fail);
  }

  function saveHistory() {
    utils.storageSet(STORAGE_KEY, state.history);
  }

  function renderHistory() {
    var html = state.history
      .map(function (item) {
        return (
          '<article class="history-item">' +
          "<strong>" + item.url + "</strong>" +
          "<p>Score: " + item.score + " • " + new Date(item.timestamp).toLocaleString() + "</p>" +
          '<button class="button secondary load-snapshot" data-id="' + item.id + '" type="button">Load Snapshot</button>' +
          "</article>"
        );
      })
      .join("");

    $("#audit-history").html(
      html || '<div class="empty-state">No saved snapshots yet.</div>'
    );
  }

  $("#run-audit").on("click", function () {
    var url = $("#page-url").val().trim();
    if (!url) {
      setNotice("Enter a page URL to audit.", "error");
      return;
    }
    var audit = runAudit(url);
    if (!audit) {
      setNotice("URL not found in the sample dataset.", "error");
      return;
    }
    state.current = audit;
    renderAudit();
    setNotice("Audit completed for " + url + ".", "ok");
  });

  $("#save-audit").on("click", function () {
    if (!state.current) {
      setNotice("Run an audit before saving a snapshot.", "error");
      return;
    }
    state.history.unshift($.extend(true, {}, state.current));
    state.history = state.history.slice(0, 20);
    saveHistory();
    renderHistory();
    setNotice("Snapshot saved.", "ok");
  });

  $(document).on("click", ".load-snapshot", function () {
    var id = $(this).data("id");
    var snapshot = state.history.find(function (item) {
      return item.id === id;
    });
    if (!snapshot) return;
    state.current = $.extend(true, {}, snapshot);
    $("#page-url").val(snapshot.url);
    renderAudit();
    setNotice("Snapshot loaded.", "ok");
  });

  $("#status-filter").on("change", renderAudit);

  $("#page-url").autocomplete({
    source: pages.map(function (page) {
      return page.url;
    }),
    minLength: 0
  }).on("focus", function () {
    $(this).autocomplete("search", $(this).val());
  });

  renderAudit();
  renderHistory();
});

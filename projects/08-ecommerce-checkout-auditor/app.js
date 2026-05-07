$(function () {
  var data = window.BusinessToolsData || {};
  var utils = window.JBTSUtils;
  var STORAGE_KEY = "jbts_checkout_flags";
  var state = {
    sessions: (data.checkoutSessions || []).map(function (item) {
      return $.extend({}, item);
    }),
    flags: utils.storageGet(STORAGE_KEY, {}),
    activeSessionId: null
  };

  function saveFlags() {
    utils.storageSet(STORAGE_KEY, state.flags);
  }

  function severityLabel(sessionId) {
    var flag = state.flags[sessionId];
    return flag && flag.severity ? flag.severity : "Unflagged";
  }

  function noteText(sessionId) {
    var flag = state.flags[sessionId];
    return flag && flag.note ? flag.note : "-";
  }

  function filtered() {
    var query = ($("#search").val() || "").toLowerCase().trim();
    var device = $("#device-filter").val();
    var payment = $("#payment-filter").val();
    var step = $("#step-filter").val();
    var severity = $("#severity-filter").val();

    return state.sessions.filter(function (session) {
      var searchBlock = [session.sessionId, session.country, session.error].join(" ").toLowerCase();
      var sessionSeverity = severityLabel(session.sessionId);
      var matchQuery = searchBlock.indexOf(query) > -1;
      var matchDevice = device === "All" || session.device === device;
      var matchPayment = payment === "All" || session.payment === payment;
      var matchStep = step === "All" || session.stepReached === step;
      var matchSeverity = severity === "All" || sessionSeverity === severity;
      return matchQuery && matchDevice && matchPayment && matchStep && matchSeverity;
    });
  }

  function renderKpis(list) {
    var total = list.length;
    var completed = list.filter(function (session) {
      return session.stepReached === "Completed";
    });
    var conversion = total ? ((completed.length / total) * 100).toFixed(1) : "0.0";
    var avgCart = completed.length
      ? completed.reduce(function (sum, item) {
          return sum + item.cartValue;
        }, 0) / completed.length
      : 0;

    var errors = {};
    list.forEach(function (session) {
      if (!session.error) return;
      errors[session.error] = (errors[session.error] || 0) + 1;
    });
    var topFailure = Object.keys(errors).sort(function (a, b) {
      return errors[b] - errors[a];
    })[0] || "None";

    $("#kpi-sessions").text(total);
    $("#kpi-conversion").text(conversion + "%");
    $("#kpi-avg-cart").text(utils.formatMoney(avgCart));
    $("#kpi-top-failure").text(topFailure);
  }

  function severityPill(level) {
    return '<span class="severity ' + level.toLowerCase() + '">' + level + "</span>";
  }

  function renderTable(list) {
    var rows = list
      .map(function (session) {
        var severity = severityLabel(session.sessionId);
        var note = noteText(session.sessionId);
        return (
          "<tr>" +
          "<td>" + session.sessionId + "<br /><span class='muted'>" + session.country + "</span></td>" +
          "<td>" + session.device + "</td>" +
          "<td>" + session.payment + "</td>" +
          "<td>" + utils.formatMoney(session.cartValue) + "</td>" +
          "<td><span class='step-chip'>" + session.stepReached + "</span></td>" +
          "<td>" + (session.error || "<span class='muted'>No error</span>") + "</td>" +
          "<td>" + severityPill(severity) + "</td>" +
          "<td>" + note + "</td>" +
          '<td><button class="button secondary open-flag" data-session="' + session.sessionId + '" type="button">Flag</button></td>' +
          "</tr>"
        );
      })
      .join("");

    $("#session-body").html(
      rows ||
        '<tr><td colspan="9"><div class="empty-state">No sessions match this filter set.</div></td></tr>'
    );
  }

  function render() {
    var list = filtered();
    renderKpis(list);
    renderTable(list);
  }

  function openModal(sessionId) {
    state.activeSessionId = sessionId;
    var flag = state.flags[sessionId] || {};
    $("#modal-session-label").text("Session: " + sessionId);
    $("#modal-severity").val(flag.severity || "");
    $("#modal-note").val(flag.note || "");
    $("#flag-modal").addClass("is-open").attr("aria-hidden", "false");
  }

  function closeModal() {
    $("#flag-modal").removeClass("is-open").attr("aria-hidden", "true");
    state.activeSessionId = null;
  }

  $(document).on("click", ".open-flag", function () {
    openModal($(this).data("session"));
  });

  $("#save-flag").on("click", function () {
    if (!state.activeSessionId) return;
    var severity = $("#modal-severity").val();
    var note = $("#modal-note").val().trim();
    state.flags[state.activeSessionId] = {
      severity: severity,
      note: note
    };
    saveFlags();
    closeModal();
    render();
  });

  $("#clear-flag").on("click", function () {
    if (!state.activeSessionId) return;
    delete state.flags[state.activeSessionId];
    saveFlags();
    closeModal();
    render();
  });

  $("#close-modal").on("click", closeModal);
  $("#flag-modal").on("click", function (event) {
    if (event.target.id === "flag-modal") closeModal();
  });

  $(".toolbar").on("input change", "input, select", utils.debounce(render, 100));

  render();
});

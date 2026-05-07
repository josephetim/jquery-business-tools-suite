$(function () {
  var utils = window.JBTSUtils;
  var data = window.BusinessToolsData || {};
  var STORAGE_KEY = "jbts_tickets";
  var state = {
    activeStatus: "All",
    tickets: utils.storageGet(STORAGE_KEY, (data.tickets || []).map(function (item) {
      return $.extend({}, item);
    }))
  };
  var $notice = $("#ticket-notice");

  function setNotice(message, type) {
    $notice.removeClass("error ok").addClass(type || "").text(message || "");
  }

  function save() {
    utils.storageSet(STORAGE_KEY, state.tickets);
  }

  function refreshAssignees() {
    var values = ["All assignees"].concat(
      Array.from(
        new Set(
          state.tickets.map(function (item) {
            return item.assignee;
          })
        )
      ).sort()
    );
    $("#assignee-filter").html(
      values
        .map(function (value, index) {
          var id = index === 0 ? "All" : value;
          return '<option value="' + id + '">' + value + "</option>";
        })
        .join("")
    );
  }

  function isOverdue(ticket) {
    var today = utils.toDateInputValue(new Date());
    return ticket.status !== "Resolved" && ticket.slaDue < today;
  }

  function priorityPill(priority) {
    return '<span class="priority-pill ' + priority.toLowerCase() + '">' + priority + "</span>";
  }

  function filtered() {
    var query = ($("#search").val() || "").toLowerCase().trim();
    var priority = $("#priority-filter").val();
    var assignee = $("#assignee-filter").val();
    return state.tickets.filter(function (item) {
      var src = [item.id, item.client, item.subject].join(" ").toLowerCase();
      var matchesQuery = src.indexOf(query) > -1;
      var matchesPriority = priority === "All" || item.priority === priority;
      var matchesAssignee = assignee === "All" || item.assignee === assignee;
      var matchesStatus = state.activeStatus === "All" || item.status === state.activeStatus;
      return matchesQuery && matchesPriority && matchesAssignee && matchesStatus;
    });
  }

  function render() {
    var rows = filtered()
      .map(function (ticket) {
        return (
          '<tr class="' + (isOverdue(ticket) ? "overdue" : "") + '">' +
          "<td>" + ticket.id + "</td>" +
          "<td><strong>" + ticket.client + "</strong><br /><span class='muted'>" + ticket.subject + "</span></td>" +
          "<td>" + priorityPill(ticket.priority) + "</td>" +
          "<td>" + ticket.assignee + "</td>" +
          "<td>" + ticket.slaDue + (isOverdue(ticket) ? ' <span class="pill danger">Overdue</span>' : "") + "</td>" +
          '<td><select class="status-select" data-id="' + ticket.id + '">' +
          '<option ' + (ticket.status === "Open" ? "selected" : "") + '>Open</option>' +
          '<option ' + (ticket.status === "Pending" ? "selected" : "") + '>Pending</option>' +
          '<option ' + (ticket.status === "Resolved" ? "selected" : "") + '>Resolved</option>' +
          "</select></td>" +
          '<td><input class="note-input" data-id="' + ticket.id + '" value="' + (ticket.notes || "").replace(/"/g, "&quot;") + '" /></td>' +
          '<td><button type="button" class="button secondary save-note" data-id="' + ticket.id + '">Save Note</button></td>' +
          "</tr>"
        );
      })
      .join("");

    $("#ticket-body").html(
      rows ||
        '<tr><td colspan="8"><div class="empty-state">No tickets in this view.</div></td></tr>'
    );
  }

  $("#create-ticket").on("click", function () {
    var client = $("#ticket-client").val().trim();
    var subject = $("#ticket-subject").val().trim();
    var priority = $("#ticket-priority").val();
    var assignee = $("#ticket-assignee").val().trim();
    var slaDue = $("#ticket-sla").val();

    if (!client || !subject || !assignee || !slaDue) {
      setNotice("Client, subject, assignee, and SLA due date are required.", "error");
      return;
    }

    state.tickets.unshift({
      id: utils.uid("TK"),
      client: client,
      subject: subject,
      priority: priority,
      assignee: assignee,
      status: "Open",
      slaDue: slaDue,
      notes: ""
    });
    save();
    refreshAssignees();
    render();
    $("#ticket-client, #ticket-subject, #ticket-assignee").val("");
    setNotice("Ticket created.", "ok");
  });

  $(document).on("change", ".status-select", function () {
    var id = $(this).data("id");
    var value = $(this).val();
    var ticket = state.tickets.find(function (item) {
      return item.id === id;
    });
    if (!ticket) return;
    ticket.status = value;
    save();
    render();
    setNotice("Status for " + id + " updated to " + value + ".", "ok");
  });

  $(document).on("click", ".save-note", function () {
    var id = $(this).data("id");
    var text = $('.note-input[data-id="' + id + '"]').val().trim();
    var ticket = state.tickets.find(function (item) {
      return item.id === id;
    });
    if (!ticket) return;
    ticket.notes = text;
    save();
    setNotice("Saved notes for " + id + ".", "ok");
  });

  $(".tab-btn").on("click", function () {
    $(".tab-btn").removeClass("active");
    $(this).addClass("active");
    state.activeStatus = $(this).data("status");
    render();
  });

  $(".toolbar").on("input change", "input, select", utils.debounce(render, 110));

  $("#ticket-sla").val(utils.toDateInputValue(new Date()));
  refreshAssignees();
  render();
});

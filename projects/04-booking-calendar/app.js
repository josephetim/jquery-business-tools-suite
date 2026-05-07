$(function () {
  var utils = window.JBTSUtils;
  var data = window.BusinessToolsData || {};
  var STORAGE_KEY = "jbts_bookings";
  var state = {
    bookings: utils.storageGet(STORAGE_KEY, (data.bookings || []).map(function (item) {
      return $.extend({}, item);
    }))
  };
  var $notice = $("#booking-notice");

  function setNotice(message, type) {
    $notice.removeClass("error ok").addClass(type || "").text(message || "");
  }

  function save() {
    utils.storageSet(STORAGE_KEY, state.bookings);
  }

  function chip(status) {
    return '<span class="status-chip ' + status.toLowerCase() + '">' + status + "</span>";
  }

  function sortBookings(list) {
    return list.slice().sort(function (a, b) {
      var x = a.date + " " + a.time;
      var y = b.date + " " + b.time;
      if (x < y) return -1;
      if (x > y) return 1;
      return 0;
    });
  }

  function filtered() {
    var query = ($("#search").val() || "").toLowerCase().trim();
    var room = $("#room-filter").val();
    var status = $("#status-filter").val();
    var date = ($("#date-filter").val() || "").trim();

    return sortBookings(
      state.bookings.filter(function (item) {
        var src = [item.id, item.team].join(" ").toLowerCase();
        var matchQuery = src.indexOf(query) > -1;
        var matchRoom = room === "All" || item.room === room;
        var matchStatus = status === "All" || item.status === status;
        var matchDate = !date || item.date === date;
        return matchQuery && matchRoom && matchStatus && matchDate;
      })
    );
  }

  function render() {
    var rows = filtered()
      .map(function (item) {
        return (
          "<tr>" +
          "<td>" + item.id + "</td>" +
          "<td>" + item.room + "</td>" +
          "<td>" + item.date + "</td>" +
          "<td>" + item.time + "</td>" +
          "<td>" + item.team + "</td>" +
          "<td>" + item.attendees + "</td>" +
          "<td>" + chip(item.status) + "</td>" +
          "<td>" +
          '<button type="button" class="button secondary status-action" data-id="' + item.id + '" data-next="Confirmed">Confirm</button> ' +
          '<button type="button" class="button secondary status-action" data-id="' + item.id + '" data-next="Cancelled">Cancel</button>' +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    $("#booking-body").html(
      rows ||
        '<tr><td colspan="8"><div class="empty-state">No bookings found for these filters.</div></td></tr>'
    );
  }

  function hasConflict(room, date, time) {
    return state.bookings.some(function (item) {
      return item.room === room && item.date === date && item.time === time && item.status !== "Cancelled";
    });
  }

  $("#create-booking").on("click", function () {
    var date = ($("#booking-date").val() || "").trim();
    var time = $("#booking-time").val();
    var room = $("#booking-room").val();
    var team = $("#booking-team").val().trim();
    var attendees = utils.parseNum($("#booking-attendees").val(), 0);

    if (!date || !time || !room || !team || attendees <= 0) {
      setNotice("Provide date, time, room, team, and attendees.", "error");
      return;
    }

    if (hasConflict(room, date, time)) {
      setNotice("Conflict detected: room already booked for this slot.", "error");
      return;
    }

    state.bookings.unshift({
      id: utils.uid("BK"),
      room: room,
      date: date,
      time: time,
      team: team,
      attendees: attendees,
      status: "Pending"
    });
    save();
    render();
    $("#booking-team").val("");
    $("#booking-attendees").val("4");
    setNotice("Booking created as Pending.", "ok");
  });

  $(document).on("click", ".status-action", function () {
    var id = $(this).data("id");
    var next = $(this).data("next");
    var booking = state.bookings.find(function (item) {
      return item.id === id;
    });
    if (!booking) return;
    booking.status = next;
    save();
    render();
    setNotice("Updated " + id + " to " + next + ".", "ok");
  });

  $(".toolbar").on("input change", "input, select", utils.debounce(render, 120));

  $("#booking-date, #date-filter").datepicker({
    dateFormat: "yy-mm-dd"
  });

  render();
});

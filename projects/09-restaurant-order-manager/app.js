$(function () {
  var data = window.BusinessToolsData || {};
  var utils = window.JBTSUtils;
  var STORAGE_KEY = "jbts_restaurant_orders";
  var flow = ["New", "Preparing", "Ready", "Served"];
  var defaultOrders = [
    { id: "OR-1001", target: "Table 4", type: "Dine-in", items: ["Margherita Pizza", "Tofu Stir Fry"], priority: "Normal", status: "New", createdAt: new Date(Date.now() - 12 * 60000).toISOString() },
    { id: "OR-1002", target: "Table 12", type: "Dine-in", items: ["Chicken Caesar Wrap"], priority: "Rush", status: "Preparing", createdAt: new Date(Date.now() - 18 * 60000).toISOString() },
    { id: "OR-1003", target: "Order #TK-881", type: "Takeout", items: ["Spicy Shrimp Pasta"], priority: "VIP", status: "Ready", createdAt: new Date(Date.now() - 23 * 60000).toISOString() }
  ];
  var state = {
    orders: utils.storageGet(STORAGE_KEY, defaultOrders)
  };
  var $notice = $("#order-notice");

  function setNotice(message, type) {
    $notice.removeClass("error ok").addClass(type || "").text(message || "");
  }

  function save() {
    utils.storageSet(STORAGE_KEY, state.orders);
  }

  function elapsed(iso) {
    var minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (minutes < 60) return minutes + "m";
    var hours = Math.floor(minutes / 60);
    return hours + "h " + (minutes % 60) + "m";
  }

  function filteredOrders() {
    var query = ($("#search").val() || "").toLowerCase().trim();
    var status = $("#status-filter").val();
    var type = $("#type-filter").val();
    return state.orders.filter(function (order) {
      var searchBlock = [order.id, order.target, order.items.join(" ")].join(" ").toLowerCase();
      var matchQuery = searchBlock.indexOf(query) > -1;
      var matchStatus = status === "All" || order.status === status;
      var matchType = type === "All" || order.type === type;
      return matchQuery && matchStatus && matchType;
    });
  }

  function pill(cls, value) {
    return '<span class="' + cls + " " + value.toLowerCase() + '">' + value + "</span>";
  }

  function renderKpis() {
    function count(status) {
      return state.orders.filter(function (order) { return order.status === status; }).length;
    }
    $("#kpi-new").text(count("New"));
    $("#kpi-preparing").text(count("Preparing"));
    $("#kpi-ready").text(count("Ready"));
    $("#kpi-served").text(count("Served"));
  }

  function renderTable() {
    var rows = filteredOrders()
      .sort(function (a, b) {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      })
      .map(function (order) {
        var canAdvance = flow.indexOf(order.status) > -1 && order.status !== "Served";
        return (
          "<tr>" +
          "<td>" + order.id + "</td>" +
          "<td>" + order.target + "</td>" +
          "<td>" + order.type + "</td>" +
          "<td>" + order.items.join(", ") + "</td>" +
          "<td>" + pill("priority-pill", order.priority) + "</td>" +
          "<td>" + pill("status-pill", order.status) + "</td>" +
          "<td>" + elapsed(order.createdAt) + "</td>" +
          "<td>" +
          (canAdvance ? '<button type="button" class="button secondary advance-order" data-id="' + order.id + '">Advance</button> ' : "") +
          (order.status !== "Cancelled" ? '<button type="button" class="button secondary cancel-order" data-id="' + order.id + '">Cancel</button>' : "") +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    $("#order-body").html(
      rows ||
        '<tr><td colspan="8"><div class="empty-state">No orders match this queue filter.</div></td></tr>'
    );
    renderKpis();
  }

  function nextStatus(current) {
    var idx = flow.indexOf(current);
    if (idx === -1 || idx === flow.length - 1) return current;
    return flow[idx + 1];
  }

  $("#create-order").on("click", function () {
    var target = $("#order-target").val().trim();
    var type = $("#order-type").val();
    var priority = $("#order-priority").val();
    var items = $("#order-items")
      .val()
      .split(",")
      .map(function (item) { return item.trim(); })
      .filter(Boolean);

    if (!target || items.length === 0) {
      setNotice("Order target and at least one item are required.", "error");
      return;
    }

    state.orders.unshift({
      id: utils.uid("OR"),
      target: target,
      type: type,
      items: items,
      priority: priority,
      status: "New",
      createdAt: new Date().toISOString()
    });
    save();
    renderTable();
    $("#order-target, #order-items").val("");
    setNotice("Order created.", "ok");
  });

  $(document).on("click", ".advance-order", function () {
    var id = $(this).data("id");
    var order = state.orders.find(function (item) { return item.id === id; });
    if (!order) return;
    order.status = nextStatus(order.status);
    save();
    renderTable();
    setNotice(id + " moved to " + order.status + ".", "ok");
  });

  $(document).on("click", ".cancel-order", function () {
    var id = $(this).data("id");
    var order = state.orders.find(function (item) { return item.id === id; });
    if (!order) return;
    order.status = "Cancelled";
    save();
    renderTable();
    setNotice(id + " cancelled.", "ok");
  });

  $(".toolbar").on("input change", "input, select", utils.debounce(renderTable, 100));

  $("#menu-suggestions").html(
    (data.menuItems || [])
      .map(function (item) {
        return '<option value="' + item.name + '"></option>';
      })
      .join("")
  );

  setInterval(renderTable, 60000);
  renderTable();
});

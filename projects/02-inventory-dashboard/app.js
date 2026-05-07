$(function () {
  var utils = window.JBTSUtils;
  var data = window.BusinessToolsData || {};
  var STORAGE_KEY = "jbts_inventory_items";
  var state = {
    items: utils.storageGet(STORAGE_KEY, (data.inventoryItems || []).map(function (item) {
      return $.extend({}, item);
    }))
  };

  var $notice = $("#inventory-notice");

  function setNotice(message, type) {
    $notice.removeClass("error ok").addClass(type || "").text(message || "");
  }

  function save() {
    utils.storageSet(STORAGE_KEY, state.items);
  }

  function stockStatus(item) {
    if (item.stock <= 0) return "Out";
    if (item.stock <= item.reorderLevel) return "Low";
    return "Healthy";
  }

  function statusPill(status) {
    var cls = status.toLowerCase();
    return '<span class="status-pill ' + cls + '">' + status + "</span>";
  }

  function refreshCategories() {
    var categories = ["All categories"].concat(
      Array.from(
        new Set(
          state.items.map(function (item) {
            return item.category;
          })
        )
      ).sort()
    );
    var options = categories
      .map(function (name, index) {
        var value = index === 0 ? "All" : name;
        return '<option value="' + value + '">' + name + "</option>";
      })
      .join("");
    $("#category-filter").html(options);
  }

  function applySort(list) {
    var sortValue = $("#sort-by").val();
    var parts = sortValue.split("-");
    var key = parts[0];
    var dir = parts[1];
    return list.slice().sort(function (a, b) {
      var left;
      var right;
      if (key === "name") {
        left = a.name.toLowerCase();
        right = b.name.toLowerCase();
        if (left < right) return dir === "desc" ? 1 : -1;
        if (left > right) return dir === "desc" ? -1 : 1;
        return 0;
      } else if (key === "stock") {
        left = a.stock;
        right = b.stock;
      } else {
        left = a.unitCost;
        right = b.unitCost;
      }
      return dir === "desc" ? right - left : left - right;
    });
  }

  function filteredItems() {
    var query = ($("#search").val() || "").trim().toLowerCase();
    var category = $("#category-filter").val();
    var statusFilter = $("#status-filter").val();

    return applySort(
      state.items.filter(function (item) {
        var matchesQuery = [item.sku, item.name].join(" ").toLowerCase().indexOf(query) > -1;
        var status = stockStatus(item);
        var matchesCategory = category === "All" || item.category === category;
        var matchesStatus = statusFilter === "All" || status === statusFilter;
        return matchesQuery && matchesCategory && matchesStatus;
      })
    );
  }

  function renderKpis() {
    var low = state.items.filter(function (item) {
      return stockStatus(item) === "Low";
    }).length;
    var out = state.items.filter(function (item) {
      return stockStatus(item) === "Out";
    }).length;
    var value = state.items.reduce(function (sum, item) {
      return sum + item.stock * item.unitCost;
    }, 0);

    $("#kpi-total-skus").text(state.items.length);
    $("#kpi-low-stock").text(low);
    $("#kpi-out-stock").text(out);
    $("#kpi-value").text(utils.formatMoney(value));
  }

  function renderTable() {
    var rows = filteredItems()
      .map(function (item) {
        var status = stockStatus(item);
        return (
          "<tr>" +
          "<td>" + item.sku + "</td>" +
          "<td><strong>" + item.name + "</strong><br /><span class='muted'>" + utils.formatMoney(item.unitCost) + " unit cost</span></td>" +
          "<td>" + item.category + "</td>" +
          "<td>" + item.supplier + "</td>" +
          "<td>" + item.stock + "</td>" +
          "<td>" + item.reorderLevel + "</td>" +
          "<td>" + statusPill(status) + "</td>" +
          '<td class="adjust-cell"><div class="inline">' +
          '<input type="number" min="1" value="1" class="adjust-qty" data-sku="' + item.sku + '" />' +
          '<button type="button" class="button secondary adjust" data-sku="' + item.sku + '" data-dir="-1">Use</button>' +
          '<button type="button" class="button secondary adjust" data-sku="' + item.sku + '" data-dir="1">Restock</button>' +
          "</div></td>" +
          "</tr>"
        );
      })
      .join("");

    $("#inventory-body").html(
      rows ||
        '<tr><td colspan="8"><div class="empty-state">No products match these filters.</div></td></tr>'
    );
    renderKpis();
  }

  function findItem(sku) {
    return state.items.find(function (item) {
      return item.sku === sku;
    });
  }

  $(document).on("click", ".adjust", function () {
    var sku = $(this).data("sku");
    var dir = utils.parseNum($(this).data("dir"), 1);
    var qty = utils.parseNum($('.adjust-qty[data-sku="' + sku + '"]').val(), 0);
    var item = findItem(sku);

    if (!item || qty <= 0) {
      setNotice("Adjustment quantity must be greater than 0.", "error");
      return;
    }

    var next = item.stock + qty * dir;
    item.stock = Math.max(next, 0);
    save();
    renderTable();
    setNotice("Updated " + sku + " stock to " + item.stock + ".", "ok");
  });

  $("#add-sku-btn").on("click", function () {
    var sku = $("#sku").val().trim().toUpperCase();
    var name = $("#name").val().trim();
    var category = $("#category").val().trim();
    var supplier = $("#supplier").val().trim();
    var stock = utils.parseNum($("#stock").val(), -1);
    var reorder = utils.parseNum($("#reorder").val(), -1);
    var cost = utils.parseNum($("#cost").val(), -1);

    if (!sku || !name || !category || !supplier || stock < 0 || reorder < 0 || cost < 0) {
      setNotice("Fill all product fields with valid numeric values.", "error");
      return;
    }

    if (findItem(sku)) {
      setNotice("SKU already exists. Use a unique identifier.", "error");
      return;
    }

    state.items.unshift({
      sku: sku,
      name: name,
      category: category,
      supplier: supplier,
      stock: stock,
      reorderLevel: reorder,
      unitCost: cost
    });
    save();
    refreshCategories();
    renderTable();
    $("#add-sku-form")[0].reset();
    setNotice("SKU " + sku + " added.", "ok");
  });

  $(".toolbar").on("input change", "input, select", utils.debounce(renderTable, 100));

  refreshCategories();
  renderTable();
});

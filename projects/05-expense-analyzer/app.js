$(function () {
  var utils = window.JBTSUtils;
  var data = window.BusinessToolsData || {};
  var STORAGE_KEY = "jbts_expenses";
  var state = {
    expenses: utils.storageGet(STORAGE_KEY, (data.expenses || []).map(function (item) {
      return $.extend({}, item);
    }))
  };
  var $notice = $("#expense-notice");

  function setNotice(message, type) {
    $notice.removeClass("error ok").addClass(type || "").text(message || "");
  }

  function save() {
    utils.storageSet(STORAGE_KEY, state.expenses);
  }

  function refreshFilterOptions() {
    function toOptions(label, values, id) {
      var html = ['<option value="All">' + label + "</option>"]
        .concat(
          values.map(function (value) {
            return '<option value="' + value + '">' + value + "</option>";
          })
        )
        .join("");
      $(id).html(html);
    }

    var departments = Array.from(new Set(state.expenses.map(function (item) { return item.department; }))).sort();
    var categories = Array.from(new Set(state.expenses.map(function (item) { return item.category; }))).sort();
    toOptions("All departments", departments, "#department-filter");
    toOptions("All categories", categories, "#category-filter");
  }

  function filtered() {
    var query = ($("#search").val() || "").toLowerCase().trim();
    var month = $("#month-filter").val();
    var dept = $("#department-filter").val();
    var category = $("#category-filter").val();
    var sort = $("#sort-by").val();

    var list = state.expenses.filter(function (item) {
      var source = [item.id, item.vendor].join(" ").toLowerCase();
      var matchesQuery = source.indexOf(query) > -1;
      var matchesMonth = !month || item.date.slice(0, 7) === month;
      var matchesDept = dept === "All" || item.department === dept;
      var matchesCategory = category === "All" || item.category === category;
      return matchesQuery && matchesMonth && matchesDept && matchesCategory;
    });

    return list.sort(function (a, b) {
      if (sort === "date-asc") return a.date.localeCompare(b.date);
      if (sort === "date-desc") return b.date.localeCompare(a.date);
      if (sort === "amount-asc") return a.amount - b.amount;
      return b.amount - a.amount;
    });
  }

  function renderBars(list) {
    var categoryTotals = {};
    list.forEach(function (item) {
      categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.amount;
    });

    var entries = Object.entries(categoryTotals).sort(function (a, b) {
      return b[1] - a[1];
    });
    var max = entries.length ? entries[0][1] : 1;

    var html = entries
      .map(function (entry) {
        var width = Math.round((entry[1] / max) * 100);
        return (
          '<div class="bar-row">' +
          "<strong>" + entry[0] + " " + utils.formatMoney(entry[1]) + "</strong>" +
          '<div class="bar-track"><div class="bar-fill" style="width:' + width + '%"></div></div>' +
          "</div>"
        );
      })
      .join("");

    $("#category-bars").html(
      html || '<div class="empty-state">No expense data available for this filter set.</div>'
    );
  }

  function renderKpis(list) {
    var total = list.reduce(function (sum, item) { return sum + item.amount; }, 0);
    var reimbursable = list
      .filter(function (item) { return item.reimbursable; })
      .reduce(function (sum, item) { return sum + item.amount; }, 0);
    var pending = list
      .filter(function (item) { return item.status === "Pending"; })
      .reduce(function (sum, item) { return sum + item.amount; }, 0);

    var categoryTotals = {};
    list.forEach(function (item) {
      categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.amount;
    });
    var topCategory = Object.keys(categoryTotals).sort(function (a, b) {
      return categoryTotals[b] - categoryTotals[a];
    })[0] || "-";

    $("#kpi-total").text(utils.formatMoney(total));
    $("#kpi-reimbursable").text(utils.formatMoney(reimbursable));
    $("#kpi-pending").text(utils.formatMoney(pending));
    $("#kpi-top-category").text(topCategory);
  }

  function statusPill(status) {
    return '<span class="status-pill ' + status.toLowerCase() + '">' + status + "</span>";
  }

  function renderTable(list) {
    var rows = list
      .map(function (item) {
        return (
          "<tr>" +
          "<td>" + item.id + "</td>" +
          "<td>" + item.date + "</td>" +
          "<td>" + item.department + "</td>" +
          "<td>" + item.category + "</td>" +
          "<td>" + item.vendor + (item.reimbursable ? ' <span class="pill">Reimb.</span>' : "") + "</td>" +
          "<td>" + utils.formatMoney(item.amount) + "</td>" +
          "<td>" + statusPill(item.status) + "</td>" +
          '<td><button type="button" class="button secondary toggle-status" data-id="' + item.id + '">Toggle Status</button></td>' +
          "</tr>"
        );
      })
      .join("");

    $("#expense-body").html(
      rows ||
        '<tr><td colspan="8"><div class="empty-state">No expenses match these filters.</div></td></tr>'
    );
  }

  function render() {
    var list = filtered();
    renderTable(list);
    renderBars(list);
    renderKpis(list);
  }

  $("#add-expense").on("click", function () {
    var date = $("#expense-date").val();
    var department = $("#expense-department").val().trim();
    var category = $("#expense-category").val().trim();
    var vendor = $("#expense-vendor").val().trim();
    var amount = utils.parseNum($("#expense-amount").val(), 0);
    var status = $("#expense-status").val();
    var reimbursable = $("#expense-reimbursable").is(":checked");

    if (!date || !department || !category || !vendor || amount <= 0) {
      setNotice("Enter date, department, category, vendor, and amount > 0.", "error");
      return;
    }

    state.expenses.unshift({
      id: utils.uid("EX"),
      date: date,
      department: department,
      category: category,
      vendor: vendor,
      amount: amount,
      reimbursable: reimbursable,
      status: status
    });
    save();
    refreshFilterOptions();
    render();
    $("#expense-department, #expense-category, #expense-vendor, #expense-amount").val("");
    $("#expense-reimbursable").prop("checked", false);
    setNotice("Expense added.", "ok");
  });

  $(document).on("click", ".toggle-status", function () {
    var id = $(this).data("id");
    var expense = state.expenses.find(function (item) {
      return item.id === id;
    });
    if (!expense) return;
    expense.status = expense.status === "Pending" ? "Approved" : "Pending";
    save();
    render();
    setNotice("Updated " + id + " to " + expense.status + ".", "ok");
  });

  $(".toolbar").on("input change", "input, select", utils.debounce(render, 100));

  $("#expense-date").val(utils.toDateInputValue(new Date()));
  refreshFilterOptions();
  render();
});

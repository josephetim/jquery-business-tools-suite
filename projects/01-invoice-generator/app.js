$(function () {
  var data = window.BusinessToolsData || {};
  var utils = window.JBTSUtils;
  var STORAGE_DRAFT = "jbts_invoice_draft";
  var STORAGE_HISTORY = "jbts_invoice_history";
  var state = {
    items: [],
    invoices: utils.storageGet(STORAGE_HISTORY, [])
  };

  var $notice = $("#invoice-notice");

  function setNotice(message, type) {
    $notice.removeClass("error ok").addClass(type || "").text(message || "");
  }

  function findClientName(clientId) {
    var client = (data.clients || []).find(function (item) {
      return item.id === clientId;
    });
    return client ? client.name : "Unknown client";
  }

  function totals() {
    var subtotal = state.items.reduce(function (sum, item) {
      return sum + item.qty * item.rate;
    }, 0);
    var taxRate = utils.parseNum($("#tax-rate").val(), 0);
    var discount = utils.parseNum($("#discount").val(), 0);
    var taxValue = subtotal * (taxRate / 100);
    var grand = Math.max(subtotal + taxValue - discount, 0);
    return { subtotal: subtotal, taxValue: taxValue, discount: discount, grand: grand };
  }

  function renderTotals() {
    var result = totals();
    $("#subtotal").text(utils.formatMoney(result.subtotal));
    $("#tax-total").text(utils.formatMoney(result.taxValue));
    $("#discount-total").text("-" + utils.formatMoney(result.discount));
    $("#grand-total").text(utils.formatMoney(result.grand));
  }

  function renderItems() {
    var html = state.items
      .map(function (item) {
        return (
          "<tr>" +
          "<td>" + item.description + "</td>" +
          "<td>" + item.qty + "</td>" +
          "<td>" + utils.formatMoney(item.rate) + "</td>" +
          "<td>" + utils.formatMoney(item.qty * item.rate) + "</td>" +
          '<td><button type="button" class="button secondary remove-item" data-id="' + item.id + '">Remove</button></td>' +
          "</tr>"
        );
      })
      .join("");

    $("#line-items-body").html(
      html ||
        '<tr><td colspan="5"><div class="empty-state">No line items yet. Add labor, products, or services.</div></td></tr>'
    );
    renderTotals();
  }

  function renderHistory() {
    var query = ($("#history-search").val() || "").toLowerCase().trim();
    var html = state.invoices
      .filter(function (invoice) {
        var src = [invoice.id, invoice.clientName].join(" ").toLowerCase();
        return src.indexOf(query) > -1;
      })
      .map(function (invoice) {
        return (
          "<tr>" +
          "<td>" + invoice.id + "</td>" +
          "<td>" + invoice.clientName + "</td>" +
          "<td>" + utils.formatMoney(invoice.total) + "</td>" +
          '<td><button type="button" class="button ghost load-invoice" data-id="' + invoice.id + '">Load</button></td>' +
          "</tr>"
        );
      })
      .join("");

    $("#history-body").html(
      html ||
        '<tr><td colspan="4"><div class="empty-state">No saved invoices match the current search.</div></td></tr>'
    );
  }

  function saveDraft() {
    var draft = {
      clientId: $("#client-id").val(),
      issueDate: $("#issue-date").val(),
      dueDate: $("#due-date").val(),
      taxRate: $("#tax-rate").val(),
      discount: $("#discount").val(),
      notes: $("#notes").val(),
      items: state.items
    };
    utils.storageSet(STORAGE_DRAFT, draft);
  }

  function loadDraft() {
    var draft = utils.storageGet(STORAGE_DRAFT, null);
    var defaultDate = utils.toDateInputValue(new Date());
    var due = new Date();
    due.setDate(due.getDate() + 14);

    if (!draft) {
      $("#issue-date").val(defaultDate);
      $("#due-date").val(utils.toDateInputValue(due));
      $("#tax-rate").val("8.5");
      $("#discount").val("0");
      return;
    }

    $("#client-id").val(draft.clientId || "");
    $("#issue-date").val(draft.issueDate || defaultDate);
    $("#due-date").val(draft.dueDate || utils.toDateInputValue(due));
    $("#tax-rate").val(draft.taxRate || "0");
    $("#discount").val(draft.discount || "0");
    $("#notes").val(draft.notes || "");
    state.items = Array.isArray(draft.items) ? draft.items : [];
  }

  function loadClients() {
    var options = ['<option value="">Select a client</option>']
      .concat(
        (data.clients || []).map(function (client) {
          return '<option value="' + client.id + '">' + client.name + "</option>";
        })
      )
      .join("");
    $("#client-id").html(options);
  }

  $("#add-line-item").on("click", function () {
    var description = $("#item-desc").val().trim();
    var qty = utils.parseNum($("#item-qty").val(), 0);
    var rate = utils.parseNum($("#item-rate").val(), 0);

    if (!description || qty <= 0 || rate <= 0) {
      setNotice("Line item requires description, quantity > 0, and rate > 0.", "error");
      return;
    }

    state.items.push({
      id: utils.uid("LI"),
      description: description,
      qty: qty,
      rate: rate
    });

    $("#item-desc").val("");
    $("#item-qty").val("1");
    $("#item-rate").val("");
    setNotice("Line item added.", "ok");
    renderItems();
    saveDraft();
  });

  $(document).on("click", ".remove-item", function () {
    var id = $(this).data("id");
    state.items = state.items.filter(function (item) {
      return item.id !== id;
    });
    renderItems();
    saveDraft();
  });

  $("#save-invoice").on("click", function () {
    var clientId = $("#client-id").val();
    if (!clientId || state.items.length === 0) {
      setNotice("Select a client and add at least one line item before saving.", "error");
      return;
    }

    var summary = totals();
    var invoice = {
      id: utils.uid("INV"),
      clientId: clientId,
      clientName: findClientName(clientId),
      issueDate: $("#issue-date").val(),
      dueDate: $("#due-date").val(),
      taxRate: $("#tax-rate").val(),
      discount: $("#discount").val(),
      notes: $("#notes").val().trim(),
      items: state.items.slice(),
      total: summary.grand
    };

    state.invoices.unshift(invoice);
    utils.storageSet(STORAGE_HISTORY, state.invoices);
    setNotice("Invoice " + invoice.id + " saved.", "ok");
    renderHistory();
  });

  $("#clear-draft").on("click", function () {
    state.items = [];
    localStorage.removeItem(STORAGE_DRAFT);
    $("#invoice-form").find("input, textarea, select").not("#item-qty").val("");
    $("#item-qty").val("1");
    loadDraft();
    renderItems();
    setNotice("Draft reset.", "ok");
  });

  $("#history-search").on("input", utils.debounce(renderHistory, 120));

  $(document).on("click", ".load-invoice", function () {
    var id = $(this).data("id");
    var invoice = state.invoices.find(function (item) {
      return item.id === id;
    });
    if (!invoice) {
      return;
    }
    $("#client-id").val(invoice.clientId);
    $("#issue-date").val(invoice.issueDate);
    $("#due-date").val(invoice.dueDate);
    $("#tax-rate").val(invoice.taxRate || "0");
    $("#discount").val(invoice.discount || "0");
    $("#notes").val(invoice.notes || "");
    state.items = invoice.items.slice();
    renderItems();
    saveDraft();
    setNotice("Loaded invoice " + invoice.id + " into current draft.", "ok");
  });

  $("#invoice-form").on("input change", "input, select, textarea", function () {
    renderTotals();
    saveDraft();
  });

  loadClients();
  loadDraft();
  renderItems();
  renderHistory();
});

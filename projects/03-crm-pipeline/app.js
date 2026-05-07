$(function () {
  var utils = window.JBTSUtils;
  var data = window.BusinessToolsData || {};
  var STORAGE_KEY = "jbts_crm_deals";
  var stages = ["Lead", "Qualified", "Proposal", "Won", "Lost"];
  var state = {
    deals: utils.storageGet(STORAGE_KEY, (data.crmDeals || []).map(function (deal) {
      return $.extend({}, deal);
    }))
  };

  var $notice = $("#crm-notice");

  function setNotice(message, type) {
    $notice.removeClass("error ok").addClass(type || "").text(message || "");
  }

  function save() {
    utils.storageSet(STORAGE_KEY, state.deals);
  }

  function refreshOwners() {
    var owners = ["All owners"].concat(
      Array.from(
        new Set(
          state.deals.map(function (deal) {
            return deal.owner;
          })
        )
      ).sort()
    );
    $("#owner-filter").html(
      owners
        .map(function (owner, index) {
          var value = index === 0 ? "All" : owner;
          return '<option value="' + value + '">' + owner + "</option>";
        })
        .join("")
    );
  }

  function filteredDeals() {
    var query = ($("#search").val() || "").trim().toLowerCase();
    var owner = $("#owner-filter").val();
    return state.deals.filter(function (deal) {
      var searchBlock = [deal.name, deal.company, deal.id].join(" ").toLowerCase();
      var matchesSearch = searchBlock.indexOf(query) > -1;
      var matchesOwner = owner === "All" || deal.owner === owner;
      return matchesSearch && matchesOwner;
    });
  }

  function renderKpis() {
    var openValue = state.deals
      .filter(function (deal) {
        return ["Lead", "Qualified", "Proposal"].indexOf(deal.stage) > -1;
      })
      .reduce(function (sum, deal) {
        return sum + deal.value;
      }, 0);
    var wonValue = state.deals
      .filter(function (deal) {
        return deal.stage === "Won";
      })
      .reduce(function (sum, deal) {
        return sum + deal.value;
      }, 0);
    $("#kpi-total").text(state.deals.length);
    $("#kpi-open-value").text(utils.formatMoney(openValue));
    $("#kpi-won-value").text(utils.formatMoney(wonValue));
  }

  function initSortable() {
    if ($(".deal-list").hasClass("ui-sortable")) {
      $(".deal-list").sortable("destroy");
    }
    $(".deal-list")
      .sortable({
        connectWith: ".deal-list",
        placeholder: "deal-placeholder",
        stop: function (_event, ui) {
          var dealId = ui.item.data("id");
          var stage = ui.item.closest(".deal-column").data("stage");
          var deal = state.deals.find(function (item) {
            return item.id === dealId;
          });
          if (!deal) return;
          deal.stage = stage;
          deal.lastTouch = utils.toDateInputValue(new Date());
          save();
          renderKpis();
          toggleEmptyStates();
          setNotice("Moved " + deal.id + " to " + stage + ".", "ok");
        }
      })
      .disableSelection();
  }

  function toggleEmptyStates() {
    $(".deal-column").each(function () {
      var hasCards = $(this).find(".deal-card").length > 0;
      $(this).find(".column-empty").toggle(!hasCards);
    });
  }

  function renderBoard() {
    var deals = filteredDeals();
    stages.forEach(function (stage) {
      var markup = deals
        .filter(function (deal) {
          return deal.stage === stage;
        })
        .map(function (deal) {
          return (
            '<li class="deal-card" data-id="' + deal.id + '">' +
            "<strong>" + deal.name + "</strong>" +
            '<p class="muted">' + deal.company + "</p>" +
            "<p>" + utils.formatMoney(deal.value) + " • " + deal.owner + "</p>" +
            '<p class="muted">Last touch: ' + deal.lastTouch + "</p>" +
            "</li>"
          );
        })
        .join("");
      $('.deal-list[data-stage="' + stage + '"]').html(markup);
    });

    initSortable();
    toggleEmptyStates();
    renderKpis();
  }

  $("#add-deal").on("click", function () {
    var name = $("#deal-name").val().trim();
    var company = $("#deal-company").val().trim();
    var owner = $("#deal-owner").val().trim();
    var value = utils.parseNum($("#deal-value").val(), 0);
    var stage = $("#deal-stage").val();

    if (!name || !company || !owner || value <= 0) {
      setNotice("Enter name, company, owner, and value > 0.", "error");
      return;
    }

    state.deals.unshift({
      id: utils.uid("DL"),
      name: name,
      company: company,
      owner: owner,
      value: value,
      stage: stage,
      lastTouch: utils.toDateInputValue(new Date())
    });
    save();
    refreshOwners();
    renderBoard();
    $("#deal-name, #deal-company, #deal-owner, #deal-value").val("");
    setNotice("Deal added to " + stage + ".", "ok");
  });

  $(".toolbar").on("input change", "input, select", utils.debounce(renderBoard, 120));

  refreshOwners();
  renderBoard();
});

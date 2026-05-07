$(function () {
  var data = window.BusinessToolsData || {};
  var projects = data.projects || [];
  var $grid = $("#project-grid");
  var $search = $("#project-search");
  var $empty = $("#dashboard-empty");

  if (!$grid.length) {
    return;
  }

  var projectMeta = {
    "01-invoice-generator": { icon: "💳", category: "Finance Ops" },
    "02-inventory-dashboard": { icon: "📦", category: "Warehouse Ops" },
    "03-crm-pipeline": { icon: "🧭", category: "Revenue" },
    "04-booking-calendar": { icon: "🗓️", category: "Admin Ops" },
    "05-expense-analyzer": { icon: "📊", category: "FP&A" },
    "06-support-ticket-board": { icon: "🎧", category: "Customer Support" },
    "07-course-page-builder": { icon: "🧱", category: "Content Systems" },
    "08-ecommerce-checkout-auditor": { icon: "🛒", category: "Growth Analytics" },
    "09-restaurant-order-manager": { icon: "🍽️", category: "Service Operations" },
    "10-website-seo-audit-panel": { icon: "🔎", category: "Marketing Intelligence" }
  };

  function makeCard(project, index) {
    var meta = projectMeta[project.id] || { icon: "✦", category: "Business Tool" };
    var tags = project.features
      .map(function (tag) {
        return '<span class="tag">' + tag + "</span>";
      })
      .join("");

    return (
      '<article class="card project-card">' +
      '<div class="project-meta">' +
      '<span class="project-number">TOOL ' + String(index + 1).padStart(2, "0") + "</span>" +
      '<span class="project-icon" aria-hidden="true">' + meta.icon + "</span>" +
      "</div>" +
      '<p class="project-category">' + meta.category + "</p>" +
      "<h3>" + project.name + "</h3>" +
      '<p class="muted">' + project.problem + "</p>" +
      '<div class="feature-tags">' + tags + "</div>" +
      '<a class="button" href="projects/' + project.id + '/index.html">Open Tool</a>' +
      "</article>"
    );
  }

  function render(query) {
    var text = (query || "").toLowerCase().trim();
    var filtered = projects.filter(function (project) {
      var meta = projectMeta[project.id] || {};
      var source = [
        project.name,
        project.problem,
        project.features.join(" "),
        meta.category || ""
      ]
        .join(" ")
        .toLowerCase();
      return source.indexOf(text) > -1;
    });

    $grid.html(
      filtered
        .map(function (project) {
          return makeCard(project, projects.indexOf(project));
        })
        .join("")
    );
    $empty.toggleClass("hidden", filtered.length > 0);
  }

  $search.on(
    "input",
    JBTSUtils.debounce(function () {
      render($(this).val());
    }, 130)
  );

  render("");
});

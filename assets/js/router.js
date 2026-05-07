$(function () {
  var data = window.BusinessToolsData || {};
  var projects = data.projects || [];
  var $grid = $("#project-grid");
  var $search = $("#project-search");
  var $empty = $("#dashboard-empty");

  if (!$grid.length) {
    return;
  }

  function makeCard(project) {
    var tags = project.features
      .map(function (tag) {
        return '<span class="tag">' + tag + "</span>";
      })
      .join("");

    return (
      '<article class="card project-card">' +
      "<h3>" + project.name + "</h3>" +
      '<p class="muted">' + project.problem + "</p>" +
      '<div class="feature-tags">' + tags + "</div>" +
      '<a class="button" href="projects/' + project.id + '/index.html">Open Project</a>' +
      "</article>"
    );
  }

  function render(query) {
    var text = (query || "").toLowerCase().trim();
    var filtered = projects.filter(function (project) {
      var source = [project.name, project.problem, project.features.join(" ")]
        .join(" ")
        .toLowerCase();
      return source.indexOf(text) > -1;
    });

    $grid.html(filtered.map(makeCard).join(""));
    $empty.toggleClass("hidden", filtered.length > 0);
  }

  $search.on("input", JBTSUtils.debounce(function () {
    render($(this).val());
  }, 140));

  render("");
});

$(function () {
  var utils = window.JBTSUtils;
  var data = window.BusinessToolsData || {};
  var STORAGE_KEY = "jbts_course_builder";
  var templates = data.courseTemplates || [];
  var state = utils.storageGet(STORAGE_KEY, {
    title: "",
    subtitle: "",
    cta: "Enroll Now",
    hero: "",
    outcomes: [],
    modules: []
  });
  var $notice = $("#builder-notice");

  function setNotice(message, type) {
    $notice.removeClass("error ok").addClass(type || "").text(message || "");
  }

  function save() {
    utils.storageSet(STORAGE_KEY, state);
  }

  function loadTemplate(index) {
    var tpl = templates[index];
    if (!tpl) return;
    state.title = tpl.title;
    state.subtitle = tpl.subtitle;
    state.cta = "Enroll Now";
    state.hero = "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=60";
    state.outcomes = tpl.outcomes.slice();
    state.modules = tpl.modules.map(function (m) {
      return $.extend({}, m);
    });
    hydrateInputs();
    render();
    save();
    setNotice("Template loaded.", "ok");
  }

  function hydrateInputs() {
    $("#course-title").val(state.title);
    $("#course-subtitle").val(state.subtitle);
    $("#course-cta").val(state.cta);
    $("#course-hero").val(state.hero);
  }

  function renderOutcomeList() {
    var html = state.outcomes
      .map(function (item, index) {
        return (
          '<li data-index="' + index + '">' +
          "<span>" + item + "</span>" +
          '<button type="button" class="button secondary remove-outcome" data-index="' + index + '">Remove</button>' +
          "</li>"
        );
      })
      .join("");
    $("#outcome-list").html(
      html || '<li><div class="empty-state">No outcomes yet. Add at least one learning result.</div></li>'
    );
  }

  function renderModuleList() {
    var html = state.modules
      .map(function (item, index) {
        return (
          '<li data-index="' + index + '">' +
          "<span><strong>" + item.title + "</strong> <span class='muted'>(" + item.duration + ")</span></span>" +
          '<button type="button" class="button secondary remove-module" data-index="' + index + '">Remove</button>' +
          "</li>"
        );
      })
      .join("");
    $("#module-list").html(
      html || '<li><div class="empty-state">No modules yet. Define a curriculum sequence.</div></li>'
    );
  }

  function previewMarkup() {
    var heroUrl = state.hero || "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=60";
    var outcomes = state.outcomes.length
      ? "<ul>" + state.outcomes.map(function (o) { return "<li>" + o + "</li>"; }).join("") + "</ul>"
      : '<div class="empty-state">No outcomes added.</div>';
    var modules = state.modules.length
      ? "<ol>" + state.modules.map(function (m) { return "<li><strong>" + m.title + "</strong> - " + m.duration + "</li>"; }).join("") + "</ol>"
      : '<div class="empty-state">No modules added.</div>';

    return (
      '<div class="preview-hero" style="background-image: linear-gradient(120deg, rgba(0, 0, 0, 0.6), rgba(4, 120, 87, 0.45)), url(' + heroUrl + ')">' +
      "<h3>" + (state.title || "Course Title") + "</h3>" +
      "<p>" + (state.subtitle || "Course subtitle") + "</p>" +
      "</div>" +
      '<div class="preview-body">' +
      "<h4>What You Will Learn</h4>" +
      outcomes +
      "<h4>Program Modules</h4>" +
      modules +
      '<button type="button" class="button">' + (state.cta || "Enroll Now") + "</button>" +
      "</div>"
    );
  }

  function render() {
    renderOutcomeList();
    renderModuleList();
    $("#course-preview").html(previewMarkup());
    initSortables();
  }

  function initSortables() {
    ["#outcome-list", "#module-list"].forEach(function (selector) {
      if ($(selector).hasClass("ui-sortable")) {
        $(selector).sortable("destroy");
      }
      $(selector).sortable({
        items: "> li[data-index]",
        stop: function () {
          var values = [];
          $(selector).children("li[data-index]").each(function () {
            values.push(Number($(this).attr("data-index")));
          });
          if (selector === "#outcome-list") {
            state.outcomes = values.map(function (idx) { return state.outcomes[idx]; });
          } else {
            state.modules = values.map(function (idx) { return state.modules[idx]; });
          }
          render();
          save();
        }
      });
    });
  }

  function syncStateFromInputs() {
    state.title = $("#course-title").val().trim();
    state.subtitle = $("#course-subtitle").val().trim();
    state.cta = $("#course-cta").val().trim();
    state.hero = $("#course-hero").val().trim();
  }

  function escaped(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function exportHtml() {
    if (!state.title || state.modules.length === 0) {
      setNotice("Course title and at least one module are required before export.", "error");
      return;
    }

    var html =
      '<section class="course-hero" style="background-image:url(' + escaped(state.hero || "") + ')">' +
      "<h1>" + escaped(state.title) + "</h1>" +
      "<p>" + escaped(state.subtitle || "") + "</p>" +
      "</section>\n" +
      "<section>\n<h2>Learning Outcomes</h2>\n<ul>\n" +
      state.outcomes.map(function (outcome) { return "  <li>" + escaped(outcome) + "</li>"; }).join("\n") +
      "\n</ul>\n</section>\n" +
      "<section>\n<h2>Modules</h2>\n<ol>\n" +
      state.modules.map(function (mod) { return "  <li><strong>" + escaped(mod.title) + "</strong> (" + escaped(mod.duration) + ")</li>"; }).join("\n") +
      "\n</ol>\n<button>" + escaped(state.cta || "Enroll Now") + "</button>\n</section>";

    $("#export-html").val(html);
    setNotice("Exported HTML generated.", "ok");
  }

  $("#template-select").on("change", function () {
    var index = Number($(this).val());
    if (Number.isFinite(index)) {
      loadTemplate(index);
    }
  });

  $("#add-outcome").on("click", function () {
    var value = $("#outcome-input").val().trim();
    if (!value) {
      setNotice("Outcome text is required.", "error");
      return;
    }
    state.outcomes.push(value);
    $("#outcome-input").val("");
    render();
    save();
  });

  $("#add-module").on("click", function () {
    var title = $("#module-title").val().trim();
    var duration = $("#module-duration").val().trim();
    if (!title || !duration) {
      setNotice("Module title and duration are required.", "error");
      return;
    }
    state.modules.push({ title: title, duration: duration });
    $("#module-title, #module-duration").val("");
    render();
    save();
  });

  $(document).on("click", ".remove-outcome", function () {
    var index = Number($(this).data("index"));
    state.outcomes.splice(index, 1);
    render();
    save();
  });

  $(document).on("click", ".remove-module", function () {
    var index = Number($(this).data("index"));
    state.modules.splice(index, 1);
    render();
    save();
  });

  $("#save-draft").on("click", function () {
    syncStateFromInputs();
    if (!state.title) {
      setNotice("Course title is required to save a valid draft.", "error");
      return;
    }
    save();
    render();
    setNotice("Draft saved locally.", "ok");
  });

  $("#export-html-btn").on("click", function () {
    syncStateFromInputs();
    render();
    exportHtml();
  });

  $("#course-title, #course-subtitle, #course-cta, #course-hero").on("input", function () {
    syncStateFromInputs();
    render();
  });

  var templateOptions = ['<option value="">Choose template</option>']
    .concat(
      templates.map(function (tpl, index) {
        return '<option value="' + index + '">' + tpl.title + "</option>";
      })
    )
    .join("");
  $("#template-select").html(templateOptions);

  if (!state.title && templates.length) {
    loadTemplate(0);
  } else {
    hydrateInputs();
    render();
  }
});

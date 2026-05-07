(function ($) {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealObserver = null;
  var counterObserver = null;
  var mutationTimer = null;

  function setPageIdentity() {
    var $body = $("body");
    var path = (window.location.pathname || "").replace(/\\/g, "/");
    var match = path.match(/projects\/(\d{2})-/);

    if (match) {
      $body.addClass("tool-page").attr("data-tool", $body.attr("data-tool") || match[1]);
    } else {
      $body.addClass("dashboard-page");
    }
  }

  function injectAmbientStage() {
    if ($(".ambient-stage").length) {
      return;
    }

    var ambient =
      '<div class="ambient-stage" aria-hidden="true">' +
      '<div class="ambient-grid"></div>' +
      '<div class="ambient-noise"></div>' +
      '<div class="ambient-orb orb-a"></div>' +
      '<div class="ambient-orb orb-b"></div>' +
      '<div class="ambient-orb orb-c"></div>' +
      '<div class="ambient-beam"></div>' +
      "</div>";

    $("body").prepend(ambient);
  }

  function enablePointerAmbient() {
    if (prefersReducedMotion) {
      return;
    }

    var $orbs = $(".ambient-orb");
    if (!$orbs.length) {
      return;
    }

    $(document).on("mousemove", function (event) {
      var rx = (event.clientX / window.innerWidth - 0.5) * 2;
      var ry = (event.clientY / window.innerHeight - 0.5) * 2;
      var depths = [24, 36, 18];

      $orbs.each(function (index, orb) {
        var dx = rx * depths[index];
        var dy = ry * depths[index];
        orb.style.transform = "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0)";
      });
    });
  }

  function setupCursorGlow() {
    if (prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) {
      return;
    }

    if (!$(".cursor-glow").length) {
      $("body").append('<div class="cursor-glow" aria-hidden="true"></div>');
    }
    $("body").addClass("cursor-enabled");

    var $cursor = $(".cursor-glow");
    $(document).on("mousemove", function (event) {
      $cursor.css({
        left: event.clientX + "px",
        top: event.clientY + "px"
      });
    });
  }

  function ensureRevealObserver() {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      return null;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("reveal-in");
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.12,
          rootMargin: "0px 0px -45px 0px"
        }
      );
    }

    return revealObserver;
  }

  function registerRevealTargets(root) {
    var $scope = root ? $(root) : $(document.body);
    var $targets = $scope.find(
      ".hero-panel, .card, .kpi-card, .table-wrap, .stat-card, .modal-content"
    );

    $targets.each(function (_, node) {
      if (node.dataset.revealBound) {
        return;
      }
      node.dataset.revealBound = "1";
      node.classList.add("reveal");

      var observer = ensureRevealObserver();
      if (!observer) {
        node.classList.add("reveal-in");
        return;
      }
      observer.observe(node);
    });
  }

  function enableButtonRipples() {
    $(document).on("click", "button, .button", function (event) {
      if (prefersReducedMotion) {
        return;
      }

      var button = event.currentTarget;
      if (!button.getBoundingClientRect) {
        return;
      }

      var rect = button.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      var wave = document.createElement("span");
      wave.className = "ripple-wave";
      wave.style.width = size + "px";
      wave.style.height = size + "px";
      wave.style.left = event.clientX - rect.left - size / 2 + "px";
      wave.style.top = event.clientY - rect.top - size / 2 + "px";
      button.appendChild(wave);

      setTimeout(function () {
        if (wave.parentNode) {
          wave.parentNode.removeChild(wave);
        }
      }, 620);
    });
  }

  function enableCardTilt(root) {
    if (prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) {
      return;
    }

    var $scope = root ? $(root) : $(document.body);
    var $tiltTargets = $scope.find(".project-card, .kpi-card, .stat-card");

    $tiltTargets.each(function (_, element) {
      if (element.dataset.tiltBound) {
        return;
      }
      element.dataset.tiltBound = "1";
      element.classList.add("tilt-card");

      $(element).on("mousemove", function (event) {
        var rect = element.getBoundingClientRect();
        var px = (event.clientX - rect.left) / rect.width;
        var py = (event.clientY - rect.top) / rect.height;
        var rx = (py - 0.5) * -8;
        var ry = (px - 0.5) * 10;
        element.style.transform =
          "perspective(900px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateY(-3px)";
      });

      $(element).on("mouseleave", function () {
        element.style.transform = "";
      });
    });
  }

  function parseCounterTarget(text) {
    if (!text) {
      return null;
    }
    var numeric = Number(text.replace(/[^0-9.-]/g, ""));
    if (!Number.isFinite(numeric)) {
      return null;
    }

    var hasCurrency = text.indexOf("$") > -1;
    var hasPercent = text.indexOf("%") > -1;
    var decimalsMatch = text.match(/\.(\d+)/);
    var decimals = decimalsMatch ? decimalsMatch[1].length : 0;

    return {
      target: numeric,
      currency: hasCurrency,
      percent: hasPercent,
      decimals: decimals
    };
  }

  function formatCounter(value, meta) {
    if (meta.currency) {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: meta.decimals,
        maximumFractionDigits: meta.decimals || 0
      }).format(value);
    }

    if (meta.percent) {
      return value.toFixed(meta.decimals) + "%";
    }

    if (meta.decimals > 0) {
      return value.toFixed(meta.decimals);
    }

    return Math.round(value).toLocaleString();
  }

  function animateCounter(node) {
    if (node.dataset.counterDone) {
      return;
    }
    var raw = node.textContent.trim();
    var meta = parseCounterTarget(raw);
    if (!meta) {
      node.dataset.counterDone = "1";
      return;
    }

    var duration = 1100;
    var startTime = null;
    var start = meta.target < 50 ? 0 : meta.target * 0.15;
    node.dataset.counterDone = "1";

    function step(ts) {
      if (!startTime) {
        startTime = ts;
      }
      var progress = Math.min((ts - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = start + (meta.target - start) * eased;
      node.textContent = formatCounter(value, meta);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    }

    window.requestAnimationFrame(step);
  }

  function ensureCounterObserver() {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      return null;
    }

    if (!counterObserver) {
      counterObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.65
        }
      );
    }

    return counterObserver;
  }

  function registerCounters(root) {
    var $scope = root ? $(root) : $(document.body);
    var $items = $scope.find(".stat-value, .kpi-card h3");
    $items.each(function (_, node) {
      if (node.dataset.counterBound) {
        return;
      }
      node.dataset.counterBound = "1";
      var meta = parseCounterTarget(node.textContent.trim());
      if (!meta) {
        return;
      }

      var observer = ensureCounterObserver();
      if (!observer) {
        animateCounter(node);
        return;
      }
      observer.observe(node);
    });
  }

  function setupPageTransitions() {
    if (prefersReducedMotion) {
      return;
    }

    $(document).on("click", "a[href]", function (event) {
      var href = $(this).attr("href");
      if (!href || href.indexOf("#") === 0 || href.indexOf("javascript:") === 0) {
        return;
      }
      if ($(this).attr("target") === "_blank" || event.ctrlKey || event.metaKey) {
        return;
      }

      var link = this.href || href;
      if (!link || link.indexOf(window.location.origin) !== 0 && href.indexOf("http") === 0) {
        return;
      }

      event.preventDefault();
      $("body").removeClass("page-visible");
      setTimeout(function () {
        window.location.href = href;
      }, 180);
    });
  }

  function bootPageFade() {
    $("body").addClass("page-fade");
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        $("body").addClass("page-visible");
      });
    });
  }

  function runEnhancements(root) {
    registerRevealTargets(root);
    enableCardTilt(root);
    registerCounters(root);
  }

  function setupMutationRefresh() {
    if (!("MutationObserver" in window)) {
      return;
    }

    var observer = new MutationObserver(function (mutations) {
      var relevant = mutations.some(function (mutation) {
        return mutation.addedNodes && mutation.addedNodes.length > 0;
      });
      if (!relevant) {
        return;
      }

      clearTimeout(mutationTimer);
      mutationTimer = setTimeout(function () {
        runEnhancements(document.body);
      }, 100);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  $(function () {
    setPageIdentity();
    injectAmbientStage();
    bootPageFade();
    enablePointerAmbient();
    setupCursorGlow();
    enableButtonRipples();
    setupPageTransitions();
    runEnhancements(document.body);
    setupMutationRefresh();
  });
})(jQuery);

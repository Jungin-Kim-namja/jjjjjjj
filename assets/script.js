/* ============================================
   랄로 소개 페이지 — script
   ============================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 테마 전환 ---------- */
  var root = document.documentElement;
  var toggle = document.getElementById("themeToggle");
  var stored = null;
  try {
    stored = localStorage.getItem("ralo-theme");
  } catch (e) {
    /* 프라이빗 모드 등에서 접근 불가 — 기본값 사용 */
  }
  if (stored) root.setAttribute("data-theme", stored);

  function syncToggleIcon() {
    var isDark = root.getAttribute("data-theme") === "dark";
    toggle.querySelector(".theme-toggle__icon").textContent = isDark ? "☾" : "☀";
  }
  syncToggleIcon();

  toggle.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    syncToggleIcon();
    try {
      localStorage.setItem("ralo-theme", next);
    } catch (e) {
      /* 저장 실패는 무시 */
    }
  });

  /* ---------- 스크롤 시 헤더 테두리 ---------- */
  var nav = document.getElementById("nav");
  function onScroll() {
    nav.classList.toggle("is-stuck", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- 등장 애니메이션 ---------- */
  var revealTargets = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealTargets.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 60 + "ms";
      revealObserver.observe(el);
    });
  }

  /* ---------- 현재 섹션 네비 강조 ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav__links a"));
  var sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === "#" + entry.target.id
            );
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ---------- 숫자 카운트업 ---------- */
  var counters = document.querySelectorAll("[data-count]");
  counters.forEach(function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      el.textContent = String(target);
      return;
    }
    var counterObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          obs.unobserve(entry.target);
          var start = performance.now();
          var duration = 1200;
          (function step(now) {
            var progress = Math.min((now - start) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = String(Math.round(target * eased));
            if (progress < 1) requestAnimationFrame(step);
          })(start);
        });
      },
      { threshold: 0.5 }
    );
    counterObserver.observe(el);
  });

  /* ---------- 어록 슬라이더 ---------- */
  // 커뮤니티에 널리 알려진 어록만 담았습니다.
  // 더 추가하려면 아래 배열에 문자열을 넣으면 슬라이더가 자동으로 반영합니다.
  var quotes = [
    "불편해? 불편하면 자세를 고쳐 앉아.",
    "남이 아닌 나 스스로가 나의 가치를 정합니다."
  ];

  var quoteText = document.getElementById("quoteText");
  var quoteIndexEl = document.getElementById("quoteIndex");
  var quoteTotalEl = document.getElementById("quoteTotal");
  var prevBtn = document.getElementById("quotePrev");
  var nextBtn = document.getElementById("quoteNext");
  var current = 0;
  var timer = null;

  quoteTotalEl.textContent = String(quotes.length);

  function renderQuote(index) {
    current = (index + quotes.length) % quotes.length;
    if (reduceMotion) {
      quoteText.textContent = quotes[current];
      quoteIndexEl.textContent = String(current + 1);
      return;
    }
    quoteText.classList.add("is-fading");
    window.setTimeout(function () {
      quoteText.textContent = quotes[current];
      quoteIndexEl.textContent = String(current + 1);
      quoteText.classList.remove("is-fading");
    }, 220);
  }

  function restartTimer() {
    if (timer) window.clearInterval(timer);
    timer = window.setInterval(function () {
      renderQuote(current + 1);
    }, 6000);
  }

  prevBtn.addEventListener("click", function () {
    renderQuote(current - 1);
    restartTimer();
  });
  nextBtn.addEventListener("click", function () {
    renderQuote(current + 1);
    restartTimer();
  });

  renderQuote(0);
  restartTimer();

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (timer) window.clearInterval(timer);
      timer = null;
    } else {
      restartTimer();
    }
  });
})();

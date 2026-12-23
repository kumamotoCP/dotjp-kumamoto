(function () {
  "use strict";

  // ---- スマホのメニュー開閉 ----
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  if (btn && nav) {
    var setOpen = function (open) {
      nav.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.querySelector(".sr-only").textContent = open ? "メニューを閉じる" : "メニューを開く";
    };
    btn.addEventListener("click", function () {
      setOpen(btn.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

  // ---- 合説の日程：終わった回は「終了」、いちばん近い回に「次回」 ----
  var now = new Date();
  var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var next = null;
  document.querySelectorAll(".slot").forEach(function (li) {
    var p = li.getAttribute("data-date").split("-").map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]);
    var status = li.querySelector(".slot-status");
    if (li.hasAttribute("data-cancelled")) {
      return; // 中止の回は「次回」「終了」の対象にしない
    }
    if (d < today) {
      li.classList.add("is-past");
      status.textContent = "終了";
    } else if (!next) {
      next = li;
      li.classList.add("is-next");
      status.textContent = "次回";
    }
  });

  var chip = document.querySelector("[data-next-chip]");
  var when = document.querySelector("[data-next-when]");
  var where = document.querySelector("[data-next-place]");
  if (chip && when && where) {
    if (next) {
      var md = next.querySelector(".md").textContent.split(".");
      var wd = next.querySelector(".wd").textContent;
      var detail = next.querySelector(".slot-info span").textContent;
      var time = (detail.match(/\d{1,2}:\d{2}〜\d{1,2}:\d{2}/) || [""])[0];
      when.textContent = Number(md[0]) + "/" + Number(md[1]) + "（" + wd + "）" + time;
      where.textContent = next.querySelector(".slot-info strong").textContent;
    } else {
      chip.hidden = true;
    }
  }

  // ---- フッターの年 ----
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(now.getFullYear());
})();

(function () {
  "use strict";
  // 最後のひと押しの「次回の合説」も、上と同じ日程にそろえる
  var when = document.querySelector("[data-next-when]");
  var where = document.querySelector("[data-next-place]");
  var fWhen = document.querySelector("[data-next-when-final]");
  var fWhere = document.querySelector("[data-next-place-final]");
  var fChip = document.querySelector("[data-next-chip-final]");
  var mainChip = document.querySelector("[data-next-chip]");
  if (fWhen && when) fWhen.textContent = when.textContent;
  if (fWhere && where) fWhere.textContent = where.textContent;
  if (fChip && mainChip && mainChip.hidden) fChip.hidden = true;

  // スクロールしたらヘッダーに影
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // スクロールで順番に表示（動きを減らす設定の人には出さない）
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window) || reduce) return;
  var selector = [
    ".sec-head", ".v3-worries li", ".affinity-wrap", ".v3-answer", ".v3-cards li", ".mid-cta",
    ".v3-meet li", ".needs", ".meet-lead", ".meet-close", ".past-companies li", ".v3-recommend", ".v3-facts", ".v3-timeline li", ".v3-schedule-card", ".cta-row",
    ".v3-voice-photo", ".donut-stat", "#voices .quote", ".v3-agent-head", ".v3-what", ".v3-agent-features li",
    ".v3-stat", ".v3-support", ".v3-companies", ".v3-agent-cta", ".faq-list details", ".members-hint",
    ".v3-recruit", ".final-cta-inner"
  ].join(",");
  var targets = document.querySelectorAll(selector);
  document.documentElement.classList.add("has-reveal");
  targets.forEach(function (el) {
    el.classList.add("reveal");
    var siblings = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    el.style.transitionDelay = (Math.min(siblings, 5) * 80) + "ms";
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var el = entry.target;
        el.classList.add("is-in");
        io.unobserve(el);
        // 表示し終わったら遅延を外して、ホバーの動きを遅らせない
        setTimeout(function () { el.style.transitionDelay = ""; }, 1300);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  targets.forEach(function (el) { io.observe(el); });
})();

(function () {
  "use strict";
  var now = new Date();
  var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  function toDate(str) { var p = str.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); }

  // 「参加する企業」から、終わった回を自動で外す
  document.querySelectorAll(".upcoming-companies li[data-date]").forEach(function (li) {
    if (toDate(li.getAttribute("data-date")) < today) li.hidden = true;
  });

  // 「次回の合説」に、その回の参加企業を出す
  var next = document.querySelector(".slot.is-next");
  var names = next && next.querySelector(".slot-companies") ? next.querySelector(".slot-companies").getAttribute("data-companies") : "";
  ["[data-next-companies]", "[data-next-companies-final]"].forEach(function (sel) {
    var el = document.querySelector(sel);
    if (!el) return;
    if (names) {
      el.textContent = "参加企業：" + names;
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  });
})();

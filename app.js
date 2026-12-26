(function () {
  "use strict";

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

  // メンバー：マウスでも横に送れるように、矢印のボタンをつける
  var list = document.querySelector("#about .members");
  var hint = document.querySelector("#about .members-hint");
  if (list && hint) {
    var bar = document.createElement("div");
    bar.className = "members-bar";
    hint.parentNode.insertBefore(bar, hint);
    bar.appendChild(hint);
    var ctrl = document.createElement("div");
    ctrl.className = "members-nav";
    var arrows = [["前のメンバーを見る", -1], ["次のメンバーを見る", 1]].map(function (a) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", a[0]);
      b.addEventListener("click", function () { list.scrollBy({ left: a[1] * list.clientWidth * 0.6, behavior: "smooth" }); });
      ctrl.appendChild(b);
      return b;
    });
    bar.appendChild(ctrl);
    var sync = function () {
      arrows[0].disabled = list.scrollLeft < 4;
      arrows[1].disabled = list.scrollLeft > list.scrollWidth - list.clientWidth - 4;
    };
    list.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  }

  // 見えたところから、赤ペンを引く・順番に出す（動きを減らす設定の人には、最初から全部見せる）
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window) || reduce) return;
  var pens = document.querySelectorAll(".sec-head, .v3-agent-head, .v3-answer, .checks-light, .is-free, .slot.is-next, .donut-stat");
  var rises = document.querySelectorAll(".v3-worries li, .v3-cards li, .gallery-grid li, .gallery-group, .quotes .quote");
  document.documentElement.classList.add("has-reveal");
  rises.forEach(function (el) {
    el.classList.add("reveal");
    var i = Array.prototype.indexOf.call(el.parentElement.children, el);
    el.style.transitionDelay = (Math.min(i, 4) * 90) + "ms";
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      io.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.2 });
  pens.forEach(function (el) { io.observe(el); });
  rises.forEach(function (el) { io.observe(el); });
})();

(function () {
  "use strict";
  // 「次回の合説」に、その回の参加企業を出す
  var next = document.querySelector(".slot.is-next");
  var names = next && next.querySelector(".slot-companies") ? next.querySelector(".slot-companies").getAttribute("data-companies") : "";
  ["[data-next-companies]", "[data-next-companies-final]"].forEach(function (sel) {
    var el = document.querySelector(sel);
    if (!el) return;
    if (names) {
      el.textContent = "参加企業：";
      names.split("、").forEach(function (name, i, all) {
        var span = document.createElement("span"); // 社名の途中で折り返さない
        span.className = "ib";
        span.textContent = name + (i < all.length - 1 ? "、" : "");
        el.appendChild(span);
      });
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  });
})();

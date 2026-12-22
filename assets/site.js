/* KONNEC NY — site scripts: language toggle, drawer, accordions, lightboxes, forms */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var htmlEl = document.documentElement;

  /* ── KO / EN toggle ─────────────────────────────────────── */
  var i18n = $$("[data-en]");
  i18n.forEach(function (el) { el.setAttribute("data-ko", el.innerHTML); });
  var phNodes = $$("[data-ph-en]");
  phNodes.forEach(function (el) { el.setAttribute("data-ph-ko", el.getAttribute("placeholder") || ""); });
  var ariaNodes = $$("[data-aria-en]");
  ariaNodes.forEach(function (el) { el.setAttribute("data-aria-ko", el.getAttribute("aria-label") || ""); });
  var btnKo = $("#lang-ko");
  var btnEn = $("#lang-en");

  function setLang(lang) {
    var en = lang === "en";
    i18n.forEach(function (el) {
      var v = en ? el.getAttribute("data-en") : el.getAttribute("data-ko");
      if (v !== null) el.innerHTML = v;
    });
    phNodes.forEach(function (el) {
      el.setAttribute("placeholder", en ? el.getAttribute("data-ph-en") : el.getAttribute("data-ph-ko"));
    });
    ariaNodes.forEach(function (el) {
      el.setAttribute("aria-label", en ? el.getAttribute("data-aria-en") : el.getAttribute("data-aria-ko"));
    });
    htmlEl.lang = en ? "en" : "ko";
    var tk = htmlEl.getAttribute("data-title-en"), ko = htmlEl.getAttribute("data-title-ko");
    if (tk && ko) document.title = en ? tk : ko;
    if (btnKo) btnKo.setAttribute("aria-pressed", en ? "false" : "true");
    if (btnEn) btnEn.setAttribute("aria-pressed", en ? "true" : "false");
    document.dispatchEvent(new CustomEvent("konnec:lang", { detail: { lang: en ? "en" : "ko" } }));
    try { sessionStorage.setItem("konnec_lang", en ? "en" : "ko"); } catch (e) {}
  }
  if (btnKo) btnKo.addEventListener("click", function () { setLang("ko"); });
  if (btnEn) btnEn.addEventListener("click", function () { setLang("en"); });
  var saved = null;
  try { saved = sessionStorage.getItem("konnec_lang"); } catch (e) {}
  if (saved === "en") setLang("en");
  window.konnecSetLang = setLang;

  function t(ko, en) { return htmlEl.lang === "en" ? en : ko; }

  /* ── toast ──────────────────────────────────────────────── */
  var toastEl = document.createElement("div");
  toastEl.className = "toast";
  toastEl.setAttribute("role", "status");
  toastEl.setAttribute("aria-live", "polite");
  document.body.appendChild(toastEl);
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("on"); }, 3200);
  }
  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.top = "-1000px";
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? okMsg : t("복사하지 못했습니다. 내용을 직접 선택해 주세요.", "Could not copy — please select the text yourself."));
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    } else { fallback(); }
  }

  /* ── mobile drawer ──────────────────────────────────────── */
  var drawer = $("#drawer"), overlay = $("#drawer-overlay"), menuOpen = $("#menu-open"), menuClose = $("#menu-close");
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    if (menuOpen) menuOpen.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (menuOpen) menuOpen.addEventListener("click", function () { setMenu(true); });
  if (menuClose) menuClose.addEventListener("click", function () { setMenu(false); });
  if (overlay) overlay.addEventListener("click", function () { setMenu(false); });
  $$("#drawer a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });

  /* ── service accordions (closed by default on desktop and mobile) ── */
  (function () {
    var cards = $$(".svc-card");
    if (!cards.length) return;
    cards.forEach(function (card) {
      var btn = $(".svc-toggle", card);
      if (!btn) return;
      btn.setAttribute("aria-expanded", card.classList.contains("is-open") ? "true" : "false");
      btn.addEventListener("click", function () {
        var open = card.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
    // open the matching accordion when arriving from an in-page link
    $$('a[href^="#svc-"]').forEach(function (a) {
      a.addEventListener("click", function () {
        var id = a.getAttribute("href").slice(1);
        var card = document.getElementById(id);
        if (!card) return;
        card.classList.add("is-open");
        var b = $(".svc-toggle", card);
        if (b) b.setAttribute("aria-expanded", "true");
      });
    });
    // deep link on load (e.g. index.html#svc-realestate)
    window.konnecOpenService = function (id) {
      var card = document.getElementById(id);
      if (!card) return;
      card.classList.add("is-open");
      var b = $(".svc-toggle", card);
      if (b) b.setAttribute("aria-expanded", "true");
    };
    if (location.hash && /^#svc-/.test(location.hash)) {
      window.konnecOpenService(location.hash.slice(1));
    }
    window.addEventListener("hashchange", function () {
      if (location.hash && /^#svc-/.test(location.hash)) window.konnecOpenService(location.hash.slice(1));
    });
  })();

  /* ── expandable background / inquiry form: open on desktop, closed on mobile ── */
  (function () {
    var aboutMore = $("#about-more");
    var contactDetails = $("#contact-form-details");
    if (!aboutMore && !contactDetails) return;
    var mq = window.matchMedia ? window.matchMedia("(max-width: 900px)") : null;
    function apply(init) {
      var mobile = mq ? mq.matches : false;
      if (mobile) {
        if (init) {
          if (aboutMore) aboutMore.open = false;
          if (contactDetails) contactDetails.open = false;
        }
      } else {
        if (aboutMore) aboutMore.open = true;
        if (contactDetails) contactDetails.open = true;
      }
    }
    apply(true);
    if (mq) {
      if (mq.addEventListener) mq.addEventListener("change", function () { apply(false); });
      else if (mq.addListener) mq.addListener(function () { apply(false); });
    }
    // opening the form when a link points to it
    if (contactDetails) {
      contactDetails.addEventListener("toggle", function () {
        if (contactDetails.open && mq && mq.matches) {
          try { contactDetails.scrollIntoView({ block: "start" }); } catch (e) {}
        }
      });
    }
  })();

  /* ── ads: view more ─────────────────────────────────────── */
  var adsMore = $("#ads-more"), adsRest = $("#ads-rest");
  if (adsMore && adsRest) {
    adsMore.addEventListener("click", function () {
      var open = adsMore.getAttribute("aria-expanded") === "true";
      adsMore.setAttribute("aria-expanded", open ? "false" : "true");
      adsRest.hidden = open;
    });
  }

  /* ── ad lightbox ────────────────────────────────────────── */
  (function () {
    var lb = $("#ad-lb"); if (!lb) return;
    var img = $("#lb-img"), date = $("#lb-date"), x = $("#lb-x"), prev = $("#lb-prev"), next = $("#lb-next");
    var rows = $$(".adrow"), cur = 0, returnTo = null;
    function paint(i) {
      cur = (i + rows.length) % rows.length;
      var b = rows[cur];
      img.src = b.getAttribute("data-full");
      date.textContent = b.getAttribute("data-date");
    }
    function open(i) {
      returnTo = document.activeElement;
      if (rows[i].closest("#ads-rest")) { adsRest.hidden = false; if (adsMore) adsMore.setAttribute("aria-expanded", "true"); }
      paint(i); lb.hidden = false;
      document.body.classList.add("lb-open");
      x.focus();
    }
    function close() {
      lb.hidden = true;
      document.body.classList.remove("lb-open");
      img.removeAttribute("src");
      if (returnTo && returnTo.focus) returnTo.focus();
    }
    rows.forEach(function (b, i) { b.addEventListener("click", function () { open(i); }); });
    x.addEventListener("click", close);
    prev.addEventListener("click", function () { paint(cur - 1); });
    next.addEventListener("click", function () { paint(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-body")) close(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); paint(cur - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); paint(cur + 1); }
    });
  })();

  /* ── QR lightbox ────────────────────────────────────────── */
  (function () {
    var lb = $("#qr-lb"); if (!lb) return;
    var x = $("#qr-x"), opener = $("#qr-open");
    function close() { lb.hidden = true; document.body.classList.remove("lb-open"); if (opener) opener.focus(); }
    if (opener) opener.addEventListener("click", function () { lb.hidden = false; document.body.classList.add("lb-open"); x.focus(); });
    x.addEventListener("click", close);
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-body")) close(); });
    document.addEventListener("keydown", function (e) { if (!lb.hidden && e.key === "Escape") { e.preventDefault(); close(); } });
  })();

  /* ── home contact form → live Google Form (konnecny.com) ── */
  (function () {
    var formEl = $("#inquiry-form"); if (!formEl) return;
    var CONTACT_EMAIL = "hello@konnecny.com";

    /* 상담 문의 접수 — Konnec Google Form (konnecny.com, ohyh7776@gmail.com).
       기존 라이브 사이트와 같은 폼·같은 필드 ID를 그대로 씁니다. 무료. */
    var FORM_ACTION = "https://docs.google.com/forms/d/e/1FAIpQLSdZs8x_MGTPucl5KGnT_bLGHaWmCz3Shafvk0bI8IizT6l9Tw/formResponse";
    var FORM_FIELDS = [
      ["type", "entry.84371468"],    /* 문의 유형 */
      ["name", "entry.1984030112"],  /* 이름 */
      ["email", "entry.919860846"],  /* 이메일 */
      ["phone", "entry.1850794702"], /* 전화번호 */
      ["shop", "entry.299402778"],   /* 회사·매장 */
      ["note", "entry.1369484636"]   /* 문의 내용 */
    ];

    var choices = $$(".choice", formEl);
    var fName = $("#f-name"), fEmail = $("#f-email"), fPhone = $("#f-phone"), fShop = $("#f-shop"), fNote = $("#f-note");

    choices.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var on = btn.getAttribute("aria-pressed") === "true";
        choices.forEach(function (o) { o.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", on ? "false" : "true");
      });
    });
    function chosenAttr(key) {
      var el = $('.choice[aria-pressed="true"]', formEl);
      if (!el) return null;
      return el.getAttribute("data-" + key + "-" + (htmlEl.lang === "en" ? "en" : "ko"));
    }
    $$("[data-preset]").forEach(function (link) {
      link.addEventListener("click", function () {
        var want = link.getAttribute("data-preset");
        choices.forEach(function (o) {
          o.setAttribute("aria-pressed", o.getAttribute("data-type") === want ? "true" : "false");
        });
      });
    });
    function compose() {
      var typeLabel = chosenAttr("label") || t("(유형 미선택)", "(no type chosen)");
      var lines = [t("Konnec 문의", "Konnec inquiry"), t("유형: ", "Type: ") + typeLabel];
      if (fName.value.trim()) lines.push(t("이름: ", "Name: ") + fName.value.trim());
      if (fEmail.value.trim()) lines.push(t("이메일: ", "Email: ") + fEmail.value.trim());
      if (fPhone.value.trim()) lines.push(t("전화: ", "Phone: ") + fPhone.value.trim());
      if (fShop.value.trim()) lines.push(t("회사·매장: ", "Company / shop: ") + fShop.value.trim());
      if (fNote.value.trim()) { lines.push(""); lines.push(t("내용:", "Message:")); lines.push(fNote.value.trim()); }
      return lines.join("\n");
    }
    function valid() {
      if (!chosenAttr("label")) { toast(t("문의 유형을 먼저 골라주세요.", "Please choose an inquiry type first.")); return false; }
      if (!fName.value.trim()) { toast(t("이름을 남겨주세요.", "Please leave your name.")); fName.focus(); return false; }
      var em = fEmail.value.trim();
      if (!em || em.indexOf("@") === -1) { toast(t("이메일 주소를 확인해 주세요.", "Please check the email address.")); fEmail.focus(); return false; }
      return true;
    }
    function inquiryBody() {
      var picked = $('.choice[aria-pressed="true"]', formEl);
      var v = {
        type: picked ? (picked.getAttribute("data-label-ko") || "") : "",
        name: fName.value.trim(),
        email: fEmail.value.trim(),
        phone: fPhone.value.trim(),
        shop: fShop.value.trim(),
        note: fNote.value.trim()
      };
      var body = new URLSearchParams();
      FORM_FIELDS.forEach(function (pair) {
        var val = v[pair[0]];
        if (val) body.append(pair[1], val);
      });
      return body;
    }
    function mailtoInquiry() {
      var subject = "Konnec — " + (chosenAttr("subj") || t("문의", "Inquiry"));
      window.location.href = "mailto:" + CONTACT_EMAIL
        + "?subject=" + encodeURIComponent(subject)
        + "&body=" + encodeURIComponent(compose());
    }
    function showSent() {
      var send = $("#send");
      if (send) { send.disabled = false; send.removeAttribute("aria-busy"); }
      formEl.classList.add("is-sent");
      var cap = $("#sent-cap");
      if (cap) { try { cap.focus(); } catch (err) {} }
      var sent = $("#inquiry-sent");
      if (sent) { try { sent.scrollIntoView({ block: "center" }); } catch (err2) {} }
    }
    formEl.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!valid()) return;
      if (!window.fetch) { mailtoInquiry(); return; }
      var send = $("#send");
      if (send) { send.disabled = true; send.setAttribute("aria-busy", "true"); }
      fetch(FORM_ACTION, {
        method: "POST",
        mode: "no-cors",
        body: inquiryBody()
      }).then(showSent, function () {
        if (send) { send.disabled = false; send.removeAttribute("aria-busy"); }
        toast(t("접수하지 못했습니다. 이메일로 보내거나 내용을 복사해 주세요.",
                "Could not submit — please send it as an email or copy the message."));
      });
    });
    var sentEmail = $("#sent-email");
    if (sentEmail) sentEmail.addEventListener("click", mailtoInquiry);
    var copyBtn = $("#copy-inquiry");
    if (copyBtn) copyBtn.addEventListener("click", function () {
      if (!valid()) return;
      copyText(compose(), t("문의 내용을 복사했습니다. 메일에 붙여넣어 보내주세요.", "Copied — paste it into an email to send."));
    });
    var sentNew = $("#sent-new");
    if (sentNew) sentNew.addEventListener("click", function () {
      var send = $("#send");
      if (send) { send.disabled = false; send.removeAttribute("aria-busy"); }
      formEl.classList.remove("is-sent");
      formEl.reset();
      choices.forEach(function (o) { o.setAttribute("aria-pressed", "false"); });
      if (fName) fName.focus();
    });
  })();

  /* ── copy buttons ───────────────────────────────────────── */
  var copyKakao = $("#copy-kakao");
  if (copyKakao) copyKakao.addEventListener("click", function () {
    copyText("Zoe7776", t("카카오톡 ID(Zoe7776)를 복사했습니다.", "KakaoTalk ID (Zoe7776) copied."));
  });

  /* ── submit-product form ──────────────────────────────────
     FREE routing only. No paid form backend.

     RIGHT NOW: SUBMIT_FORM_ACTION is "" → pressing Submit opens a pre-filled
     email draft to hello@konnecny.com. The visitor attaches photos/catalog
     and presses Send in their mail app.

     ONCE ZOE APPROVES the dedicated free Google Form (see the form spec):
     paste its formResponse URL and entry IDs below. The form will then POST
     the text fields directly on the page and show an on-page confirmation.
     File inputs cannot be sent to Google Forms — attachments still go by email.
  */
  var SUBMIT_FORM_ACTION = ""; /* e.g. "https://docs.google.com/forms/d/e/<FORM_ID>/formResponse" */
  var SUBMIT_FORM_FIELDS = {
    company: "",   /* entry.… 회사명 */
    contact: "",   /* entry.… 담당자 이름 */
    email: "",     /* entry.… 이메일 */
    product: "",   /* entry.… 제품명 */
    category: "",  /* entry.… 제품 카테고리 */
    description: "", /* entry.… 제품 소개 */
    services: "",  /* entry.… 희망 서비스 */
    website: ""    /* entry.… 웹사이트 */
  };

  (function () {
    var form = $("#product-form"); if (!form) return;
    var CONTACT_EMAIL = "hello@konnecny.com";

    function bindUpload(id, nameId) {
      var input = $(id), name = $(nameId);
      if (!input || !name) return;
      input.addEventListener("change", function () {
        var files = input.files;
        if (files && files.length) {
          name.textContent = files.length > 1 ? files.length + t("개 파일", " files") : files[0].name;
        } else {
          name.textContent = t("첨부 없음", "No file selected");
        }
      });
      document.addEventListener("konnec:lang", function () {
        if (!(input.files && input.files.length)) name.textContent = t("첨부 없음", "No file selected");
      });
    }
    bindUpload("#p-photos", "#p-photos-name");
    bindUpload("#p-catalog", "#p-catalog-name");

    var required = ["p-company", "p-contact", "p-email", "p-name", "p-category", "p-desc"];
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    function fieldError(id, msgKo, msgEn) {
      var el = document.getElementById(id);
      if (!el) return;
      el.classList.add("invalid");
      el.setAttribute("aria-invalid", "true");
      var err = document.getElementById("err-" + id);
      if (err) {
        err.setAttribute("data-en", msgEn);
        err.setAttribute("data-ko", msgKo);
        err.innerHTML = htmlEl.lang === "en" ? msgEn : msgKo;
        err.hidden = false;
      }
    }
    function clearError(id) {
      var el = document.getElementById(id);
      if (el) { el.classList.remove("invalid"); el.removeAttribute("aria-invalid"); }
      var err = document.getElementById("err-" + id);
      if (err) { err.hidden = true; }
    }
    function validate() {
      var firstBad = null;
      required.forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        var v = el.value.trim();
        var bad = id === "p-email" ? !emailRe.test(v) : !v;
        if (bad) {
          if (id === "p-email") fieldError(id, "올바른 이메일 주소를 입력해 주세요.", "Please enter a valid email address.");
          else fieldError(id, "필수 항목입니다.", "This field is required.");
          if (!firstBad) firstBad = el;
        } else { clearError(id); }
      });
      var checksWrap = $("#p-services");
      var checked = $$('input[name="services"]:checked', form).length;
      var errSvc = $("#err-services");
      if (!checked) {
        if (checksWrap) checksWrap.classList.add("invalid");
        if (errSvc) { errSvc.hidden = false; }
        if (!firstBad) firstBad = $('input[name="services"]', form);
      } else {
        if (checksWrap) checksWrap.classList.remove("invalid");
        if (errSvc) { errSvc.hidden = true; }
      }
      return firstBad;
    }

    function fieldValue(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
    function selectedServices() {
      return $$('input[name="services"]:checked', form).map(function (cb) {
        var lab = cb.closest(".check-item");
        var strong = lab ? lab.querySelector(".ctext strong") : null;
        return strong ? strong.textContent.trim() : cb.value;
      });
    }
    function attachedFiles() {
      var names = [];
      ["p-photos", "p-catalog"].forEach(function (id) {
        var inp = document.getElementById(id);
        if (inp && inp.files) for (var i = 0; i < inp.files.length; i++) names.push(inp.files[i].name);
      });
      return names;
    }
    function categoryLabel(forceKo) {
      var sel = document.getElementById("p-category");
      if (!sel || sel.selectedIndex < 0) return "";
      var o = sel.options[sel.selectedIndex];
      var attr = (forceKo || htmlEl.lang !== "en") ? "data-ko" : "data-en";
      return o.getAttribute(attr) || o.textContent.trim();
    }
    function composeProduct() {
      var lines = [];
      lines.push(t("KONNEC NY — 제품 제출", "KONNEC NY — Product submission"));
      lines.push("");
      lines.push(t("회사명: ", "Company: ") + fieldValue("p-company"));
      lines.push(t("담당자: ", "Contact person: ") + fieldValue("p-contact"));
      lines.push(t("이메일: ", "Email: ") + fieldValue("p-email"));
      lines.push(t("제품명: ", "Product name: ") + fieldValue("p-name"));
      lines.push(t("카테고리: ", "Category: ") + categoryLabel());
      lines.push(t("희망 서비스: ", "Requested services: ") + selectedServices().join(" / "));
      if (fieldValue("p-website")) lines.push(t("웹사이트: ", "Website: ") + fieldValue("p-website"));
      var files = attachedFiles();
      if (files.length) lines.push(t("첨부 예정 파일: ", "Files to attach: ") + files.join(", "));
      lines.push("");
      lines.push(t("제품 소개:", "Product description:"));
      lines.push(fieldValue("p-desc"));
      return lines.join("\n");
    }
    function submitSubject() {
      var parts = [fieldValue("p-company"), fieldValue("p-name")].filter(Boolean);
      return t("KONNEC NY — 제품 제출: ", "KONNEC NY — Product submission: ") + parts.join(" / ");
    }
    function formBody() {
      var body = new URLSearchParams();
      var map = {
        company: fieldValue("p-company"),
        contact: fieldValue("p-contact"),
        email: fieldValue("p-email"),
        product: fieldValue("p-name"),
        category: categoryLabel(true), /* Google Form dropdown options are the Korean labels */
        description: fieldValue("p-desc"),
        services: selectedServices(), /* checkbox: one entry per selected option */
        website: fieldValue("p-website")
      };
      Object.keys(map).forEach(function (k) {
        var entry = SUBMIT_FORM_FIELDS[k];
        var val = map[k];
        if (!entry || !val || !val.length) return;
        if (Object.prototype.toString.call(val) === "[object Array]") {
          val.forEach(function (item) { if (item) body.append(entry, item); });
        } else {
          body.append(entry, val);
        }
      });
      return body;
    }

    var SENT_TEXT = {
      mailto: {
        title: ["거의 다 됐습니다. 이메일을 전송해 주세요.", "Almost done — send the email to finish."],
        l1: ["이메일 앱이 열리며 hello@konnecny.com 주소와 제품 정보가 미리 채워집니다. 열린 메일에서 보내기를 눌러 제출을 완료해 주세요.",
             "Your email app should now be open, addressed to hello@konnecny.com with your product information filled in. Press Send in that email to complete your submission."],
        l2: ["제품 사진·카탈로그는 자동으로 첨부되지 않으니, 열린 이메일에 파일을 첨부해 주세요.",
             "Product photos and catalogs cannot be attached automatically — please attach them to that email."]
      },
      form: {
        title: ["감사합니다. 제품 정보가 접수되었습니다.", "Thank you — your product has been received."],
        l1: ["접수된 제품은 품질, 가격, 디자인, 공급 역량, 시장성을 기준으로 검토합니다. 미국 시장에 적합한 제품이라고 판단되면 연락드립니다.",
             "We review every submission for quality, price, design, supply capacity and marketability. We will contact you if the product fits the U.S. market."],
        l2: ["제품 사진·카탈로그는 사이트에서 자동 전송되지 않습니다. 첨부할 자료가 있으면 hello@konnecny.com으로 파일을 보내주세요.",
             "Product photos and catalogs are not uploaded automatically. If you have materials to share, please email them to hello@konnecny.com."]
      }
    };
    function paintSent(mode) {
      var dict = SENT_TEXT[mode];
      [["product-sent-title", dict.title], ["product-sent-l1", dict.l1], ["product-sent-l2", dict.l2]].forEach(function (row) {
        var el = document.getElementById(row[0]); if (!el) return;
        el.setAttribute("data-ko", row[1][0]);
        el.setAttribute("data-en", row[1][1]);
        el.innerHTML = htmlEl.lang === "en" ? row[1][1] : row[1][0];
      });
    }
    function showSent() {
      form.classList.add("is-sent");
      var done = $("#product-sent");
      if (done) { try { done.scrollIntoView({ block: "center" }); } catch (err) {} }
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstBad = validate();
      if (firstBad) {
        toast(t("필수 항목을 확인해 주세요.", "Please complete the required fields."));
        try { firstBad.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (err) {}
        try { firstBad.focus({ preventScroll: true }); } catch (err2) {}
        return;
      }
      var hasEndpoint = !!(SUBMIT_FORM_ACTION && SUBMIT_FORM_FIELDS.email);
      if (hasEndpoint && window.fetch) {
        var send = $("#product-send");
        if (send) { send.disabled = true; send.setAttribute("aria-busy", "true"); }
        fetch(SUBMIT_FORM_ACTION, { method: "POST", mode: "no-cors", body: formBody() }).then(function () {
          if (send) { send.disabled = false; send.removeAttribute("aria-busy"); }
          paintSent("form");
          showSent();
        }, function () {
          if (send) { send.disabled = false; send.removeAttribute("aria-busy"); }
          toast(t("제출하지 못했습니다. hello@konnecny.com으로 이메일을 보내주세요.",
                  "Could not submit — please email hello@konnecny.com instead."));
        });
      } else {
        paintSent("mailto");
        showSent();
        var href = "mailto:" + CONTACT_EMAIL
          + "?subject=" + encodeURIComponent(submitSubject())
          + "&body=" + encodeURIComponent(composeProduct());
        window.location.href = href;
      }
    });
    var again = $("#product-again");
    if (again) again.addEventListener("click", function () {
      var send = $("#product-send");
      if (send) { send.disabled = false; send.removeAttribute("aria-busy"); }
      form.classList.remove("is-sent");
      form.reset();
      $$(".invalid", form).forEach(function (el) { el.classList.remove("invalid"); el.removeAttribute("aria-invalid"); });
      $$(".field-error", form).forEach(function (el) { el.hidden = true; });
      var photos = $("#p-photos-name"), cat = $("#p-catalog-name");
      if (photos) photos.textContent = t("첨부 없음", "No file selected");
      if (cat) cat.textContent = t("첨부 없음", "No file selected");
      var first = document.getElementById("p-company"); if (first) first.focus();
    });
    $$("input, select, textarea", form).forEach(function (el) {
      var id = el.id;
      if (el.type === "checkbox") {
        el.addEventListener("change", function () {
          var errSvc = $("#err-services");
          var wrap = $("#p-services");
          if ($$('input[name="services"]:checked', form).length) {
            if (wrap) wrap.classList.remove("invalid");
            if (errSvc) errSvc.hidden = true;
          }
        });
      } else {
        el.addEventListener("input", function () { if (id) clearError(id); });
        el.addEventListener("change", function () { if (id) clearError(id); });
      }
    });
  })();
})();

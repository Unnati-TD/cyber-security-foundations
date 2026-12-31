(function () {
  "use strict";

  var FILES = [
    { id: "resume", name: "resume.pdf", size: "184 KB", content: "Student Resume (Clean Backup) — Skills: Linux basics, Cyber Hygiene." },
    { id: "photo", name: "photo.jpg", size: "1.2 MB", content: "[Clean Graduation Photo — All pixels verified intact.]" },
    { id: "project", name: "project.txt", size: "42 KB", content: "Semester Project Notes — Securing Small Classroom Wi-Fi." },
    { id: "marksheet", name: "marksheet.pdf", size: "210 KB", content: "Academic Marksheet (Clean Copy) — Integrity check: OK." }
  ];

  var ATTACHMENT_PAYLOAD = "Invoice_88421.pdf.exe::SIMULATED_HARMLESS_MARKER";
  var ATTACHMENT_HASH = globalThis.cySha256Hex(ATTACHMENT_PAYLOAD);

  var MAILS = {
    phish: {
      subject: "URGENT: Overdue Invoice #INV-88421 — Rs. 24,999 Due TODAY",
      fromName: "Global Billing Dept",
      fromAddr: "accounts@billing-docs-pay.example",
      replyTo: "support@fast-invoice-portal.example",
      spf: "FAIL",
      body: [
        "Hello,",
        "Your software renewal invoice #INV-88421 (Rs. 24,999) is overdue. Late fees apply within 2 hours.",
        "Open the attached invoice right away or verify your billing login using the portal link below."
      ],
      linkText: "https://billing.company.example/pay",
      linkActual: "http://steal-login.billing-docs-pay.example/form",
      attachment: "Invoice_88421.pdf.exe",
      suspicious: true
    },
    legit: {
      subject: "Weekly Project Check-in — Wednesday 3:00 PM",
      fromName: "Meera Nair (Team Lead)",
      fromAddr: "meera.nair@brightdesk.example",
      replyTo: "meera.nair@brightdesk.example",
      spf: "PASS",
      body: [
        "Hi Team,",
        "Sharing the short agenda for our regular Wednesday 3:00 PM check-in in Room B2.",
        "No reply or login is needed unless you want to add a topic."
      ],
      linkText: "https://portal.brightdesk.example/agenda",
      linkActual: "https://portal.brightdesk.example/agenda",
      attachment: "Wednesday_Agenda.pdf",
      suspicious: false
    }
  };

  var RANDOM_THREATS = [
    "WARNING: Backup check triggered — threatening to delete resume.pdf.locked first!",
    "ALERT: Deleting photo.jpg.locked unless 500 FAKE-COINS arrive (simulated demand)!",
    "THREAT: Attempting spread to Shared Drive \\\\OFFICE\\PUBLIC (simulated)...",
    "NOTICE: Fake ransom demand raised to 750 FAKE-COINS for stalling!",
    "ALERT: Preparing simulated wipe of marksheet.pdf.locked and project.txt.locked!",
    "WARNING: Unplugging Wi-Fi stops network spread — paying NEVER guarantees keys!",
    "THREAT: Simulated leak timer armed against 203.0.113.42 (TEST-NET-3)!"
  ];

  var state = {
    stage: 1,
    selectedMail: "phish",
    headersOpen: false,
    inspected: false,
    iocSolved: false,
    disconnected: false,
    reported: false,
    backupVerified: false,
    restored: false,
    openedIds: {},
    timerHandle: null,
    threatHandle: null,
    uploadHandle: null,
    uploadPct: 0,
    threatIdx: 0,
    blackoutHandles: [],
    timerSeconds: 47 * 3600 + 59 * 60 + 59
  };

  function el(id) { return document.getElementById(id); }

  function sanitizeSeed(raw) {
    return String(raw || "").replace(/[^a-fA-F0-9]/g, "").slice(0, 64);
  }

  function resolveSeedInfo() {
    var params = new URLSearchParams(window.location.search);
    var qSeed = sanitizeSeed(params.get("seed"));
    var envSeed = sanitizeSeed((window.__CYBERLAB_SIM__ && window.__CYBERLAB_SIM__.seed) || "");
    if (qSeed) return { seed: qSeed, custom: true, source: "URL ?seed=" };
    if (envSeed) return { seed: envSeed, custom: true, source: "CYBERLAB_SEED env" };
    return { seed: "demo-local-classroom", custom: false, source: "default demo seed" };
  }

  function computeFlag() {
    var info = resolveSeedInfo();
    var hash = globalThis.cySha256Hex("CFL-CTF-V2::" + info.seed + "::lab09");
    return { flag: "FLAG{lab09-" + hash.slice(0, 10) + "}", info: info };
  }

  function setStage(n) {
    state.stage = n;
    document.querySelectorAll(".stage").forEach(function (sec) {
      sec.classList.toggle("active", sec.id === "stage-" + n);
    });
    document.querySelectorAll(".stepper .step").forEach(function (st) {
      var num = Number(st.getAttribute("data-step"));
      st.classList.toggle("active", num === n);
      st.classList.toggle("done", num < n);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderMail() {
    var m = MAILS[state.selectedMail];
    var pane = el("mail-pane");
    pane.textContent = "";

    var title = document.createElement("h2");
    title.textContent = m.subject;
    pane.appendChild(title);

    var top = document.createElement("div");
    top.className = "row-between";
    var fromLine = document.createElement("div");
    fromLine.className = "small";
    var strong = document.createElement("strong");
    strong.textContent = m.fromName + " ";
    var addr = document.createElement("span");
    addr.className = "mono muted";
    addr.textContent = "<" + m.fromAddr + ">";
    fromLine.appendChild(strong);
    fromLine.appendChild(addr);

    var toggleHdr = document.createElement("button");
    toggleHdr.type = "button";
    toggleHdr.className = "btn btn-secondary btn-sm";
    toggleHdr.textContent = state.headersOpen ? "Hide Sender Details" : "Sender Details";
    toggleHdr.addEventListener("click", function () {
      state.headersOpen = !state.headersOpen;
      renderMail();
    });
    top.appendChild(fromLine);
    top.appendChild(toggleHdr);
    pane.appendChild(top);

    if (state.headersOpen) {
      var hdr = document.createElement("div");
      hdr.className = "header-box mono";
      var rows = [
        ["From:", m.fromAddr],
        ["Reply-To:", m.replyTo],
        ["SPF:", m.spf + (m.spf === "FAIL" ? " (Spoofed!)" : " (Verified)")]
      ];
      rows.forEach(function (r) {
        var k = document.createElement("strong"); k.textContent = r[0];
        var v = document.createElement("span"); v.textContent = r[1];
        if (m.suspicious && r[0] !== "From:") v.style.color = "#dc2626";
        hdr.appendChild(k); hdr.appendChild(v);
      });
      pane.appendChild(hdr);
    }

    m.body.forEach(function (pText) {
      var p = document.createElement("p");
      p.textContent = pText;
      p.style.fontSize = "0.9rem";
      p.style.lineHeight = "1.55";
      pane.appendChild(p);
    });

    // Safe Link Preview
    var linkBtn = document.createElement("button");
    linkBtn.type = "button";
    linkBtn.className = "btn btn-secondary btn-sm";
    linkBtn.textContent = "Preview Link: " + m.linkText;
    var previewBox = document.createElement("div");
    previewBox.className = "link-preview-box hidden mono";
    previewBox.textContent = "Real destination: " + m.linkActual;
    if (m.suspicious) previewBox.style.color = "#b91c1c";
    linkBtn.addEventListener("click", function () {
      previewBox.classList.toggle("hidden");
    });
    pane.appendChild(linkBtn);
    pane.appendChild(previewBox);

    // Attachment card
    var att = document.createElement("div");
    att.className = "attachment-card";
    var attLeft = document.createElement("div");
    var attName = document.createElement("div");
    attName.className = "mono";
    attName.style.fontWeight = "800";
    attName.textContent = m.attachment;
    var attMeta = document.createElement("div");
    attMeta.className = "small muted";
    attMeta.textContent = m.suspicious
      ? "Placeholder executable (safe — cannot run real code)"
      : "Expected meeting agenda PDF placeholder";
    attLeft.appendChild(attName);
    attLeft.appendChild(attMeta);

    var attBtns = document.createElement("div");
    attBtns.className = "btn-row";
    attBtns.style.marginTop = "0";
    if (m.suspicious) {
      var inspectBtn = document.createElement("button");
      inspectBtn.type = "button";
      inspectBtn.className = "btn btn-secondary btn-sm";
      inspectBtn.id = "inspect-phish-btn";
      inspectBtn.textContent = "Inspect Safely";
      inspectBtn.addEventListener("click", function () {
        state.inspected = true;
        renderMail();
      });

      var openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "btn btn-danger btn-sm";
      openBtn.id = "open-phish-btn";
      openBtn.textContent = "Open Attachment (Simulate Risk)";
      openBtn.addEventListener("click", startOutbreak);

      attBtns.appendChild(inspectBtn);
      attBtns.appendChild(openBtn);
    } else {
      var okNote = document.createElement("span");
      okNote.className = "badge badge-ok";
      okNote.textContent = "Legitimate File";
      attBtns.appendChild(okNote);
    }
    att.appendChild(attLeft);
    att.appendChild(attBtns);
    pane.appendChild(att);

    if (m.suspicious && state.inspected) {
      var box = document.createElement("div");
      box.className = "inspect-box";
      box.id = "inspect-results";
      var h = document.createElement("strong");
      h.textContent = "5 Red Flags Found — Do NOT Open Real Attachments Like This!";
      box.appendChild(h);
      var ul = document.createElement("ul");
      [
        "Double extension (.pdf.exe) pretends to be a PDF invoice.",
        "SPF Check = FAIL (sender server is not authorized).",
        "Reply-To domain mismatches the From address.",
        "Artificial urgency (\"within 2 hours\") pushes panic.",
        "Misleading link points to billing-docs-pay.example."
      ].forEach(function (t) {
        var li = document.createElement("li"); li.textContent = t; ul.appendChild(li);
      });
      box.appendChild(ul);
      var hashLine = document.createElement("div");
      hashLine.className = "mono small";
      hashLine.textContent = "Attachment SHA-256: " + ATTACHMENT_HASH.slice(0, 32) + "...";
      box.appendChild(hashLine);
      var demoBtn = document.createElement("button");
      demoBtn.type = "button";
      demoBtn.className = "btn btn-danger btn-sm";
      demoBtn.style.marginTop = "0.6rem";
      demoBtn.textContent = "Watch What Happens If a Coworker Clicks It ->";
      demoBtn.addEventListener("click", startOutbreak);
      box.appendChild(demoBtn);
      pane.appendChild(box);
    }
  }

  function stopBlackoutTimers() {
    state.blackoutHandles.forEach(function (h) { window.clearTimeout(h); });
    state.blackoutHandles = [];
    if (state.threatHandle) { window.clearInterval(state.threatHandle); state.threatHandle = null; }
    if (state.uploadHandle) { window.clearInterval(state.uploadHandle); state.uploadHandle = null; }
  }

  function closeBlackout(goToStage) {
    stopBlackoutTimers();
    var ov = el("blackout-overlay");
    ov.classList.add("hidden");
    ov.classList.remove("takeover");
    el("bo-pay-lesson").classList.add("hidden");
    if (typeof goToStage === "number") {
      setStage(goToStage);
    }
  }

  function formatTimer(secs) {
    var h = String(Math.floor(secs / 3600)).padStart(2, "0");
    var m = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
    var s = String(secs % 60).padStart(2, "0");
    return h + ":" + m + ":" + s;
  }

  function pushRandomThreat() {
    var pick = RANDOM_THREATS[Math.floor(Math.random() * RANDOM_THREATS.length)];
    el("bo-threat-text").textContent = pick;
    var line = document.createElement("div");
    line.textContent = "[" + new Date().toLocaleTimeString() + "] " + pick;
    var log = el("bo-threat-log");
    log.appendChild(line);
    log.scrollTop = log.scrollHeight;
  }

  function startOutbreak() {
    stopBlackoutTimers();
    setStage(2);

    // Populate Stage 2 backdrop immediately so exiting blackout shows the locked scene cleanly
    var timeline = el("attack-timeline");
    var fileBox = el("outbreak-files");
    timeline.textContent = "";
    fileBox.textContent = "";
    FILES.forEach(function (f) {
      var card = document.createElement("div");
      card.className = "file-item locked";
      card.id = "ob-" + f.id;
      card.innerHTML = "<span class='mono'>" + f.name + ".locked</span><span class='badge badge-danger'>LOCKED</span>";
      fileBox.appendChild(card);
    });
    [
      { text: "00:00 — Coworker opened Invoice_88421.pdf.exe (simulated loader).", hit: false },
      { text: "00:01 — Dropped harmless marker file: invoice_loader.sim", hit: false },
      { text: "00:02 — Simulated outbound alert logged to 203.0.113.42 (TEST-NET).", hit: true },
      { text: "00:03 — 4 practice files renamed to .locked with [SIMULATED_LOCKED] placeholder!", hit: true }
    ].forEach(function (ev) {
      var li = document.createElement("li");
      li.textContent = ev.text;
      if (ev.hit) li.className = "hit";
      timeline.appendChild(li);
    });
    el("go-contain-btn").disabled = false;

    // Show dramatic blackout takeover overlay
    var ov = el("blackout-overlay");
    ov.classList.remove("hidden", "takeover");
    el("bo-console-phase").classList.remove("hidden");
    el("bo-ransom-phase").classList.add("hidden");
    el("bo-pay-lesson").classList.add("hidden");
    el("bo-log").textContent = "";
    el("bo-threat-log").textContent = "";
    state.uploadPct = 0;
    el("bo-upload-pct").textContent = "0%";
    el("bo-upload-bar").style.width = "0%";

    var bootLines = [
      { d: 180, cls: "", txt: "> Executing Invoice_88421.pdf.exe ..." },
      { d: 520, cls: "bo-ok", txt: "> [!] Warning: disguised executable detected (double extension)" },
      { d: 900, cls: "bo-ok", txt: "> [!] Writing marker: invoice_loader.sim" },
      { d: 1280, cls: "bo-hit", txt: "> [!] Connecting to 203.0.113.42 (RFC 5737 TEST-NET simulation)..." },
      { d: 1620, cls: "bo-hit", txt: "> [!] resume.pdf -> resume.pdf.locked [SIMULATED_LOCKED]" },
      { d: 1840, cls: "bo-hit", txt: "> [!] photo.jpg -> photo.jpg.locked [SIMULATED_LOCKED]" },
      { d: 2050, cls: "bo-hit", txt: "> [!] project.txt -> project.txt.locked [SIMULATED_LOCKED]" },
      { d: 2260, cls: "bo-hit", txt: "> [!] marksheet.pdf -> marksheet.pdf.locked [SIMULATED_LOCKED]" }
    ];

    bootLines.forEach(function (item) {
      state.blackoutHandles.push(window.setTimeout(function () {
        var row = document.createElement("div");
        if (item.cls) row.className = item.cls;
        row.textContent = item.txt;
        el("bo-log").appendChild(row);
      }, item.d));
    });

    // Switch to full crimson ransom threat screen
    state.blackoutHandles.push(window.setTimeout(function () {
      ov.classList.add("takeover");
      el("bo-console-phase").classList.add("hidden");
      el("bo-ransom-phase").classList.remove("hidden");
      pushRandomThreat();
      state.threatHandle = window.setInterval(pushRandomThreat, 2600);
      state.uploadHandle = window.setInterval(function () {
        state.uploadPct = Math.min(94, state.uploadPct + 4 + Math.floor(Math.random() * 6));
        el("bo-upload-pct").textContent = state.uploadPct + "%";
        el("bo-upload-bar").style.width = state.uploadPct + "%";
      }, 900);
    }, 2650));

    if (state.timerHandle) window.clearInterval(state.timerHandle);
    state.timerSeconds = 47 * 3600 + 59 * 60 + 59;
    el("fake-timer").textContent = formatTimer(state.timerSeconds);
    el("bo-timer").textContent = formatTimer(state.timerSeconds);
    state.timerHandle = window.setInterval(function () {
      if (state.timerSeconds > 0) state.timerSeconds -= 1;
      var formatted = formatTimer(state.timerSeconds);
      el("fake-timer").textContent = formatted;
      el("bo-timer").textContent = formatted;
    }, 1000);
  }

  function renderRecoveryLists() {
    var locked = el("locked-list");
    var backup = el("backup-list");
    var rec = el("recovered-list");
    locked.textContent = "";
    backup.textContent = "";
    rec.textContent = "";

    FILES.forEach(function (f) {
      var l = document.createElement("div");
      l.className = "file-item locked";
      l.innerHTML = "<span class='mono'>" + f.name + ".locked</span><span class='badge badge-danger'>[SIMULATED_LOCKED]</span>";
      locked.appendChild(l);

      var hash = globalThis.cySha256Hex("CLEAN_BACKUP::" + f.name).slice(0, 12);
      var b = document.createElement("div");
      b.className = "file-item";
      b.innerHTML = "<span class='mono'>" + f.name + "</span><span class='mono small muted'>" +
        (state.backupVerified ? "OK " + hash : f.size) + "</span>";
      backup.appendChild(b);

      if (state.restored) {
        var rBtn = document.createElement("button");
        rBtn.type = "button";
        var opened = Boolean(state.openedIds[f.id]);
        rBtn.className = "file-item file-btn" + (opened ? " opened" : "");
        rBtn.setAttribute("data-rec", f.id);
        rBtn.innerHTML = "<span class='mono'><strong>" + f.name + "</strong></span><span class='badge " +
          (opened ? "badge-ok'>Opened" : "badge-neutral'>Open") + "</span>";
        rBtn.addEventListener("click", function () {
          state.openedIds[f.id] = true;
          var p = el("file-preview");
          p.classList.remove("hidden");
          p.textContent = f.name + " (Verified Clean Copy): " + f.content;
          renderRecoveryLists();
          updateRecoveryProgress();
        });
        rec.appendChild(rBtn);
      }
    });
  }

  function updateRecoveryProgress() {
    var count = Object.keys(state.openedIds).length;
    el("opened-count").textContent = count + " / 4 opened";
    el("opened-count").className = "badge " + (count === 4 ? "badge-ok" : "badge-neutral");
    el("go-flag-btn").disabled = count < 4;
  }

  function resetAll() {
    if (state.timerHandle) window.clearInterval(state.timerHandle);
    closeBlackout();
    state.selectedMail = "phish";
    state.headersOpen = false;
    state.inspected = false;
    state.iocSolved = false;
    state.disconnected = false;
    state.reported = false;
    state.backupVerified = false;
    state.restored = false;
    state.openedIds = {};

    el("ioc-domain").value = "";
    el("ioc-ext").value = "";
    el("ioc-feedback").textContent = "";
    el("contain-feedback").textContent = "";
    el("disconnect-btn").disabled = true;
    el("report-it-btn").disabled = true;
    el("go-recover-btn").disabled = true;
    el("net-badge").textContent = "CONNECTED (Spreading!)";
    el("net-badge").className = "badge badge-danger";
    el("net-dot").classList.remove("stopped");
    el("backup-badge").textContent = "Unverified";
    el("backup-badge").className = "badge badge-neutral";
    el("restore-btn").disabled = true;
    el("restore-bar").style.width = "0%";
    el("restore-pct").textContent = "0% restored";
    el("recovered-panel").classList.add("hidden");
    el("file-preview").classList.add("hidden");
    el("go-flag-btn").disabled = true;

    document.querySelectorAll(".mail-row").forEach(function (r) {
      r.classList.toggle("selected", r.getAttribute("data-mail") === "phish");
    });
    renderMail();
    renderRecoveryLists();
    setStage(1);
  }

  document.addEventListener("DOMContentLoaded", function () {
    el("ioc-hash-note").textContent = "Attachment SHA-256: " + ATTACHMENT_HASH.slice(0, 28) + "...";

    document.querySelectorAll(".mail-row").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll(".mail-row").forEach(function (b) { b.classList.remove("selected"); });
        btn.classList.add("selected");
        state.selectedMail = btn.getAttribute("data-mail");
        state.headersOpen = false;
        renderMail();
      });
    });

    el("go-contain-btn").addEventListener("click", function () { setStage(3); });

    el("check-ioc-btn").addEventListener("click", function () {
      var dom = el("ioc-domain").value;
      var ext = el("ioc-ext").value;
      var fb = el("ioc-feedback");
      if (dom === "billing-docs-pay.example" && ext === ".pdf.exe") {
        state.iocSolved = true;
        fb.textContent = "Correct! Spoofed domain + .pdf.exe double extension identified.";
        fb.className = "feedback ok";
        el("disconnect-btn").disabled = false;
      } else {
        fb.textContent = "Not quite — check the phishing sender domain and attachment extension.";
        fb.className = "feedback err";
      }
    });

    el("disconnect-btn").addEventListener("click", function () {
      state.disconnected = true;
      el("net-badge").textContent = "DISCONNECTED (Safe)";
      el("net-badge").className = "badge badge-ok";
      el("net-dot").classList.add("stopped");
      el("disconnect-btn").disabled = true;
      el("report-it-btn").disabled = false;
      el("contain-feedback").textContent = "Virtual network cut — simulated spread halted!";
      el("contain-feedback").className = "feedback ok";
    });

    el("report-it-btn").addEventListener("click", function () {
      state.reported = true;
      var ticket = "IT-" + (1000 + Math.floor(Math.random() * 9000));
      el("report-it-btn").disabled = true;
      el("go-recover-btn").disabled = false;
      el("contain-feedback").textContent = "Reported (" + ticket + ")! IT confirmed environment is CLEANED.";
      el("contain-feedback").className = "feedback ok";
    });

    el("go-recover-btn").addEventListener("click", function () {
      renderRecoveryLists();
      setStage(4);
    });

    el("verify-backup-btn").addEventListener("click", function () {
      state.backupVerified = true;
      el("backup-badge").textContent = "SHA-256 Verified OK";
      el("backup-badge").className = "badge badge-ok";
      el("restore-btn").disabled = false;
      renderRecoveryLists();
    });

    el("restore-btn").addEventListener("click", function () {
      el("restore-btn").disabled = true;
      var pct = 0;
      var iv = window.setInterval(function () {
        pct = Math.min(100, pct + 25);
        el("restore-bar").style.width = pct + "%";
        el("restore-pct").textContent = pct + "% restored";
        if (pct >= 100) {
          window.clearInterval(iv);
          state.restored = true;
          el("recovered-panel").classList.remove("hidden");
          renderRecoveryLists();
          updateRecoveryProgress();
        }
      }, 150);
    });

    el("go-flag-btn").addEventListener("click", function () {
      var res = computeFlag();
      el("flag-value").textContent = res.flag;
      el("seed-note").textContent = res.info.custom
        ? "Derived using " + res.info.source + " (matches Lab 09 formula)."
        : "Using default demo seed. Pass CYBERLAB_SEED=\"$(cat ~/.cyberlab/seed)\" or ?seed=<hex> for your unique learner flag.";
      setStage(5);
    });

    el("copy-flag-btn").addEventListener("click", function () {
      var flag = el("flag-value").textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(flag).catch(function () {});
      }
      el("copy-flag-btn").textContent = "Copied!";
      window.setTimeout(function () { el("copy-flag-btn").textContent = "Copy Flag"; }, 1400);
    });

    el("theme-toggle").addEventListener("click", function () {
      var dark = document.documentElement.classList.toggle("dark");
      el("theme-toggle").textContent = dark ? "Light Mode" : "Dark Mode";
    });

    el("reset-btn").addEventListener("click", resetAll);
    el("replay-btn").addEventListener("click", resetAll);

    // Blackout overlay controls (always escapable)
    el("bo-escape-btn").addEventListener("click", function () { closeBlackout(2); });
    el("bo-recover-btn").addEventListener("click", function () { closeBlackout(3); });
    el("bo-pay-trap-btn").addEventListener("click", function () {
      el("bo-pay-lesson").classList.remove("hidden");
      pushRandomThreat();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !el("blackout-overlay").classList.contains("hidden")) {
        closeBlackout(2);
      }
    });

    renderMail();
    renderRecoveryLists();
  });
})();

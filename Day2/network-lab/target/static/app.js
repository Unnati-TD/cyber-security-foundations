"use strict";

const requestBody = document.getElementById("requestBody");
const reqCount = document.getElementById("reqCount");
const lastResponse = document.getElementById("lastResponse");
const liveStatus = document.getElementById("liveStatus");

function makeCell(text) {
  const td = document.createElement("td");
  td.textContent = text;
  return td;
}

function renderRequests(items) {
  reqCount.textContent = `${items.length} request${items.length === 1 ? "" : "s"}`;
  requestBody.textContent = "";

  if (!items.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 8;
    td.className = "empty";
    td.textContent = "Waiting for incoming requests...";
    tr.appendChild(td);
    requestBody.appendChild(tr);
    return;
  }

  for (const item of items) {
    const tr = document.createElement("tr");
    tr.appendChild(makeCell(String(item.id)));
    tr.appendChild(makeCell(item.time));
    tr.appendChild(makeCell(`${item.service}:${item.port}`));
    tr.appendChild(makeCell(item.method));
    tr.appendChild(makeCell(item.path));
    tr.appendChild(makeCell(item.client));
    tr.appendChild(makeCell(item.userAgent || item.headers?.Protocol || "-"));
    tr.appendChild(makeCell(String(item.status)));
    requestBody.appendChild(tr);
  }
}

async function pollRequests() {
  try {
    const res = await fetch("/api/requests", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    renderRequests(Array.isArray(data.requests) ? data.requests : []);
    liveStatus.textContent = "Live · Polling";
  } catch (err) {
    liveStatus.textContent = "Reconnecting...";
  }
}

async function sendAction(action) {
  try {
    let res;
    if (action === "echo-get") {
      res = await fetch("/api/echo?from=browser&lesson=day2", { cache: "no-store" });
    } else if (action === "echo-status") {
      res = await fetch("/status-check", { cache: "no-store" });
    } else if (action === "echo-post") {
      res = await fetch("/api/echo?from=browser-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student: "day2-learner", topic: "http-packets" }),
      });
    } else {
      return;
    }
    const data = await res.json();
    lastResponse.textContent = JSON.stringify(data, null, 2);
    await pollRequests();
  } catch (err) {
    lastResponse.textContent = `Request failed: ${err.message}`;
  }
}

document.querySelectorAll("[data-action]").forEach((btn) => {
  btn.addEventListener("click", () => sendAction(btn.dataset.action));
});

document.getElementById("refreshBtn").addEventListener("click", pollRequests);

document.getElementById("clearBtn").addEventListener("click", async () => {
  await fetch("/api/clear", { method: "POST" });
  lastResponse.textContent = "Request log cleared.";
  await pollRequests();
});

const portalLink = document.getElementById("portalLink");
if (portalLink && window.location.hostname) {
  portalLink.href = `http://${window.location.hostname}:8081`;
}

pollRequests();
setInterval(pollRequests, 2000);

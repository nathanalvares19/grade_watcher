// Paste into the DevTools console of a logged-in pulse.iith.ac.in tab (sessionStorage is per tab).
// Keep the tab open and the laptop awake.
const TOPIC = "grades-CHANGE-ME-4821"; // anyone who knows this name can read it: make it random
// roll number is the token's "sub" claim (base64url -> base64 for atob)
const ROLL = JSON.parse(
  atob(sessionStorage.getItem("disha.access_token").split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
).sub;
const API = `/api/feedback/${ROLL}/grades-visibility?period_name=JUL-NOV%202026`;
// the site silences console.log/warn; a blank iframe has an untouched console
const frame = document.body.appendChild(document.createElement("iframe"));
frame.style.display = "none";
const { log, warn } = frame.contentWindow.console;
const ping = (msg) =>
  fetch("https://ntfy.sh/" + TOPIC, { method: "POST", body: msg });
const get = () =>
  fetch(API, {
    headers: {
      Authorization: "Bearer " + sessionStorage.getItem("disha.access_token"),
    },
  });

// access token lasts 15 min; swap the refresh token for a new pair, like the site does
async function refresh() {
  const r = await fetch("/api/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      refresh_token: sessionStorage.getItem("disha.refresh_token"),
    }),
  });
  if (r.status >= 500) throw new Error("server busy: HTTP " + r.status);
  if (!r.ok) return false;
  const d = await r.json();
  sessionStorage.setItem("disha.access_token", d.access_token);
  sessionStorage.setItem("disha.refresh_token", d.refresh_token); // old one stops working
  return true;
}

let seen = null; // grade count at the last check

async function check() {
  try {
    let r = await get();
    if (r.status === 401 && (await refresh())) r = await get();
    if (r.status >= 500) throw new Error("server busy: HTTP " + r.status); // overloaded, retry
    const data = await r.json().catch(() => ({})); // login page HTML -> {}
    const n = data.grades && Object.keys(data.grades).length; // works for object or array
    if (typeof n !== "number")
      return ping(
        `Grade watcher stopped: HTTP ${r.status}, unexpected response (logged out?)`,
      );
    if (seen !== null && n > seen) ping(`New grade out! ${n} courses graded now`);
    seen = n;
    log("graded:", n, new Date().toLocaleTimeString());
  } catch (e) {
    warn("retrying:", e.message); // wifi blip or busy server: keep going
  }
  setTimeout(check, 60e3); // every 1 min
}
check();

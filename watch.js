const TOPIC = "grades-CHANGE-ME-4821";

const token = (kind) => sessionStorage.getItem(`disha.${kind}_token`);

const ROLL = JSON.parse(
  atob(token("access").split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
).sub;

const API = `/api/feedback/${ROLL}/grades-visibility?period_name=JUL-NOV%202026`;

const { log, warn } = document.body.appendChild(
  Object.assign(document.createElement("iframe"), { hidden: true }),
).contentWindow.console;

const ping = (body) =>
  fetch(`https://ntfy.sh/${TOPIC}`, {
    method: "POST",
    body,
    headers: { Priority: "high" },
  });

const get = () =>
  fetch(API, { headers: { Authorization: `Bearer ${token("access")}` } });

async function refresh() {
  const r = await fetch("/api/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: token("refresh") }),
  });
  if (r.status >= 500) throw new Error(`HTTP ${r.status}`);
  if (!r.ok) return false;
  const d = await r.json();
  sessionStorage.setItem("disha.access_token", d.access_token);
  sessionStorage.setItem("disha.refresh_token", d.refresh_token);
  return true;
}

let seen = null;

async function check() {
  try {
    let r = await get();
    if (r.status === 401 && (await refresh())) r = await get();
    if (r.status >= 500) throw new Error(`HTTP ${r.status}`);
    const { grades } = await r.json().catch(() => ({}));
    if (!grades)
      return ping(`Grade watcher stopped: HTTP ${r.status} (logged out?)`);
    const graded = Object.values(grades).filter((g) => g.letter_grade);
    const added = seen ? graded.filter((g) => !seen.has(g.course_code)) : [];
    if (added.length) ping(`New grade out! ${graded.length} courses graded`);
    for (const g of added) log(`new grade: ${g.course_name} - ${g.letter_grade}`);
    seen = new Set(graded.map((g) => g.course_code));
    log("graded:", graded.length, new Date().toLocaleTimeString());
  } catch (e) {
    warn("retrying:", e.message);
  }
  setTimeout(check, 60e3);
}

check();

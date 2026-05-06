
const EXTERNAL_API = "http://20.207.122.201/evaluation-service/notifications";

const ACCESS_CODE = "BTCDqT";

const AUTH_URL = "http://20.207.122.201/evaluation-service/auth";
const AUTH_PAYLOAD = {
  email: "mohammedihsaan.a.2023.aids@ritchennai.edu.in",
  name: "mohammed ihsaan a",
  rollNo: "2117230070086",
  accessCode: "BTCDqT",
  clientID: "a6678678-35c7-4535-b9ca-9b8a60f10713",
  clientSecret: "EDKZUXyKASrFAqyu",
};

async function getAuthToken() {
  try {
    const resp = await fetch(AUTH_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(AUTH_PAYLOAD),
    });
    if (!resp.ok) {
      const txt = await resp.text();
      throw new Error(`Auth failed: ${resp.status} ${txt}`);
    }
    const j = await resp.json();
    return (
      j.token ||
      j.accessToken ||
      j.access_token ||
      j.data?.token ||
      j.data?.accessToken
    );
  } catch (e) {
    console.error("Error authenticating:", e.message);
    throw e;
  }
}

function weightForType(type) {
  const t = (type || "").toLowerCase();
  if (t === "placement") return 3;
  if (t === "result") return 2;
  return 1; // event or others
}

function parseTimestamp(ts) {
  if (!ts) return Date.now();
  
  const fixed = String(ts)
    .replace(/\s+:\s+/, ":")
    .trim();
  const parsed = Date.parse(fixed);
  if (isNaN(parsed)) {
    
    const tryDate = Date.parse(fixed + "T00:00:00Z");
    return isNaN(tryDate) ? Date.now() : tryDate;
  }
  return parsed;
}

export default async function handler(req, res) {
  try {
    const {
      limit = "50",
      page = "1",
      notification_type = "",
      top_n,
    } = req.query;

   const perPage = 10;
    let items = [];

    const bearer = await getAuthToken();

    async function fetchPage(p) {
      const u = new URL(EXTERNAL_API);
      u.searchParams.set("access_code", ACCESS_CODE);
      u.searchParams.set("limit", String(perPage));
      u.searchParams.set("page", String(p));
      if (notification_type)
        u.searchParams.set("notification_type", notification_type);
      const resp = await fetch(u.toString(), {
        headers: { Authorization: `Bearer ${bearer}` },
      });
      if (!resp.ok) {
        const errText = await resp.text();
        throw new Error(`Upstream error ${resp.status}: ${errText}`);
      }
      const json = await resp.json();
      return Array.isArray(json.notifications) ? json.notifications : [];
    }

    if (top_n) {
      const needed = Math.max(1, parseInt(top_n, 10) || 10);
      let pageIdx = 1;
      while (items.length < needed) {
        const batch = await fetchPage(pageIdx);
        if (!Array.isArray(batch) || batch.length === 0) break;
        items = items.concat(batch);
        if (batch.length < perPage) break;
        pageIdx += 1;
      }
    } else {
      const requested = Math.max(1, parseInt(limit, 10) || 50);
      const pagesNeeded = Math.ceil(requested / perPage);
      for (let p = 1; p <= pagesNeeded; p++) {
        const batch = await fetchPage(p);
        if (!Array.isArray(batch) || batch.length === 0) break;
        items = items.concat(batch);
        if (batch.length < perPage) break;
      }
    }

    const scored = items.map((n) => {
      const weight = weightForType(n.Type);
      const ts = parseTimestamp(n.Timestamp);
      const score = weight * 1e12 + ts;
      return { ...n, _score: score, _ts: ts };
    });

    if (top_n) {
      const k = Math.max(1, parseInt(top_n, 10) || 10);
      scored.sort((a, b) => b._score - a._score);
      return res.status(200).json({ notifications: scored.slice(0, k) });
    }

    const lim = Math.max(1, Math.min(1000, parseInt(limit, 10) || 50));
    const pg = Math.max(1, parseInt(page, 10) || 1);
    const start = (pg - 1) * lim;
    const paged = scored.slice(start, start + lim);
    return res.status(200).json({ notifications: paged, total: scored.length });
  } catch (err) {
    console.error("Error fetching notifications:", err);
    return res
      .status(500)
      .json({ error: "Internal server error", details: err.message });
  }
}

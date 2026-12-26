import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
const base = import.meta.dirname;
const dir =
  process.env.RAILWAY_VOLUME_MOUNT_PATH ||
  process.env.DATA_DIR ||
  path.join(base, "..", "data");
  fs.mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(path.join(dir, "events.sqlite"));
db.exec(
  `CREATE TABLE IF NOT EXISTS admin (id INTEGER PRIMARY KEY, salt TEXT, hash TEXT); CREATE TABLE IF NOT EXISTS enquiries (id INTEGER PRIMARY KEY, created TEXT, payload TEXT, status TEXT DEFAULT 'New'); CREATE TABLE IF NOT EXISTS photos (id INTEGER PRIMARY KEY, title TEXT, category TEXT, mime TEXT, bytes BLOB); CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, expires INTEGER);`,
);
const password = process.env.ADMIN_PASSWORD;
if (!db.prepare("SELECT id FROM admin").get()) {
  if (!password || password.length < 12) {
    console.error(
      "First run: set ADMIN_PASSWORD to a unique password of at least 12 characters. See README.",
    );
    process.exit(1);
  }
  const salt = randomBytes(16).toString("hex");
  db.prepare("INSERT INTO admin VALUES(1,?,?)").run(
    salt,
    scryptSync(password, salt, 64).toString("hex"),
  );
}
db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;");
const attempts = new Map();
const secure = process.env.SECURE_COOKIE === "1";
const cookie = (v, age) =>
  `yesh_session=${v}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${secure ? "; Secure" : ""}`;
const token = (req) =>
  req.headers.cookie?.match(/(?:^|; )yesh_session=([a-f0-9]+)/)?.[1];
const auth = (req) =>
  !!db
    .prepare("SELECT token FROM sessions WHERE token=? AND expires>?")
    .get(token(req) || "", Date.now());
const json = (res, status, data) => {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(data));
};
async function body(req, max = 8_000_000) {
  let chunks = [],
    size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > max) throw Error("Request too large");
    chunks.push(c);
  }
  return JSON.parse(Buffer.concat(chunks).toString());
}
const categories = [
  "Weddings",
  "Birthdays",
  "Corporate Events",
  "Engagements",
  "Anniversaries",
  "Private Events",
];
http
  .createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    const u = new URL(req.url, "http://localhost");
    const p = u.pathname;
    try {
      if (
        !["GET", "HEAD"].includes(req.method) &&
        req.headers.origin &&
        req.headers.origin !== `http://${req.headers.host}` &&
        req.headers.origin !== `https://${req.headers.host}` &&
        !((process.env.DEV_ORIGIN || "") === req.headers.origin)
      )
        return json(res, 403, { error: "Invalid origin" });
      if (p === "/api/health" && req.method === "GET")
        return json(res, 200, { ok: true });
      if (p === "/api/login" && req.method === "POST") {
        const ip = req.socket.remoteAddress;
        const a = attempts.get(ip) || { count: 0, until: 0 };
        if (a.until > Date.now() && a.count >= 5)
          return json(res, 429, { error: "Try again in 15 minutes" });
        if (a.until < Date.now()) {
          a.count = 0;
          a.until = Date.now() + 900000;
        }
        const b = await body(req, 10000);
        const row = db.prepare("SELECT * FROM admin").get();
        if (
          typeof b.password !== "string" ||
          !timingSafeEqual(
            scryptSync(b.password, row.salt, 64),
            Buffer.from(row.hash, "hex"),
          )
        ) {
          a.count++;
          attempts.set(ip, a);
          return json(res, 401, { error: "Invalid password" });
        }
        attempts.delete(ip);
        const t = randomBytes(32).toString("hex");
        db.prepare("DELETE FROM sessions WHERE expires<?").run(Date.now());
        db.prepare("INSERT INTO sessions VALUES(?,?)").run(
          t,
          Date.now() + 28800000,
        );
        res.setHeader("Set-Cookie", cookie(t, 28800));
        return json(res, 200, { ok: true });
      }
      if (p === "/api/enquiries" && req.method === "POST") {
        const b = await body(req, 30000);
        for (const k of ["name", "email", "phone", "event", "message"])
          if (typeof b[k] !== "string" || b[k].length > 3000)
            return json(res, 400, { error: "Invalid form" });
        if (
          !b.name.trim() ||
          !/^\S+@\S+\.\S+$/.test(b.email) ||
          !b.phone.trim() ||
          !categories.includes(b.event)
        )
          return json(res, 400, { error: "Check required fields" });
        const payload = {};
        for (const k of [
          "name",
          "email",
          "phone",
          "event",
          "message",
          "date",
          "guests",
          "venue",
          "budget",
        ])
          payload[k] = String(b[k] || "").slice(0, 3000);
        db.prepare("INSERT INTO enquiries(created,payload) VALUES(?,?)").run(
          new Date().toISOString(),
          JSON.stringify(payload),
        );
        return json(res, 201, { ok: true });
      }
      if (p === "/api/photos" && req.method === "GET")
        return json(
          res,
          200,
          db
            .prepare("SELECT id,title,category FROM photos ORDER BY id DESC")
            .all(),
        );
      if (/^\/media\/\d+$/.test(p)) {
        const r = db
          .prepare("SELECT mime,bytes FROM photos WHERE id=?")
          .get(Number(p.split("/").pop()));
        if (!r) {
          res.writeHead(404);
          return res.end();
        }
        res.writeHead(200, { "Content-Type": r.mime });
        return res.end(r.bytes);
      }
      if (p.startsWith("/api/admin")) {
        if (!auth(req)) return json(res, 401, { error: "Sign in required" });
        if (p === "/api/admin/logout" && req.method === "POST") {
          db.prepare("DELETE FROM sessions WHERE token=?").run(token(req));
          res.setHeader("Set-Cookie", cookie("", 0));
          return json(res, 200, { ok: true });
        }
        if (p === "/api/admin/enquiries" && req.method === "GET")
          return json(
            res,
            200,
            db
              .prepare("SELECT * FROM enquiries ORDER BY id DESC")
              .all()
              .map((r) => ({
                ...r,
                ...JSON.parse(r.payload),
                payload: undefined,
              })),
          );
        if (
          /^\/api\/admin\/enquiries\/\d+$/.test(p) &&
          req.method === "PATCH"
        ) {
          const b = await body(req);
          if (
            !["New", "Contacted", "Quoted", "Booked", "Closed"].includes(
              b.status,
            )
          )
            return json(res, 400, { error: "Invalid status" });
          db.prepare("UPDATE enquiries SET status=? WHERE id=?").run(
            b.status,
            Number(p.split("/").pop()),
          );
          return json(res, 200, { ok: true });
        }
        if (p === "/api/admin/photos" && req.method === "POST") {
          const b = await body(req);
          const bytes = Buffer.from(b.data || "", "base64");
          let mime =
            bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
              ? "image/jpeg"
              : bytes
                    .subarray(0, 8)
                    .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
                ? "image/png"
                : bytes.toString("ascii", 0, 4) === "RIFF" &&
                    bytes.toString("ascii", 8, 12) === "WEBP"
                  ? "image/webp"
                  : null;
          if (
            !mime ||
            bytes.length > 5_000_000 ||
            !categories.includes(b.category) ||
            typeof b.title !== "string" ||
            !b.title.trim()
          )
            return json(res, 400, {
              error: "Use JPEG, PNG or WebP under 5 MB and enter a title",
            });
          db.prepare(
            "INSERT INTO photos(title,category,mime,bytes) VALUES(?,?,?,?)",
          ).run(b.title.slice(0, 150), b.category, mime, bytes);
          return json(res, 201, { ok: true });
        }
        if (/^\/api\/admin\/photos\/\d+$/.test(p) && req.method === "DELETE") {
          db.prepare("DELETE FROM photos WHERE id=?").run(
            Number(p.split("/").pop()),
          );
          return json(res, 200, { ok: true });
        }
        return json(res, 404, { error: "Not found" });
      }
      const dist = path.resolve(base, "../dist");
      const file = path.resolve(dist, "." + (p === "/" ? "/index.html" : p));
      if (
        file.startsWith(dist + path.sep) &&
        fs.existsSync(file) &&
        fs.statSync(file).isFile()
      ) {
        const mime = {
          ".html": "text/html; charset=utf-8",
          ".js": "text/javascript",
          ".css": "text/css",
          ".svg": "image/svg+xml",
          ".jpg": "image/jpeg",
          ".png": "image/png",
          ".webp": "image/webp",
        };
        res.writeHead(200, {
          "Content-Type":
            mime[path.extname(file)] || "application/octet-stream",
        });
        return res.end(fs.readFileSync(file));
      }
      return json(res, 404, { error: "Not found" });
    } catch (e) {
      console.error(e.message);
      return json(res, 400, { error: "Unable to process request" });
    }
  })
  .listen(
  Number(process.env.PORT || 5173),
  process.env.HOST || "0.0.0.0",
  () =>
    console.log(
      "Yesh Events running on port " +
      (process.env.PORT || 5173)
    ),
);

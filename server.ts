import crypto from "crypto";
import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

interface AdminSession {
  username: string;
  createdAt: number;
}

const ADMIN_SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const adminSessions = new Map<string, AdminSession>();

// Optional one-time fallback admin hash claimed in preview when AGROMAXX_ADMIN_PASSWORD is unset.
// Always overridden when process.env.AGROMAXX_ADMIN_PASSWORD is configured.
let claimedAdmin: { username: string; salt: string; hashHex: string } | null = null;

function sha256Buffer(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

function safeEqualString(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256Buffer(a), sha256Buffer(b));
}

function pruneExpiredSessions() {
  const now = Date.now();
  for (const [token, session] of adminSessions.entries()) {
    if (now - session.createdAt > ADMIN_SESSION_TTL_MS) {
      adminSessions.delete(token);
    }
  }
}

function getEnvAdminCredentials() {
  const username = (process.env.AGROMAXX_ADMIN_USERNAME || "admin").trim() || "admin";
  const password = process.env.AGROMAXX_ADMIN_PASSWORD || "";
  return { username, password, hasEnvPassword: password.length > 0 };
}

function verifyClaimedPassword(password: string, salt: string, hashHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hashHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // Admin status endpoint (never exposes secrets)
  app.get("/api/admin/status", (_req, res) => {
    const { hasEnvPassword } = getEnvAdminCredentials();
    res.json({
      configured: hasEnvPassword || claimedAdmin !== null,
      envConfigured: hasEnvPassword,
      canClaimInitialSetup: !hasEnvPassword && claimedAdmin === null,
    });
  });

  // One-time preview admin password claim (only active when AGROMAXX_ADMIN_PASSWORD is unset)
  app.post("/api/admin/setup", (req, res) => {
    const { hasEnvPassword } = getEnvAdminCredentials();
    if (hasEnvPassword || claimedAdmin !== null) {
      res.status(409).json({
        success: false,
        error: "Admin access is already configured.",
      });
      return;
    }

    const rawUsername = typeof req.body?.username === "string" ? req.body.username.trim() : "admin";
    const rawPassword = typeof req.body?.password === "string" ? req.body.password : "";

    if (rawUsername.length < 3 || rawUsername.length > 40) {
      res.status(400).json({
        success: false,
        error: "Admin username must be 3–40 characters.",
      });
      return;
    }
    if (rawPassword.length < 6 || rawPassword.length > 128) {
      res.status(400).json({
        success: false,
        error: "Admin password must be at least 6 characters.",
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString("hex");
    const hashHex = crypto.scryptSync(rawPassword, salt, 64).toString("hex");
    claimedAdmin = { username: rawUsername, salt, hashHex };

    pruneExpiredSessions();
    const token = crypto.randomBytes(32).toString("hex");
    adminSessions.set(token, { username: rawUsername, createdAt: Date.now() });

    res.json({
      success: true,
      username: rawUsername,
      token,
    });
  });

  // Admin login verified strictly on the server
  app.post("/api/admin/login", (req, res) => {
    const rawUsername = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const rawPassword = typeof req.body?.password === "string" ? req.body.password : "";

    if (!rawUsername || !rawPassword) {
      res.status(400).json({
        success: false,
        error: "Admin username and password are required.",
      });
      return;
    }

    const { username: envUser, password: envPassword, hasEnvPassword } = getEnvAdminCredentials();

    let valid = false;
    let resolvedUsername = rawUsername;

    if (hasEnvPassword) {
      const userOk = safeEqualString(rawUsername, envUser);
      const passOk = safeEqualString(rawPassword, envPassword);
      valid = userOk && passOk;
      resolvedUsername = envUser;
    } else if (claimedAdmin !== null) {
      const userOk = safeEqualString(rawUsername, claimedAdmin.username);
      const passOk = verifyClaimedPassword(rawPassword, claimedAdmin.salt, claimedAdmin.hashHex);
      valid = userOk && passOk;
      resolvedUsername = claimedAdmin.username;
    } else {
      res.status(503).json({
        success: false,
        error: "Admin password is not configured. Set AGROMAXX_ADMIN_PASSWORD in Secrets or claim initial setup below.",
      });
      return;
    }

    if (!valid) {
      res.status(401).json({
        success: false,
        error: "Invalid admin username or password.",
      });
      return;
    }

    pruneExpiredSessions();
    const token = crypto.randomBytes(32).toString("hex");
    adminSessions.set(token, { username: resolvedUsername, createdAt: Date.now() });

    res.json({
      success: true,
      username: resolvedUsername,
      token,
    });
  });

  // Admin logout invalidates the Bearer token in memory
  app.post("/api/admin/logout", (req, res) => {
    const authHeader = req.headers.authorization || "";
    if (authHeader.startsWith("Bearer ")) {
      const token = authHeader.slice(7).trim();
      adminSessions.delete(token);
    }
    res.json({ success: true });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.resolve(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AgroMaxx server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start AgroMaxx server:", err);
  process.exit(1);
});

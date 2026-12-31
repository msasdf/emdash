/**
 * First-run bootstrap.
 *
 * EmDash's setup wizard only accepts a passkey (or an OAuth provider) for the
 * first admin account. This script creates that first admin directly in the
 * SQLite database from ADMIN_EMAIL, so the site can be used with the built-in
 * "Sign in with email link" (magic link) login instead of a passkey.
 *
 * It is idempotent: it only acts when the users table is empty.
 */

import { DatabaseSync } from "node:sqlite";
import { randomBytes } from "node:crypto";

const port = process.env.PORT || "4321";
const dbPath = process.env.EMDASH_DB_PATH || "./data/emdash.db";
const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const adminName = (process.env.ADMIN_NAME || "").trim() || null;
const siteTitle = (process.env.SITE_TITLE || "").trim();
const siteTagline = (process.env.SITE_TAGLINE || "").trim();

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

function ulid() {
	let time = Date.now();
	let out = "";
	for (let i = 0; i < 10; i++) {
		out = CROCKFORD[time % 32] + out;
		time = Math.floor(time / 32);
	}
	const rand = randomBytes(16);
	for (let i = 0; i < 16; i++) {
		out += CROCKFORD[rand[i] % 32];
	}
	return out;
}

async function waitForServer() {
	const url = `http://127.0.0.1:${port}/_emdash/api/setup/status`;
	for (let i = 0; i < 90; i++) {
		try {
			const res = await fetch(url);
			if (res.status > 0) return true;
		} catch {
			// server not up yet
		}
		await new Promise((r) => setTimeout(r, 1000));
	}
	return false;
}

const ready = await waitForServer();
if (!ready) {
	console.error("[bootstrap] server did not become ready; skipping bootstrap");
	process.exit(0);
}

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA busy_timeout = 10000");

const hasUsers = db
	.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'users'")
	.get();
if (!hasUsers) {
	console.error("[bootstrap] users table missing; skipping bootstrap");
	process.exit(0);
}

const count = db.prepare("SELECT COUNT(*) AS c FROM users").get().c;
if (count > 0) {
	console.log(`[bootstrap] ${count} user(s) already exist — nothing to do`);
	process.exit(0);
}

if (!adminEmail) {
	console.error("[bootstrap] ADMIN_EMAIL is not set — cannot create the first admin");
	process.exit(1);
}

const now = new Date().toISOString();
db.prepare(
	`INSERT INTO users (id, email, name, avatar_url, role, email_verified, data, created_at, updated_at)
	 VALUES (?, ?, ?, NULL, 50, 1, NULL, ?, ?)`,
).run(ulid(), adminEmail, adminName, now, now);

const setOption = db.prepare(
	`INSERT INTO options (name, value) VALUES (?, ?)
	 ON CONFLICT(name) DO UPDATE SET value = excluded.value`,
);
setOption.run("emdash:setup_complete", "true");
if (siteTitle) setOption.run("emdash:site_title", JSON.stringify(siteTitle));
if (siteTagline) setOption.run("emdash:site_tagline", JSON.stringify(siteTagline));

db.close();
console.log(`[bootstrap] created first admin ${adminEmail} (role 50) and marked setup complete`);

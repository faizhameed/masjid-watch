import { createRequire } from "node:module";
import { Router } from "express";
import { query } from "../db/pool.js";

const countryCodes = createRequire(import.meta.url)("../../../src/data/country-codes.json");

export const voiceRouter = Router();

voiceRouter.get("/", async (_req, res) => {
  const { rows: countries } = await query(
    "SELECT COALESCE(to_jsonb(voices)->>'country', 'IN') AS country, COUNT(*)::int AS count FROM voices GROUP BY 1 ORDER BY count DESC, country"
  );
  const recent = await query(
    `SELECT name, COALESCE(to_jsonb(voices)->>'country', 'IN') AS country, created_at FROM voices ORDER BY created_at DESC, id DESC LIMIT 5`
  );
  res.set("Cache-Control", "no-store").json({
    count: countries.reduce((total, group) => total + group.count, 0),
    countries,
    recent: recent.rows.map((row) => ({
      name: row.name,
      country: row.country,
      createdAt: row.created_at,
    })),
  });
});

voiceRouter.post("/", async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const country = typeof req.body?.country === "string" ? req.body?.country.trim().toUpperCase() : "";
  const phone = String(req.body?.phone || "").trim();
  const note = String(req.body?.note || "").trim();

  if (!name || !email) {
    return res.status(400).json({ error: "Name and email are required" });
  }
  if (!countryCodes.includes(country)) {
    return res.status(400).json({ error: "Select a valid country" });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Enter a valid email" });
  }
  if (name.length > 80 || note.length > 1000 || phone.length > 24) {
    return res.status(400).json({ error: "A field is too long" });
  }

  try {
    const { rows } = await query(
      `INSERT INTO voices (name, email, phone, note, country)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, created_at`,
      [name, email, phone || null, note || null, country]
    );
    const count = await query("SELECT COUNT(*)::int AS n FROM voices");
    res.status(201).json({
      ok: true,
      id: rows[0].id,
      createdAt: rows[0].created_at,
      count: count.rows[0]?.n || 1,
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "This email is already on the roll" });
    }
    throw error;
  }
});

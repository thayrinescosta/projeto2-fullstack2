import express from "express";
import { CountryModel } from "../models/CountryModel.js";

const router = express.Router();

const cache = new Map();
const CACHE_TTL = 60 * 1000; 
function buildCacheKey({ name, region, code }) {
  return JSON.stringify({
    name: name || "",
    region: region || "",
    code: code || "",
  });
}


function sanitize(input) {
  if (!input) return "";
  return String(input).trim().replace(/[<>]/g, ""); 
}

router.get("/", async (req, res) => {
  const filters = {
    name: sanitize(req.query.name),
    region: sanitize(req.query.region),
    code: sanitize(req.query.code),
  };

  try {
    console.log("[COUNTRIES] Busca recebida:", filters);

    const cacheKey = buildCacheKey(filters);
    const now = Date.now();
    const cached = cache.get(cacheKey);

    if (cached && now - cached.timestamp < CACHE_TTL) {
      console.log("[COUNTRIES] CACHE HIT ✔️", filters);
      return res.json(cached.data);
    }

    const countries = await CountryModel.findAll(filters);

    cache.set(cacheKey, {
      timestamp: Date.now(),
      data: countries,
    });

    console.log("[COUNTRIES] CACHE MISS – resultado salvo.");
    res.json(countries);
  } catch (err) {
    console.error("[COUNTRIES] Erro ao buscar países:", err);
    res.status(500).json({ message: "Erro interno ao buscar países." });
  }
});


router.post("/", async (req, res) => {
  try {
    let { name, code, region, capital, population } = req.body;

    name = sanitize(name);
    code = sanitize(code);
    region = sanitize(region);
    capital = sanitize(capital);

    if (!name || !code) {
      return res.status(400).json({
        message: "Nome e código do país são obrigatórios.",
      });
    }

    const created = await CountryModel.createCountry({
      name,
      code: code.toUpperCase(),
      region: region || null,
      capital: capital || null,
      population: population || 0,
    });

    console.log("[COUNTRIES] País criado:", created);

    cache.clear();

    res.status(201).json(created);
  } catch (err) {
    console.error("[COUNTRIES] Erro ao criar país:", err);
    res.status(500).json({ message: "Erro interno ao criar país." });
  }
});

export default router;
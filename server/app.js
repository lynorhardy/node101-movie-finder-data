require("dotenv").config();
    
    const express = require('express');
    const morgan = require('morgan');
    const axios = require('axios');
    
    const app = express();
    
    app.use(morgan('dev'));
    
    const OMDB_API_KEY = process.env.OMDB_API_KEY;
    
    const cache = {};
    const ONE_DAY_MS = 24 * 60 * 60 * 1000;
    
    function isFresh(entry) {
        return entry && Date.now() - entry.timestamp < ONE_DAY_MS;
    }
    
    app.get("/", async (req, res) => {
        try {
            const { i, t } = req.query;

            if (!i && !t) {
                return res.status(400).json({ error: "Missing required query parameter" });
            }

            const cacheKey = i
                ? `i=${String(i).trim()}`
                : `t=${String(t).trim().toLowerCase()}`;

            if (isFresh(cache[cacheKey])) {
                return res.json(cache[cacheKey].data);
            }

            const params = i
                ? { i, apikey: OMDB_API_KEY }
                : { t, apikey: OMDB_API_KEY };

            const response = await axios.get("http://www.omdbapi.com/", { params });

            cache[cacheKey] = {
                data: response.data,
                timestamp: Date.now(),
            };

            res.json(response.data);
        } catch (error) {
            res.status(500).json({ error: "Failed to fetch movie data." });
        }
    });
    
    module.exports = app;


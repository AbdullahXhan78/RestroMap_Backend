const express = require("express");
const axios = require("axios");

const router = express.Router();

router.post("/chat", async (req, res) => {
    try {
        const response = await axios.post("http://127.0.0.1:8000/chat", req.body, {
            headers: {
                "Content-Type": "application/json",
            },
            timeout: 120000 // 2 minutes for long AI generations
        });

        // 🔑 Normalize response for frontend
        return res.json({
            message: response.data.answer || "No response from AI",
            context: response.data.context || [],
        });

    } catch (error) {
        console.error("AI Proxy Error:", error.response?.data || error.message);

        const detail = error.response?.data?.detail || "AI Service Error";
        return res.status(error.response?.status || 500).json({
            message: detail,
        });
    }
});

router.post("/ingest", async (req, res) => {
    try {
        console.log("📥 Triggering AI Ingestion...");
        const response = await axios.post("http://127.0.0.1:8000/ingest", {}, {
            timeout: 300000 // 5 minutes for large datasets
        });
        console.log("✅ AI Ingestion Result:", response.data);
        return res.json(response.data);
    } catch (error) {
        console.error("AI Ingest Proxy Error:", error.response?.data || error.message);
        return res.status(error.response?.status || 500).json({
            message: error.response?.data?.detail || "AI Ingestion Failed",
        });
    }
});

router.get("/menu-recommend/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const response = await axios.get(`http://127.0.0.1:8000/recommend-menu/${id}`, {
            timeout: 5000
        });
        return res.json(response.data);
    } catch (error) {
        console.error("AI Menu Proxy Error:", error.message);
        // Fallback or empty
        return res.status(500).json({ recommendations: [], message: "AI unavailable" });
    }
});

module.exports = router;

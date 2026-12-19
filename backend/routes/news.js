import express from "express";
import Article from "../models/Article.js";
import { fetchNews, FEEDS } from "../services/fetchNews.js";

const router = express.Router();

router.get("/categories", (req, res) => {
  res.json(Object.keys(FEEDS));
});

router.get("/", async (req, res) => {
  const category = req.query.category || "world";
  if (!FEEDS[category]) {
    return res.status(400).json({ error: "Unknown category" });
  }

  let newCount = 0;
  let fetchError = null;

  try {
    const freshArticles = await fetchNews(category);

    const operations = freshArticles.map((article) => ({
      updateOne: {
        filter: { link: article.link },
        update: { $setOnInsert: article },
        upsert: true,
      },
    }));

    const result = await Article.bulkWrite(operations, { ordered: false });
    newCount = result.upsertedCount;
  } catch (err) {
    console.error("Fetching news failed:", err.message);
    fetchError = "Could not fetch fresh news, showing saved articles.";
  }

  const articles = await Article.find({ category }).sort({ publishedAt: -1 }).limit(100);

  res.json({ newCount, total: articles.length, fetchError, articles });
});

export default router;

import Parser from "rss-parser";

const parser = new Parser({
  timeout: 10000,
  customFields: {
    item: [
      ["media:thumbnail", "thumbnail"],
      ["media:content", "media", { keepArray: true }],
    ],
  },
});

export const FEEDS = {
  world: [
    { source: "BBC News", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
    { source: "The Guardian", url: "https://www.theguardian.com/world/rss" },
    { source: "NPR", url: "https://feeds.npr.org/1004/rss.xml" },
    { source: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" },
  ],
  business: [
    { source: "BBC News", url: "https://feeds.bbci.co.uk/news/business/rss.xml" },
    { source: "The Guardian", url: "https://www.theguardian.com/business/rss" },
    { source: "NPR", url: "https://feeds.npr.org/1006/rss.xml" },
  ],
  technology: [
    { source: "BBC News", url: "https://feeds.bbci.co.uk/news/technology/rss.xml" },
    { source: "The Guardian", url: "https://www.theguardian.com/technology/rss" },
    { source: "NPR", url: "https://feeds.npr.org/1019/rss.xml" },
  ],
  science: [
    { source: "BBC News", url: "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml" },
    { source: "The Guardian", url: "https://www.theguardian.com/science/rss" },
    { source: "NPR", url: "https://feeds.npr.org/1007/rss.xml" },
  ],
  health: [
    { source: "BBC News", url: "https://feeds.bbci.co.uk/news/health/rss.xml" },
    { source: "The Guardian", url: "https://www.theguardian.com/society/health/rss" },
    { source: "NPR", url: "https://feeds.npr.org/1128/rss.xml" },
  ],
  entertainment: [
    { source: "BBC News", url: "https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml" },
    { source: "The Guardian", url: "https://www.theguardian.com/culture/rss" },
    { source: "NPR", url: "https://feeds.npr.org/1008/rss.xml" },
  ],
};

function getImage(item) {
  if (item.thumbnail) return item.thumbnail.$.url;
  if (item.media?.length) return item.media[item.media.length - 1].$.url;
  const html = item["content:encoded"] || item.content || "";
  const images = [...html.matchAll(/<img[^>]+src=["']([^"']+)["']/g)].map((m) => m[1]);
  return images.find((src) => !src.includes("tracking")) || "";
}

async function fetchFeed({ source, url }, category) {
  const feed = await parser.parseURL(url);

  return feed.items.map((item) => ({
    title: item.title,
    link: item.link,
    description: (item.contentSnippet || "").slice(0, 200),
    image: getImage(item),
    source,
    category,
    publishedAt: item.isoDate ? new Date(item.isoDate) : new Date(),
  }));
}

export async function fetchNews(category) {
  const results = await Promise.allSettled(FEEDS[category].map((feed) => fetchFeed(feed, category)));

  const articles = [];
  results.forEach((result, i) => {
    if (result.status === "fulfilled") articles.push(...result.value);
    else console.error(`${FEEDS[category][i].source} failed:`, result.reason.message);
  });

  if (articles.length === 0) throw new Error("All news sources failed");
  return articles;
}

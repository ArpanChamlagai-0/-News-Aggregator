import { useEffect, useState } from "react";
import NewsCard from "./components/NewsCard.jsx";

const API = import.meta.env.VITE_API_URL || "";

export default function App() {
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("world");
  const [articles, setArticles] = useState([]);
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/news/categories`)
      .then((res) => res.json())
      .then(setCategories);
  }, []);

  async function loadNews(cat) {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/news?category=${cat}`);
      const data = await res.json();
      setArticles(data.articles);
      setInfo(data.fetchError || `${data.newCount} new article(s) saved · ${data.total} shown`);
    } catch {
      setInfo("Could not reach the server. Is the backend running?");
    }
    setLoading(false);
  }

  useEffect(() => {
    loadNews(category);
  }, [category]);

  return (
    <div className="app">
      <header>
        <h1>📰 News Aggregator</h1>
        <button onClick={() => loadNews(category)} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </button>
      </header>

      <nav>
        {categories.map((cat) => (
          <button
            key={cat}
            className={cat === category ? "active" : ""}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </nav>

      <p className="info">{info}</p>

      <main className="grid">
        {articles.map((article) => (
          <NewsCard key={article._id} article={article} />
        ))}
      </main>
    </div>
  );
}

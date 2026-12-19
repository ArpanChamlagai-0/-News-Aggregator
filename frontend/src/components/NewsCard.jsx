export default function NewsCard({ article }) {
  return (
    <a className="card" href={article.link} target="_blank" rel="noreferrer">
      {article.image ? (
        <img src={article.image} alt="" />
      ) : (
        <div className="no-image">{article.source}</div>
      )}
      <div className="card-body">
        <h3>{article.title}</h3>
        <p>{article.description}</p>
        <small>
          {article.source} · {new Date(article.publishedAt).toLocaleString()}
        </small>
      </div>
    </a>
  );
}

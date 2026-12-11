import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchCategories } from "../../services/api";
import { fallbackCategories } from "../../data/categories";
import "./CategoriesPage.css";

export default function CategoriesPage() {
  const [state, setState] = useState({
    loaded: false,
    items: fallbackCategories,
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchCategories({}, { signal: controller.signal })
      .then((res) => {
        setState({ loaded: true, items: res.data });
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          setState((prev) => ({ ...prev, loaded: true }));
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <section className="categories-page">
      <div className="categories-page-inner">
        <div className="categories-page-header">
          <h1>Categorias</h1>
          <p>Explore todas as coleções disponíveis na Digital Store.</p>
        </div>

        {!state.loaded ? (
          <div className="api-loading-box" role="status" aria-live="polite">
            <div className="api-spinner" />
            <span>Carregando categorias...</span>
          </div>
        ) : (
          <div className="categories-grid">
            {state.items.map((cat) => (
              <Link
                key={cat.id}
                to={`/produtos?categoria=${encodeURIComponent(cat.slug)}`}
                className="category-page-card"
              >
                <div className="category-page-icon">{cat.icon}</div>
                <h2>{cat.name}</h2>
                <span>Explorar coleção &rarr;</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

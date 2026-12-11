import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchCategories } from "../../services/api";
import { fallbackCategories } from "../../data/categories";
import "./FeaturedCollections.css";

const COLLECTION_BANNERS = [
  {
    discount: "30% OFF",
    image: "/collection-1.png",
    link: "/produtos?categoria=camisas",
  },
  {
    discount: "30% OFF",
    image: "/collection-2.png",
    link: "/produtos?categoria=tenis",
  },
  {
    discount: "30% OFF",
    image: "/collection-3.png",
    link: "/produtos?categoria=headphones",
  },
];

export default function FeaturedCollections() {
  const [categories, setCategories] = useState(fallbackCategories);

  useEffect(() => {
    const controller = new AbortController();

    fetchCategories({ use_in_menu: true }, { signal: controller.signal })
      .then((res) => {
        if (res.data.length > 0) {
          setCategories(res.data.slice(0, 5));
        }
      })
      .catch(() => {
        // Mantém fallbackCategories se a requisição for abortada ou falhar
      });

    return () => controller.abort();
  }, []);

  return (
    <section className="featured-collections-container">
      <h3 className="featured-section-title">Coleções em destaque</h3>
      <div className="featured-banners-grid">
        {COLLECTION_BANNERS.map((banner, index) => (
          <div key={index} className="collection-banner-card">
            <span className="collection-discount-tag">{banner.discount}</span>
            <img
              src={banner.image}
              alt="Coleção em destaque"
              className="collection-banner-image"
            />
            <Link to={banner.link} className="collection-banner-btn">
              Comprar
            </Link>
          </div>
        ))}
      </div>

      <div className="featured-categories-section">
        <h3 className="featured-categories-title">Coleções em destaque</h3>
        <div className="featured-categories-list">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/produtos?categoria=${encodeURIComponent(cat.slug)}`}
              className="category-item"
            >
              <div className="category-circle">
                <span className="category-icon">{cat.icon}</span>
              </div>
              <span className="category-name">{cat.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

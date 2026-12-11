import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Gallery from "../../components/Gallery";
import FeaturedCollections from "../../components/FeaturedCollections";
import ProductListing from "../../components/ProductListing";
import SpecialOffer from "../../components/SpecialOffer";
import { fetchProducts } from "../../services/api";
import "./HomePage.css";

const HOME_SLIDES = [
  {
    subtitle: "Melhores ofertas personalizadas",
    title: "Queima de estoque Nike 🔥",
    description:
      "Garanta modelos selecionados da Nike com descontos especiais por tempo limitado e frete grátis para todo o Brasil.",
    buttonText: "Aproveitar Oferta",
    link: "/produtos",
    image: "/home-slide-1.jpeg",
  },
  {
    subtitle: "Coleção Exclusiva",
    title: "Novidades de Temporada ⚡",
    description:
      "Descubra os lançamentos mais recentes com descontos imperdíveis e entregas rápidas para todo o país.",
    buttonText: "Aproveitar Oferta",
    link: "/produtos",
    image: "/home-slide-2.jpeg",
  },
  {
    subtitle: "Edição de Colecionador",
    title: "Sneakers em Destaque ✨",
    description:
      "Modelos icônicos selecionados para levar o seu estilo diário ao próximo nível.",
    buttonText: "Aproveitar Oferta",
    link: "/produtos",
    image: "/home-slide-3.jpeg",
  },
  {
    subtitle: "Tendências Urbanas",
    title: "Conforto & Performance 👟",
    description:
      "Tecnologia de amortecimento de ponta combinada com um design pensado para as ruas.",
    buttonText: "Aproveitar Oferta",
    link: "/produtos",
    image: "/home-slide-4.jpeg",
  },
];

export default function HomePage() {
  const [productsState, setProductsState] = useState({
    loaded: false,
    items: [],
    isFallback: false,
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchProducts({ limit: 8 }, { signal: controller.signal })
      .then((res) => {
        setProductsState({
          loaded: true,
          items: res.data.slice(0, 8),
          isFallback: res.isFallback,
        });
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          setProductsState((prev) => ({ ...prev, loaded: true }));
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <div className="home-page">
      <Gallery slides={HOME_SLIDES} />

      <FeaturedCollections />

      <section className="home-trending-section">
        <div className="home-trending-header">
          <h2 className="home-trending-title">Produtos em alta</h2>
          <Link to="/produtos" className="home-trending-link">
            Ver todos &rarr;
          </Link>
        </div>

        {!productsState.loaded ? (
          <div className="api-loading-box" role="status" aria-live="polite">
            <div className="api-spinner" />
            <span>Carregando produtos em alta...</span>
          </div>
        ) : (
          <ProductListing products={productsState.items} />
        )}
      </section>

      <SpecialOffer />
    </div>
  );
}

import { Link } from "react-router-dom";
import Gallery from "../../components/Gallery";
import FeaturedCollections from "../../components/FeaturedCollections";
import ProductListing from "../../components/ProductListing";
import SpecialOffer from "../../components/SpecialOffer";
import { products } from "../../data/products";
import "./HomePage.css";

export default function HomePage() {
  const slides = [
    {
      subtitle: "Melhores ofertas personalizadas",
      title: "Queima de estoque Nike 🔥",
      description:
        "Consequat culpa exercitation mollit nisi excepteur do do tempor laboris eiusmod irure consectetur.",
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
        "Modelos icónicos selecionados para levar o seu estilo diário ao próximo nível.",
      buttonText: "Aproveitar Oferta",
      link: "/produtos",
      image: "/home-slide-3.jpeg",
    },
    {
      subtitle: "Tendências Urbanas",
      title: "Conforto & Performance 👟",
      description:
        "Tecnologia de amortecimento de topo combinada com um design pensado para as ruas.",
      buttonText: "Aproveitar Oferta",
      link: "/produtos",
      image: "/home-slide-4.jpeg",
    },
  ];

  return (
    <div className="home-page">
      <Gallery slides={slides} />

      <FeaturedCollections />

      <section className="home-trending-section">
        <div className="home-trending-header">
          <h2 className="home-trending-title">Produtos em alta</h2>
          <Link to="/produtos" className="home-trending-link">
            Ver todos &rarr;
          </Link>
        </div>
        <ProductListing products={products.slice(0, 8)} />
      </section>

      <SpecialOffer />
    </div>
  );
}

import { Link } from "react-router-dom";
import "./InstitutionalPage.css";

const CONTENT_BY_SLUG = {
  sobre: {
    badge: "Institucional",
    title: "Sobre a Digital Store",
    paragraphs: [
      "A Digital Store nasceu com o objetivo de unir curadoria de sneakers, vestuário urbano e uma experiência de compra digital rápida e intuitiva.",
      "Este projeto foi desenvolvido em React + Vite com integração a uma API REST em Node.js, filtros em tempo real, carrinho persistente e design responsivo baseado no protótipo oficial do Figma.",
    ],
  },
  seguranca: {
    badge: "Privacidade e Proteção",
    title: "Segurança na Digital Store",
    paragraphs: [
      "Tratamos a segurança das suas informações como prioridade em todas as etapas da navegação e da compra.",
      "Todas as comunicações seguem boas práticas de proteção de dados e validação de entrada, oferecendo tranquilidade do catálogo ao fechamento do pedido.",
    ],
  },
  wishlist: {
    badge: "Favoritos",
    title: "Lista de Desejos",
    paragraphs: [
      "Salve seus modelos favoritos e acompanhe lançamentos exclusivos da Digital Store em um só lugar.",
      "Explore o catálogo para descobrir os destaques da temporada e adicionar diretamente ao seu carrinho.",
    ],
  },
  blog: {
    badge: "Cultura Sneaker",
    title: "Blog Digital Store",
    paragraphs: [
      "Tendências de streetwear, guias de conservação de tênis e bastidores dos lançamentos mais aguardados do ano.",
      "Fique de olho nas nossas coleções em destaque para não perder edições limitadas.",
    ],
  },
  "trabalhe-conosco": {
    badge: "Carreiras",
    title: "Trabalhe Conosco",
    paragraphs: [
      "Estamos sempre em busca de pessoas apaixonadas por tecnologia, design e moda urbana para construir experiências digitais memoráveis.",
      "Entre em contato pelos nossos canais oficiais para saber mais sobre oportunidades abertas.",
    ],
  },
};

export default function InstitutionalPage({ pageKey = "sobre" }) {
  const content = CONTENT_BY_SLUG[pageKey] || CONTENT_BY_SLUG.sobre;

  return (
    <section className="institutional-page">
      <div className="institutional-card">
        <span className="institutional-badge">{content.badge}</span>
        <h1>{content.title}</h1>
        {content.paragraphs.map((text, index) => (
          <p key={index}>{text}</p>
        ))}
        <div className="institutional-actions">
          <Link to="/produtos" className="institutional-primary-btn">
            Ver catálogo de produtos
          </Link>
          <Link to="/" className="institutional-secondary-btn">
            Voltar para a Home
          </Link>
        </div>
      </div>
    </section>
  );
}

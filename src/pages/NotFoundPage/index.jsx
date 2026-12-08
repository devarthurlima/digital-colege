import { Link } from "react-router-dom";
import "./NotFoundPage.css";

export default function NotFoundPage() {
  return (
    <section className="not-found-page">
      <span className="not-found-code">404</span>
      <h1 className="not-found-title">Página não encontrada</h1>
      <p className="not-found-description">
        O conteúdo que você tentou acessar não existe ou ainda está em
        construção.
      </p>
      <div className="not-found-actions">
        <Link to="/" className="not-found-primary-btn">
          Voltar para a Home
        </Link>
        <Link to="/produtos" className="not-found-secondary-btn">
          Ver Produtos
        </Link>
      </div>
    </section>
  );
}

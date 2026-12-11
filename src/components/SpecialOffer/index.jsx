import { Link } from "react-router-dom";
import "./SpecialOffer.css";

export default function SpecialOffer() {
  return (
    <section className="special-offer-container">
      <div className="special-offer-image-box">
        <div className="special-offer-circle"></div>
        <img
          src="/special-offer-shoe.png"
          alt="Air Jordan edição de colecionador"
          className="special-offer-image"
        />
      </div>

      <div className="special-offer-content">
        <span className="special-offer-badge">Oferta especial</span>
        <h2 className="special-offer-title">
          Air Jordan edição de colecionador
        </h2>
        <p className="special-offer-description">
          Uma edição limitada com acabamento premium em couro e camurça,
          amortecimento clássico e visual marcante para colecionadores e fãs do
          streetwear.
        </p>
        <Link to="/produtos" className="special-offer-btn">
          Ver Oferta
        </Link>
      </div>
    </section>
  );
}

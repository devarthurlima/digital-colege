import { useState } from "react";
import starIcon from "../../assets/star-icon.svg";
import { useCart } from "../../context/useCart";
import { formatCurrency } from "../../utils/formatCurrency";
import "./BuyBox.css";

export default function BuyBox({ product }) {
  const { addToCart } = useCart();

  const sizes = product?.sizes?.length ? product.sizes : ["39", "40", "41", "42", "43"];
  const colors = product?.colors?.length
    ? product.colors
    : ["#6FEEFF", "#FF6969", "#5D5D5D", "#6D70B7"];

  const [sizeChoice, setSizeChoice] = useState({
    productId: product?.id,
    value: sizes[0],
  });
  const [colorChoice, setColorChoice] = useState({
    productId: product?.id,
    value: colors[0],
  });
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!product) return null;

  const selectedSize =
    sizeChoice.productId === product.id && sizes.includes(sizeChoice.value)
      ? sizeChoice.value
      : sizes[0];

  const selectedColor =
    colorChoice.productId === product.id && colors.includes(colorChoice.value)
      ? colorChoice.value
      : colors[0];

  const handleBuy = () => {
    addToCart(product, { size: selectedSize, color: selectedColor });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <div className="buy-box">
      <h1 className="buy-box-name">{product.name}</h1>
      <span className="buy-box-ref">
        {product.category || "Casual"} | {product.brand || "Digital Store"} | REF:{" "}
        {product.ref || `384167${product.id}`}
      </span>

      <div className="buy-box-rating">
        <div className="buy-box-stars">
          {[1, 2, 3, 4].map((star) => (
            <img
              key={star}
              src={starIcon}
              alt="Estrela"
              className="star-icon"
            />
          ))}
          <span className="rating-score">{product.rating ?? 4.7}</span>
        </div>
        <span className="rating-reviews">
          ({product.reviews ?? 90} avaliações)
        </span>
      </div>

      <div className="buy-box-prices">
        {product.priceDiscount ? (
          <>
            <span className="buy-box-current-price">
              {formatCurrency(product.priceDiscount)}
            </span>
            <span className="buy-box-old-price">
              {formatCurrency(product.price)}
            </span>
          </>
        ) : (
          <span className="buy-box-current-price">
            {formatCurrency(product.price)}
          </span>
        )}
      </div>

      <div className="buy-box-description">
        <h4>Descrição do produto</h4>
        <p>{product.description}</p>
      </div>

      <div className="buy-box-options">
        <label className="option-title">Tamanho</label>
        <div className="size-selector">
          {sizes.map((size) => (
            <button
              key={size}
              type="button"
              className={`size-btn ${selectedSize === size ? "active" : ""}`}
              onClick={() =>
                setSizeChoice({ productId: product.id, value: size })
              }
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div className="buy-box-options">
        <label className="option-title">Cor</label>
        <div className="color-selector">
          {colors.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={`Cor ${color}`}
              className={`color-btn ${selectedColor === color ? "active" : ""}`}
              style={{ backgroundColor: color }}
              onClick={() =>
                setColorChoice({ productId: product.id, value: color })
              }
            />
          ))}
        </div>
      </div>

      <button
        type="button"
        className="buy-box-submit-btn"
        onClick={handleBuy}
      >
        {addedFeedback ? "Adicionado ao carrinho!" : "Comprar"}
      </button>
    </div>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, Plus, Minus, ShoppingBag, CheckCircle2 } from "lucide-react";
import { useCart } from "../../context/useCart";
import { formatCurrency } from "../../utils/formatCurrency";
import "./CartPage.css";

export default function CartPage() {
  const {
    items,
    totalCount,
    totalPrice,
    updateQuantity,
    removeFromCart,
    clearCart,
    placeOrder,
  } = useCart();

  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const handleCheckout = () => {
    const created = placeOrder();
    if (created) {
      setConfirmedOrder(created);
    }
  };

  if (confirmedOrder) {
    return (
      <section className="cart-page">
        <div className="cart-page-inner">
          <div className="cart-confirmation-card">
            <CheckCircle2 size={48} color="#52CA76" />
            <h1>Pedido realizado com sucesso!</h1>
            <p>
              Número do pedido: <strong>{confirmedOrder.id}</strong> · Total:{" "}
              <strong>{formatCurrency(confirmedOrder.total)}</strong>
            </p>
            <div className="cart-confirmation-actions">
              <Link to="/meus-pedidos" className="cart-primary-btn">
                Acompanhar em Meus Pedidos
              </Link>
              <Link to="/produtos" className="cart-secondary-btn">
                Continuar comprando
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <div className="cart-page-inner">
        <div className="cart-page-header">
          <h1>Meu Carrinho</h1>
          {items.length > 0 && (
            <button
              type="button"
              className="cart-clear-link"
              onClick={clearCart}
            >
              Esvaziar carrinho
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="cart-empty-card">
            <ShoppingBag size={44} color="#8f8f8f" />
            <h2>Seu carrinho está vazio</h2>
            <p>
              Explore nosso catálogo e adicione seus produtos favoritos para
              continuar.
            </p>
            <Link to="/produtos" className="cart-primary-btn">
              Explorar produtos
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items-card">
              <ul className="cart-items-list">
                {items.map((item) => (
                  <li key={item.key} className="cart-row">
                    <Link
                      to={`/produtos/${item.id}`}
                      className="cart-row-thumb-link"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="cart-row-thumb"
                      />
                    </Link>

                    <div className="cart-row-details">
                      <Link
                        to={`/produtos/${item.id}`}
                        className="cart-row-name"
                      >
                        {item.name}
                      </Link>
                      <div className="cart-row-variants">
                        <span>Tamanho: {item.size}</span>
                        {item.color && (
                          <span className="cart-row-color">
                            Cor:
                            <i
                              className="cart-color-dot"
                              style={{ backgroundColor: item.color }}
                            />
                          </span>
                        )}
                      </div>
                      <span className="cart-row-unit-price">
                        {formatCurrency(item.price)} / un.
                      </span>
                    </div>

                    <div className="cart-row-controls">
                      <div className="cart-qty-box">
                        <button
                          type="button"
                          aria-label={`Diminuir quantidade de ${item.name}`}
                          onClick={() => updateQuantity(item.key, -1)}
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Aumentar quantidade de ${item.name}`}
                          onClick={() => updateQuantity(item.key, 1)}
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <strong className="cart-row-subtotal">
                        {formatCurrency(item.price * item.quantity)}
                      </strong>

                      <button
                        type="button"
                        className="cart-row-remove"
                        aria-label={`Remover ${item.name}`}
                        onClick={() => removeFromCart(item.key)}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <aside className="cart-summary-card">
              <h2>Resumo do pedido</h2>
              <hr className="cart-summary-divider" />

              <div className="cart-summary-row">
                <span>
                  Subtotal ({totalCount} {totalCount === 1 ? "item" : "itens"})
                </span>
                <span>{formatCurrency(totalPrice)}</span>
              </div>
              <div className="cart-summary-row">
                <span>Frete</span>
                <span className="cart-free-shipping">Grátis</span>
              </div>

              <hr className="cart-summary-divider" />

              <div className="cart-summary-total">
                <span>Total</span>
                <strong>{formatCurrency(totalPrice)}</strong>
              </div>

              <button
                type="button"
                className="cart-checkout-btn"
                onClick={handleCheckout}
              >
                Finalizar Pedido
              </button>

              <Link to="/produtos" className="cart-continue-link">
                Continuar comprando
              </Link>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}

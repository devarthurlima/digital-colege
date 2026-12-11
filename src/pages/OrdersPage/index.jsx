import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import { useCart } from "../../context/useCart";
import { formatCurrency } from "../../utils/formatCurrency";
import "./OrdersPage.css";

export default function OrdersPage() {
  const { orders } = useCart();

  return (
    <section className="orders-page">
      <div className="orders-page-inner">
        <div className="orders-page-header">
          <h1>Meus Pedidos</h1>
          <Link to="/produtos" className="orders-shop-link">
            Explorar catálogo &rarr;
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="orders-empty-card">
            <Package size={44} color="#8f8f8f" />
            <h2>Você ainda não realizou pedidos</h2>
            <p>
              Adicione produtos ao carrinho e finalize uma compra para acompanhar
              seu histórico por aqui.
            </p>
            <Link to="/produtos" className="orders-primary-btn">
              Ver produtos
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <article key={order.id} className="order-card">
                <div className="order-card-header">
                  <div>
                    <span className="order-id">Pedido {order.id}</span>
                    <span className="order-date">Realizado em {order.date}</span>
                  </div>
                  <span className="order-status">{order.status}</span>
                </div>

                <ul className="order-items-list">
                  {order.items.map((item) => (
                    <li key={item.key} className="order-item-row">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="order-item-thumb"
                      />
                      <div className="order-item-info">
                        <strong>{item.name}</strong>
                        <span>
                          Tamanho: {item.size} · Qtd: {item.quantity}
                        </span>
                      </div>
                      <span className="order-item-price">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="order-card-footer">
                  <span>Total do pedido</span>
                  <strong>{formatCurrency(order.total)}</strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

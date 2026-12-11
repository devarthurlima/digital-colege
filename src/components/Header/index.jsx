import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Search, Trash2, Plus, Minus, LogOut } from "lucide-react";
import Logo from "../Logo";
import miniCart from "../../assets/mini-cart.svg";
import { useAuth } from "../../context/useAuth";
import { useCart } from "../../context/useCart";
import { formatCurrency } from "../../utils/formatCurrency";
import "./Header.css";

export default function Header() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const cartWrapperRef = useRef(null);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const {
    items,
    totalCount,
    totalPrice,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const displayFirstName = user?.name ? user.name.split(" ")[0] : "";

  useEffect(() => {
    if (!isCartOpen) return;

    const handleClickOutside = (event) => {
      if (
        cartWrapperRef.current &&
        !cartWrapperRef.current.contains(event.target)
      ) {
        setIsCartOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsCartOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCartOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/produtos?filter=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      navigate("/produtos");
    }
  };

  return (
    <header className="header-container">
      <div className="header-top">
        <Link to="/">
          <Logo />
        </Link>
        <form className="header-search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Pesquisar produto..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" aria-label="Pesquisar">
            <Search size={20} color="#666666" />
          </button>
        </form>
        <div className="header-actions">
          {user ? (
            <div className="header-user-menu">
              <span className="header-user-greeting" title={user.email}>
                Olá, <strong>{displayFirstName}</strong>
              </span>
              <button
                type="button"
                className="header-logout-btn"
                onClick={logout}
                aria-label="Sair da conta"
              >
                <LogOut size={15} />
                <span>Sair</span>
              </button>
            </div>
          ) : (
            <>
              <Link to="/cadastro" className="header-register-link">
                Cadastre-se
              </Link>
              <Link to="/login" className="header-login-btn">
                Entrar
              </Link>
            </>
          )}
          <div className="header-cart-wrapper" ref={cartWrapperRef}>
            <button
              type="button"
              className="header-cart"
              aria-label="Abrir carrinho de compras"
              onClick={() => setIsCartOpen((prev) => !prev)}
            >
              <img src={miniCart} alt="Carrinho de Compras" />
              {totalCount > 0 && (
                <span className="cart-badge">{totalCount}</span>
              )}
            </button>

            {isCartOpen && (
              <div className="mini-cart-dropdown">
                <h4 className="mini-cart-title">Meu Carrinho</h4>
                <hr className="mini-cart-divider" />

                {items.length === 0 ? (
                  <p className="mini-cart-empty">Seu carrinho está vazio.</p>
                ) : (
                  <>
                    <ul className="mini-cart-list">
                      {items.map((item) => (
                        <li key={item.key} className="mini-cart-item">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="mini-cart-thumb"
                          />
                          <div className="mini-cart-info">
                            <span className="mini-cart-name">{item.name}</span>
                            <span className="mini-cart-meta">
                              Tam: {item.size}
                            </span>
                            <div className="mini-cart-price-row">
                              <span className="mini-cart-price">
                                {formatCurrency(item.price * item.quantity)}
                              </span>
                              <div className="mini-cart-qty">
                                <button
                                  type="button"
                                  aria-label={`Diminuir quantidade de ${item.name}`}
                                  onClick={() => updateQuantity(item.key, -1)}
                                >
                                  <Minus size={12} />
                                </button>
                                <span>{item.quantity}</span>
                                <button
                                  type="button"
                                  aria-label={`Aumentar quantidade de ${item.name}`}
                                  onClick={() => updateQuantity(item.key, 1)}
                                >
                                  <Plus size={12} />
                                </button>
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="mini-cart-remove"
                            aria-label={`Remover ${item.name}`}
                            onClick={() => removeFromCart(item.key)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </li>
                      ))}
                    </ul>

                    <hr className="mini-cart-divider" />
                    <div className="mini-cart-total">
                      <span>Valor total:</span>
                      <strong>{formatCurrency(totalPrice)}</strong>
                    </div>
                    <div className="mini-cart-footer">
                      <button
                        type="button"
                        className="mini-cart-clear"
                        onClick={clearCart}
                      >
                        Esvaziar
                      </button>
                      <Link
                        to="/carrinho"
                        className="mini-cart-checkout"
                        onClick={() => setIsCartOpen(false)}
                      >
                        Ver Carrinho
                      </Link>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <nav className="header-nav">
        <NavLink
          to="/"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          Home
        </NavLink>
        <NavLink
          to="/produtos"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          Produtos
        </NavLink>
        <NavLink
          to="/categorias"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          Categorias
        </NavLink>
        <NavLink
          to="/meus-pedidos"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          Meus Pedidos
        </NavLink>
      </nav>
    </header>
  );
}

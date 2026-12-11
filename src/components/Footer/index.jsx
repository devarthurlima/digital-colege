import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../Logo";
import facebookIcon from "../../assets/facebook.svg";
import instagramIcon from "../../assets/instagram.svg";
import twitterIcon from "../../assets/twitter.svg";
import { fetchCategories } from "../../services/api";
import { fallbackCategories } from "../../data/categories";
import "./Footer.css";

function FooterInformation({ title, informations }) {
  return (
    <div className="footer-col">
      <h3 className="footer-title">{title}</h3>
      <ul className="footer-links">
        {informations.map((item, index) => (
          <li key={index}>
            <Link to={item.link}>{item.text}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

const INFO_INSTITUCIONAL = [
  { text: "Sobre a Digital Store", link: "/sobre" },
  { text: "Segurança", link: "/seguranca" },
  { text: "Lista de Desejos", link: "/wishlist" },
  { text: "Blog", link: "/blog" },
  { text: "Trabalhe conosco", link: "/trabalhe-conosco" },
  { text: "Meus Pedidos", link: "/meus-pedidos" },
];

export default function Footer() {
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
        // Mantém fallbackCategories caso a API esteja offline
      });

    return () => controller.abort();
  }, []);

  const infoCategorias = categories.map((cat) => ({
    text: cat.name,
    link: `/produtos?categoria=${encodeURIComponent(cat.slug)}`,
  }));

  return (
    <footer className="footer-container">
      <div className="footer-content">
        <div className="footer-col footer-about">
          <Logo white />
          <p className="footer-description">
            A sua loja definitiva de calçados e vestuário urbano. Qualidade,
            conforto e autenticidade para o seu dia a dia.
          </p>
          <div className="footer-socials">
            <a href="https://facebook.com" target="_blank" rel="noreferrer">
              <img src={facebookIcon} alt="Facebook" />
            </a>
            <a
              href="https://www.instagram.com"
              target="_blank"
              rel="noreferrer"
            >
              <img src={instagramIcon} alt="Instagram" />
            </a>
            <a href="https://www.twitter.com" target="_blank" rel="noreferrer">
              <img src={twitterIcon} alt="Twitter" />
            </a>
          </div>
        </div>
        <FooterInformation title="Informação" informations={INFO_INSTITUCIONAL} />
        <FooterInformation title="Categorias" informations={infoCategorias} />

        <div className="footer-col footer-contact">
          <h3 className="footer-title">Contato</h3>
          <p>
            Av. Santos Dumont, 1510 - 1 andar - Aldeota, Fortaleza - CE,
            60150-161
          </p>
          <p>(85) 3051-3411</p>
        </div>
      </div>

      <hr className="footer-divider" />

      <div className="footer-bottom">
        <p>
          &copy; {new Date().getFullYear()} Digital Store. Todos os direitos
          reservados.
        </p>
      </div>
    </footer>
  );
}

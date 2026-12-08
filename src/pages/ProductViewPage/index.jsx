import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import BuyBox from "../../components/BuyBox";
import ProductListing from "../../components/ProductListing";
import { products } from "../../data/products";
import "./ProductViewPage.css";

const HIGH_RES_GALLERY_IMAGES = [
  "/produc-image-1.jpeg",
  "/produc-image-2.jpeg",
  "/produc-image-3.jpeg",
  "/produc-image-4.jpeg",
  "/produc-image-5.jpeg",
];

function getProductGalleryImages(productImage) {
  const mappedMain = productImage?.replace("product-thumb-", "produc-image-");
  if (mappedMain && HIGH_RES_GALLERY_IMAGES.includes(mappedMain)) {
    return [
      mappedMain,
      ...HIGH_RES_GALLERY_IMAGES.filter((img) => img !== mappedMain),
    ];
  }
  return HIGH_RES_GALLERY_IMAGES;
}

export default function ProductViewPage() {
  const { id } = useParams();

  const product =
    products.find((item) => String(item.id) === String(id)) || products[0];

  const galleryImages = getProductGalleryImages(product?.image);

  const [selectedThumb, setSelectedThumb] = useState({
    productId: id,
    src: null,
  });

  const activeThumb =
    selectedThumb.productId === id && selectedThumb.src
      ? selectedThumb.src
      : galleryImages[0];

  return (
    <div className="product-view-page">
      <nav className="view-breadcrumb">
        <Link to="/">Home</Link> / <Link to="/produtos">Produtos</Link> /{" "}
        <span>{product.name}</span>
      </nav>

      <section className="product-view-main">
        <div className="product-view-gallery">
          <div className="gallery-main-view">
            <img
              src={activeThumb}
              alt={product.name}
              className="active-shoe-image"
            />
          </div>
          <div className="gallery-thumbs-row">
            {galleryImages.map((imgSrc, index) => (
              <div
                key={index}
                className={`thumb-card ${activeThumb === imgSrc ? "active" : ""}`}
                onClick={() => setSelectedThumb({ productId: id, src: imgSrc })}
              >
                <img src={imgSrc} alt={`Miniatura ${index + 1}`} />
              </div>
            ))}
          </div>
        </div>

        <BuyBox product={product} />
      </section>

      <section className="related-products-section">
        <div className="related-header">
          <h2>Produtos recomendados</h2>
          <Link to="/produtos" className="related-view-all">
            Ver todos &rarr;
          </Link>
        </div>
        <ProductListing
          products={products
            .filter((item) => item.id !== product.id)
            .slice(0, 4)}
        />
      </section>
    </div>
  );
}

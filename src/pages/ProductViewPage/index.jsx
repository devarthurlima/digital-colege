import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import BuyBox from "../../components/BuyBox";
import ProductListing from "../../components/ProductListing";
import { fetchProductById, fetchProducts } from "../../services/api";
import "./ProductViewPage.css";

const HIGH_RES_GALLERY_IMAGES = [
  "/produc-image-1.jpeg",
  "/produc-image-2.jpeg",
  "/produc-image-3.jpeg",
  "/produc-image-4.jpeg",
  "/produc-image-5.jpeg",
];

function getProductGalleryImages(product) {
  if (Array.isArray(product?.images) && product.images.length > 0) {
    return product.images.slice(0, 5);
  }
  const mappedMain = product?.image?.replace("product-thumb-", "produc-image-");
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

  const [detailState, setDetailState] = useState({
    loadedId: null,
    product: null,
    isFallback: false,
  });

  const [relatedProducts, setRelatedProducts] = useState([]);

  const [selectedThumb, setSelectedThumb] = useState({
    productId: id,
    src: null,
  });

  const isLoading = detailState.loadedId !== id;

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      fetchProductById(id, { signal: controller.signal }),
      fetchProducts({ limit: 5 }, { signal: controller.signal }),
    ])
      .then(([productRes, listRes]) => {
        setDetailState({
          loadedId: id,
          product: productRes.data,
          isFallback: productRes.isFallback,
        });
        setRelatedProducts(
          listRes.data
            .filter((item) => String(item.id) !== String(productRes.data?.id))
            .slice(0, 4),
        );
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          setDetailState((prev) => ({ ...prev, loadedId: id }));
        }
      });

    return () => controller.abort();
  }, [id]);

  if (isLoading || !detailState.product) {
    return (
      <div className="product-view-page">
        <div className="api-loading-box" role="status" aria-live="polite">
          <div className="api-spinner" />
          <span>Carregando detalhes do produto...</span>
        </div>
      </div>
    );
  }

  const product = detailState.product;
  const galleryImages = getProductGalleryImages(product);

  const activeThumb =
    selectedThumb.productId === id &&
    selectedThumb.src &&
    galleryImages.includes(selectedThumb.src)
      ? selectedThumb.src
      : galleryImages[0];

  return (
    <div className="product-view-page">
      <nav className="view-breadcrumb">
        <Link to="/">Home</Link> / <Link to="/produtos">Produtos</Link> /{" "}
        <span>{product.name}</span>
      </nav>

      {detailState.isFallback && (
        <div className="view-fallback-wrapper">
          <div className="api-fallback-notice" role="status">
            API indisponível no momento — exibindo dados locais de demonstração.
          </div>
        </div>
      )}

      <section className="product-view-main">
        <div className="product-view-gallery">
          <div className="gallery-main-view">
            <img
              src={activeThumb}
              alt={product.name}
              className="active-shoe-image"
            />
          </div>
          {galleryImages.length > 1 && (
            <div className="gallery-thumbs-row">
              {galleryImages.map((imgSrc, index) => (
                <div
                  key={index}
                  className={`thumb-card ${activeThumb === imgSrc ? "active" : ""}`}
                  onClick={() =>
                    setSelectedThumb({ productId: id, src: imgSrc })
                  }
                >
                  <img src={imgSrc} alt={`Miniatura ${index + 1}`} />
                </div>
              ))}
            </div>
          )}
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
        <ProductListing products={relatedProducts} />
      </section>
    </div>
  );
}

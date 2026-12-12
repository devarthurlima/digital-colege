import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import FilterGroup from "../../components/FilterGroup";
import ProductListing from "../../components/ProductListing";
import { fetchProducts, fetchCategories } from "../../services/api";
import "./ProductListingPage.css";

const DEFAULT_BRAND_OPTIONS = ["Beats", "Nike", "Puma", "Supreme", "Vans"];

const FALLBACK_CATEGORY_OPTIONS = [
  "Esporte e lazer",
  "Casual",
  "Utilitário",
  "Corrida",
  "Camisas",
  "Calças",
  "Bonés",
  "Headphones",
];

const CATEGORY_LABELS = {
  tenis: "Tênis",
  camisas: "Camisas",
  camisolas: "Camisas",
  camisetas: "Camisetas",
  calcas: "Calças",
  bones: "Bonés",
  headphones: "Headphones",
  fones: "Fones",
};

function normalizeText(value = "") {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function ProductListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedGender, setSelectedGender] = useState([]);
  const [selectedCondition, setSelectedCondition] = useState([]);
  const [sortOption, setSortOption] = useState("relevance");

  const [categoriesState, setCategoriesState] = useState({
    loaded: false,
    items: [],
    isFallback: false,
  });

  const filterQuery = (searchParams.get("filter") || "").trim();
  const categoriaQuery = (searchParams.get("categoria") || "")
    .trim()
    .toLowerCase();

  useEffect(() => {
    const controller = new AbortController();

    fetchCategories({}, { signal: controller.signal })
      .then((res) => {
        setCategoriesState({
          loaded: true,
          items: res.data,
          isFallback: res.isFallback,
        });
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          setCategoriesState((prev) => ({ ...prev, loaded: true }));
        }
      });

    return () => controller.abort();
  }, []);

  const matchedApiCategoryIds = useMemo(() => {
    if (categoriesState.isFallback || categoriesState.items.length === 0) {
      return [];
    }

    const ids = new Set();

    if (categoriaQuery) {
      const normalizedQuery = normalizeText(categoriaQuery);
      categoriesState.items.forEach((cat) => {
        if (
          normalizeText(cat.slug) === normalizedQuery ||
          normalizeText(cat.name) === normalizedQuery
        ) {
          ids.add(cat.id);
        }
      });
    }

    selectedCategories.forEach((selected) => {
      const normalizedSel = normalizeText(selected);
      categoriesState.items.forEach((cat) => {
        if (
          normalizeText(cat.name) === normalizedSel ||
          normalizeText(cat.slug) === normalizedSel
        ) {
          ids.add(cat.id);
        }
      });
    });

    return Array.from(ids);
  }, [categoriesState, categoriaQuery, selectedCategories]);

  const categoryIdsParam = matchedApiCategoryIds.join(",");
  const sortParam = sortOption !== "relevance" ? sortOption : undefined;
  const requestKey = `${filterQuery}|${categoryIdsParam}|${sortOption}`;

  const [productsState, setProductsState] = useState({
    requestKey: null,
    items: [],
    isFallback: false,
  });

  const isLoadingProducts = productsState.requestKey !== requestKey;

  useEffect(() => {
    const controller = new AbortController();

    const params = {
      match: filterQuery || undefined,
      category_ids: categoryIdsParam || undefined,
      sort: sortParam,
    };

    fetchProducts(params, { signal: controller.signal })
      .then((res) => {
        setProductsState({
          requestKey,
          items: res.data,
          isFallback: res.isFallback,
        });
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          setProductsState((prev) => ({ ...prev, requestKey }));
        }
      });

    return () => controller.abort();
  }, [requestKey, filterQuery, categoryIdsParam, sortParam]);

  const [catalogBrands, setCatalogBrands] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    fetchProducts({}, { signal: controller.signal })
      .then((res) => {
        const detected = Array.from(
          new Set(
            res.data
              .map((item) => item.brand)
              .filter(
                (brand) =>
                  typeof brand === "string" &&
                  brand.trim() &&
                  brand.trim().toLowerCase() !== "outra",
              ),
          ),
        ).sort((a, b) => a.localeCompare(b, "pt-BR"));
        if (detected.length > 0) {
          setCatalogBrands(detected);
        }
      })
      .catch(() => {
        // Mantém DEFAULT_BRAND_OPTIONS caso abortado ou falhe
      });

    return () => controller.abort();
  }, []);

  const brandFilterOptions = useMemo(() => {
    const base =
      catalogBrands.length > 0 ? catalogBrands : DEFAULT_BRAND_OPTIONS;
    const merged = Array.from(new Set([...base, ...selectedBrands]));
    return merged.sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [catalogBrands, selectedBrands]);

  const categoryFilterOptions = useMemo(() => {
    if (!categoriesState.isFallback && categoriesState.items.length > 0) {
      return categoriesState.items.map((cat) => cat.name);
    }
    return FALLBACK_CATEGORY_OPTIONS;
  }, [categoriesState]);

  const handleToggle = (item, state, setState) => {
    if (state.includes(item)) {
      setState(state.filter((i) => i !== item));
    } else {
      setState([...state, item]);
    }
  };

  const hasActiveFilters =
    Boolean(filterQuery || categoriaQuery) ||
    selectedBrands.length > 0 ||
    selectedCategories.length > 0 ||
    selectedGender.length > 0 ||
    selectedCondition.length > 0;

  const handleClearFilters = () => {
    setSelectedBrands([]);
    setSelectedCategories([]);
    setSelectedGender([]);
    setSelectedCondition([]);
    if (filterQuery || categoriaQuery) {
      setSearchParams({});
    }
  };

  const displayedProducts = useMemo(() => {
    let list = [...productsState.items];

    if (filterQuery) {
      const normalizedQuery = normalizeText(filterQuery);
      list = list.filter((item) => {
        const searchable = normalizeText(
          `${item.name} ${item.brand} ${item.category} ${item.gender} ${item.description}`,
        );
        return searchable.includes(normalizedQuery);
      });
    }

    if (categoriaQuery && (productsState.isFallback || !categoryIdsParam)) {
      const normalizedCat = normalizeText(categoriaQuery);
      const aliasMap = {
        camisetas: "camisas",
        camisolas: "camisas",
        fones: "headphones",
        auscultadores: "headphones",
      };
      const targetSlug = aliasMap[normalizedCat] || normalizedCat;

      list = list.filter((item) => {
        if (item.categorySlug && normalizeText(item.categorySlug) === targetSlug) {
          return true;
        }
        const searchable = normalizeText(`${item.category} ${item.name}`);
        return searchable.includes(targetSlug);
      });
    }

    if (selectedBrands.length > 0) {
      list = list.filter((item) => {
        const normalizedItemBrand = normalizeText(item.brand || "");
        const searchable = normalizeText(
          `${item.name || ""} ${item.description || ""}`,
        );

        return selectedBrands.some((brand) => {
          const normalizedBrand = normalizeText(brand);
          if (normalizedItemBrand) {
            return (
              normalizedItemBrand === normalizedBrand ||
              normalizedItemBrand.replace(/[-\s]/g, "") ===
                normalizedBrand.replace(/[-\s]/g, "")
            );
          }

          const escaped = normalizedBrand.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&",
          );
          const wordRegex = new RegExp(
            `(^|[^a-z0-9])${escaped}($|[^a-z0-9])`,
          );
          return wordRegex.test(searchable);
        });
      });
    }

    if (selectedCategories.length > 0) {
      list = list.filter((item) => {
        if (
          !productsState.isFallback &&
          matchedApiCategoryIds.length > 0 &&
          Array.isArray(item.categoryIds) &&
          item.categoryIds.length > 0
        ) {
          return item.categoryIds.some((cid) =>
            matchedApiCategoryIds.includes(cid),
          );
        }
        return selectedCategories.includes(item.category);
      });
    }

    if (selectedGender.length > 0) {
      list = list.filter((item) => selectedGender.includes(item.gender));
    }

    if (selectedCondition.length > 0) {
      list = list.filter((item) => selectedCondition.includes(item.condition));
    }

    if (sortOption === "price_asc") {
      list.sort(
        (a, b) => (a.priceDiscount || a.price) - (b.priceDiscount || b.price),
      );
    } else if (sortOption === "price_desc") {
      list.sort(
        (a, b) => (b.priceDiscount || b.price) - (a.priceDiscount || a.price),
      );
    }

    return list;
  }, [
    productsState,
    filterQuery,
    categoriaQuery,
    categoryIdsParam,
    matchedApiCategoryIds,
    selectedBrands,
    selectedCategories,
    selectedGender,
    selectedCondition,
    sortOption,
  ]);

  const categoryTitle = useMemo(() => {
    if (!categoriaQuery) return "";
    const apiMatch = categoriesState.items.find(
      (cat) => normalizeText(cat.slug) === normalizeText(categoriaQuery),
    );
    return (
      apiMatch?.name || CATEGORY_LABELS[categoriaQuery] || categoriaQuery
    );
  }, [categoriaQuery, categoriesState.items]);

  const resultsTitle = filterQuery
    ? `Resultados para "${filterQuery}"`
    : categoriaQuery
      ? `Resultados para "${categoryTitle}"`
      : "Todos os produtos";

  return (
    <div className="product-listing-page">
      <div className="listing-header">
        <p className="listing-results-count">
          <strong>{resultsTitle}</strong>
          {!isLoadingProducts && (
            <>
              {" "}
              - {displayedProducts.length}{" "}
              {displayedProducts.length === 1 ? "produto" : "produtos"}
            </>
          )}
        </p>

        <div className="listing-sort-box">
          <label htmlFor="sort-select">Ordenar por:</label>
          <select
            id="sort-select"
            className="listing-select"
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
          >
            <option value="relevance">Mais relevantes</option>
            <option value="price_asc">Menor preço</option>
            <option value="price_desc">Maior preço</option>
          </select>
        </div>
      </div>

      {!isLoadingProducts && productsState.isFallback && (
        <div className="api-fallback-notice" role="status">
          API indisponível no momento — exibindo catálogo local de demonstração.
        </div>
      )}

      <div className="listing-body">
        <aside className="filters-sidebar">
          <div className="filters-header">
            <div className="filters-header-top">
              <h3>Filtrar por</h3>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="clear-filters-btn"
                  onClick={handleClearFilters}
                >
                  Limpar
                </button>
              )}
            </div>
            <hr className="filters-divider" />
          </div>

          <FilterGroup
            title="Marca"
            inputType="checkbox"
            options={brandFilterOptions}
            selectedValues={selectedBrands}
            onChange={(val) =>
              handleToggle(val, selectedBrands, setSelectedBrands)
            }
          />

          <FilterGroup
            title="Categoria"
            inputType="checkbox"
            options={categoryFilterOptions}
            selectedValues={selectedCategories}
            onChange={(val) =>
              handleToggle(val, selectedCategories, setSelectedCategories)
            }
          />

          <FilterGroup
            title="Gênero"
            inputType="checkbox"
            options={["Masculino", "Feminino", "Unisex"]}
            selectedValues={selectedGender}
            onChange={(val) =>
              handleToggle(val, selectedGender, setSelectedGender)
            }
          />

          <FilterGroup
            title="Estado"
            inputType="radio"
            name="condition"
            options={["Novo", "Usado"]}
            selectedValues={selectedCondition}
            onChange={(val) => setSelectedCondition([val])}
          />
        </aside>

        <section className="listing-products-area">
          {isLoadingProducts ? (
            <div className="api-loading-box" role="status" aria-live="polite">
              <div className="api-spinner" />
              <span>Carregando produtos...</span>
            </div>
          ) : displayedProducts.length > 0 ? (
            <ProductListing products={displayedProducts} />
          ) : (
            <div className="listing-empty-state">
              <p>Nenhum produto encontrado com os filtros selecionados.</p>
              <button
                type="button"
                className="listing-empty-btn"
                onClick={handleClearFilters}
              >
                Ver todos os produtos
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

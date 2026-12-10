import { products as fallbackProducts } from "../data/products";
import { fallbackCategories, CATEGORY_ICON_MAP } from "../data/categories";

const DEFAULT_API_URL = "http://localhost:3000/v1";

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || DEFAULT_API_URL
).replace(/\/+$/, "");

let cachedCategoryMap = null;

function slugify(value = "") {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function parseOptionValues(values) {
  if (Array.isArray(values)) {
    return values.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof values === "string") {
    return values
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

function resolveImageUrl(path) {
  if (!path || typeof path !== "string") return null;
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("/") ||
    path.startsWith("data:")
  ) {
    return path;
  }
  return `${API_BASE_URL.replace(/\/v1$/, "")}/${path.replace(/^\/+/, "")}`;
}

export function normalizeCategory(raw) {
  const name = raw?.name || "Categoria";
  const slug = raw?.slug || slugify(name);
  return {
    id: raw?.id ?? slug,
    name,
    slug,
    useInMenu: raw?.use_in_menu ?? raw?.useInMenu ?? true,
    icon: raw?.icon || CATEGORY_ICON_MAP[slug] || "🛍️",
  };
}

export function normalizeProduct(raw, categoryMap = null) {
  const price = Number(raw?.price ?? 0);
  const rawDiscount = raw?.price_with_discount ?? raw?.priceDiscount ?? null;
  const priceDiscount =
    rawDiscount !== null &&
    rawDiscount !== undefined &&
    Number(rawDiscount) > 0 &&
    Number(rawDiscount) < price
      ? Number(rawDiscount)
      : null;

  const extractedImages = Array.isArray(raw?.images)
    ? raw.images
        .map((img) =>
          resolveImageUrl(
            typeof img === "string" ? img : img?.path || img?.content || img?.url,
          ),
        )
        .filter(Boolean)
    : [];

  const primaryImage =
    extractedImages[0] || resolveImageUrl(raw?.image) || "/product-thumb-1.jpeg";

  const options = Array.isArray(raw?.options) ? raw.options : [];
  const sizeOption = options.find(
    (opt) =>
      opt?.type === "text" ||
      /tam|size/i.test(opt?.title || ""),
  );
  const colorOption = options.find(
    (opt) =>
      opt?.type === "color" ||
      /cor|color/i.test(opt?.title || ""),
  );

  const sizes =
    Array.isArray(raw?.sizes) && raw.sizes.length > 0
      ? raw.sizes
      : parseOptionValues(sizeOption?.values);

  const colors =
    Array.isArray(raw?.colors) && raw.colors.length > 0
      ? raw.colors
      : parseOptionValues(colorOption?.values);

  const nestedCategories = Array.isArray(raw?.categories)
    ? raw.categories
    : Array.isArray(raw?.Categories)
      ? raw.Categories
      : [];

  const categoryIds = Array.isArray(raw?.category_ids)
    ? raw.category_ids
    : nestedCategories.map((cat) => cat.id).filter((id) => id != null);

  const directCategoryName =
    (typeof raw?.category === "string" ? raw.category : raw?.category?.name) ||
    nestedCategories[0]?.name ||
    "";

  const mappedCategoryName =
    !directCategoryName && categoryMap && categoryIds.length > 0
      ? categoryMap.get(String(categoryIds[0])) || ""
      : "";

  const categoryName = directCategoryName || mappedCategoryName;

  return {
    id: raw?.id,
    name: raw?.name || "Produto Digital Store",
    slug: raw?.slug || slugify(raw?.name || ""),
    brand: raw?.brand || "Digital Store",
    category: categoryName,
    categoryIds,
    gender: raw?.gender || "Unisex",
    condition: raw?.condition || "Novo",
    ref: raw?.ref || raw?.slug || String(raw?.id ?? ""),
    rating: raw?.rating ?? 4.7,
    reviews: raw?.reviews ?? 90,
    stock: raw?.stock ?? 10,
    image: primaryImage,
    images: extractedImages,
    price,
    priceDiscount,
    description:
      raw?.description ||
      "Produto selecionado da coleção Digital Store com acabamento premium.",
    sizes: sizes.length > 0 ? sizes : ["39", "40", "41", "42", "43"],
    colors:
      colors.length > 0
        ? colors
        : ["#6FEEFF", "#FF6969", "#5D5D5D", "#6D70B7"],
  };
}

function needsCategoryLookup(raw) {
  const hasDirectName = Boolean(
    (typeof raw?.category === "string" && raw.category) ||
      raw?.category?.name ||
      raw?.categories?.[0]?.name ||
      raw?.Categories?.[0]?.name,
  );
  const hasIds =
    Array.isArray(raw?.category_ids) && raw.category_ids.length > 0;
  return !hasDirectName && hasIds;
}

async function getCategoryNameMap(signal) {
  if (cachedCategoryMap) {
    return cachedCategoryMap;
  }

  try {
    const res = await fetchCategories({}, { signal });
    const map = new Map();
    res.data.forEach((cat) => {
      if (cat?.id != null && cat?.name) {
        map.set(String(cat.id), cat.name);
      }
    });
    if (!res.isFallback && map.size > 0) {
      cachedCategoryMap = map;
    }
    return map;
  } catch {
    return new Map();
  }
}

async function apiRequest(endpoint, { params, signal, timeoutMs = 4500 } = {}) {
  const url = new URL(`${API_BASE_URL}${endpoint}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException("Aborted", "AbortError");
    }
    signal.addEventListener("abort", onExternalAbort, { once: true });
  }

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Erro na API (${response.status}): ${response.statusText}`);
    }

    return await response.json();
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener("abort", onExternalAbort);
    }
  }
}

export async function fetchProducts(params = {}, options = {}) {
  try {
    const payload = await apiRequest("/product/search", {
      params: { limit: -1, ...params },
      signal: options.signal,
    });

    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

    const categoryMap = rawList.some(needsCategoryLookup)
      ? await getCategoryNameMap(options.signal)
      : null;

    const normalized = rawList.map((item) =>
      normalizeProduct(item, categoryMap),
    );

    return {
      data: normalized,
      total: payload?.total ?? normalized.length,
      limit: payload?.limit ?? params.limit ?? -1,
      page: payload?.page ?? params.page ?? 1,
      isFallback: false,
      error: null,
    };
  } catch (error) {
    if (options.signal?.aborted) {
      throw error;
    }
    return {
      data: fallbackProducts,
      total: fallbackProducts.length,
      limit: -1,
      page: 1,
      isFallback: true,
      error: error instanceof Error ? error.message : "API indisponível",
    };
  }
}

export async function fetchProductById(id, options = {}) {
  try {
    const payload = await apiRequest(`/product/${encodeURIComponent(id)}`, {
      signal: options.signal,
    });

    const rawProduct = payload?.data ?? payload;
    if (!rawProduct || rawProduct.id == null) {
      throw new Error("Produto não encontrado na API");
    }

    const categoryMap = needsCategoryLookup(rawProduct)
      ? await getCategoryNameMap(options.signal)
      : null;

    return {
      data: normalizeProduct(rawProduct, categoryMap),
      isFallback: false,
      error: null,
    };
  } catch (error) {
    if (options.signal?.aborted) {
      throw error;
    }

    const fallbackItem =
      fallbackProducts.find((item) => String(item.id) === String(id)) ||
      fallbackProducts[0];

    return {
      data: fallbackItem,
      isFallback: true,
      error: error instanceof Error ? error.message : "API indisponível",
    };
  }
}

export async function fetchCategories(params = {}, options = {}) {
  try {
    const payload = await apiRequest("/category/search", {
      params: { limit: -1, ...params },
      signal: options.signal,
    });

    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

    const normalized = rawList.map(normalizeCategory);

    if (normalized.length === 0) {
      return {
        data: fallbackCategories,
        total: fallbackCategories.length,
        isFallback: true,
        error: null,
      };
    }

    return {
      data: normalized,
      total: payload?.total ?? normalized.length,
      isFallback: false,
      error: null,
    };
  } catch (error) {
    if (options.signal?.aborted) {
      throw error;
    }
    return {
      data: fallbackCategories,
      total: fallbackCategories.length,
      isFallback: true,
      error: error instanceof Error ? error.message : "API indisponível",
    };
  }
}

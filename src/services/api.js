import { products as fallbackProducts } from "../data/products";
import { fallbackCategories, CATEGORY_ICON_MAP } from "../data/categories";

const DEFAULT_API_URL = "http://localhost:3000/v1";

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || DEFAULT_API_URL
).replace(/\/+$/, "");

const KNOWN_BRANDS = [
  { label: "Adidas", patterns: ["adidas"] },
  { label: "K-Swiss", patterns: ["k-swiss", "k swiss", "kswiss"] },
  { label: "Nike", patterns: ["nike", "air jordan", "jordan"] },
  { label: "Puma", patterns: ["puma"] },
  { label: "Supreme", patterns: ["supreme"] },
  { label: "Beats", patterns: ["beats"] },
  { label: "Converse", patterns: ["converse", "all star"] },
  { label: "Vans", patterns: ["vans"] },
  { label: "New Balance", patterns: ["new balance"] },
];

function matchesWholeWord(text, pattern) {
  const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, "i");
  return regex.test(text);
}

function inferBrand(raw, localMatch = null) {
  if (typeof raw?.brand === "string" && raw.brand.trim()) {
    return raw.brand.trim();
  }

  if (typeof localMatch?.brand === "string" && localMatch.brand.trim()) {
    return localMatch.brand.trim();
  }

  const haystack = `${raw?.name || ""} ${raw?.description || ""}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const matched = KNOWN_BRANDS.find((entry) =>
    entry.patterns.some((pattern) => matchesWholeWord(haystack, pattern)),
  );

  return matched ? matched.label : "";
}

function slugify(value = "") {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function findLocalProductMatch(raw) {
  const rawSlug = slugify(raw?.slug || "");
  const rawNameSlug = slugify(raw?.name || "");

  return (
    fallbackProducts.find((item) => {
      const itemSlug = slugify(item.slug || item.name || "");
      return (
        (rawSlug && itemSlug === rawSlug) ||
        (rawNameSlug && itemSlug === rawNameSlug)
      );
    }) || null
  );
}

function inferGender(raw, localMatch = null) {
  const rawGender = raw?.gender || raw?.genero;
  if (typeof rawGender === "string" && rawGender.trim()) {
    const normalized = rawGender
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    if (normalized === "masculino" || normalized === "male" || normalized === "men") {
      return "Masculino";
    }
    if (normalized === "feminino" || normalized === "female" || normalized === "women") {
      return "Feminino";
    }
    if (normalized === "unisex" || normalized === "unissex") {
      return "Unisex";
    }
    return rawGender.trim();
  }

  if (localMatch?.gender) {
    return localMatch.gender;
  }

  const haystack = `${raw?.name || ""} ${raw?.description || ""}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (
    matchesWholeWord(haystack, "feminino") ||
    matchesWholeWord(haystack, "feminina") ||
    matchesWholeWord(haystack, "women")
  ) {
    return "Feminino";
  }

  if (
    matchesWholeWord(haystack, "masculino") ||
    matchesWholeWord(haystack, "masculina") ||
    matchesWholeWord(haystack, "men")
  ) {
    return "Masculino";
  }

  return "Unisex";
}

function inferCondition(raw, localMatch = null) {
  const rawCondition = raw?.condition || raw?.estado;
  if (typeof rawCondition === "string" && rawCondition.trim()) {
    const normalized = rawCondition
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    if (normalized === "usado" || normalized === "used") {
      return "Usado";
    }
    if (normalized === "novo" || normalized === "new") {
      return "Novo";
    }
    return rawCondition.trim();
  }

  if (localMatch?.condition) {
    return localMatch.condition;
  }

  return "Novo";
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

let cachedCategoryMap = null;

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
  const localMatch = findLocalProductMatch(raw);

  return {
    id: raw?.id,
    name: raw?.name || "Produto Digital Store",
    slug: raw?.slug || slugify(raw?.name || ""),
    brand: inferBrand(raw, localMatch),
    category: categoryName,
    categoryIds,
    gender: inferGender(raw, localMatch),
    condition: inferCondition(raw, localMatch),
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

class ApiHttpError extends Error {
  constructor(status, message, data = null) {
    super(message);
    this.name = "ApiHttpError";
    this.status = status;
    this.data = data;
  }
}

async function apiRequest(
  endpoint,
  { method = "GET", params, body, token, signal, timeoutMs = 4500 } = {},
) {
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

  const headers = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url.toString(), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const text = await response.text();
    let parsed = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = text;
      }
    }

    if (!response.ok) {
      const apiMessage =
        (parsed && typeof parsed === "object" && (parsed.message || parsed.error)) ||
        `Erro na API (${response.status}): ${response.statusText}`;
      throw new ApiHttpError(response.status, apiMessage, parsed);
    }

    return parsed;
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener("abort", onExternalAbort);
    }
  }
}

function decodeJwtPayload(token) {
  if (!token || typeof token !== "string") return null;
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join(""),
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function formatNameFromEmail(email = "") {
  const prefix = email.split("@")[0] || "Cliente";
  return prefix.charAt(0).toUpperCase() + prefix.slice(1);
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

export async function loginUser({ email, password }, options = {}) {
  try {
    const payload = await apiRequest("/user/token", {
      method: "POST",
      body: { email, password },
      signal: options.signal,
    });

    const token = payload?.token || payload?.access_token || "";
    const jwtClaims = decodeJwtPayload(token);
    const apiUser = payload?.user || {};
    const firstName =
      apiUser.firstname ||
      apiUser.name ||
      jwtClaims?.firstname ||
      jwtClaims?.name ||
      formatNameFromEmail(email);
    const fullName = apiUser.surname
      ? `${firstName} ${apiUser.surname}`.trim()
      : firstName;

    return {
      user: {
        id: apiUser.id ?? jwtClaims?.id ?? null,
        name: fullName,
        email: apiUser.email || jwtClaims?.email || email,
        token,
        isOffline: false,
      },
      isFallback: false,
      error: null,
    };
  } catch (error) {
    if (options.signal?.aborted) {
      throw error;
    }

    // Erros 4xx vindos da API (credenciais inválidas, etc.) devem ser exibidos ao usuário
    if (error instanceof ApiHttpError && error.status >= 400 && error.status < 500) {
      throw error;
    }

    // Fallback gracioso caso o back-end esteja offline/indisponível
    return {
      user: {
        id: null,
        name: formatNameFromEmail(email),
        email,
        token: null,
        isOffline: true,
      },
      isFallback: true,
      error: error instanceof Error ? error.message : "API indisponível",
    };
  }
}

export async function registerUser(
  { firstname, surname, email, password, confirmPassword },
  options = {},
) {
  try {
    const payload = await apiRequest("/user", {
      method: "POST",
      body: {
        firstname,
        surname,
        email,
        password,
        confirmPassword,
      },
      signal: options.signal,
    });

    const fullName = `${firstname} ${surname}`.trim();

    // Tenta obter token automaticamente após o cadastro bem-sucedido
    let token = payload?.token || null;
    if (!token) {
      try {
        const loginRes = await loginUser({ email, password }, options);
        token = loginRes.user?.token || null;
      } catch {
        // Cadastro concluído mesmo se o token automático não for retornado
      }
    }

    return {
      user: {
        id: payload?.id ?? payload?.user?.id ?? null,
        name: fullName || formatNameFromEmail(email),
        email,
        token,
        isOffline: false,
      },
      isFallback: false,
      error: null,
    };
  } catch (error) {
    if (options.signal?.aborted) {
      throw error;
    }

    if (error instanceof ApiHttpError && error.status >= 400 && error.status < 500) {
      throw error;
    }

    const fullName = `${firstname} ${surname}`.trim();

    return {
      user: {
        id: null,
        name: fullName || formatNameFromEmail(email),
        email,
        token: null,
        isOffline: true,
      },
      isFallback: true,
      error: error instanceof Error ? error.message : "API indisponível",
    };
  }
}

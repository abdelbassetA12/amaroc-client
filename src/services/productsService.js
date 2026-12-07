import axios from "axios";
import { API_ROOT } from "../config/api";

export async function fetchProductsFromAPI(params = {}) {
  if (!API_ROOT) throw new Error("VITE_API_URL is not configured");

  const response = await axios.get(`${API_ROOT}/products`, {
    params: { deleted: false, page: 1, limit: 100, sort: "-createdAt", ...params },
    withCredentials: true,
    timeout: 20000,
  });

  const payload = response.data;
  const products =
    payload?.products ??
    payload?.data?.products ??
    payload?.items ??
    payload?.data;

  if (!response.data?.success || !Array.isArray(products)) {
    throw new Error(payload?.message || "Unexpected products API response");
  }

  return products.filter((product) => product && product.isDeleted !== true);
}

export async function fetchProductFromAPI(id) {
  if (!id) return null;
  const products = await fetchProductsFromAPI();
  return products.find(
    (product) => String(product?._id) === String(id) || product?.slug === id
  ) || null;
}

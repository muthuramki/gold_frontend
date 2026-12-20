// Customer cart kept in localStorage (reserve-for-pickup, like the mobile app).
import { useSyncExternalStore } from "react";

export const CART_KEY = "gold_cart";
const EVENT = "gold-cart-change";
const EMPTY = [];
let cachedRaw = null;
let cachedItems = EMPTY;

function read() {
  const raw = localStorage.getItem(CART_KEY);
  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;
  try {
    const parsed = JSON.parse(raw || "[]");
    cachedItems = Array.isArray(parsed) ? parsed : EMPTY;
  } catch {
    cachedItems = EMPTY;
  }
  return cachedItems;
}

function write(items) {
  if (items.length) localStorage.setItem(CART_KEY, JSON.stringify(items));
  else localStorage.removeItem(CART_KEY);
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback) {
  const onStorage = (e) => { if (!e.key || e.key === CART_KEY) callback(); };
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

/** product = ProductCard from /customer/products. */
export function addToCart(product, quantity = 1) {
  const items = read();
  const existing = items.find((i) => i.product_id === product.product_id);
  const next = existing
    ? items.map((i) => (i.product_id === product.product_id ? { ...i, quantity: Math.min(10, i.quantity + quantity) } : i))
    : [...items, {
        product_id: product.product_id,
        name: product.name,
        purity: product.purity,
        weight_grams: product.weight_grams,
        price: product.price,
        image_url: product.image_url,
        quantity: Math.min(10, quantity),
      }];
  write(next);
}

export function setCartQuantity(productId, quantity) {
  const q = Math.max(0, Math.min(10, Number(quantity) || 0));
  write(read().map((i) => (i.product_id === productId ? { ...i, quantity: q } : i)).filter((i) => i.quantity > 0));
}

export function removeFromCart(productId) {
  write(read().filter((i) => i.product_id !== productId));
}

export function clearCart() {
  write([]);
}

export function useCart() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

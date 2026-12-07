import { createContext, useCallback, useContext, useEffect, useState } from "react";

const WishlistContext = createContext(null);
const KEY = "sboy_wishlist";

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(saved) ? saved : []; }
    catch { return []; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(ids)); }, [ids]);
  const toggleWishlist = useCallback((id) => {
    setIds(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  }, []);
  const isWishlisted = useCallback((id) => ids.includes(id), [ids]);
  return <WishlistContext.Provider value={{ ids, toggleWishlist, isWishlisted }}>{children}</WishlistContext.Provider>;
}
export function useWishlist() {
  const value = useContext(WishlistContext);
  if (!value) throw new Error("useWishlist must be used inside WishlistProvider");
  return value;
}

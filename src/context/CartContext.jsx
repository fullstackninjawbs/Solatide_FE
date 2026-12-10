import React, { createContext, useState, useEffect, useContext, useRef } from 'react';
import { trackCartChange, trackCartClosed } from '../utils/analytics';
import { toast } from 'react-hot-toast';
import { apiService } from '../services/api';

const CartContext = createContext();

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);
    const [isCartInitialized, setIsCartInitialized] = useState(false);
    const [isCartOpen, setIsCartOpen] = useState(false);

    // Tracking: the drawer went from open to closed (any way: X, outside click, continue shopping,
    // checkout button), so admin "Right now" shows the visitor as browsing again
    const wasCartOpen = useRef(false);
    useEffect(() => {
        if (wasCartOpen.current && !isCartOpen) trackCartClosed();
        wasCartOpen.current = isCartOpen;
    }, [isCartOpen]);

    // Initial load from localStorage AFTER initial render to ensure deterministic hydration
    useEffect(() => {
        try {
            const item = window.localStorage.getItem('solatie_cart');
            if (item) {
                const parsed = JSON.parse(item);
                if (Array.isArray(parsed)) {
                    setCartItems(parsed);
                }
            }
        } catch (error) {
            console.warn('Error reading localStorage for cart', error);
        } finally {
            setIsCartInitialized(true);
        }
    }, []);

    // Keep every open tab in sync: another tab changed the cart → take its version, so a tab
    // that was already open never shows a stale cart or saves it over the other tab's items
    useEffect(() => {
        const handleStorageChange = (e) => {
            if (e.key !== 'solatie_cart') return;
            try {
                const parsed = e.newValue ? JSON.parse(e.newValue) : [];
                if (Array.isArray(parsed)) setCartItems(parsed);
            } catch (error) {
                console.warn('Error syncing cart from another tab', error);
            }
        };
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    // Persist to localStorage only AFTER the cart has been initialized from storage.
    // Skipped when unchanged, so a cart taken from another tab is not written back.
    useEffect(() => {
        if (!isCartInitialized) return;
        try {
            const serialized = JSON.stringify(cartItems);
            if (window.localStorage.getItem('solatie_cart') !== serialized) {
                window.localStorage.setItem('solatie_cart', serialized);
            }
        } catch (error) {
            console.warn('Error setting localStorage for cart', error);
        }
    }, [cartItems, isCartInitialized]);

    // Analytics: cart changes are sent after the cart state updated, with the real new cart. A change
    // that was refused (stock limit) leaves the quantity as it was and is not sent. Changes taken
    // over from another tab are not this tab's actions and are not sent either.
    const pendingCartEvents = useRef([]);
    const sameItem = (item, id) => item.cartItemId === id || item.id === id || item._id === id;
    useEffect(() => {
        if (!pendingCartEvents.current.length) return;
        const events = pendingCartEvents.current;
        pendingCartEvents.current = [];
        try {
            for (const e of events) {
                const now = cartItems.find(i => sameItem(i, e.cartItemId));
                const qty = now ? now.quantity : 0;
                if (qty === e.beforeQty) continue;
                trackCartChange(e.type, now || e.item, qty - e.beforeQty, cartItems);
            }
        } catch { /* analytics never breaks the cart */ }
    }, [cartItems]);

    const addToCart = (product, quantity = 1, selectedVariant = null) => {
        const resolvedVariant = selectedVariant || (product.variants && product.variants.length > 0 ? product.variants[0] : null);
        const variantSku = resolvedVariant?.sku || '';
        const cartItemId = resolvedVariant
            ? `${product._id || product.id || ''}-${variantSku}`
            : `${product._id || product.id || ''}`;
            
        const inventoryPolicy = resolvedVariant?.inventoryPolicy || product.inventoryPolicy;
        const continueSelling = product.continueSellingWhenOutOfStock;
        const availableStock = resolvedVariant ? resolvedVariant.stockQty : product.stockQuantity;

        const existingItem = cartItems.find(item => item.cartItemId === cartItemId);
        const currentQty = existingItem ? existingItem.quantity : 0;
        
        if (inventoryPolicy !== 'continue' && !continueSelling) {
            const stock = availableStock || 0;
            if (currentQty + quantity > stock) {
                if (stock === 0) {
                    toast.error(`This item is currently out of stock`);
                } else if (currentQty >= stock) {
                    toast.error(`You already have the maximum available stock (${stock}) in your cart`);
                } else {
                    toast.error(`Only ${stock} units are currently available`);
                }
                return; // Do not update cart or open cart drawer
            }
        }

        setCartItems(prevItems => {
            const existingInPrev = prevItems.find(item => item.cartItemId === cartItemId);
            if (existingInPrev) {
                return prevItems.map(item =>
                    item.cartItemId === cartItemId
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                );
            }
            return [...prevItems, {
                ...product,
                quantity,
                selectedVariant: resolvedVariant,
                cartItemId,
                price: resolvedVariant ? resolvedVariant.price : product.price,
                sku: resolvedVariant ? resolvedVariant.sku : product.sku,
                image: product.imageUrl || product.image
            }];
        });
        
        setIsCartOpen(true);
        pendingCartEvents.current.push({ type: 'add_to_cart', cartItemId, beforeQty: currentQty });
    };

    const removeFromCart = (cartItemId) => {
        const item = cartItems.find(i => sameItem(i, cartItemId));
        if (item) pendingCartEvents.current.push({ type: 'remove_from_cart', cartItemId, beforeQty: item.quantity, item });
        setCartItems(prevItems => prevItems.filter(item =>
            item.cartItemId !== cartItemId && item.id !== cartItemId && item._id !== cartItemId
        ));
    };

    const updateQuantity = (cartItemId, newQuantity) => {
        if (newQuantity < 1) return;
        const current = cartItems.find(i => sameItem(i, cartItemId));
        if (current && current.quantity !== newQuantity) {
            pendingCartEvents.current.push({ type: 'cart_quantity_change', cartItemId, beforeQty: current.quantity, item: current });
        }

        setCartItems(prevItems => {
            const item = prevItems.find(i => i.cartItemId === cartItemId || i.id === cartItemId || i._id === cartItemId);
            if (item) {
                const inventoryPolicy = item.selectedVariant?.inventoryPolicy || item.inventoryPolicy;
                const continueSelling = item.continueSellingWhenOutOfStock;
                const availableStock = item.selectedVariant ? item.selectedVariant.stockQty : item.stockQuantity;

                if (inventoryPolicy !== 'continue' && !continueSelling) {
                    const stock = availableStock || 0;
                    if (newQuantity > stock) {
                        if (stock === 0) {
                            toast.error(`This item is currently out of stock`);
                        } else {
                            toast.error(`Only ${stock} units are currently available`);
                        }
                        return prevItems; // Prevent update
                    }
                }
            }

            return prevItems.map(i =>
                (i.cartItemId === cartItemId || i.id === cartItemId || i._id === cartItemId)
                    ? { ...i, quantity: newQuantity }
                    : i
            );
        });
    };

    // ─── Current prices ─────────────────────────────────────────────────────────
    // The cart is remembered in the browser with the price at the time each item was added. It asks
    // the server for the current price and stock (same rules as placing the order) when the site
    // loads with a saved cart, when the drawer opens and on the checkout page, and updates itself:
    // new price, quantity lowered to the stock left, items that can no longer be bought removed.
    // `cartNotice` tells the customer what changed. The order is still re-priced by the server.
    const [cartNotice, setCartNotice] = useState(null); // { changed: [], removed: [], reduced: [{ name, qty }] }
    const cartRef = useRef(cartItems);
    useEffect(() => { cartRef.current = cartItems; }, [cartItems]);
    const cartCheck = useRef({ at: 0, running: false });
    const CART_CHECK_EVERY_MS = 15_000;
    const keyOf = (i) => i.cartItemId || i._id || i.id;
    const nameOf = (i) => [i.name || i.title || 'An item', i.selectedVariant?.title && !/^default title$/i.test(i.selectedVariant.title) ? i.selectedVariant.title : ''].filter(Boolean).join(' — ');
    const priceNum = (p) => (typeof p === 'number' ? p : parseFloat(String(p ?? '').replace(/,/g, '').match(/\d+(\.\d+)?/)?.[0] ?? 'NaN'));

    const refreshCart = async ({ force = false } = {}) => {
        const sent = cartRef.current;
        if (!sent.length || cartCheck.current.running) return;
        if (!force && Date.now() - cartCheck.current.at < CART_CHECK_EVERY_MS) return;
        cartCheck.current = { at: Date.now(), running: true };
        try {
            const res = await apiService.checkCart(sent.map((i) => ({
                productId: i._id || i.product || i.id,
                variantId: i.selectedVariant?._id || undefined,
                quantity: Math.min(100, Math.max(1, Math.floor(Number(i.quantity) || 1))),
            })));
            const json = await res.json().catch(() => null);
            const lines = json?.success && Array.isArray(json.data?.lines) ? json.data.lines : null;
            if (!lines || lines.length !== sent.length) return; // could not check: keep the cart as it is
            const byKey = new Map(sent.map((i, n) => [keyOf(i), lines[n]]));
            // Worked out from the cart as it is now (the customer may have changed it meanwhile)
            const current = cartRef.current;
            const changed = [], removed = [], reduced = [];
            const next = [];
            for (const item of current) {
                const line = byKey.get(keyOf(item));
                if (!line) { next.push(item); continue; } // added after the check was sent
                if (!line.ok || line.stock === 0) { removed.push(nameOf(item)); continue; }
                let updated = item;
                if (Number.isFinite(line.price) && Math.abs(priceNum(item.price) - line.price) > 0.004) {
                    changed.push(nameOf(item));
                    updated = { ...updated, price: line.price, ...(updated.selectedVariant ? { selectedVariant: { ...updated.selectedVariant, price: line.price } } : {}) };
                }
                if (typeof line.stock === 'number') {
                    // Keep the cart's own stock limits current too (quantity buttons)
                    updated = updated.selectedVariant
                        ? { ...updated, selectedVariant: { ...updated.selectedVariant, stockQty: line.stock } }
                        : { ...updated, stockQuantity: line.stock };
                    if (updated.quantity > line.stock) {
                        reduced.push({ name: nameOf(item), qty: line.stock });
                        updated = { ...updated, quantity: line.stock };
                    }
                }
                next.push(updated);
            }
            if (changed.length || removed.length || reduced.length || next.some((it, n) => it !== current[n])) {
                setCartItems(next);
            }
            if (changed.length || removed.length || reduced.length) setCartNotice({ changed, removed, reduced });
        } catch {
            /* offline / server busy: keep the cart; the order is re-priced by the server anyway */
        } finally {
            cartCheck.current.running = false;
        }
    };
    const dismissCartNotice = () => setCartNotice(null);

    // Saved cart on page load, and each time the drawer opens
    // (started from a timer callback: the check updates the cart only after the server answers)
    useEffect(() => {
        if (!isCartInitialized) return undefined;
        const t = setTimeout(() => refreshCart(), 0);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isCartInitialized]);
    useEffect(() => {
        if (!isCartOpen) return undefined;
        const t = setTimeout(() => refreshCart(), 0);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isCartOpen]);

    const cartTotalCount = cartItems.reduce((total, item) => total + item.quantity, 0);

    // We parse the price string from products (e.g. "Rs. 1,400.00") into a number.
    const cartTotalPrice = cartItems.reduce((total, item) => {
        let numericPrice = item.price;
        if (typeof item.price === 'string') {
            const match = item.price.replace(/,/g, '').match(/\d+(\.\d+)?/);
            numericPrice = match ? parseFloat(match[0]) : 0;
        }
        return total + ((parseFloat(numericPrice) || 0) * item.quantity);
    }, 0);

    const clearCart = () => {
        setCartItems([]);
        setCartNotice(null);
    };

    return (
        <CartContext.Provider value={{
            cartItems,
            isCartOpen,
            setIsCartOpen,
            addToCart,
            removeFromCart,
            updateQuantity,
            cartTotalCount,
            cartTotalPrice,
            clearCart,
            refreshCart,
            cartNotice,
            dismissCartNotice
        }}>
            {children}
        </CartContext.Provider>
    );
};

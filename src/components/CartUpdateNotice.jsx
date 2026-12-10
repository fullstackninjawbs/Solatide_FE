// Shown in the cart drawer and on the checkout page after the cart checked its items with the store
// (CartContext.refreshCart): which prices changed, which items were removed or reduced. The cart
// already shows the new prices; this only explains why.
import { Info, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

const list = (names) => (names.length <= 1 ? names[0] || '' : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

export default function CartUpdateNotice({ className = '' }) {
    const { cartNotice, dismissCartNotice } = useCart();
    if (!cartNotice) return null;
    const { changed = [], removed = [], reduced = [] } = cartNotice;
    const lines = [];
    if (changed.length) {
        lines.push(changed.length === 1
            ? `The price of ${changed[0]} has changed since you added it. Your cart shows the current price.`
            : `The prices of ${list(changed)} have changed since you added them. Your cart shows the current prices.`);
    }
    if (removed.length) {
        lines.push(`${list(removed)} ${removed.length === 1 ? 'is' : 'are'} no longer available and ${removed.length === 1 ? 'was' : 'were'} removed from your cart.`);
    }
    for (const r of reduced) lines.push(`Only ${r.qty} of ${r.name} ${r.qty === 1 ? 'is' : 'are'} available, so the quantity was updated.`);
    if (!lines.length) return null;
    return (
        <div role="status" className={`flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-3 text-[13px] leading-snug text-sky-900 ${className}`}>
            <Info size={16} className="mt-0.5 shrink-0 text-sky-600" aria-hidden="true" />
            <div className="flex-1 space-y-1">
                <p className="font-semibold">Your cart has been updated</p>
                {lines.map((l) => <p key={l}>{l}</p>)}
            </div>
            <button type="button" onClick={dismissCartNotice} aria-label="Dismiss" className="shrink-0 rounded-md p-0.5 text-sky-700 hover:bg-sky-100">
                <X size={15} />
            </button>
        </div>
    );
}

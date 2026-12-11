import { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { getRouteData, sameData } from '../utils/routeData';
import { POLICY_DEFAULTS } from '../data/policyPages';

/**
 * Content of one policy page (Shipping, Privacy, Terms, Refunds), edited in Hub → Content →
 * Policy pages.
 *
 * - Prerendered pages embed the API answer, so the first render shows the saved wording and
 *   hydration matches the HTML.
 * - Nothing saved (content null), API down or an older API without this endpoint: the built-in
 *   wording from data/policyPages.js is shown, exactly as before.
 */
export const policyApiKey = (key) => `/api/v1/content/policies/${key}`;

const fromBody = (key, body) => {
    if (!body?.success) return null;
    const c = body.data?.content;
    return c && Array.isArray(c.sections) && c.sections.length ? c : POLICY_DEFAULTS[key];
};

export default function usePolicyPage(key) {
    const [content, setContent] = useState(() => fromBody(key, getRouteData(policyApiKey(key))) || POLICY_DEFAULTS[key]);

    useEffect(() => {
        let cancelled = false;
        apiService.getPublicPolicyPage(key)
            .then((res) => (res.ok ? res.json() : null))
            .then((body) => {
                const fresh = fromBody(key, body);
                if (!cancelled && fresh) setContent((prev) => (sameData(prev, fresh) ? prev : fresh));
            })
            .catch(() => { /* keep what is shown */ });
        return () => { cancelled = true; };
    }, [key]);

    return content;
}

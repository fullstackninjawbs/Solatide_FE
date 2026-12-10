const getApiUrl = () => {
  if (import.meta.env.PROD) {
    return ''; // Relative path so it calls whatever domain the user is currently on!
  }
  return import.meta.env.VITE_API_URL || 'http://localhost:5001';
};

export const API_URL = getApiUrl();
const getAuthHeaders = () => {
  const token = localStorage.getItem('adminToken') || localStorage.getItem('token') || sessionStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Public product GETs stay anonymous on the storefront (cacheable public projection: active
// products only, no internal fields). Inside the admin panel the same endpoints need the staff
// token so drafts and internal fields (stock thresholds, cost, sync state…) are returned.
const adminContextHeaders = () => (
  typeof window !== 'undefined' && window.location.pathname.startsWith('/admin') ? getAuthHeaders() : {}
);

const customFetch = async (url, options = {}) => {
  const response = await fetch(url, options);
  if (response.status === 401) {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
      window.location.href = '/admin/login?expired=true';
    }
  }
  return response;
};

export const apiService = {
  // Running backend version (staff only; used by AdminVersionLabel, which is not shown at the moment)
  getBackendVersion: async () => {
    return customFetch(`${API_URL}/api/admin/version`, { headers: { ...getAuthHeaders() } });
  },
  // Products
  getProducts: async (queryParams = '') => {
    return customFetch(`${API_URL}/api/products${queryParams ? `?${queryParams}` : ''}`, {
      headers: { ...adminContextHeaders() }
    });
  },
  getPublicCollections: async () => {
    return customFetch(`${API_URL}/api/products/collections`);
  },
  getProductById: async (id, options = {}) => {
    return customFetch(`${API_URL}/api/products/${id}`, { ...options, headers: { ...adminContextHeaders(), ...(options.headers || {}) } });
  },
  getProductBySlug: async (slug, options = {}) => {
    return customFetch(`${API_URL}/api/products/${slug}`, { ...options, headers: { ...adminContextHeaders(), ...(options.headers || {}) } });
  },
  getPublicCoas: async () => {
    return customFetch(`${API_URL}/api/v1/coas`);
  },
  // Admin-namespaced product endpoints (auth required)
  getAdminProducts: async (queryParams = '') => {
    return customFetch(`${API_URL}/api/admin/product${queryParams ? `?${queryParams}` : ''}`, {
      headers: { ...getAuthHeaders() }
    });
  },
  uploadImage: async (formData) => {
    // Note: Do not set Content-Type header when sending FormData; the browser will set it with the boundary.
    return customFetch(`${API_URL}/api/products/upload-image`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
      body: formData
    });
  },
  updateMediaAltText: async (productId, mediaId, altText) => {
    return customFetch(`${API_URL}/api/admin/product/${productId}/media/${mediaId}/alt-text`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ altText })
    });
  },
  saveAdminProduct: async (id, data) => {
    return customFetch(`${API_URL}/api/admin/product${id ? `/${id}` : ''}`, {
      method: id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: data
    });
  },
  deleteAdminProduct: async (id) => {
    return customFetch(`${API_URL}/api/admin/product/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() }
    });
  },
  saveProduct: async (id, data) => {
    return customFetch(`${API_URL}/api/products${id ? `/${id}` : ''}`, {
      method: id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: data
    });
  },
  deleteProduct: async (id) => {
    return customFetch(`${API_URL}/api/products/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() }
    });
  },
  previewProductsImport: async (data) => {
    return customFetch(`${API_URL}/api/products/import/preview`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
      body: data
    });
  },
  commitProductsImport: async (data) => {
    return customFetch(`${API_URL}/api/products/import/commit`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
      body: data
    });
  },

  // Reviews
  getProductReviews: async (productId, queryParams = '') => {
    return customFetch(`${API_URL}/api/v1/reviews/product/${productId}${queryParams ? `?${queryParams}` : ''}`);
  },
  verifyReviewEmail: async (token) => {
    return customFetch(`${API_URL}/api/v1/reviews/verify/${token}`);
  },
  submitReview: async (formData) => {
    // Note: formData should be FormData object for multipart/form-data
    return customFetch(`${API_URL}/api/v1/reviews`, {
      method: 'POST',
      body: formData
    });
  },
  getAdminReviews: async (queryParams = '') => {
    return customFetch(`${API_URL}/api/v1/reviews${queryParams ? `?${queryParams}` : ''}`, {
      headers: { ...getAuthHeaders() }
    });
  },
  updateAdminReviewStatus: async (id, status) => {
    return customFetch(`${API_URL}/api/v1/reviews/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ status })
    });
  },
  deleteAdminReview: async (id) => {
    return customFetch(`${API_URL}/api/v1/reviews/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() }
    });
  },
  resendVerificationEmail: async (id) => {
    return customFetch(`${API_URL}/api/v1/reviews/${id}/resend-verification`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }
    });
  },
  importAdminReviews: async (formData) => {
    return customFetch(`${API_URL}/api/v1/reviews/import`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }, // Content-Type omitted for formData
      body: formData
    });
  },

  // Checkout / Orders
  getOrderById: async (id) => {
    return customFetch(`${API_URL}/api/v1/orders/${id}`, {
      headers: { ...getAuthHeaders() }
    });
  },
  // Storefront checkout (mode chosen in Admin → Settings → Checkout mode)
  getCheckoutConfig: async () => {
    return customFetch(`${API_URL}/api/checkout/config`);
  },
  // Discount code "Apply" on our checkout: { code, items, email? } → { code, amount, label } or a reason
  previewDiscount: async (data) => {
    return customFetch(`${API_URL}/api/checkout/discount`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  },
  // Current price / stock of the cart's lines: { items: [{ productId, variantId?, quantity }] } → { lines }
  checkCart: async (items) => {
    return customFetch(`${API_URL}/api/checkout/cart-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items })
    });
  },
  submitOrderRequest: async (data) => {
    return customFetch(`${API_URL}/api/checkout/order-request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  },
  placeBankOrder: async (data) => {
    return customFetch(`${API_URL}/api/checkout/bank-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  },
  // visit = { visitorId, sessionId } of this browser: lets the server show the order's customer on
  // this visit in the live view when the link is opened in another browser (e.g. from the email)
  getBankOrder: async (id, accessToken, visit = {}) => {
    const q = new URLSearchParams({ accessToken });
    if (visit.visitorId) q.set('vid', visit.visitorId);
    if (visit.sessionId) q.set('sid', visit.sessionId);
    return customFetch(`${API_URL}/api/checkout/bank-order/${encodeURIComponent(id)}?${q.toString()}`);
  },
  // ─── Analytics (Admin) ────────────────────────────────────────────────────────
  getAnalyticsSummary: async (queryString = '') => {
    return customFetch(`${API_URL}/api/admin/analytics/orders/summary${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  getAnalyticsOrdersByDay: async (queryString = '') => {
    return customFetch(`${API_URL}/api/admin/analytics/orders/by-day${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  getAnalyticsOrdersByStatus: async (queryString = '') => {
    return customFetch(`${API_URL}/api/admin/analytics/orders/by-status${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  getAnalyticsRevenueByProduct: async (queryString = '') => {
    return customFetch(`${API_URL}/api/admin/analytics/revenue/by-product${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  getAnalyticsTopCustomers: async (queryString = '') => {
    return customFetch(`${API_URL}/api/admin/analytics/customers/top${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  // Live customer activity (dashboard)
  getLiveVisitors: async (limit = 6) => {
    return customFetch(`${API_URL}/api/admin/analytics/live/visitors?limit=${limit}`, { method: 'GET', headers: getAuthHeaders(), cache: 'no-store' });
  },
  getLiveVisitor: async (sessionId) => {
    return customFetch(`${API_URL}/api/admin/analytics/live/visitors/${encodeURIComponent(sessionId)}`, { method: 'GET', headers: getAuthHeaders(), cache: 'no-store' });
  },
  /** Visitor panel tabs: the visit, the visitor, their other visits (paged) and their orders. */
  getVisitorProfile: async (sessionId, page = 1) => {
    return customFetch(`${API_URL}/api/admin/analytics/live/visitors/${encodeURIComponent(sessionId)}/profile?page=${page}`, { method: 'GET', headers: getAuthHeaders(), cache: 'no-store' });
  },
  getLiveActivity: async (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString();
    return customFetch(`${API_URL}/api/admin/analytics/live/activity${qs ? `?${qs}` : ''}`, { method: 'GET', headers: getAuthHeaders(), cache: 'no-store' });
  },
  /** Server-Sent Events over fetch (EventSource can't send the Bearer token). Caller reads response.body. */
  openLiveStream: async (signal) => {
    return customFetch(`${API_URL}/api/admin/analytics/live/stream`, {
      method: 'GET',
      headers: { ...getAuthHeaders(), Accept: 'text/event-stream' },
      cache: 'no-store',
      signal,
    });
  },
  getAnalyticsOverview: async (queryString = '') => {
    return customFetch(`${API_URL}/api/admin/analytics/overview${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  getAnalyticsAttribution: async (queryString = '') => {
    return customFetch(`${API_URL}/api/admin/analytics/attribution${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },

  // Dashboard Analytics (Legacy)
  // Store performance dashboard (M4): range = today | yesterday | 7d | 30d | custom (+ from/to YYYY-MM-DD)
  getStoreDashboard: async ({ range = 'today', from, to } = {}) => {
    const qs = new URLSearchParams({ range, ...(range === 'custom' ? { from, to } : {}) });
    return customFetch(`${API_URL}/api/admin/analytics/dashboard?${qs}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },

  // Analytics page sales reports (M6): same ranges and revenue rules as the dashboard
  getSalesReports: async ({ range = '30d', from, to } = {}) => {
    const qs = new URLSearchParams({ range, ...(range === 'custom' ? { from, to } : {}) });
    return customFetch(`${API_URL}/api/admin/analytics/reports?${qs}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },

  getDashboardAnalytics: async (timeFilter = 'Today') => {
    return customFetch(`${API_URL}/api/admin/dashboard?timeFilter=${encodeURIComponent(timeFilter)}`, {
      headers: { ...getAuthHeaders() }
    });
  },

  // Settings
  getStoreSettings: async () => {
    return customFetch(`${API_URL}/api/admin/settings/store`, {
      headers: { ...getAuthHeaders() }
    });
  },
  updateStoreSettings: async (data) => {
    return customFetch(`${API_URL}/api/admin/settings/store`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data)
    });
  },
  getStorefrontRebuildStatus: async () => {
    return customFetch(`${API_URL}/api/admin/settings/storefront-rebuild`, {
      headers: { ...getAuthHeaders() }
    });
  },
  requestStorefrontRebuild: async () => {
    return customFetch(`${API_URL}/api/admin/settings/storefront-rebuild`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }
    });
  },
  getCheckoutMode: async () => {
    return customFetch(`${API_URL}/api/admin/settings/checkout-mode`, {
      headers: { ...getAuthHeaders() }
    });
  },
  updateCheckoutMode: async (mode) => {
    return customFetch(`${API_URL}/api/admin/settings/checkout-mode`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ mode })
    });
  },
  getBankTransferSettings: async () => {
    return customFetch(`${API_URL}/api/admin/settings/bank-transfer`, {
      headers: { ...getAuthHeaders() }
    });
  },
  updateBankTransferSettings: async (data) => {
    return customFetch(`${API_URL}/api/admin/settings/bank-transfer`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data)
    });
  },
  // Admin Users
  getAdminUsers: async () => {
    return customFetch(`${API_URL}/api/admin/users`, {
      headers: { ...getAuthHeaders() }
    });
  },
  createAdminUser: async (data) => {
    return customFetch(`${API_URL}/api/admin/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data)
    });
  },
  updateAdminUser: async (id, data) => {
    return customFetch(`${API_URL}/api/admin/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data)
    });
  },
  deleteAdminUser: async (id) => {
    return customFetch(`${API_URL}/api/admin/users/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() }
    });
  },

  // Auth
  adminLogin: async (data) => {
    return customFetch(`${API_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  },
  adminForgotPassword: async (email) => {
    return customFetch(`${API_URL}/api/v1/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
  },
  adminResetPassword: async (token, password) => {
    return customFetch(`${API_URL}/api/v1/auth/reset-password/${token}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });
  },

  // Batches (Admin)
  uploadBatchCOA: async (formData) => {
    console.log("Uploading COA...");
    return customFetch(`${API_URL}/api/admin/batches/upload-coa`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }, // Content-Type omitted for formData
      body: formData
    });
  },
  getBatches: async (params) => {
    const query = params ? `?${params}` : '';
    return customFetch(`${API_URL}/api/admin/batches${query}`, {
      headers: { ...getAuthHeaders() }
    });
  },
  getBatchById: async (id) => {
    return customFetch(`${API_URL}/api/admin/batches/${id}`, {
      headers: { ...getAuthHeaders() }
    });
  },
  createBatch: async (data) => {
    return customFetch(`${API_URL}/api/admin/batches`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data)
    });
  },
  updateBatch: async (id, data) => {
    return customFetch(`${API_URL}/api/admin/batches/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data)
    });
  },
  deleteBatch: async (id) => {
    return customFetch(`${API_URL}/api/admin/batches/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() }
    });
  },

  // Collections (Admin)
  getCollections: async () => {
    return customFetch(`${API_URL}/api/admin/collection`, {
      headers: { ...getAuthHeaders() }
    });
  },
  getCollectionById: async (id) => {
    return customFetch(`${API_URL}/api/admin/collection/${id}`, {
      headers: { ...getAuthHeaders() }
    });
  },
  createCollection: async (data) => {
    return customFetch(`${API_URL}/api/admin/collection`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data)
    });
  },
  updateCollection: async (id, data) => {
    return customFetch(`${API_URL}/api/admin/collection/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data)
    });
  },
  deleteCollection: async (id) => {
    return customFetch(`${API_URL}/api/admin/collection/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() }
    });
  },

  // ─── Orders (Admin) ─────────────────────────────────────────────────────────
  getAdminOrders: async (queryString = '') => {
    return customFetch(`${API_URL}/api/admin/order${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  getAdminOrderRequest: async (id) => {
    return customFetch(`${API_URL}/api/admin/order/requests/${encodeURIComponent(id)}`, {
      headers: getAuthHeaders(),
    });
  },
  createAdminOrder: async (payload) => {
    return customFetch(`${API_URL}/api/admin/order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload),
    });
  },
  getAdminOrderConfig: async () => {
    return customFetch(`${API_URL}/api/admin/order/new-config`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  softDeleteAdminOrder: async (id) => {
    return customFetch(`${API_URL}/api/admin/order/${id}/soft-delete`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
  },
  restoreAdminOrder: async (id) => {
    return customFetch(`${API_URL}/api/admin/order/${id}/restore`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
  },
  bulkSoftDeleteAdminOrders: async (ids) => {
    return customFetch(`${API_URL}/api/admin/order/bulk-soft-delete`, {
      method: 'POST',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids }),
    });
  },
  bulkRestoreAdminOrders: async (ids) => {
    return customFetch(`${API_URL}/api/admin/order/bulk-restore`, {
      method: 'POST',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids }),
    });
  },
  getAdminOrderById: async (id) => {
    return customFetch(`${API_URL}/api/admin/order/${id}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  updateAdminOrderStatus: async (id, payload) => {
    return customFetch(`${API_URL}/api/admin/order/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
  },
  sendAdminOrderConfirmation: async (id) => {
    return customFetch(`${API_URL}/api/admin/order/${id}/send-confirmation`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }
    });
  },
  resendAdminPaymentDetails: async (id) => {
    return customFetch(`${API_URL}/api/admin/order/${id}/resend-payment-details`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }
    });
  },
  updateAdminOrder: async (id, payload) => {
    return customFetch(`${API_URL}/api/admin/order/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
  },
  refundAdminOrder: async (id, payload) => {
    return customFetch(`${API_URL}/api/admin/order/${id}/refund`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
  },
  getAdminOrderRefunds: async (id) => {
    return customFetch(`${API_URL}/api/admin/order/${id}/refunds`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },

  /** Read-only: sync tracking / label from Starshipit (never buys a label). */
  refreshAdminShipment: async (id) => {
    return customFetch(`${API_URL}/api/admin/order/${id}/shipment/refresh`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }
    });
  },

  /** Possible duplicate label checked by the team: hides the warning (changes nothing else). */
  resolveLabelDuplicate: async (id) => {
    return customFetch(`${API_URL}/api/admin/order/${id}/label-duplicate/resolve`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }
    });
  },

  createAdminShipment: async (id) => {
    return customFetch(`${API_URL}/api/admin/order/${id}/shipment`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }
    });
  },

  getAdminOrderTracking: async (id) => {
    return customFetch(`${API_URL}/api/admin/order/${id}/tracking`, {
      headers: { ...getAuthHeaders() }
    });
  },

  syncAdminOrdersTracking: async (ids) => {
    return customFetch(`${API_URL}/api/admin/order/tracking-sync`, {
      method: 'POST',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids })
    });
  },

  updateAdminOrderTracking: async (id, data) => {
    return customFetch(`${API_URL}/api/admin/order/${id}/tracking`, {
      method: 'POST',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  },

  revalidateAdminOrderAddress: async (id) => {
    return customFetch(`${API_URL}/api/admin/order/${id}/revalidate-address`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }
    });
  },

  searchAddressAutocomplete: async (query) => {
    return customFetch(`${API_URL}/api/admin/order/address/autocomplete?q=${encodeURIComponent(query)}`, {
      headers: { ...getAuthHeaders() }
    });
  },

  getAddressPlaceDetails: async (placeId) => {
    return customFetch(`${API_URL}/api/admin/order/address/place-details?place_id=${encodeURIComponent(placeId)}`, {
      headers: { ...getAuthHeaders() }
    });
  },

  // ─── Customers (Admin) ─────────────────────────────────────────────────────────
  getAdminCustomers: async (queryString = '') => {
    return customFetch(`${API_URL}/api/admin/customer${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  getAdminCustomerById: async (id) => {
    return customFetch(`${API_URL}/api/admin/customer/${id}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  updateAdminCustomer: async (id, payload) => {
    return customFetch(`${API_URL}/api/admin/customer/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
  },

  // ─── Discounts (Admin) ─────────────────────────────────────────────────────────
  getAdminDiscounts: async (queryString = '') => {
    return customFetch(`${API_URL}/api/admin/discount${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  getAdminDiscountById: async (id) => {
    return customFetch(`${API_URL}/api/admin/discount/${id}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  saveAdminDiscount: async (id, payload) => {
    return customFetch(`${API_URL}/api/admin/discount${id ? `/${id}` : ''}`, {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
  },
  deleteAdminDiscount: async (id) => {
    return customFetch(`${API_URL}/api/admin/discount/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
  },

  // ─── Content / FAQs ─────────────────────────────────────────────────────────
  getPublicFaqs: async () => {
    return customFetch(`${API_URL}/api/v1/content/faqs`, {
      method: 'GET'
    });
  },
  getPublicHomepage: async () => {
    return customFetch(`${API_URL}/api/v1/content/homepage`, {
      method: 'GET'
    });
  },
  getAdminHomepage: async () => {
    return customFetch(`${API_URL}/api/admin/content/homepage`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  updateAdminHomepage: async (payload) => {
    return customFetch(`${API_URL}/api/admin/content/homepage`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
  },
  uploadAdminHomepageImage: async (formData) => {
    // Content-Type omitted for FormData (the browser sets the boundary)
    return customFetch(`${API_URL}/api/admin/content/homepage/image`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
      body: formData
    });
  },
  getAdminFaqs: async () => {
    return customFetch(`${API_URL}/api/admin/content/faqs`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  createAdminFaqSection: async (payload) => {
    return customFetch(`${API_URL}/api/admin/content/faqs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
  },
  updateAdminFaqSection: async (id, payload) => {
    return customFetch(`${API_URL}/api/admin/content/faqs/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
  },
  deleteAdminFaqSection: async (id) => {
    return customFetch(`${API_URL}/api/admin/content/faqs/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
  },

  // ─── Export ─────────────────────────────────────────────────────────────────
  exportAdminOrdersCsv: async () => {
    return customFetch(`${API_URL}/api/admin/order/export/csv`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  // Same search as the customer list (empty = all customers)
  exportAdminCustomersCsv: async (search = '') => {
    return customFetch(`${API_URL}/api/admin/customer/export/csv${search ? `?search=${encodeURIComponent(search)}` : ''}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },

  // ─── Shipping Packages ──────────────────────────────────────────────────────
  getShippingPackages: async () => {
    return customFetch(`${API_URL}/api/admin/shipping/packages`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  createShippingPackage: async (payload) => {
    return customFetch(`${API_URL}/api/admin/shipping/packages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
  },
  updateShippingPackage: async (id, payload) => {
    return customFetch(`${API_URL}/api/admin/shipping/packages/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
  },
  deleteShippingPackage: async (id) => {
    return customFetch(`${API_URL}/api/admin/shipping/packages/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
  },
  setDefaultShippingPackage: async (id) => {
    return customFetch(`${API_URL}/api/admin/shipping/packages/${id}/default`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
  },

  // ─── Redirects (Admin) — no delete: redirects are disabled, never removed ──────
  getAdminRedirects: async (queryString = '') => {
    return customFetch(`${API_URL}/api/admin/redirects${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  createAdminRedirect: async (payload) => {
    return customFetch(`${API_URL}/api/admin/redirects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
  },
  updateAdminRedirect: async (id, payload) => {
    return customFetch(`${API_URL}/api/admin/redirects/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
  },

  // ─── Pages (Admin & Public) ────────────────────────────────────────────────
  getAdminPages: async (queryString = '') => {
    return customFetch(`${API_URL}/api/admin/content/pages${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  getAdminPageById: async (id) => {
    return customFetch(`${API_URL}/api/admin/content/pages/${id}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  createAdminPage: async (payload) => {
    return customFetch(`${API_URL}/api/admin/content/pages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
  },
  updateAdminPage: async (id, payload) => {
    return customFetch(`${API_URL}/api/admin/content/pages/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
  },
  deleteAdminPage: async (id) => {
    return customFetch(`${API_URL}/api/admin/content/pages/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
  },
  getPublicPage: async (slug) => {
    return customFetch(`${API_URL}/api/v1/pages/${slug}`, {
      method: 'GET',
    });
  },

  // ─── Growth & Marketing ──────────────────────────────────────────────────
  getAdminSubscribers: async (queryString = '') => {
    return customFetch(`${API_URL}/api/admin/growth/subscribers${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  },
  deleteAdminSubscriber: async (id) => {
    return customFetch(`${API_URL}/api/admin/growth/subscribers/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
  }
};

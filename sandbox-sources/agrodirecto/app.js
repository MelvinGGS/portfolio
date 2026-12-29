/**
 * AgroDirecto GT — Plataforma Mayorista B2B
 * Frontend Client-Side Application & Router
 */

const state = {
  authenticated: false,
  demoMode: false,
  client: null,
  company: {
    name: "AgroDirecto GT, S.A.",
    commercial_name: "AgroDirecto GT",
    vat: "10984729-3",
    address: "12 Calle 5-43 Zona 9, Edificio Plaza del Campo, Nivel 4, Ciudad de Guatemala",
    distribution_center: "Calzada Roosevelt Km 14.5, Zona 3 de Mixco, Guatemala",
    phone: "+502 2333-8900",
    email: "ventas@agrodirectogt.com",
    web: "https://agrodirectogt.com",
  },
  featuredProducts: [],
  demoClients: [],
  products: [],
  portal: {
    orders: [],
    quotes: [],
    invoices: [],
    account: null,
  },
  cart: {},
  selectedCategory: "ALL",
  searchQuery: "",
  currentRoute: "/",
  pendingRouteAfterLogin: null,
  activeDocument: null,
};

// ============================================================================
// FORMATTING HELPERS (Guatemala GTQ & Timezone UTC-6)
// ============================================================================

function fmtQ(amount) {
  const num = Number(amount || 0);
  return (
    "Q " +
    num.toLocaleString("es-GT", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

function formatGuatemalaDate(dateInput) {
  if (!dateInput) return "18/10/2026";
  try {
    if (typeof dateInput === "string" && !dateInput.includes("T") && !dateInput.includes("-")) {
      return dateInput;
    }
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);
    return new Intl.DateTimeFormat("es-GT", {
      timeZone: "America/Guatemala",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
  } catch (_) {
    return String(dateInput);
  }
}

function formatGuatemalaDateTime(dateInput) {
  if (!dateInput) return "18/10/2026 06:00";
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);
    return new Intl.DateTimeFormat("es-GT", {
      timeZone: "America/Guatemala",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
  } catch (_) {
    return String(dateInput);
  }
}

function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const el = document.createElement("div");
  const bg =
    type === "error"
      ? "bg-red-800 border-red-600"
      : type === "info"
      ? "bg-stone-800 border-stone-600"
      : "bg-forest border-emerald-500";
  el.className = `${bg} text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-xl border flex items-center gap-2.5 max-w-sm`;
  const tIcon =
    type === "error"
      ? `<svg class="w-4 h-4 shrink-0 text-red-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>`
      : `<svg class="w-4 h-4 shrink-0 text-emerald-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>`;
  el.innerHTML = `${tIcon}<span>${message}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 4000);
}

// ============================================================================
// APPLICATION INITIALIZATION
// ============================================================================

async function initApp() {
  try {
    const [sessRes, pubRes] = await Promise.all([
      fetch("/api/session", { credentials: "same-origin" }),
      fetch("/api/public/catalog", { credentials: "same-origin" }),
    ]);
    const sessData = await sessRes.json();
    const pubData = await pubRes.json();

    state.demoMode = Boolean(sessData.demo_mode || pubData.demo_mode);
    state.featuredProducts = pubData.featured_products || [];
    state.demoClients = pubData.demo_clients || [];
    state.company = pubData.company || state.company;
    state.authenticated = Boolean(sessData.authenticated && sessData.client);
    state.client = sessData.client || null;

    setupDemoModeUI();

    if (state.authenticated) {
      await loadAuthenticatedData();
    } else {
      updateAuthHeaderUI();
    }

    // Initialize router with current window location
    handleRoute(window.location.pathname, false);
  } catch (err) {
    console.error("Error inicializando aplicación:", err);
  }
}

function setupDemoModeUI() {
  const demoBox = document.getElementById("demo-login-box");
  const demoSelect = document.getElementById("demo-client-select");
  const demoLoadSampleBtn = document.getElementById("demo-load-sample-btn");

  if (state.demoMode) {
    if (demoBox && state.demoClients.length > 0) {
      demoBox.classList.remove("hidden");
      demoSelect.innerHTML = state.demoClients
        .map(
          (c) =>
            `<option value="${c.vat}">${c.company_name} (${c.segment}) — NIT: ${c.vat}</option>`
        )
        .join("");
    }
    if (demoLoadSampleBtn) {
      demoLoadSampleBtn.classList.remove("hidden");
    }
  } else {
    if (demoBox) demoBox.classList.add("hidden");
    if (demoLoadSampleBtn) demoLoadSampleBtn.classList.add("hidden");
  }
}

async function loadAuthenticatedData() {
  try {
    const [catRes, portalRes] = await Promise.all([
      fetch("/api/catalog", { credentials: "same-origin" }),
      fetch("/api/portal", { credentials: "same-origin" }),
    ]);

    if (catRes.ok) {
      const catData = await catRes.json();
      state.products = catData.products || [];
      if (catData.company) state.company = catData.company;
      loadCartFromStorage();
      updateCartBadge();
      renderCatalog();
      renderCart();
    }
    if (portalRes.ok) {
      const pData = await portalRes.json();
      state.portal = {
        orders: pData.orders || [],
        quotes: pData.quotes || [],
        invoices: pData.invoices || [],
        account: pData.account || state.client,
      };
      if (pData.company) state.company = pData.company;
    }

    updateAuthHeaderUI();
    renderClientDashboard();
    renderClientPortal();
    populateCheckoutClientFields();
  } catch (err) {
    console.error("Error cargando datos de cliente:", err);
  }
}

// ============================================================================
// HEADER & NAVIGATION UI
// ============================================================================

function updateAuthHeaderUI() {
  const visitorLinks = document.getElementById("nav-visitor-links");
  const clientLinks = document.getElementById("nav-client-links");
  const loginBtn = document.getElementById("header-login-btn");
  const userWrap = document.getElementById("header-user-menu-wrap");
  const cartBtn = document.getElementById("header-cart-btn");
  const heroAuthCta = document.getElementById("hero-auth-cta");

  if (state.authenticated && state.client) {
    if (visitorLinks) visitorLinks.classList.add("hidden");
    if (clientLinks) {
      clientLinks.classList.remove("hidden");
      clientLinks.classList.add("flex");
    }
    if (loginBtn) loginBtn.classList.add("hidden");
    if (userWrap) userWrap.classList.remove("hidden");
    if (cartBtn) {
      cartBtn.classList.remove("hidden");
      cartBtn.classList.add("flex");
    }
    if (heroAuthCta) {
      heroAuthCta.textContent = "Ir a Mi panel";
      heroAuthCta.onclick = () => navigateTo("/inicio");
    }

    const nameEl = document.getElementById("header-client-name");
    const nitEl = document.getElementById("header-client-nit");
    const avatarEl = document.getElementById("header-user-avatar");
    if (nameEl) nameEl.textContent = state.client.company_name;
    if (nitEl) nitEl.textContent = `NIT: ${state.client.vat}`;
    if (avatarEl)
      avatarEl.textContent = (state.client.company_name || "C")
        .charAt(0)
        .toUpperCase();
  } else {
    if (visitorLinks) {
      visitorLinks.classList.remove("hidden");
      visitorLinks.classList.add("flex");
    }
    if (clientLinks) {
      clientLinks.classList.add("hidden");
      clientLinks.classList.remove("flex");
    }
    if (loginBtn) loginBtn.classList.remove("hidden");
    if (userWrap) userWrap.classList.add("hidden");
    if (cartBtn) {
      cartBtn.classList.add("hidden");
      cartBtn.classList.remove("flex");
    }
    if (heroAuthCta) {
      heroAuthCta.textContent = "Crear cuenta mayorista / Iniciar sesión";
      heroAuthCta.onclick = () => navigateTo("/acceso/iniciar-sesion");
    }
  }

  updateCartBadge();
  updateMobileDrawerMenu();
}

function updateMobileDrawerMenu() {
  const container = document.getElementById("mobile-nav-items");
  if (!container) return;

  if (state.authenticated && state.client) {
    container.innerHTML = `
      <button onclick="toggleMobileDrawer(); navigateTo('/inicio')" class="w-full text-left py-2 px-3 rounded-lg font-bold text-stone-800 hover:bg-stone-100 flex items-center gap-2">Inicio (Panel)</button>
      <button onclick="toggleMobileDrawer(); navigateTo('/catalogo')" class="w-full text-left py-2 px-3 rounded-lg font-bold text-stone-800 hover:bg-stone-100 flex items-center gap-2">Catálogo mayorista</button>
      <button onclick="toggleMobileDrawer(); navigateTo('/pedido')" class="w-full text-left py-2 px-3 rounded-lg font-bold text-stone-800 hover:bg-stone-100 flex items-center gap-2">Tu pedido / Cotizar</button>
      <button onclick="toggleMobileDrawer(); navigateTo('/portal/pedidos')" class="w-full text-left py-2 px-3 rounded-lg font-bold text-stone-800 hover:bg-stone-100 flex items-center gap-2">Mis pedidos</button>
      <button onclick="toggleMobileDrawer(); navigateTo('/portal/cotizaciones')" class="w-full text-left py-2 px-3 rounded-lg font-bold text-stone-800 hover:bg-stone-100 flex items-center gap-2">Mis cotizaciones</button>
      <button onclick="toggleMobileDrawer(); navigateTo('/portal/facturas')" class="w-full text-left py-2 px-3 rounded-lg font-bold text-stone-800 hover:bg-stone-100 flex items-center gap-2">Mis facturas</button>
      <button onclick="toggleMobileDrawer(); navigateTo('/portal/cuenta')" class="w-full text-left py-2 px-3 rounded-lg font-bold text-stone-800 hover:bg-stone-100 flex items-center gap-2">Mi cuenta</button>
      <button onclick="toggleMobileDrawer(); navigateTo('/contacto')" class="w-full text-left py-2 px-3 rounded-lg font-bold text-stone-800 hover:bg-stone-100 flex items-center gap-2">Contacto directo</button>
      <div class="my-2 border-t border-stone-200"></div>
      <button onclick="toggleMobileDrawer(); logoutClient()" class="w-full text-left py-2 px-3 rounded-lg font-bold text-red-600 hover:bg-red-50 flex items-center gap-2">Cerrar sesión</button>
    `;
  } else {
    container.innerHTML = `
      <button onclick="toggleMobileDrawer(); navigateTo('/')" class="w-full text-left py-2 px-3 rounded-lg font-bold text-stone-800 hover:bg-stone-100 flex items-center gap-2">Inicio</button>
      <button onclick="toggleMobileDrawer(); navigateTo('/catalogo')" class="w-full text-left py-2 px-3 rounded-lg font-bold text-stone-800 hover:bg-stone-100 flex items-center gap-2">Catálogo</button>
      <button onclick="toggleMobileDrawer(); navigateTo('/como-funciona')" class="w-full text-left py-2 px-3 rounded-lg font-bold text-stone-800 hover:bg-stone-100 flex items-center gap-2">Cómo funciona</button>
      <button onclick="toggleMobileDrawer(); navigateTo('/contacto')" class="w-full text-left py-2 px-3 rounded-lg font-bold text-stone-800 hover:bg-stone-100 flex items-center gap-2">Contacto</button>
      <div class="my-2 border-t border-stone-200"></div>
      <button onclick="toggleMobileDrawer(); navigateTo('/acceso/iniciar-sesion')" class="w-full text-left py-2 px-3 rounded-lg font-bold text-forest bg-stone-100 hover:bg-stone-200 flex items-center gap-2">Iniciar sesión</button>
      <button onclick="toggleMobileDrawer(); navigateTo('/acceso/crear-cuenta')" class="w-full text-left py-2 px-3 rounded-lg font-bold text-white bg-forest hover:bg-emeraldagro flex items-center gap-2 mt-1">Crear cuenta mayorista</button>
    `;
  }
}

function toggleMobileDrawer() {
  const drawer = document.getElementById("mobile-drawer");
  if (drawer) drawer.classList.toggle("hidden");
}

function closeMobileDrawerOnBackdrop(e) {
  const drawer = document.getElementById("mobile-drawer");
  if (drawer) drawer.classList.add("hidden");
}

function toggleUserDropdown() {
  const menu = document.getElementById("user-dropdown-menu");
  if (menu) menu.classList.toggle("hidden");
}

function closeUserDropdown() {
  const menu = document.getElementById("user-dropdown-menu");
  if (menu) menu.classList.add("hidden");
}

document.addEventListener("click", (e) => {
  const wrap = document.getElementById("header-user-menu-wrap");
  if (wrap && !wrap.contains(e.target)) {
    closeUserDropdown();
  }
});

function handleBrandClick() {
  if (state.authenticated) {
    navigateTo("/inicio");
  } else {
    navigateTo("/");
  }
}

// ============================================================================
// HTML5 HISTORY API ROUTER (CLEAN URLs)
// ============================================================================

function navigateTo(url, pushState = true) {
  if (!url) return;
  let path = url;
  let query = "";
  if (url.includes("?")) {
    const parts = url.split("?");
    path = parts[0];
    query = "?" + parts[1];
  }

  if (pushState && window.location.pathname !== path) {
    window.history.pushState({}, "", path + query);
  }
  handleRoute(path, new URLSearchParams(query));
}

function handleRoute(path, searchParams = new URLSearchParams()) {
  state.currentRoute = path;
  window.scrollTo({ top: 0, behavior: "instant" });

  // Protected routes check
  const isProtectedRoute =
    path.startsWith("/inicio") ||
    path.startsWith("/pedido") ||
    path.startsWith("/portal") ||
    path.startsWith("/documentos/");

  if (isProtectedRoute && !state.authenticated) {
    state.pendingRouteAfterLogin = path;
    showToast("Inicia sesión con tu cuenta corporativa para continuar.", "info");
    navigateTo(`/acceso/iniciar-sesion?next=${encodeURIComponent(path)}`, true);
    return;
  }

  // Deactivate all view sections
  document.querySelectorAll(".view-section").forEach((sec) => {
    sec.classList.remove("active");
  });

  // Remove active from all nav-btn
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.remove("active");
  });

  // Routing Switch
  if (path === "/" || path === "/index.html") {
    // If authenticated and visiting root directly, route to dashboard
    if (state.authenticated && path === "/index.html") {
      activateView("view-client-home", "nav-client-home", "AgroDirecto GT | Panel de Cliente");
      renderClientDashboard();
      return;
    }
    activateView("view-home", "nav-home", "AgroDirecto GT | Del Campo a tu Cocina — Abastecimiento Mayorista");
  } else if (path === "/inicio") {
    activateView("view-client-home", "nav-client-home", "AgroDirecto GT | Panel de Cliente");
    renderClientDashboard();
  } else if (path === "/catalogo") {
    const navId = state.authenticated ? "nav-client-catalog" : "nav-catalog";
    activateView("view-catalog", navId, "Catálogo Mayorista | AgroDirecto GT");
    renderCatalog();
  } else if (path === "/como-funciona") {
    activateView("view-how", "nav-how", "Cómo Funciona | AgroDirecto GT");
  } else if (path === "/contacto") {
    activateView("view-contact", "nav-contact", "Contacto y Cobertura | AgroDirecto GT");
  } else if (path === "/acceso/iniciar-sesion") {
    activateView("view-auth", "nav-auth", "Iniciar Sesión | AgroDirecto GT");
    switchAuthTab("login");
  } else if (path === "/acceso/crear-cuenta") {
    activateView("view-auth", "nav-auth", "Crear Cuenta Mayorista | AgroDirecto GT");
    switchAuthTab("register");
  } else if (path === "/pedido") {
    activateView("view-quote", "nav-quote", "Tu Pedido | AgroDirecto GT");
    renderCart();
  } else if (path === "/pedido/confirmar") {
    activateView("view-checkout", null, "Confirmar Pedido y Facturación | AgroDirecto GT");
    populateCheckoutClientFields();
    renderCheckoutSummary();
  } else if (path.startsWith("/portal")) {
    activateView("view-portal", "nav-portal", "Mi Portal de Cliente | AgroDirecto GT");
    if (path === "/portal/cotizaciones") {
      switchPortalTab("quotes");
    } else if (path === "/portal/facturas") {
      switchPortalTab("invoices");
    } else if (path === "/portal/cuenta") {
      switchPortalTab("account");
    } else {
      switchPortalTab("orders");
    }
    renderClientPortal();
  } else if (path.startsWith("/documentos/factura/")) {
    const docId = path.split("/documentos/factura/")[1].split("/")[0].split("?")[0];
    activateView("view-document", null, `Factura Electrónica ${docId} | AgroDirecto GT`);
    loadAndRenderDocument("invoice", docId);
  } else if (path.startsWith("/documentos/cotizacion/")) {
    const docId = path.split("/documentos/cotizacion/")[1].split("/")[0].split("?")[0];
    activateView("view-document", null, `Cotización Formal ${docId} | AgroDirecto GT`);
    loadAndRenderDocument("quote", docId);
  } else {
    // 404 Not Found
    activateView("view-404", null, "Página no encontrada | AgroDirecto GT");
  }
}

function activateView(viewId, navId, title) {
  const target = document.getElementById(viewId);
  if (target) target.classList.add("active");
  if (navId) {
    const navBtn = document.getElementById(navId);
    if (navBtn) navBtn.classList.add("active");
  }
  if (title) {
    document.title = title;
  }
}

// Listen to popstate event (browser back and forward buttons)
window.addEventListener("popstate", () => {
  handleRoute(window.location.pathname, false);
});

// Backward compatibility helper for inline onclick handlers
function switchView(viewName, portalSubTab = null) {
  if (viewName === "home") navigateTo(state.authenticated ? "/inicio" : "/");
  else if (viewName === "catalog") navigateTo("/catalogo");
  else if (viewName === "how") navigateTo("/como-funciona");
  else if (viewName === "contact") navigateTo("/contacto");
  else if (viewName === "auth") navigateTo("/acceso/iniciar-sesion");
  else if (viewName === "quote") navigateTo("/pedido");
  else if (viewName === "checkout") navigateTo("/pedido/confirmar");
  else if (viewName === "portal") {
    if (portalSubTab === "quotes") navigateTo("/portal/cotizaciones");
    else if (portalSubTab === "invoices") navigateTo("/portal/facturas");
    else if (portalSubTab === "account") navigateTo("/portal/cuenta");
    else navigateTo("/portal/pedidos");
  }
}

function scrollToSection(sectionId) {
  if (window.location.pathname !== "/") {
    navigateTo("/");
  }
  setTimeout(() => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 100);
}

// ============================================================================
// AUTHENTICATION & SESSIONS
// ============================================================================

function switchAuthTab(tab) {
  const loginBtn = document.getElementById("tab-btn-login");
  const regBtn = document.getElementById("tab-btn-register");
  const loginPanel = document.getElementById("auth-panel-login");
  const regPanel = document.getElementById("auth-panel-register");

  if (tab === "login") {
    if (loginBtn) {
      loginBtn.className = "flex-1 pb-3 text-xs font-bold text-forest border-b-2 border-forest transition";
    }
    if (regBtn) {
      regBtn.className = "flex-1 pb-3 text-xs font-bold text-stone-400 hover:text-stone-700 transition";
    }
    if (loginPanel) loginPanel.classList.remove("hidden");
    if (regPanel) regPanel.classList.add("hidden");
  } else {
    if (regBtn) {
      regBtn.className = "flex-1 pb-3 text-xs font-bold text-forest border-b-2 border-forest transition";
    }
    if (loginBtn) {
      loginBtn.className = "flex-1 pb-3 text-xs font-bold text-stone-400 hover:text-stone-700 transition";
    }
    if (regPanel) regPanel.classList.remove("hidden");
    if (loginPanel) loginPanel.classList.add("hidden");
  }
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const identifier = document.getElementById("login-identifier").value.trim();
  const password = document.getElementById("login-password").value;

  try {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
      credentials: "same-origin",
    });
    const data = await res.json();
    if (!res.ok || data.status !== "ok") {
      showToast(data.message || "Credenciales incorrectas.", "error");
      return;
    }

    state.authenticated = true;
    state.client = data.client;
    showToast(`Bienvenido a AgroDirecto GT, ${data.client.company_name}.`);
    await loadAuthenticatedData();

    const dest = state.pendingRouteAfterLogin || "/inicio";
    state.pendingRouteAfterLogin = null;
    navigateTo(dest);
  } catch (err) {
    showToast("Error de conexión al iniciar sesión.", "error");
  }
}

async function handleDemoLogin() {
  const select = document.getElementById("demo-client-select");
  if (!select) return;
  const vat = select.value;
  try {
    const res = await fetch("/api/demo-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vat }),
      credentials: "same-origin",
    });
    const data = await res.json();
    if (!res.ok || data.status !== "ok") {
      showToast(data.message || "Error en inicio demo.", "error");
      return;
    }
    state.authenticated = true;
    state.client = data.client;
    showToast(`Sesión de prueba iniciada como ${data.client.company_name}.`);
    await loadAuthenticatedData();

    const dest = state.pendingRouteAfterLogin || "/inicio";
    state.pendingRouteAfterLogin = null;
    navigateTo(dest);
  } catch (err) {
    showToast("Error de conexión en demostración.", "error");
  }
}

async function handleRegisterSubmit(e) {
  e.preventDefault();
  const payload = {
    company_name: document.getElementById("reg-company").value.trim(),
    vat: document.getElementById("reg-vat").value.trim(),
    contact_name: document.getElementById("reg-contact").value.trim(),
    segment: document.getElementById("reg-segment").value,
    email: document.getElementById("reg-email").value.trim(),
    phone: document.getElementById("reg-phone").value.trim(),
    street: document.getElementById("reg-street").value.trim(),
    password: document.getElementById("reg-password").value,
  };

  try {
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "same-origin",
    });
    const data = await res.json();
    if (!res.ok || data.status !== "ok") {
      showToast(data.message || "No se pudo registrar la empresa.", "error");
      return;
    }
    state.authenticated = true;
    state.client = data.client;
    showToast(data.message || "Cuenta corporativa creada correctamente.");
    await loadAuthenticatedData();

    const dest = state.pendingRouteAfterLogin || "/inicio";
    state.pendingRouteAfterLogin = null;
    navigateTo(dest);
  } catch (err) {
    showToast("Error al procesar el registro.", "error");
  }
}

async function logoutClient() {
  try {
    await fetch("/api/logout", { method: "POST", credentials: "same-origin" });
  } catch (_) {}
  clearCartStorage();
  isCartLoaded = false;
  state.authenticated = false;
  state.client = null;
  state.products = [];
  state.portal = { orders: [], quotes: [], invoices: [], account: null };
  state.cart = {};
  showToast("Sesión cerrada correctamente.", "info");
  updateAuthHeaderUI();
  navigateTo("/");
}

// ============================================================================
// CLIENT DASHBOARD (/inicio)
// ============================================================================

function renderClientDashboard() {
  if (!state.authenticated || !state.client) return;

  const nameEl = document.getElementById("cdash-company-name");
  const vatEl = document.getElementById("cdash-vat");
  const contactEl = document.getElementById("cdash-contact");

  if (nameEl) nameEl.textContent = state.client.company_name;
  if (vatEl) vatEl.textContent = state.client.vat;
  if (contactEl) contactEl.textContent = state.client.contact_name || "Encargado de Compras";

  // Render Last Order Card
  const lastOrderBox = document.getElementById("cdash-last-order-box");
  if (lastOrderBox) {
    const orders = state.portal.orders || [];
    if (orders.length === 0) {
      lastOrderBox.innerHTML = `
        <p class="text-stone-500">Aún no has registrado ningún pedido.</p>
        <button onclick="navigateTo('/catalogo')" class="mt-2 text-xs font-bold text-forest hover:underline">Comenzar primer pedido →</button>
      `;
    } else {
      const o = orders[0];
      const step = o.tracking_step || 2;
      const stepTitles = [
        "Pedido registrado",
        "En preparación en bodega",
        "En ruta de entrega",
        "Entregado",
      ];
      lastOrderBox.innerHTML = `
        <div class="flex justify-between items-start">
          <div>
            <p class="font-mono font-bold text-stone-900 text-sm">${o.number}</p>
            <p class="text-[11px] text-stone-500">${o.date}</p>
          </div>
          <p class="font-mono font-bold text-forest text-sm">${fmtQ(o.total)}</p>
        </div>
        <div class="space-y-1.5 pt-2 border-t border-stone-100">
          <div class="flex justify-between text-[11px] font-semibold text-stone-700">
            <span>Estado:</span>
            <span class="text-emerald-700">${stepTitles[step - 1] || "En proceso"}</span>
          </div>
          <div class="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
            <div class="bg-forest h-2 rounded-full" style="width: ${(step / 4) * 100}%"></div>
          </div>
        </div>
        <button onclick="navigateTo('/portal/pedidos')" class="w-full mt-2 bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200 font-semibold py-1.5 rounded-lg text-xs transition">
          Ver seguimiento en Mi portal
        </button>
      `;
    }
  }

  // Render Pending Quotes Card
  const quotesBox = document.getElementById("cdash-quotes-box");
  if (quotesBox) {
    const pendingQuotes = (state.portal.quotes || []).filter((q) => q.state !== "sale");
    if (pendingQuotes.length === 0) {
      quotesBox.innerHTML = `
        <p class="text-stone-500">No tienes cotizaciones pendientes de aprobar.</p>
        <button onclick="navigateTo('/pedido')" class="mt-2 text-xs font-bold text-forest hover:underline">Crear nueva cotización →</button>
      `;
    } else {
      const q = pendingQuotes[0];
      quotesBox.innerHTML = `
        <div class="flex justify-between items-start">
          <div>
            <p class="font-mono font-bold text-stone-900 text-sm">${q.number}</p>
            <p class="text-[11px] text-stone-500">Válida hasta: ${q.validity_date}</p>
          </div>
          <p class="font-mono font-bold text-forest text-sm">${fmtQ(q.total)}</p>
        </div>
        <p class="text-[11px] text-stone-600">Tienes <strong>${pendingQuotes.length}</strong> cotización(es) formal(es) activa(s).</p>
        <div class="flex gap-2 pt-1">
          <button onclick="navigateTo('/documentos/cotizacion/${q.id}')" class="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold py-1.5 rounded-lg text-xs transition">
            Ver detalle
          </button>
          <button onclick="acceptQuotationFromPortal(${q.id})" class="flex-1 bg-forest hover:bg-emeraldagro text-white font-bold py-1.5 rounded-lg text-xs transition">
            Aprobar
          </button>
        </div>
      `;
    }
  }
}

// ============================================================================
// CATALOG RENDERING
// ============================================================================

function setCategoryFilter(cat) {
  state.selectedCategory = cat;
  document.querySelectorAll(".cat-pill").forEach((btn) => {
    if (btn.dataset.cat === cat) {
      btn.className = "cat-pill active px-3.5 py-1.5 rounded-lg text-xs font-bold bg-forest text-white transition";
    } else {
      btn.className = "cat-pill px-3.5 py-1.5 rounded-lg text-xs font-semibold text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 transition";
    }
  });
  renderCatalog();
}

function filterCategoryFromHome(cat) {
  setCategoryFilter(cat);
  navigateTo("/catalogo");
}

function handleCatalogSearch(query) {
  state.searchQuery = (query || "").trim().toLowerCase();
  renderCatalog();
}

function renderCatalog() {
  const grid = document.getElementById("catalog-grid");
  const badge = document.getElementById("catalog-mode-badge");
  if (!grid) return;

  const isAuth = state.authenticated && state.client;
  let items = isAuth ? state.products : state.featuredProducts;

  if (badge) {
    badge.textContent = isAuth
      ? "Catálogo mayorista completo · 32 productos frescos con precios e IVA desglosado."
      : "Selección de cosecha fresca. Inicia sesión para consultar precios mayoristas y solicitar cotizaciones.";
  }

  // Filter category
  if (state.selectedCategory !== "ALL") {
    items = items.filter((p) => p.category === state.selectedCategory);
  }

  // Search filter
  if (state.searchQuery) {
    items = items.filter(
      (p) =>
        (p.name || "").toLowerCase().includes(state.searchQuery) ||
        (p.code || "").toLowerCase().includes(state.searchQuery) ||
        (p.category || "").toLowerCase().includes(state.searchQuery)
    );
  }

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-12 text-center text-stone-400">
        <p class="font-semibold text-sm">No se encontraron productos en esta selección.</p>
        <button onclick="setCategoryFilter('ALL')" class="mt-2 text-xs text-forest font-bold hover:underline">Ver todas las líneas</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = items
    .map((p) => {
      const inCart = state.cart[p.code] ? state.cart[p.code].qty : 0;
      const imgPath = p.image || `/static/img/catalogo/item-${(p.code || "01").replace("PROD-", "")}.jpg`;

      if (!isAuth) {
        // Visitor View: No prices, prompt to login
        return `
          <div class="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between">
            <div>
              <div class="h-44 overflow-hidden bg-stone-100 cursor-pointer" onclick="openProductModal('${p.code}')">
                <img src="${imgPath}" alt="${p.name}" class="w-full h-full object-cover hover:scale-105 transition duration-300" />
              </div>
              <div class="p-4 space-y-1.5">
                <span class="text-[10px] font-bold uppercase tracking-wider text-emeraldagro">${p.category}</span>
                <h3 class="font-display font-bold text-sm text-stone-900 cursor-pointer hover:text-forest" onclick="openProductModal('${p.code}')">${p.name}</h3>
                <p class="text-xs text-stone-500 line-clamp-2">${p.presentation || p.origin}</p>
              </div>
            </div>
            <div class="p-4 pt-0">
              <button onclick="navigateTo('/acceso/iniciar-sesion')" class="w-full bg-stone-100 hover:bg-stone-200 text-forest text-xs font-bold py-2 rounded-xl transition">
                Ver precio mayorista
              </button>
            </div>
          </div>
        `;
      }

      // Authenticated Client View: Full price and cart addition
      const uomLabel = p.uom === "Units" || p.uom === "Unit" || p.uom === "Unidad" ? "unidad" : "lb";
      return `
        <div class="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between">
          <div>
            <div class="h-44 overflow-hidden bg-stone-100 cursor-pointer relative" onclick="openProductModal('${p.code}')">
              <img src="${imgPath}" alt="${p.name}" class="w-full h-full object-cover hover:scale-105 transition duration-300" />
              <span class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/90 text-forest shadow-sm">${p.temp || "4°C - 8°C"}</span>
            </div>
            <div class="p-4 space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-bold uppercase tracking-wider text-emeraldagro">${p.category}</span>
                <span class="font-mono text-[10px] text-stone-400">${p.code}</span>
              </div>
              <h3 class="font-display font-bold text-sm text-stone-900 cursor-pointer hover:text-forest" onclick="openProductModal('${p.code}')">${p.name}</h3>
              <p class="text-xs text-stone-500">${p.presentation || p.origin}</p>
              <div class="pt-2 flex items-baseline justify-between">
                <div>
                  <span class="font-display font-extrabold text-base text-forest">${fmtQ(p.price)}</span>
                  <span class="text-xs text-stone-400">/${uomLabel}</span>
                </div>
                <span class="text-[10px] text-stone-400">IVA incluido</span>
              </div>
            </div>
          </div>
          <div class="p-4 pt-0">
            ${
              inCart > 0
                ? `
              <div class="flex items-center justify-between bg-stone-50 border border-stone-200 p-1.5 rounded-xl">
                <button onclick="modifyCartQty('${p.code}', -1)" class="w-7 h-7 bg-white hover:bg-stone-200 rounded-lg font-bold text-xs text-stone-800 shadow-sm">−</button>
                <span class="font-mono font-bold text-xs text-forest">${inCart} en pedido</span>
                <button onclick="modifyCartQty('${p.code}', 1)" class="w-7 h-7 bg-forest hover:bg-emeraldagro text-white rounded-lg font-bold text-xs shadow-sm">+</button>
              </div>
            `
                : `
              <button onclick="addToCart('${p.code}', 1)" class="w-full bg-forest hover:bg-emeraldagro text-white text-xs font-bold py-2 rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm">
                <span>+ Agregar</span>
              </button>
            `
            }
          </div>
        </div>
      `;
    })
    .join("");
}

function openProductModal(code) {
  const p = (state.products.length ? state.products : state.featuredProducts).find((x) => x.code === code);
  if (!p) return;

  const modal = document.getElementById("product-modal");
  document.getElementById("modal-cat").textContent = p.category;
  document.getElementById("modal-name").textContent = p.name;
  document.getElementById("modal-code").textContent = p.code;
  document.getElementById("modal-img").src = p.image || `/static/img/catalogo/item-${(p.code || "01").replace("PROD-", "")}.jpg`;
  document.getElementById("modal-origin").textContent = p.origin || "Altiplano guatemalteco";
  document.getElementById("modal-presentation").textContent = p.presentation || "Selección para cocina";
  document.getElementById("modal-temp").textContent = p.temp || "4°C - 8°C";
  document.getElementById("modal-desc").textContent = p.description || "Producto agrícola cosechado bajo estándares de Buenas Prácticas Agrícolas (BPA) y clasificado para alto rendimiento en cocina profesional.";

  const priceWrap = document.getElementById("modal-price-wrap");
  const qtyControl = document.getElementById("modal-qty-control");
  const addBtn = document.getElementById("modal-add-btn");

  if (state.authenticated && p.price) {
    const uomLabel = p.uom === "Units" || p.uom === "Unit" || p.uom === "Unidad" ? "unidad" : "lb";
    priceWrap.innerHTML = `${fmtQ(p.price)} <span class="text-xs text-stone-400 font-normal">/${uomLabel} (IVA incluido)</span>`;
    qtyControl.classList.remove("hidden");
    addBtn.textContent = "Agregar al pedido";
    addBtn.onclick = () => {
      const qInput = document.getElementById("modal-qty-input");
      const qVal = Math.max(1, parseInt(qInput.value, 10) || 1);
      addToCart(p.code, qVal);
      closeProductModal();
    };
  } else {
    priceWrap.innerHTML = `<span class="text-xs text-stone-500 font-semibold">Precios mayoristas disponibles para cuentas registradas</span>`;
    qtyControl.classList.add("hidden");
    addBtn.textContent = "Iniciar sesión para comprar";
    addBtn.onclick = () => {
      closeProductModal();
      navigateTo("/acceso/iniciar-sesion");
    };
  }

  if (modal) modal.classList.remove("hidden");
}

function closeProductModal() {
  const modal = document.getElementById("product-modal");
  if (modal) modal.classList.add("hidden");
}

// ============================================================================
// CART & FORMAL QUOTATION (localStorage persistence per partner_id)
// ============================================================================

let isCartLoaded = false;

function getCartStorageKey() {
  if (!state.client) return null;
  const id = state.client.partner_id || state.client.vat;
  if (!id) return null;
  return `agro_cart_${id}`;
}

function saveCartToStorage() {
  if (!isCartLoaded) return;
  const key = getCartStorageKey();
  if (!key) return;
  const simplified = {};
  for (const [code, item] of Object.entries(state.cart)) {
    if (item && item.qty > 0) {
      simplified[code] = { qty: item.qty };
    }
  }
  try {
    localStorage.setItem(key, JSON.stringify(simplified));
  } catch (e) {
    console.warn("No se pudo guardar carrito en localStorage:", e);
  }
}

function loadCartFromStorage() {
  const key = getCartStorageKey();
  if (!key) {
    isCartLoaded = true;
    return;
  }
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      isCartLoaded = true;
      return;
    }
    const stored = JSON.parse(raw);
    const restoredCart = {};
    for (const [code, data] of Object.entries(stored)) {
      const prod = state.products.find((p) => p.code === code);
      const maxQty = prod ? (Number(prod.max_order_qty) || 999) : 0;
      if (prod && maxQty > 0 && data.qty > 0) {
        restoredCart[code] = {
          product: prod,
          qty: Math.min(Number(data.qty), maxQty),
        };
      }
    }
    state.cart = restoredCart;
  } catch (e) {
    console.warn("Error cargando carrito de localStorage:", e);
  } finally {
    isCartLoaded = true;
  }
}

function clearCartStorage() {
  const key = getCartStorageKey();
  if (key) {
    try {
      localStorage.removeItem(key);
    } catch (_) {}
  }
}

function addToCart(code, qty = 1) {
  if (!state.authenticated) {
    state.pendingRouteAfterLogin = "/pedido";
    showToast("Inicia sesión para agregar productos al pedido.", "info");
    navigateTo("/acceso/iniciar-sesion");
    return;
  }
  const prod = state.products.find((p) => p.code === code);
  if (!prod) return;

  if (!state.cart[code]) {
    state.cart[code] = {
      product: prod,
      qty: 0,
    };
  }
  state.cart[code].qty += qty;
  showToast(`+${qty} ${prod.name} agregado(s) a tu pedido.`);
  updateCartBadge();
  renderCatalog();
}

function modifyCartQty(code, delta) {
  if (!state.cart[code]) return;
  state.cart[code].qty += delta;
  if (state.cart[code].qty <= 0) {
    delete state.cart[code];
  }
  updateCartBadge();
  renderCatalog();
  renderCart();
}

function removeFromCart(code) {
  delete state.cart[code];
  updateCartBadge();
  renderCatalog();
  renderCart();
}

function clearCart() {
  state.cart = {};
  clearCartStorage();
  updateCartBadge();
  renderCatalog();
  renderCart();
  showToast("El pedido ha sido vaciado.", "info");
}

function loadSampleB2BCart() {
  if (!state.authenticated || state.products.length === 0) return;
  state.cart = {};
  const sampleCodes = ["PROD-001", "PROD-004", "PROD-013", "PROD-019"];
  sampleCodes.forEach((c) => {
    const prod = state.products.find((p) => p.code === c);
    if (prod) {
      state.cart[c] = { product: prod, qty: 15 };
    }
  });
  updateCartBadge();
  renderCart();
  showToast("Lote de demostración cargado en tu pedido.");
}

function updateCartBadge() {
  const badge = document.getElementById("nav-cart-count");
  const totalBadge = document.getElementById("nav-cart-total");
  const items = Object.values(state.cart);
  const totalCount = items.length;
  let totalAmount = 0;
  items.forEach((item) => {
    totalAmount += item.qty * item.product.price;
  });

  if (badge) badge.textContent = String(totalCount);
  if (totalBadge) totalBadge.textContent = fmtQ(totalAmount);
  saveCartToStorage();
}

function renderCart() {
  const tbody = document.getElementById("cart-table-body");
  const clientName = document.getElementById("quote-client-name");
  const clientVat = document.getElementById("quote-client-vat");
  const clientStreet = document.getElementById("quote-client-street");

  if (clientName && state.client) clientName.textContent = state.client.company_name;
  if (clientVat && state.client) clientVat.textContent = `NIT: ${state.client.vat}`;
  if (clientStreet && state.client) clientStreet.textContent = state.client.street;

  const items = Object.values(state.cart);
  let totalWithTax = 0;

  if (!tbody) return;

  if (items.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="py-10 text-center text-stone-400">
          <p class="font-bold text-sm">Tu pedido está vacío.</p>
          <button onclick="navigateTo('/catalogo')" class="mt-2 text-xs font-bold text-forest hover:underline">Explorar catálogo mayorista →</button>
        </td>
      </tr>
    `;
  } else {
    tbody.innerHTML = items
      .map((item) => {
        const p = item.product;
        const lineTotal = item.qty * p.price;
        totalWithTax += lineTotal;
        const uomLabel = p.uom === "Units" || p.uom === "Unit" || p.uom === "Unidad" ? "unidad" : "lb";

        return `
          <tr>
            <td class="py-3 font-semibold text-stone-900">
              <p>${p.name}</p>
              <p class="text-[10px] text-stone-400 font-mono">${p.code}</p>
            </td>
            <td class="py-3 text-right font-mono text-stone-600">${fmtQ(p.price)}/${uomLabel}</td>
            <td class="py-3 text-center">
              <input type="number" min="1" value="${item.qty}" onchange="setCartItemExactQty('${p.code}', this.value)" class="w-16 px-2 py-1 text-center font-mono font-bold text-xs rounded border border-stone-300" />
            </td>
            <td class="py-3 text-right font-mono font-bold text-forest">${fmtQ(lineTotal)}</td>
            <td class="py-3 text-center">
              <button onclick="removeFromCart('${p.code}')" class="text-stone-400 hover:text-red-600 text-base font-bold">×</button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  // Financial Summary without Q 45.00 shipping fee
  const amountTotal = Math.round(totalWithTax * 100) / 100;
  const amountUntaxed = Math.round((amountTotal / 1.12) * 100) / 100;
  const amountTax = Math.round((amountTotal - amountUntaxed) * 100) / 100;

  const untaxedEl = document.getElementById("summary-untaxed");
  const taxEl = document.getElementById("summary-tax");
  const shipEl = document.getElementById("summary-shipping");
  const totalEl = document.getElementById("summary-total");

  if (untaxedEl) untaxedEl.textContent = fmtQ(amountUntaxed);
  if (taxEl) taxEl.textContent = fmtQ(amountTax);
  if (shipEl) shipEl.textContent = "Sin costo";
  if (totalEl) totalEl.textContent = fmtQ(amountTotal);
}

function setCartItemExactQty(code, qtyVal) {
  const q = parseInt(qtyVal, 10);
  if (isNaN(q) || q <= 0) {
    delete state.cart[code];
  } else if (state.cart[code]) {
    state.cart[code].qty = q;
  }
  updateCartBadge();
  renderCart();
  renderCatalog();
}

async function generateFormalQuotation() {
  const items = Object.entries(state.cart).map(([code, item]) => ({
    code,
    qty: item.qty,
  }));
  if (items.length === 0) {
    showToast("Agrega al menos un producto para solicitar cotización.", "error");
    return;
  }

  const windowSel = document.getElementById("quote-delivery-window");
  const notesInput = document.getElementById("quote-notes");
  const payload = {
    items,
    delivery_window: windowSel ? windowSel.value : "05:00 AM - 07:00 AM",
    notes: notesInput ? notesInput.value.trim() : "",
  };

  try {
    const res = await fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "same-origin",
    });
    const data = await res.json();
    if (!res.ok || data.status !== "ok") {
      showToast(data.message || "Error al emitir cotización.", "error");
      return;
    }

    showToast(`Cotización formal ${data.order_number} generada exitosamente.`);
    renderFormalQuotePreview(data);
    await loadAuthenticatedData();
  } catch (err) {
    showToast("Error de conexión al solicitar cotización.", "error");
  }
}

function renderFormalQuotePreview(q) {
  const preview = document.getElementById("formal-quote-preview");
  if (!preview) return;

  document.getElementById("fq-number").textContent = q.order_number;
  document.getElementById("fq-date").textContent = q.date;
  document.getElementById("fq-validity").textContent = q.validity_date;
  document.getElementById("fq-client-name").textContent = q.client.company_name;
  document.getElementById("fq-client-vat").textContent = `NIT: ${q.client.vat}`;
  document.getElementById("fq-client-street").textContent = q.client.street;
  document.getElementById("fq-delivery-window").textContent = q.client.delivery_window || "05:00 AM - 07:00 AM";
  document.getElementById("fq-payment-terms").textContent = q.client.payment_terms || "Crédito a 30 días";
  document.getElementById("fq-subtotal").textContent = fmtQ(q.subtotal);
  document.getElementById("fq-iva").textContent = fmtQ(q.iva);
  document.getElementById("fq-total").textContent = fmtQ(q.total);

  const tbody = document.getElementById("fq-lines-body");
  tbody.innerHTML = q.lines
    .map(
      (ln) => `
    <tr>
      <td class="py-2 font-semibold text-stone-900">${ln.name}</td>
      <td class="py-2 text-center font-mono">${ln.qty} ${ln.uom}</td>
      <td class="py-2 text-right font-mono">${fmtQ(ln.price_unit)}</td>
      <td class="py-2 text-right font-mono font-bold text-forest">${fmtQ(ln.subtotal)}</td>
    </tr>
  `
    )
    .join("");

  preview.classList.remove("hidden");
  preview.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ============================================================================
// CHECKOUT & FEL ELECTRONIC INVOICE
// ============================================================================

function populateCheckoutClientFields() {
  if (!state.client) return;
  const vat = document.getElementById("chk-vat");
  const comp = document.getElementById("chk-company");
  const contact = document.getElementById("chk-contact");
  const street = document.getElementById("chk-street");

  if (vat) vat.value = state.client.vat || "";
  if (comp) comp.value = state.client.company_name || "";
  if (contact) contact.value = state.client.contact_name || "";
  if (street) street.value = state.client.street || "";
}

function renderCheckoutSummary() {
  const container = document.getElementById("chk-items-list");
  const untaxedEl = document.getElementById("chk-untaxed");
  const taxEl = document.getElementById("chk-tax");
  const totalEl = document.getElementById("chk-total");

  const items = Object.values(state.cart);
  let totalWithTax = 0;

  if (!container) return;

  if (items.length === 0) {
    container.innerHTML = `<p class="py-4 text-center text-stone-400">No hay productos en el pedido para confirmar.</p>`;
  } else {
    container.innerHTML = items
      .map((item) => {
        const lineTotal = item.qty * item.product.price;
        totalWithTax += lineTotal;
        const uomLabel = item.product.uom === "Units" || item.product.uom === "Unit" || item.product.uom === "Unidad" ? "unidad" : "lb";
        return `
          <div class="py-2.5 flex items-center justify-between">
            <div>
              <p class="font-bold text-stone-800">${item.product.name}</p>
              <p class="text-[11px] text-stone-500 font-mono">${item.qty} ${uomLabel} × ${fmtQ(item.product.price)}</p>
            </div>
            <p class="font-mono font-bold text-stone-900">${fmtQ(lineTotal)}</p>
          </div>
        `;
      })
      .join("");
  }

  const amountTotal = Math.round(totalWithTax * 100) / 100;
  const amountUntaxed = Math.round((amountTotal / 1.12) * 100) / 100;
  const amountTax = Math.round((amountTotal - amountUntaxed) * 100) / 100;

  if (untaxedEl) untaxedEl.textContent = fmtQ(amountUntaxed);
  if (taxEl) taxEl.textContent = fmtQ(amountTax);
  if (totalEl) totalEl.textContent = fmtQ(amountTotal);
}

async function confirmCheckout() {
  const items = Object.entries(state.cart).map(([code, item]) => ({
    code,
    qty: item.qty,
  }));
  if (items.length === 0) {
    showToast("Agrega al menos un producto a tu pedido para confirmar.", "error");
    return;
  }

  const vatInput = document.getElementById("chk-vat");
  const companyInput = document.getElementById("chk-company");
  const contactInput = document.getElementById("chk-contact");
  const streetInput = document.getElementById("chk-street");
  const payRadio = document.querySelector('input[name="chk-pay"]:checked');

  const payload = {
    items,
    vat: vatInput ? vatInput.value.trim() : state.client.vat,
    company_name: companyInput ? companyInput.value.trim() : state.client.company_name,
    contact_name: contactInput ? contactInput.value.trim() : state.client.contact_name,
    street: streetInput ? streetInput.value.trim() : state.client.street,
    payment_method: payRadio ? payRadio.value : "Línea de crédito comercial",
    delivery_window: "05:00 AM - 07:00 AM",
  };

  try {
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "same-origin",
    });
    const data = await res.json();
    if (!res.ok || data.status !== "ok") {
      showToast(data.message || "Error al confirmar el pedido.", "error");
      return;
    }

    showToast(`Pedido ${data.order_number} confirmado. Factura FEL emitida.`);
    clearCartStorage();
    state.cart = {};
    updateCartBadge();
    renderCatalog();

    // Hide checkout form grid to keep view clean, show confirmation card
    const formGrid = document.getElementById("checkout-form-grid");
    if (formGrid) formGrid.classList.add("hidden");

    renderCheckoutInvoiceCard(data);
    await loadAuthenticatedData();
  } catch (err) {
    showToast("Error de conexión al confirmar el pedido.", "error");
  }
}

function renderCheckoutInvoiceCard(inv) {
  const card = document.getElementById("fel-invoice-card");
  if (!card) return;

  document.getElementById("fel-inv-num").textContent = inv.invoice_number;
  document.getElementById("fel-order-num").textContent = inv.order_number;
  document.getElementById("fel-serie").textContent = inv.fel_serie;
  document.getElementById("fel-dte").textContent = inv.fel_dte;
  document.getElementById("fel-date").textContent = inv.date;
  document.getElementById("fel-uuid").textContent = inv.fel_uuid;
  document.getElementById("fel-client-name").textContent = inv.client.company_name;
  document.getElementById("fel-client-vat").textContent = inv.client.vat;
  document.getElementById("fel-client-street").textContent = inv.client.street;
  document.getElementById("fel-pay-method").textContent = inv.client.payment_method;
  document.getElementById("fel-window").textContent = inv.client.delivery_window;

  document.getElementById("fel-untaxed").textContent = fmtQ(inv.subtotal);
  document.getElementById("fel-tax").textContent = fmtQ(inv.iva);
  document.getElementById("fel-total").textContent = fmtQ(inv.total);

  const tbody = document.getElementById("fel-lines-body");
  tbody.innerHTML = inv.lines
    .map(
      (ln) => `
    <tr>
      <td class="py-2.5 font-mono">${ln.qty}</td>
      <td class="py-2.5">${ln.uom}</td>
      <td class="py-2.5 font-semibold text-stone-900">${ln.name}</td>
      <td class="py-2.5 text-right font-mono">${fmtQ(ln.price_unit)}</td>
      <td class="py-2.5 text-right font-mono font-bold text-forest">${fmtQ(ln.subtotal)}</td>
    </tr>
  `
    )
    .join("");

  card.classList.remove("hidden");
  card.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ============================================================================
// CLIENT PORTAL (Orders, Quotes, Invoices, Account)
// ============================================================================

function switchPortalTab(tab) {
  const tabs = ["orders", "quotes", "invoices", "account"];
  tabs.forEach((t) => {
    const btn = document.getElementById(`ptab-btn-${t}`);
    const sec = document.getElementById(`portal-tab-${t}`);
    if (t === tab) {
      if (btn) btn.className = "px-3.5 py-2 rounded-lg text-xs font-bold bg-forest text-white transition";
      if (sec) sec.classList.remove("hidden");
    } else {
      if (btn) btn.className = "px-3.5 py-2 rounded-lg text-xs font-bold text-stone-700 hover:text-forest transition";
      if (sec) sec.classList.add("hidden");
    }
  });
}

function renderClientPortal() {
  if (!state.authenticated) return;
  const acc = state.portal.account || state.client;

  // 1. Mis pedidos
  const ordersList = document.getElementById("portal-orders-list");
  if (ordersList) {
    const orders = state.portal.orders || [];
    if (orders.length === 0) {
      ordersList.innerHTML = `
        <div class="bg-white rounded-2xl border border-stone-200 p-8 text-center text-stone-400">
          <p class="font-bold text-sm">Aún no tienes pedidos registrados.</p>
          <button onclick="navigateTo('/catalogo')" class="mt-2 text-xs font-bold text-forest hover:underline">Explorar catálogo mayorista →</button>
        </div>
      `;
    } else {
      const stepLabels = [
        "Pedido registrado",
        "En preparación en bodega",
        "En ruta de entrega",
        "Entregado",
      ];
      ordersList.innerHTML = orders
        .map((o) => {
          const step = o.tracking_step || 2;
          return `
            <div class="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-mono font-bold text-stone-900 text-sm">${o.number}</span>
                    <span class="badge-ok px-2 py-0.5 rounded-full text-[10px] font-bold">Confirmado</span>
                  </div>
                  <p class="text-xs text-stone-500 mt-0.5">Fecha: ${o.date} · Ventana de entrega: ${o.delivery_window || "05:00 AM - 07:00 AM"}</p>
                </div>
                <div class="text-right">
                  <p class="font-mono font-bold text-forest text-base">${fmtQ(o.total)}</p>
                  <p class="text-[10px] text-stone-400 font-mono">IVA: ${fmtQ(o.iva)}</p>
                </div>
              </div>

              <!-- 4-Stage Visual Progress Bar -->
              <div class="space-y-2">
                <div class="flex justify-between text-[11px] font-bold text-stone-700">
                  <span>Seguimiento de entrega:</span>
                  <span class="text-emerald-700 font-extrabold">${stepLabels[step - 1] || "En proceso"}</span>
                </div>
                <div class="grid grid-cols-4 gap-2">
                  <div class="h-2 rounded-full ${step >= 1 ? "bg-forest" : "bg-stone-200"}"></div>
                  <div class="h-2 rounded-full ${step >= 2 ? "bg-forest" : "bg-stone-200"}"></div>
                  <div class="h-2 rounded-full ${step >= 3 ? "bg-forest" : "bg-stone-200"}"></div>
                  <div class="h-2 rounded-full ${step >= 4 ? "bg-forest" : "bg-stone-200"}"></div>
                </div>
              </div>

              <div class="pt-2 flex justify-between items-center text-xs">
                <span class="text-stone-500">Forma de pago: <strong>${o.payment_method || "Crédito a 30 días"}</strong></span>
                <button onclick="navigateTo('/portal/facturas')" class="text-forest font-bold hover:underline">Ver factura asociada →</button>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  // 2. Mis cotizaciones
  const quotesTbody = document.getElementById("portal-quotes-tbody");
  if (quotesTbody) {
    const quotes = state.portal.quotes || [];
    if (quotes.length === 0) {
      quotesTbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-stone-400">Aún no tienes cotizaciones formales registradas.</td></tr>`;
    } else {
      quotesTbody.innerHTML = quotes
        .map(
          (q) => `
        <tr>
          <td class="py-3 font-mono font-bold text-stone-900">${q.number}</td>
          <td class="py-3 text-stone-600">${q.date}</td>
          <td class="py-3 text-stone-600">${q.validity_date}</td>
          <td class="py-3">
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
              q.state === "sale" ? "badge-ok" : "badge-low"
            }">${q.state === "sale" ? "Aprobada (Pedido)" : "Pendiente de aprobar"}</span>
          </td>
          <td class="py-3 text-right font-mono font-bold text-forest">${fmtQ(q.total)}</td>
          <td class="py-3 text-right space-x-2">
            <button onclick="navigateTo('/documentos/cotizacion/${q.id}')" class="text-xs font-bold text-forest hover:underline">
              Ver cotización
            </button>
            ${
              q.state !== "sale"
                ? `<button onclick="acceptQuotationFromPortal(${q.id})" class="bg-forest hover:bg-emeraldagro text-white font-bold px-3 py-1 rounded-lg text-xs transition">Aprobar</button>`
                : ""
            }
          </td>
        </tr>
      `
        )
        .join("");
    }
  }

  // 3. Mis facturas
  const invoicesTbody = document.getElementById("portal-invoices-tbody");
  if (invoicesTbody) {
    const invoices = state.portal.invoices || [];
    if (invoices.length === 0) {
      invoicesTbody.innerHTML = `<tr><td colspan="8" class="py-8 text-center text-stone-400">Aún no tienes facturas electrónicas emitidas.</td></tr>`;
    } else {
      invoicesTbody.innerHTML = invoices
        .map(
          (inv) => `
        <tr>
          <td class="py-3 font-mono font-bold text-stone-900">${inv.invoice_number}</td>
          <td class="py-3 font-mono text-stone-600">${inv.order_number}</td>
          <td class="py-3 text-stone-600">${inv.date}</td>
          <td class="py-3 font-mono text-stone-600">${inv.serie} · ${inv.dte_number}</td>
          <td class="py-3">
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
              inv.payment_status === "Pagada" ? "badge-ok" : "badge-low"
            }">${inv.payment_status}</span>
          </td>
          <td class="py-3 text-right font-mono text-stone-600">${fmtQ(inv.iva)}</td>
          <td class="py-3 text-right font-mono font-bold text-forest">${fmtQ(inv.total)}</td>
          <td class="py-3 text-right">
            <button onclick="navigateTo('/documentos/factura/${inv.id}')" class="text-xs font-bold text-forest hover:underline">
              Ver factura
            </button>
          </td>
        </tr>
      `
        )
        .join("");
    }
  }

  // 4. Mi cuenta
  if (acc) {
    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val || "—";
    };
    setTxt("acc-company", acc.company_name);
    setTxt("acc-vat", acc.vat);
    setTxt("acc-contact", acc.contact_name);
    setTxt("acc-segment", acc.segment);
    setTxt("acc-email", acc.email);
    setTxt("acc-phone", acc.phone);
    setTxt("acc-street", acc.street);
    setTxt("acc-credit-limit", fmtQ(acc.credit_limit || 45000));
    setTxt("acc-terms", acc.payment_terms || "Crédito comercial a 30 días");
    setTxt("acc-window", acc.delivery_window || "05:00 AM - 07:00 AM");
  }
}

async function acceptQuotationFromPortal(orderId) {
  try {
    const res = await fetch(`/api/quotes/${orderId}/accept`, {
      method: "POST",
      credentials: "same-origin",
    });
    const data = await res.json();
    if (!res.ok || data.status !== "ok") {
      showToast(data.message || "No se pudo confirmar la cotización.", "error");
      return;
    }
    showToast(`Cotización ${data.order_number} confirmada. Factura ${data.invoice_number} emitida.`);
    await loadAuthenticatedData();
    navigateTo("/portal/pedidos");
  } catch (err) {
    showToast("Error al confirmar la cotización.", "error");
  }
}

// ============================================================================
// DEDICATED DOCUMENT VIEWER (PRINTABLE SHEET)
// ============================================================================

async function loadAndRenderDocument(docType, docId) {
  const container = document.getElementById("document-sheet-container");
  const backLabel = document.getElementById("doc-back-label");
  if (!container) return;

  container.innerHTML = `<div class="py-12 text-center text-stone-400">Cargando documento...</div>`;

  if (backLabel) {
    backLabel.textContent = docType === "invoice" ? "Volver a mis facturas" : "Volver a mis cotizaciones";
  }

  try {
    const endpoint = docType === "invoice" ? `/api/documents/invoice/${docId}` : `/api/documents/quote/${docId}`;
    const res = await fetch(endpoint, { credentials: "same-origin" });
    const data = await res.json();

    if (!res.ok || data.status !== "ok" || !data.document) {
      container.innerHTML = `
        <div class="py-12 text-center text-red-600">
          <p class="font-bold text-sm">Documento no disponible o no pertenece a tu cuenta.</p>
          <button onclick="handleBackFromDocument()" class="mt-2 text-xs font-bold text-forest hover:underline">Regresar al portal</button>
        </div>
      `;
      return;
    }

    state.activeDocument = data.document;
    if (docType === "invoice") {
      renderInvoiceDocument(data.document);
    } else {
      renderQuoteDocument(data.document);
    }
  } catch (err) {
    container.innerHTML = `<div class="py-12 text-center text-red-600">Error de conexión al cargar el documento.</div>`;
  }
}

function handleBackFromDocument() {
  if (state.activeDocument && state.activeDocument.document_type === "FACTURA ELECTRÓNICA") {
    navigateTo("/portal/facturas");
  } else {
    navigateTo("/portal/cotizaciones");
  }
}

function renderInvoiceDocument(inv) {
  const container = document.getElementById("document-sheet-container");
  if (!container) return;

  const co = inv.company || state.company;

  container.innerHTML = `
    <!-- Top Header: AgroDirecto GT + SAT FEL Block -->
    <div class="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-5">
      <div class="space-y-1">
        <div class="brand-logo-pill mb-2">
          <img src="/static/img/logo.jpeg" alt="AgroDirecto GT" class="brand-logo-img h-10 w-auto" />
        </div>
        <h2 class="font-display font-extrabold text-base text-forest">${co.name}</h2>
        <p class="text-xs text-stone-600 font-mono">NIT Emisor: <strong>${co.vat}</strong></p>
        <p class="text-xs text-stone-500 max-w-sm">${co.address}</p>
        <p class="text-xs text-stone-500">CEDI: ${co.distribution_center}</p>
        <p class="text-xs text-stone-500">PBX: ${co.phone} · ${co.email}</p>
      </div>

      <div class="bg-stone-50 p-4 rounded-xl border border-stone-200 text-xs space-y-1 min-w-[280px]">
        <p class="font-bold text-forest uppercase text-[11px] tracking-wider">Factura Electrónica (DTE)</p>
        <p class="text-stone-700">No. de Factura: <strong class="font-mono text-stone-900">${inv.document_number}</strong></p>
        <p class="text-stone-700">No. de Pedido: <strong class="font-mono text-stone-900">${inv.order_number}</strong></p>
        <p class="text-stone-700">Serie: <strong class="font-mono">${inv.fel_serie}</strong> · DTE: <strong class="font-mono">${inv.fel_dte}</strong></p>
        <p class="text-stone-700">Fecha de Emisión: <strong>${inv.date}</strong></p>
        <p class="text-stone-700">Fecha de Vencimiento: <strong>${inv.due_date}</strong></p>
        <p class="text-[10px] text-stone-500 font-mono break-all pt-1 border-t border-stone-200 mt-1">
          Autorización SAT (UUID):<br/><span class="text-stone-800">${inv.fel_uuid}</span>
        </p>
        <p class="text-[10px] text-stone-500 font-semibold">Certificador: ${inv.fel_certifier || "INFILE, S.A. / SAT Guatemala"}</p>
      </div>
    </div>

    <!-- Client and Transaction Details -->
    <div class="grid sm:grid-cols-2 gap-4 bg-stone-50 p-4 rounded-xl border border-stone-200 text-xs">
      <div>
        <p class="text-[10px] font-bold uppercase text-stone-400 tracking-wider">Datos del Cliente Receptor</p>
        <p class="font-bold text-stone-900 text-sm mt-0.5">${inv.client.company_name}</p>
        <p class="text-stone-700 font-mono mt-0.5">NIT: <strong>${inv.client.vat}</strong></p>
        <p class="text-stone-600 mt-0.5">${inv.client.street || "Ciudad de Guatemala"}</p>
        <p class="text-stone-500 mt-0.5">Atención: ${inv.client.contact_name || "Encargado de compras"}</p>
      </div>
      <div>
        <p class="text-[10px] font-bold uppercase text-stone-400 tracking-wider">Términos Comerciales y Entrega</p>
        <p class="text-stone-700 mt-0.5">Condiciones de Pago: <strong>${inv.payment_method}</strong></p>
        <p class="text-stone-700 mt-0.5">Estado del Pago: <strong class="${inv.payment_status === "Pagada" ? "text-emerald-700" : "text-amber-800"}">${inv.payment_status}</strong></p>
        <p class="text-stone-700 mt-0.5">Ventana de Despacho: <strong>${inv.delivery_window || "05:00 AM - 07:00 AM"}</strong></p>
        <p class="text-stone-700 mt-0.5">Moneda de Liquidación: <strong>Quetzales (GTQ)</strong></p>
      </div>
    </div>

    <!-- Lines Table -->
    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs border-collapse">
        <thead>
          <tr class="border-b border-stone-300 text-[10px] uppercase text-stone-500 font-bold">
            <th class="py-2.5">Cant.</th>
            <th class="py-2.5">Unidad</th>
            <th class="py-2.5">Descripción del Insumo Agrícola</th>
            <th class="py-2.5 text-right">Precio Unitario</th>
            <th class="py-2.5 text-right">Subtotal</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-stone-100">
          ${inv.lines
            .map(
              (ln) => `
            <tr>
              <td class="py-2 font-mono font-bold text-stone-800">${ln.qty}</td>
              <td class="py-2 text-stone-600">${ln.uom}</td>
              <td class="py-2 font-semibold text-stone-900">${ln.name}</td>
              <td class="py-2 text-right font-mono text-stone-700">${fmtQ(ln.price_unit)}</td>
              <td class="py-2 text-right font-mono font-bold text-forest">${fmtQ(ln.total)}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>

    <!-- Totals Summary -->
    <div class="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-stone-200">
      <div class="text-xs text-stone-500 max-w-sm space-y-1">
        <p class="font-bold text-stone-700">Régimen SAT:</p>
        <p>Sujeto a Pagos Trimestrales ISR · Régimen General del IVA (12%).</p>
        <p class="text-[11px]">Cadena de frío certificada: clasificación y transporte a 4°C - 8°C.</p>
      </div>
      <div class="text-right space-y-1 min-w-[200px]">
        <div class="flex justify-between text-xs text-stone-600">
          <span>Subtotal sin IVA:</span>
          <span class="font-mono font-semibold">${fmtQ(inv.subtotal)}</span>
        </div>
        <div class="flex justify-between text-xs text-stone-600">
          <span>IVA (12%):</span>
          <span class="font-mono font-semibold">${fmtQ(inv.iva)}</span>
        </div>
        <div class="flex justify-between text-xs text-emerald-700">
          <span>Envío refrigerado:</span>
          <span class="font-semibold">Sin costo</span>
        </div>
        <div class="flex justify-between text-base font-extrabold text-forest pt-2 border-t border-stone-200">
          <span>Total Facturado:</span>
          <span class="font-mono">${fmtQ(inv.total)}</span>
        </div>
      </div>
    </div>
  `;
}

function renderQuoteDocument(quote) {
  const container = document.getElementById("document-sheet-container");
  if (!container) return;

  const co = quote.company || state.company;

  container.innerHTML = `
    <!-- Top Header -->
    <div class="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-5">
      <div class="space-y-1">
        <div class="brand-logo-pill mb-2">
          <img src="/static/img/logo.jpeg" alt="AgroDirecto GT" class="brand-logo-img h-10 w-auto" />
        </div>
        <h2 class="font-display font-extrabold text-base text-forest">${co.name}</h2>
        <p class="text-xs text-stone-600 font-mono">NIT: <strong>${co.vat}</strong></p>
        <p class="text-xs text-stone-500 max-w-sm">${co.address}</p>
        <p class="text-xs text-stone-500">PBX: ${co.phone} · ${co.email}</p>
      </div>

      <div class="bg-stone-50 p-4 rounded-xl border border-stone-200 text-xs space-y-1 min-w-[260px]">
        <p class="font-bold text-forest uppercase text-[11px] tracking-wider">Cotización Formal B2B</p>
        <p class="text-stone-700">No. de Cotización: <strong class="font-mono text-stone-900">${quote.document_number}</strong></p>
        <p class="text-stone-700">Fecha de Emisión: <strong>${quote.date}</strong></p>
        <p class="text-stone-700">Válida Hasta: <strong class="text-emerald-700">${quote.validity_date}</strong> (15 días)</p>
        <p class="text-stone-700">Estado: <strong class="${quote.state === "sale" ? "text-emerald-700" : "text-amber-800"}">${quote.state === "sale" ? "Aprobada (Convertida en Pedido)" : "Vigente / Pendiente de Aprobación"}</strong></p>
      </div>
    </div>

    <!-- Client Details -->
    <div class="grid sm:grid-cols-2 gap-4 bg-stone-50 p-4 rounded-xl border border-stone-200 text-xs">
      <div>
        <p class="text-[10px] font-bold uppercase text-stone-400 tracking-wider">Preparada para</p>
        <p class="font-bold text-stone-900 text-sm mt-0.5">${quote.client.company_name}</p>
        <p class="text-stone-700 font-mono mt-0.5">NIT: <strong>${quote.client.vat}</strong></p>
        <p class="text-stone-600 mt-0.5">${quote.client.street || "Ciudad de Guatemala"}</p>
        <p class="text-stone-500 mt-0.5">Atención: ${quote.client.contact_name || "Encargado de compras"}</p>
      </div>
      <div>
        <p class="text-[10px] font-bold uppercase text-stone-400 tracking-wider">Condiciones Cotizadas</p>
        <p class="text-stone-700 mt-0.5">Forma de Pago: <strong>${quote.payment_method || "Crédito a 30 días"}</strong></p>
        <p class="text-stone-700 mt-0.5">Ventana de Entrega: <strong>${quote.delivery_window || "05:00 AM - 07:00 AM"}</strong></p>
        <p class="text-stone-700 mt-0.5">Moneda: <strong>Quetzales (GTQ)</strong></p>
        <p class="text-stone-700 mt-0.5">Instrucciones: <strong>${quote.notes || "Recepción en cocina"}</strong></p>
      </div>
    </div>

    <!-- Lines Table -->
    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs border-collapse">
        <thead>
          <tr class="border-b border-stone-300 text-[10px] uppercase text-stone-500 font-bold">
            <th class="py-2.5">Cant.</th>
            <th class="py-2.5">Unidad</th>
            <th class="py-2.5">Descripción del Insumo Agrícola</th>
            <th class="py-2.5 text-right">Precio Unitario</th>
            <th class="py-2.5 text-right">Subtotal</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-stone-100">
          ${quote.lines
            .map(
              (ln) => `
            <tr>
              <td class="py-2 font-mono font-bold text-stone-800">${ln.qty}</td>
              <td class="py-2 text-stone-600">${ln.uom}</td>
              <td class="py-2 font-semibold text-stone-900">${ln.name}</td>
              <td class="py-2 text-right font-mono text-stone-700">${fmtQ(ln.price_unit)}</td>
              <td class="py-2 text-right font-mono font-bold text-forest">${fmtQ(ln.total)}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>

    <!-- Totals Summary & Actions -->
    <div class="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-stone-200">
      <div class="text-xs text-stone-500 max-w-sm space-y-1">
        <p class="font-bold text-stone-700">Cláusula de Validez:</p>
        <p>Precios firmes durante el período de vigencia de 15 días. Incluye IVA (12%) y envío refrigerado sin costo.</p>
        ${
          quote.state !== "sale"
            ? `<div class="pt-2 no-print">
                 <button onclick="acceptQuotationFromPortal(${quote.id})" class="bg-forest hover:bg-emeraldagro text-white font-bold px-4 py-2 rounded-xl text-xs shadow-sm transition">
                   Aprobar y procesar pedido ahora →
                 </button>
               </div>`
            : `<p class="text-emerald-700 font-bold pt-1">Esta cotización ya fue aprobada y convertida en pedido en firme.</p>`
        }
      </div>
      <div class="text-right space-y-1 min-w-[200px]">
        <div class="flex justify-between text-xs text-stone-600">
          <span>Subtotal sin IVA:</span>
          <span class="font-mono font-semibold">${fmtQ(quote.subtotal)}</span>
        </div>
        <div class="flex justify-between text-xs text-stone-600">
          <span>IVA (12%):</span>
          <span class="font-mono font-semibold">${fmtQ(quote.iva)}</span>
        </div>
        <div class="flex justify-between text-xs text-emerald-700">
          <span>Envío refrigerado:</span>
          <span class="font-semibold">Sin costo</span>
        </div>
        <div class="flex justify-between text-base font-extrabold text-forest pt-2 border-t border-stone-200">
          <span>Total Cotizado:</span>
          <span class="font-mono">${fmtQ(quote.total)}</span>
        </div>
      </div>
    </div>
  `;
}

// Global invocation on page load
document.addEventListener("DOMContentLoaded", () => {
  initApp();
});

// Global State Management using LocalStorage
const DEFAULT_PRODUCTS = [
    { id: 1, name: "Nike Air Max Pre-Day", category: "Footwear", price: 140.00, stock: 10, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=2070&auto=format&fit=crop" },
    { id: 2, name: "Sony Alpha A7 III", category: "Electronics", price: 1998.00, stock: 0, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=2070&auto=format&fit=crop" }
];

function getProducts() {
    let prods = localStorage.getItem('lumiere_products');
    if (!prods) {
        localStorage.setItem('lumiere_products', JSON.stringify(DEFAULT_PRODUCTS));
        return DEFAULT_PRODUCTS;
    }
    let parsed = JSON.parse(prods);
    // Backward compatibility for items added before the stock feature existed
    parsed = parsed.map(p => {
        if (p.stock === undefined || p.stock === null) p.stock = 10;
        return p;
    });
    return parsed;
}

function saveProducts(prods) {
    localStorage.setItem('lumiere_products', JSON.stringify(prods));
}

function getCart() {
    return JSON.parse(localStorage.getItem('lumiere_cart')) || [];
}

function saveCart(cart) {
    localStorage.setItem('lumiere_cart', JSON.stringify(cart));
}

function getWishlist() {
    return JSON.parse(localStorage.getItem('lumiere_wishlist')) || [];
}

function saveWishlist(wishlist) {
    localStorage.setItem('lumiere_wishlist', JSON.stringify(wishlist));
}

function updateCartBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) {
        const cart = getCart();
        badge.textContent = cart.reduce((total, item) => total + (item.qty || 1), 0);
    }
}

// -----------------------------------------------------
// Store Page Logic
// -----------------------------------------------------
if (window.location.pathname.includes('store.html')) {

    // Check for unread alerts
    function checkBuyerAlerts() {
        let oArr = JSON.parse(localStorage.getItem('lumiere_orders')) || [];
        let unreadCount = 0;
        oArr.forEach(o => {
            if (o.hasUnreadUpdates) {
                unreadCount++;
                o.hasUnreadUpdates = false; // Mark read
            }
        });
        if (unreadCount > 0) {
            localStorage.setItem('lumiere_orders', JSON.stringify(oArr));
            let toast = document.createElement('div');
            toast.style.cssText = "position: fixed; bottom: 30px; right: 30px; background: var(--secondary); color: white; padding: 1rem 1.5rem; border-radius: 12px; box-shadow: 0 10px 25px rgba(236,72,153,0.4); z-index: 10000; animation: pageFadeIn 0.5s ease-out; display: flex; align-items: center; gap: 1rem; font-weight: 600;";
            toast.innerHTML = `<i class="ri-notification-3-line" style="font-size: 1.5rem;"></i> You have ${unreadCount} new order tracking update(s)! View your Profile.`;
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 6000);
        }
    }
    document.addEventListener('DOMContentLoaded', checkBuyerAlerts);

    let activeCategory = 'all';

    function renderStore() {
        const grid = document.getElementById('product-grid');
        const products = getProducts();
        const wishlist = getWishlist();

        updateCartBadge();
        grid.innerHTML = '';

        let filtered = activeCategory === 'all' ? products : products.filter(p => p.category.toLowerCase() === activeCategory.toLowerCase());

        filtered.forEach(p => {
            const isWished = wishlist.some(x => x.id === p.id);
            const inStock = p.stock > 0;
            const div = document.createElement('div');
            div.className = 'product-card';
            if (!inStock) div.style.opacity = '0.6';

            div.innerHTML = `
                <img src="${p.image}" class="product-image" alt="${p.name}">
                <div class="product-info">
                    <span class="product-category">${p.category}</span>
                    <h3 class="product-title">${p.name}</h3>
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div class="product-price">$${parseFloat(p.price).toFixed(2)}</div>
                        <div style="color: ${inStock ? 'var(--success)' : 'var(--danger)'}; font-size: 0.85rem; font-weight: 600;">
                            ${inStock ? p.stock + ' left' : 'Out of Stock'}
                        </div>
                    </div>
                    
                    ${inStock ? `
                        <div class="qty-controls" style="margin: 0.5rem 0; display: flex; align-items: center; justify-content: center; background: var(--surface-light); border-radius: 8px; padding: 0.25rem;">
                            <button class="btn-outline card-qty-minus" data-id="${p.id}" style="padding: 0.1rem 0.5rem; border: none;">-</button>
                            <span class="card-qty-display" id="card-qty-${p.id}" style="font-weight: 600; width: 30px; text-align: center;">1</span>
                            <button class="btn-outline card-qty-plus" data-id="${p.id}" data-max="${p.stock}" style="padding: 0.1rem 0.5rem; border: none;">+</button>
                        </div>
                    ` : ''}

                    <div class="card-actions" style="margin-top: 0.5rem; display: flex; flex-direction: column; gap: 0.5rem;">
                        <div style="display: flex; gap: 0.5rem;">
                            <button class="btn-solid add-cart-btn" data-id="${p.id}" style="flex: 1;" ${!inStock ? 'disabled' : ''}>Add to Cart</button>
                            <button class="btn-outline wish-btn" data-id="${p.id}" style="padding: 0.75rem;"><i class="${isWished ? 'ri-heart-fill' : 'ri-heart-line'}" style="${isWished ? 'color: var(--secondary);' : ''}"></i></button>
                        </div>
                        <button class="btn-solid buy-now-btn" data-id="${p.id}" style="width: 100%; background: var(--success); color: white; display: ${inStock ? 'block' : 'none'};">Buy Now</button>
                    </div>
                </div>
            `;
            grid.appendChild(div);
        });

        // Qty scale logic
        document.querySelectorAll('.card-qty-plus').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const max = parseInt(btn.getAttribute('data-max'));
                const span = document.getElementById(`card-qty-${id}`);
                let val = parseInt(span.textContent);
                if (val < max) span.textContent = val + 1;
            });
        });
        document.querySelectorAll('.card-qty-minus').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const span = document.getElementById(`card-qty-${id}`);
                let val = parseInt(span.textContent);
                if (val > 1) span.textContent = val - 1;
            });
        });

        // Add to Cart Listeners
        document.querySelectorAll('.add-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.getAttribute('data-id'));
                const prod = products.find(x => x.id === id);
                const qtyInput = document.getElementById(`card-qty-${id}`);
                const addQty = qtyInput ? parseInt(qtyInput.textContent) : 1;

                let currentCart = getCart();
                let existing = currentCart.find(x => x.id === id);
                if (existing) {
                    existing.qty = (existing.qty || 1) + addQty;
                } else {
                    let p = { ...prod }; p.qty = addQty;
                    currentCart.push(p);
                }
                saveCart(currentCart);

                updateCartBadge();
                const originalText = btn.textContent;
                btn.textContent = 'Added!';
                btn.style.background = 'var(--success)';
                setTimeout(() => { btn.textContent = originalText; btn.style.background = ''; }, 1000);
            });
        });

        // Buy Now Logic
        document.querySelectorAll('.buy-now-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.getAttribute('data-id'));
                const prod = products.find(x => x.id === id);
                const qtyInput = document.getElementById(`card-qty-${id}`);
                const addQty = qtyInput ? parseInt(qtyInput.textContent) : 1;

                // Set cart exclusively to this item
                let p = { ...prod }; p.qty = addQty;
                saveCart([p]);

                // Immediately route to checkout
                window.location.href = 'checkout.html';
            });
        });

        // Wishlist Listeners
        document.querySelectorAll('.wish-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.getAttribute('data-id'));
                let currentWished = getWishlist();
                let index = currentWished.findIndex(x => x.id === id);

                if (index > -1) {
                    currentWished.splice(index, 1);
                } else {
                    const prod = products.find(x => x.id === id);
                    currentWished.push(prod);
                }
                saveWishlist(currentWished);
                renderStore();
            });
        });
    }

    // Handle Category Link Clicks
    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('.cat-filter').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.cat-filter').forEach(l => l.style.color = 'var(--text-muted)');
                link.style.color = 'var(--primary)';
                activeCategory = link.getAttribute('data-cat');
                renderStore();
            });
        });

        // Store Navigation Views
        document.querySelectorAll('.store-nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.store-section').forEach(sec => sec.style.display = 'none');

                if (btn.id === 'nav-store' || btn.id === 'nav-store-2') {
                    document.getElementById('section-store').style.display = 'block';
                } else if (btn.id === 'nav-profile') {
                    document.getElementById('section-profile').style.display = 'block';
                    loadBuyerProfile();
                    renderBuyerOrders();
                } else if (btn.id === 'nav-settings') {
                    document.getElementById('section-settings').style.display = 'block';
                }
            });
        });

        // Theme Toggle (Buyer)
        const themeToggle = document.getElementById('theme-toggle');
        const themeSlider = document.getElementById('theme-slider');
        if (themeToggle) {
            themeToggle.checked = localStorage.getItem('lumiere_theme') === 'light';
            if (themeToggle.checked) {
                document.body.classList.add('light-theme');
                if (themeSlider) themeSlider.style.transform = 'translateX(22px)';
            }
            themeToggle.addEventListener('change', (e) => {
                if (e.target.checked) {
                    document.body.classList.add('light-theme');
                    localStorage.setItem('lumiere_theme', 'light');
                    if (themeSlider) themeSlider.style.transform = 'translateX(22px)';
                } else {
                    document.body.classList.remove('light-theme');
                    localStorage.setItem('lumiere_theme', 'dark');
                    if (themeSlider) themeSlider.style.transform = 'translateX(0)';
                }
            });
        }

        // Logout
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                localStorage.removeItem('lumiere_role');
                window.location.href = 'index.html';
            });
        }

        // Buyer Profile Functions
        function loadBuyerProfile() {
            const prof = JSON.parse(localStorage.getItem('lumiere_buyer_profile')) || { name: '', address: '', image: '' };
            if (document.getElementById('buyer-name')) document.getElementById('buyer-name').value = prof.name;
            if (document.getElementById('buyer-address')) document.getElementById('buyer-address').value = prof.address;
            if (prof.image && document.getElementById('buyer-img-preview')) {
                document.getElementById('buyer-img-preview').src = prof.image;
                document.getElementById('buyer-img-preview').style.display = 'block';
                if (document.getElementById('buyer-img-icon')) document.getElementById('buyer-img-icon').style.display = 'none';
            }
        }

        const saveBuyerBtn = document.getElementById('save-buyer-btn');
        if (saveBuyerBtn) {
            saveBuyerBtn.addEventListener('click', () => {
                const name = document.getElementById('buyer-name').value;
                const address = document.getElementById('buyer-address').value;
                const imgSrc = document.getElementById('buyer-img-preview').src;
                localStorage.setItem('lumiere_buyer_profile', JSON.stringify({ name, address, image: document.getElementById('buyer-img-icon').style.display === 'none' ? imgSrc : '' }));
                saveBuyerBtn.textContent = 'Saved!';
                saveBuyerBtn.style.background = 'var(--success)';
                setTimeout(() => { saveBuyerBtn.textContent = 'Save Details'; saveBuyerBtn.style.background = ''; }, 1500);
            });
        }

        const buyerUpload = document.getElementById('buyer-upload');
        if (buyerUpload) {
            buyerUpload.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        document.getElementById('buyer-img-preview').src = e.target.result;
                        document.getElementById('buyer-img-preview').style.display = 'block';
                        document.getElementById('buyer-img-icon').style.display = 'none';
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        // Rendering Live Buyer Orders & Tracking statuses
        function renderBuyerOrders() {
            const container = document.getElementById('buyer-orders-container');
            if (!container) return;
            const orders = JSON.parse(localStorage.getItem('lumiere_orders')) || [];

            container.innerHTML = '';

            if (orders.length === 0) {
                container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 1rem;">No orders found.</p>';
            } else {
                orders.reverse().slice(0, 10).forEach(o => {
                    let hist = o.trackingHistory || [];
                    if (o.sellerNotes && hist.length === 0) hist.push(o.sellerNotes); // Migrate old notes
                    if (hist.length === 0) hist.push(o.status);

                    let histHTML = hist.map(n => `<div style="font-weight: 500; font-size: 0.85rem; color: var(--text-main); padding: 0.25rem 0; border-bottom: 1px dashed var(--surface-border);"><i class="ri-arrow-right-s-line" style="color: var(--secondary);"></i> ${n}</div>`).join('');

                    let node = document.createElement('div');
                    node.style.cssText = "background: var(--surface-light); padding: 1rem; border-radius: 8px; border: 1px solid var(--surface-border); display: flex; flex-direction: column; gap: 0.5rem;";
                    node.innerHTML = `
                         <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px dashed var(--surface-border); padding-bottom: 0.5rem;">
                             <span style="font-weight: bold; color: var(--text-main);">#${o.id.substring(4, 12)}</span>
                             <span style="font-size: 0.85rem; color: var(--text-muted);">${new Date(o.date).toLocaleDateString()}</span>
                         </div>
                         <div style="font-size: 0.9rem;">
                             Total: <strong>$${parseFloat(o.total).toFixed(2)}</strong> for ${o.items.length} items
                         </div>
                         <div style="margin-top: 0.5rem; padding: 0.75rem; background: var(--bg-color); border-radius: 6px; border-left: 3px solid var(--secondary);">
                             <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.5rem;">Tracking Timeline:</div>
                             <div style="display: flex; flex-direction: column; max-height: 120px; overflow-y: auto; padding-right: 0.5rem;">
                                 ${histHTML}
                             </div>
                         </div>
                    `;
                    container.appendChild(node);
                });
            }
        }

        renderStore();
    });
}

// -----------------------------------------------------
// Seller Page Logic
// -----------------------------------------------------
if (window.location.pathname.includes('seller.html')) {
    const userRole = localStorage.getItem('lumiere_role');
    if (userRole !== 'seller') {
        alert("Access Denied: You must register or log in as a Seller to view this dashboard.");
        window.location.href = 'index.html';
    }

    let base64Image = '';
    let editingProductId = null;

    function renderTable() {
        const tbody = document.getElementById('product-table-body');
        const products = getProducts();

        tbody.innerHTML = '';
        products.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div class="inline-edit-image" data-id="${p.id}" style="display:inline-block; position:relative;">
                        <img src="${p.image}" class="thumb" style="cursor: pointer; border: 2px solid transparent; transition: 0.3s;" onmouseover="this.style.borderColor='var(--primary)'" onmouseout="this.style.borderColor='transparent'" title="Click to swap image">
                        <input type="file" class="inline-img-input" accept="image/*" style="display:none;" data-id="${p.id}">
                    </div>
                    <strong>${p.name}</strong>
                </td>
                <td>${p.category}</td>
                <td>
                    $<input type="number" class="inline-price-input" data-id="${p.id}" value="${p.price}" step="0.01" style="width: 70px; background: var(--surface-light); color: var(--text); border: 1px dashed var(--surface-border); border-radius: 4px; padding: 0.2rem; font-family: inherit;">
                </td>
                <td>
                    <input type="number" class="inline-stock-input" data-id="${p.id}" value="${p.stock}" min="0" style="width: 60px; background: var(--surface-light); color: var(--text); border: 1px dashed var(--surface-border); border-radius: 4px; padding: 0.2rem; font-family: inherit;">
                </td>
                <td class="action-icons">
                    <i class="ri-pencil-line edit-btn" data-id="${p.id}" style="margin-right: 0.5rem; color: var(--primary); cursor: pointer;"></i>
                    <i class="ri-delete-bin-line delete-btn" data-id="${p.id}" style="cursor: pointer;"></i>
                </td>
            `;
            tbody.appendChild(tr);
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.getAttribute('data-id'));
                let filtered = products.filter(x => x.id !== id);
                saveProducts(filtered);
                renderTable();
            });
        });

        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.getAttribute('data-id'));
                const prod = products.find(x => x.id === id);

                editingProductId = id;
                base64Image = prod.image; // default to existing

                document.getElementById('modal-title').textContent = 'Edit Product';
                document.getElementById('prod-name').value = prod.name;
                document.getElementById('prod-cat').value = prod.category;
                document.getElementById('prod-price').value = prod.price;
                document.getElementById('prod-stock').value = prod.stock;

                document.getElementById('product-modal').classList.add('active');
            });
        });

        // Inline Stock Edit Listeners
        document.querySelectorAll('.inline-stock-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const id = parseInt(input.getAttribute('data-id'));
                const newStock = parseInt(e.target.value);
                let prods = getProducts();
                let p = prods.find(x => x.id === id);
                if (p && !isNaN(newStock)) {
                    p.stock = newStock;
                    saveProducts(prods);
                    input.style.borderColor = 'var(--success)';
                    setTimeout(() => input.style.borderColor = 'var(--surface-border)', 1000);
                }
            });
        });

        // Sidebar Tab Logic
        document.querySelectorAll('.sidebar-link').forEach(link => {
            if (link.id && link.id.startsWith('menu-')) {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
                    link.classList.add('active');

                    document.querySelectorAll('.seller-section').forEach(sec => sec.style.display = 'none');
                    const targetSec = document.getElementById('section-' + link.id.split('-')[1]);
                    if (targetSec) targetSec.style.display = 'block';

                    if (link.id === 'menu-orders') renderOrders();
                    if (link.id === 'menu-analytics') renderAnalytics();
                    if (link.id === 'menu-profile') loadProfile();
                });
            }
        });

        // Theme Toggle
        const themeToggle = document.getElementById('theme-toggle');
        const themeSlider = document.getElementById('theme-slider');
        if (themeToggle) {
            themeToggle.checked = localStorage.getItem('lumiere_theme') === 'light';
            if (themeToggle.checked) {
                document.body.classList.add('light-theme');
                if (themeSlider) themeSlider.style.transform = 'translateX(22px)';
            }
            themeToggle.addEventListener('change', (e) => {
                if (e.target.checked) {
                    document.body.classList.add('light-theme');
                    localStorage.setItem('lumiere_theme', 'light');
                    if (themeSlider) themeSlider.style.transform = 'translateX(22px)';
                } else {
                    document.body.classList.remove('light-theme');
                    localStorage.setItem('lumiere_theme', 'dark');
                    if (themeSlider) themeSlider.style.transform = 'translateX(0)';
                }
            });
        }

        // Logout Reset
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                localStorage.removeItem('lumiere_role');
                window.location.href = 'index.html';
            });
        }

        // Profile Management
        function loadProfile() {
            const prof = JSON.parse(localStorage.getItem('lumiere_profile')) || { name: 'Seller Name', address: '', image: '' };
            if (document.getElementById('profile-name')) document.getElementById('profile-name').value = prof.name !== 'Seller Name' ? prof.name : '';
            if (document.getElementById('profile-address')) document.getElementById('profile-address').value = prof.address;
            if (document.getElementById('profile-name-display')) document.getElementById('profile-name-display').textContent = prof.name;
            if (prof.image && document.getElementById('profile-img-preview')) {
                document.getElementById('profile-img-preview').src = prof.image;
                document.getElementById('profile-img-preview').style.display = 'block';
                if (document.getElementById('profile-img-icon')) document.getElementById('profile-img-icon').style.display = 'none';
            }
        }

        const saveProfBtn = document.getElementById('save-profile-btn');
        if (saveProfBtn) {
            saveProfBtn.addEventListener('click', () => {
                const name = document.getElementById('profile-name').value || 'Seller Name';
                const address = document.getElementById('profile-address').value;
                const imgSrc = document.getElementById('profile-img-preview').src;
                localStorage.setItem('lumiere_profile', JSON.stringify({ name, address, image: document.getElementById('profile-img-icon').style.display === 'none' ? imgSrc : '' }));
                saveProfBtn.textContent = 'Saved!';
                saveProfBtn.style.background = 'var(--success)';
                loadProfile();
                setTimeout(() => { saveProfBtn.textContent = 'Save Profile Details'; saveProfBtn.style.background = ''; }, 1500);
            });
        }

        const profileUpload = document.getElementById('profile-upload');
        if (profileUpload) {
            profileUpload.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        document.getElementById('profile-img-preview').src = e.target.result;
                        document.getElementById('profile-img-preview').style.display = 'block';
                        document.getElementById('profile-img-icon').style.display = 'none';
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        function renderOrders() {
            const tbody = document.getElementById('orders-table-body');
            let ordersArr = JSON.parse(localStorage.getItem('lumiere_orders')) || [];
            if (!tbody) return;
            tbody.innerHTML = '';

            // Reverse so newest is first
            ordersArr.reverse().forEach(o => {
                const tr = document.createElement('tr');
                let hist = o.trackingHistory || [];
                if (o.sellerNotes && hist.length === 0) hist.push(o.sellerNotes);
                let histHTML = hist.length > 0 ? `<div style="max-height: 60px; overflow-y: auto; margin-bottom: 0.5rem; background: rgba(0,0,0,0.2); padding: 0.25rem; border-radius: 4px;">` + hist.map(n => `<div style="font-size: 0.75rem; color: var(--text-muted); border-bottom: 1px solid rgba(255,255,255,0.05); padding: 2px;">${n}</div>`).join('') + `</div>` : '';
                tr.innerHTML = '<td><strong>' + o.id + '</strong></td>' +
                    '<td><div style="font-weight: 600;">' + o.customer + '</div>' +
                    '<div style="font-size: 0.85rem; color: var(--text-muted);">' + o.address + '</div></td>' +
                    '<td>' + new Date(o.date).toLocaleDateString() + '</td>' +
                    '<td style="font-weight: 700; color: var(--primary);">$' + parseFloat(o.total).toFixed(2) + '</td>' +
                    '<td>' + histHTML + '<div style="display: flex; gap: 0.25rem;"><input type="text" id="status-input-' + o.id + '" placeholder="Add note..." style="flex:1; background: var(--surface-light); border: 1px solid var(--surface-border); padding: 0.35rem; border-radius: 4px; color: var(--text-main); font-size: 0.8rem;"><button class="btn-solid send-status-btn" data-id="' + o.id + '" style="padding: 0.2rem 0.6rem; font-size: 0.8rem; border-radius: 4px;"><i class="ri-send-plane-fill"></i></button></div></td>';
                tbody.appendChild(tr);
            });

            document.querySelectorAll('.send-status-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = btn.getAttribute('data-id');
                    const input = document.getElementById('status-input-' + id);
                    if (!input || !input.value.trim()) return;
                    let oArr = JSON.parse(localStorage.getItem('lumiere_orders')) || [];
                    let ord = oArr.find(x => x.id === id);
                    if (ord) {
                        ord.trackingHistory = ord.trackingHistory || [];
                        ord.trackingHistory.push(input.value.trim());
                        ord.hasUnreadUpdates = true;
                        localStorage.setItem('lumiere_orders', JSON.stringify(oArr));
                        renderOrders();
                    }
                });
            });
        }

        function renderAnalytics() {
            let ordersArr = JSON.parse(localStorage.getItem('lumiere_orders')) || [];
            let totalRevenue = 0;
            let totalItems = 0;

            ordersArr.forEach(o => {
                totalRevenue += parseFloat(o.total) || 0;
                o.items.forEach(i => totalItems += (i.qty || 1));
            });

            const mRev = document.getElementById('metric-revenue');
            const mOrd = document.getElementById('metric-orders');
            const mItm = document.getElementById('metric-items');
            const mProf = document.getElementById('metric-profit');

            if (mRev) mRev.textContent = '$' + totalRevenue.toFixed(2);
            if (mOrd) mOrd.textContent = ordersArr.length;
            if (mItm) mItm.textContent = totalItems;
            if (mProf) mProf.textContent = '$' + (totalRevenue * 0.45).toFixed(2);
        }

        // Inline Price Edit Listeners
        document.querySelectorAll('.inline-price-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const id = parseInt(input.getAttribute('data-id'));
                const newPrice = parseFloat(e.target.value);
                let prods = getProducts();
                let p = prods.find(x => x.id === id);
                if (p && !isNaN(newPrice)) {
                    p.price = newPrice;
                    saveProducts(prods);
                    input.style.borderColor = 'var(--success)';
                    setTimeout(() => input.style.borderColor = 'var(--surface-border)', 1000);
                }
            });
        });

        // Inline Image Swap Listeners
        document.querySelectorAll('.inline-edit-image').forEach(container => {
            const img = container.querySelector('img');
            const fileInput = container.querySelector('.inline-img-input');
            const id = parseInt(fileInput.getAttribute('data-id'));

            img.addEventListener('click', () => {
                fileInput.click();
            });

            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = function (event) {
                        const newImgData = event.target.result;
                        let prods = getProducts();
                        let p = prods.find(x => x.id === id);
                        if (p) {
                            p.image = newImgData;
                            saveProducts(prods);
                            renderTable(); // re-render to show new image
                        }
                    };
                    reader.readAsDataURL(file);
                }
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        renderTable();

        const modal = document.getElementById('product-modal');
        const openBtn = document.getElementById('add-product-btn');
        const closeBtn = document.getElementById('close-modal');
        const form = document.getElementById('product-form');

        // Handle Image File Selection -> Display as Base64 format locally
        document.getElementById('prod-img').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function (event) {
                    base64Image = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        });

        openBtn.addEventListener('click', () => {
            editingProductId = null;
            document.getElementById('modal-title').textContent = 'Upload Product';
            form.reset();
            base64Image = ''; // Reset the image
            modal.classList.add('active');
        });

        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });

        // Add Product Form Submit
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            if (!base64Image) {
                alert("Please wait for the image to process or select an image.");
                return;
            }

            const pName = document.getElementById('prod-name').value;
            const pCat = document.getElementById('prod-cat').value;
            const pPrice = document.getElementById('prod-price').value;
            const pStock = document.getElementById('prod-stock').value;

            let prods = getProducts();

            if (editingProductId) {
                let p = prods.find(x => x.id === editingProductId);
                if (p) {
                    p.name = pName;
                    p.category = pCat;
                    p.price = parseFloat(pPrice);
                    p.stock = parseInt(pStock) || 0;
                    p.image = base64Image;
                }
            } else {
                prods.push({
                    id: Date.now(),
                    name: pName,
                    category: pCat,
                    price: parseFloat(pPrice),
                    stock: parseInt(pStock) || 0,
                    image: base64Image
                });
            }
            saveProducts(prods);

            const btn = form.querySelector('button[type="submit"]');
            btn.textContent = "Saved!";
            btn.style.background = "var(--success)";

            setTimeout(() => {
                modal.classList.remove('active');
                renderTable(); // Update the table!

                // reset button visually
                btn.textContent = "Save Product";
                btn.style.background = "";
            }, 800);
        });
    });
}

// -----------------------------------------------------
// Cart Page Logic
// -----------------------------------------------------
if (window.location.pathname.includes('cart.html')) {
    function renderCart() {
        const cartList = document.getElementById('cart-list');
        const cart = getCart();
        let subtotal = 0;

        cartList.innerHTML = '';

        if (cart.length === 0) {
            cartList.innerHTML = '<p style="color: var(--text-muted); padding: 2rem; background: var(--surface); border-radius: 12px; text-align: center;">Your cart is empty.</p>';
        } else {
            cart.forEach((item, index) => {
                let qty = item.qty || 1;
                subtotal += parseFloat(item.price) * qty;
                const div = document.createElement('div');
                div.className = 'cart-item';
                div.innerHTML = `
                    < img src = "${item.image}" alt = "${item.name}" >
                    <div class="cart-item-details">
                        <h3 style="margin-bottom: 0.25rem;">${item.name}</h3>
                        <p style="color: var(--text-muted); font-size: 0.9rem;">Category: ${item.category}</p>
                        <div class="qty-controls" style="margin-top: 1rem; display: flex; gap: 1rem; align-items: center;">
                            <button class="btn-outline qty-minus" data-index="${index}" style="padding: 0.25rem 0.6rem;">-</button>
                            <span style="font-weight: 600; font-size: 1.1rem;">${qty}</span>
                            <button class="btn-outline qty-plus" data-index="${index}" style="padding: 0.25rem 0.6rem;">+</button>
                            <span style="font-weight: 600; color: var(--primary); font-size: 1.1rem; margin-left: auto;">$${(parseFloat(item.price) * qty).toFixed(2)}</span>
                        </div>
                    </div>
                    <button class="icon-btn remove-btn" data-index="${index}" style="color: var(--danger);"><i class="ri-delete-bin-line"></i></button>
                `;
                cartList.appendChild(div);
            });
        }

        // Calculate Totals
        const tax = subtotal * 0.07; // 7% tax
        const total = subtotal + tax;

        document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)} `;
        document.getElementById('cart-tax').textContent = `$${tax.toFixed(2)} `;
        document.getElementById('cart-total').textContent = `$${total.toFixed(2)} `;

        // Listeners
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(btn.getAttribute('data-index'));
                let currentCart = getCart();
                currentCart.splice(idx, 1);
                saveCart(currentCart);
                renderCart();
            });
        });

        document.querySelectorAll('.qty-plus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(btn.getAttribute('data-index'));
                let currentCart = getCart();
                currentCart[idx].qty = (currentCart[idx].qty || 1) + 1;
                saveCart(currentCart);
                renderCart();
            });
        });

        document.querySelectorAll('.qty-minus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(btn.getAttribute('data-index'));
                let currentCart = getCart();
                if ((currentCart[idx].qty || 1) > 1) {
                    currentCart[idx].qty -= 1;
                } else {
                    currentCart.splice(idx, 1);
                }
                saveCart(currentCart);
                renderCart();
            });
        });
    }

    document.addEventListener('DOMContentLoaded', renderCart);
}

// -----------------------------------------------------
// Wishlist Page Logic
// -----------------------------------------------------
if (window.location.pathname.includes('wishlist.html')) {
    function renderWishlist() {
        const grid = document.getElementById('wishlist-grid');
        const wishlist = getWishlist();

        updateCartBadge();

        grid.innerHTML = '';
        if (wishlist.length === 0) {
            grid.innerHTML = '<p style="color: var(--text-muted); float:left; grid-column: 1/-1;">Your wishlist is empty.</p>';
        }

        wishlist.forEach((p, index) => {
            const div = document.createElement('div');
            div.className = 'product-card';
            div.innerHTML = `
                    < img src = "${p.image}" class="product-image" alt = "${p.name}" >
                        <div class="product-info">
                            <span class="product-category">${p.category}</span>
                            <h3 class="product-title">${p.name}</h3>
                            <div class="product-price">$${parseFloat(p.price).toFixed(2)}</div>
                            <div class="card-actions">
                                <button class="btn-solid add-cart-btn" data-id="${p.id}" style="width: 100%;">Add to Cart</button>
                                <button class="btn-outline remove-wish-btn" data-index="${index}" style="padding: 0.75rem;"><i class="ri-delete-bin-line" style="color: var(--danger);"></i></button>
                            </div>
                        </div>
                `;
            grid.appendChild(div);
        });

        document.querySelectorAll('.add-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.getAttribute('data-id'));
                const prod = wishlist.find(x => x.id === id);
                let currentCart = getCart();
                let existing = currentCart.find(x => x.id === id);
                if (existing) {
                    existing.qty = (existing.qty || 1) + 1;
                } else {
                    let p = { ...prod }; p.qty = 1;
                    currentCart.push(p);
                }
                saveCart(currentCart);
                updateCartBadge();

                btn.textContent = 'Added!';
                btn.style.background = 'var(--success)';
                setTimeout(() => { btn.textContent = 'Add to Cart'; btn.style.background = ''; }, 1000);
            });
        });

        document.querySelectorAll('.remove-wish-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(btn.getAttribute('data-index'));
                let currentWish = getWishlist();
                currentWish.splice(idx, 1);
                saveWishlist(currentWish);
                renderWishlist();
            });
        });
    }

    document.addEventListener('DOMContentLoaded', renderWishlist);
}

// -----------------------------------------------------
// Checkout Page Logic
// -----------------------------------------------------
if (window.location.pathname.includes('checkout.html')) {
    document.addEventListener('DOMContentLoaded', () => {
        const cart = getCart();
        let subtotal = 0;
        cart.forEach(item => subtotal += (parseFloat(item.price) * (item.qty || 1)));
        const tax = subtotal * 0.07;
        const total = subtotal + tax;

        document.getElementById('cart-item-count').textContent = cart.reduce((tot, x) => tot + (x.qty || 1), 0);
        document.getElementById('checkout-subtotal').textContent = `$${subtotal.toFixed(2)} `;
        document.getElementById('checkout-tax').textContent = `$${tax.toFixed(2)} `;
        document.getElementById('checkout-total').textContent = `$${total.toFixed(2)} `;

        const placeBtn = document.getElementById('place-order-btn');
        if (placeBtn) {
            placeBtn.addEventListener('click', () => {
                // Deduce stock!
                const currentCart = getCart();
                let prods = getProducts();

                currentCart.forEach(cartItem => {
                    let productInDb = prods.find(p => p.id === cartItem.id);
                    if (productInDb && productInDb.stock !== undefined) {
                        productInDb.stock -= (cartItem.qty || 1);
                        if (productInDb.stock < 0) productInDb.stock = 0;
                    }
                });
                saveProducts(prods);

                // Create Order Payload
                const getVal = (id) => { const el = document.getElementById(id); return el ? el.value : ''; };
                const orderPayload = {
                    id: 'ORD-' + Math.floor(Math.random() * 90000 + 10000),
                    items: currentCart,
                    address: getVal('chk-street') + ', ' + getVal('chk-city') + ', ' + getVal('chk-state') + ' ' + getVal('chk-zip'),
                    customer: getVal('chk-fname') + ' ' + getVal('chk-lname'),
                    total: total,
                    date: new Date().toISOString(),
                    status: 'Paid'
                };
                let ordersArr = JSON.parse(localStorage.getItem('lumiere_orders')) || [];
                ordersArr.push(orderPayload);
                localStorage.setItem('lumiere_orders', JSON.stringify(ordersArr));

                // Clear the cart when order is placed
                saveCart([]);
            });
        }
    });
}

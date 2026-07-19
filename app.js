// --- Data ---
const products = [
    { id: 1, name: 'TOMATODO FREESIP SWAY OWALA 40 OZ | BLACK CHERRY', brand: 'OWALA', price: 180.00, image: 'assets/Owala-cherry-black/1.png', images: ['assets/Owala-cherry-black/1.png', 'assets/Owala-cherry-black/2.png', 'assets/Owala-cherry-black/3.png', 'assets/Owala-cherry-black/4.png'], tag: '24h Frío / 48h Helado', category: 'botellas', description: 'Botella de acero inoxidable aislada de 40 oz (1183 ml) con triple capa que mantiene el frío por 24h. Cuenta con la exclusiva boquilla patentada FreeSip 2 en 1 (bebe con pajita o trago directo), tapa higiénica a prueba de fugas con botón pulsador, y un asa ergonómica ideal para cualquier aventura. Base compatible con portavasos de autos.' },
    { id: 2, name: 'Stanley The Flowstate Spring Bottle 20 OZ | Cuarzo Rosa', brand: 'STANLEY', price: 150.00, image: 'assets/Stanley-springbottle-pink/1.png', images: ['assets/Stanley-springbottle-pink/1.png', 'assets/Stanley-springbottle-pink/2.png', 'assets/Stanley-springbottle-pink/3.png', 'assets/Stanley-springbottle-pink/4.png'], tag: '10h Frío / 35h Helado', category: 'botellas', description: 'Botella delgada y elegante a prueba de fugas de 20 oz (591 ml) con aislamiento al vacío de doble pared. Su tapa de doble acción con bloqueo mantiene la boquilla limpia y evita derrames. Diseñada con un cordón de transporte práctico, base acolchada para apoyos suaves y forma compatible con portavasos. Mantiene tus bebidas frías por 10h y heladas hasta por 35h.' },
];

let cart = JSON.parse(localStorage.getItem('mm_cart')) || [];

function saveCart() {
    localStorage.setItem('mm_cart', JSON.stringify(cart));
    updateCartUI();
}

function addToCart(productId, qty = 1) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += qty;
    } else {
        cart.push({ ...product, quantity: qty });
    }
    
    saveCart();
    
    // Open drawer if on a page with drawer
    if (document.getElementById('cartDrawer')) {
        openCart();
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    
    if (window.location.pathname.includes('checkout')) {
        renderCheckout();
    }
}

function updateQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            if (window.location.pathname.includes('checkout')) {
                renderCheckout();
            }
        }
    }
}

function updateCartUI() {
    const cartBadges = document.querySelectorAll('.cartBadge');
    const cartHeaderCount = document.getElementById('cartHeaderCount');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartTotal = document.getElementById('cartTotal');

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    cartBadges.forEach(badge => {
        if (totalItems > 0) {
            badge.textContent = totalItems;
            badge.classList.remove('opacity-0', 'scale-50');
            badge.classList.add('opacity-100', 'scale-100');
        } else {
            badge.classList.remove('opacity-100', 'scale-100');
            badge.classList.add('opacity-0', 'scale-50');
        }
    });
    
    if (cartHeaderCount) cartHeaderCount.textContent = `(${totalItems})`;

    if (cartItemsContainer) {
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div id="emptyCartMsg" class="h-full flex flex-col items-center justify-center text-mutedText space-y-4">
                    <div class="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm"><i class="ph ph-shopping-bag-open text-4xl text-gray-300"></i></div>
                    <p class="font-medium text-darkText">Tu carrito está vacío.</p>
                    <button onclick="closeCart()" class="text-sm border-b border-darkText text-darkText pb-0.5 hover:text-mutedText hover:border-mutedText transition-colors">Continuar comprando</button>
                </div>
            `;
        } else {
            cartItemsContainer.innerHTML = cart.map((item, index) => `
                <div class="flex items-center gap-4 bg-white p-3 rounded-2xl border border-gray-100 shadow-sm animate-slide-in">
                    <div class="w-20 h-20 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 relative">
                        <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover">
                    </div>
                    <div class="flex-1">
                        <h4 class="font-display font-medium text-sm text-darkText leading-tight mb-1">${item.name}</h4>
                        <p class="text-mutedText text-sm mb-2">S/ ${(item.price * item.quantity).toFixed(2)}</p>
                        <div class="flex items-center gap-3">
                            <button onclick="updateQuantity(${item.id}, -1)" class="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:bg-pastelPink transition-colors text-darkText"><i class="ph ph-minus text-xs"></i></button>
                            <span class="text-sm font-medium w-4 text-center">${item.quantity}</span>
                            <button onclick="updateQuantity(${item.id}, 1)" class="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:bg-pastelPink transition-colors text-darkText"><i class="ph ph-plus text-xs"></i></button>
                        </div>
                    </div>
                    <button onclick="removeFromCart(${item.id})" class="p-2 text-gray-400 hover:text-red-400 hover:bg-red-50 rounded-full transition-colors">
                        <i class="ph ph-trash text-lg"></i>
                    </button>
                </div>
            `).join('');
        }
    }

    if (cartTotal) cartTotal.textContent = `S/ ${total.toFixed(2)}`;
}

// --- Cart Drawer Controls ---
const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');

function openCart() {
    if(!cartDrawer) return;
    cartDrawer.classList.remove('translate-x-full');
    cartOverlay.classList.remove('opacity-0', 'pointer-events-none');
    cartOverlay.classList.add('opacity-100');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    if(!cartDrawer) return;
    cartDrawer.classList.add('translate-x-full');
    cartOverlay.classList.remove('opacity-100');
    cartOverlay.classList.add('opacity-0', 'pointer-events-none');
    document.body.style.overflow = '';
}

if(document.getElementById('cartBtn')) document.getElementById('cartBtn').addEventListener('click', openCart);
if(document.getElementById('closeCartBtn')) document.getElementById('closeCartBtn').addEventListener('click', closeCart);
if(cartOverlay) cartOverlay.addEventListener('click', closeCart);

// --- Header Scroll Effect ---
const mainHeader = document.getElementById('mainHeader');
if (mainHeader) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 10) {
            mainHeader.classList.add('shadow-sm', 'bg-white/90');
            mainHeader.classList.remove('bg-cream/80');
        } else {
            mainHeader.classList.remove('shadow-sm', 'bg-white/90');
            mainHeader.classList.add('bg-cream/80');
        }
    });
}

// --- Render Similar Products ---
function renderSimilarProducts() {
    const track = document.getElementById('similarProductsTrack');
    if (!track) return;
    
    const urlParams = new URLSearchParams(window.location.search);
    const currentId = parseInt(urlParams.get('id')) || 1;
    
    const similarProducts = products.filter(p => p.id !== currentId);
    // Duplicar para llenar el carrusel y que se vea como la captura
    const displayProducts = [...similarProducts, ...similarProducts, ...similarProducts].slice(0, 8);
    
    track.innerHTML = displayProducts.map((p) => `
        <div class="w-[160px] md:w-[220px] flex-shrink-0 snap-start flex flex-col group relative bg-white">
            ${p.discount ? `<span class="absolute top-0 right-0 bg-[#f15c5c] text-white text-[11px] font-bold px-1.5 py-0.5 rounded-sm z-10">-${p.discount}%</span>` : ''}
            <a href="product.html?id=${p.id}" class="w-full aspect-square mb-4 relative flex items-center justify-center overflow-hidden">
                <img src="${p.image}" alt="${p.name}" class="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500">
            </a>
            <div class="flex flex-col flex-1 px-1">
                <h4 class="font-bold text-[#333f48] text-[11px] uppercase tracking-wide mb-1">${p.brand || 'STANLEY'}</h4>
                <a href="product.html?id=${p.id}" class="text-gray-500 text-xs leading-tight mb-3 line-clamp-2 hover:underline uppercase">${p.name}</a>
                
                <div class="mt-auto mb-4">
                    ${p.oldPrice ? `<p class="text-gray-400 text-[11px] line-through mb-0.5">S/ ${p.oldPrice.toFixed(2)}</p>` : ''}
                    <div class="flex items-center gap-2">
                        <p class="${p.oldPrice ? 'text-[#f15c5c]' : 'text-gray-700'} font-bold text-sm">S/ ${p.price.toFixed(2)}</p>
                        ${p.oldPrice ? `<i class="ph-fill ph-credit-card text-gray-500 text-xs"></i>` : ''}
                    </div>
                </div>
                
                <button onclick="addToCart(${p.id})" class="w-full border border-pastelPinkHover text-darkText bg-white rounded-md py-2 text-[11px] font-semibold hover:bg-pastelPink transition-colors uppercase tracking-wider">
                    Agregar al Carro
                </button>
            </div>
        </div>
    `).join('');

    const prevBtn = document.getElementById('prevSimilar');
    const nextBtn = document.getElementById('nextSimilar');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            const cardWidth = track.children[0].clientWidth + 16;
            track.scrollBy({ left: -cardWidth * 2, behavior: 'smooth' });
        });
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const cardWidth = track.children[0].clientWidth + 16;
            track.scrollBy({ left: cardWidth * 2, behavior: 'smooth' });
        });
    }
}

// Initial render calls
updateCartUI();
if (window.location.pathname.includes('checkout')) {
    renderCheckout();
}
renderSimilarProducts();

// --- Render Products ---
function renderProductCard(product, index) {
    return `
        <div class="group relative bg-white rounded-3xl p-4 transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 border border-transparent hover:border-gray-100 flex flex-col h-full animate-slide-in" style="animation-delay: ${index * 100}ms">
            <a href="product.html?id=${product.id}" class="relative w-full aspect-[4/5] bg-gray-50 rounded-2xl mb-5 overflow-hidden flex items-center justify-center block">
                <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105">
            </a>
            
            <button onclick="addToCart(${product.id})" class="absolute bottom-[30%] left-1/2 -translate-x-1/2 translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 bg-white/90 backdrop-blur-sm text-darkText font-medium px-6 py-2.5 rounded-full shadow-lg transition-all duration-300 hover:bg-pastelPink hover:text-darkText whitespace-nowrap flex items-center gap-2 z-10">
                <i class="ph ph-plus-circle text-lg"></i> Añadir
            </button>
            
            <div class="mt-auto px-2 pb-2">
                <p class="text-[11px] font-semibold text-mutedText mb-1.5 tracking-wider uppercase">${product.tag}</p>
                <a href="product.html?id=${product.id}"><h3 class="font-display font-semibold text-base text-darkText uppercase mb-2 leading-tight hover:text-pastelPinkHover transition-colors line-clamp-3" title="${product.name}">${product.name}</h3></a>
                <p class="text-lg font-medium text-darkText">S/ ${product.price.toFixed(2)}</p>
            </div>
        </div>
    `;
}

if (document.getElementById('productGrid')) {
    document.getElementById('productGrid').innerHTML = products.slice(0, 4).map((p, i) => renderProductCard(p, i)).join('');
}
if (document.getElementById('catalogGrid')) {
    document.getElementById('catalogGrid').innerHTML = products.map((p, i) => renderProductCard(p, i)).join('');
    if(document.getElementById('categoryCount')) {
        document.getElementById('categoryCount').textContent = products.length;
    }
}

// --- Product Page Logic ---
if (window.location.pathname.includes('product.html')) {
    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id')) || 1;
    const product = products.find(p => p.id === id) || products[0];

    document.getElementById('prodName').textContent = product.name;
    document.getElementById('prodPrice').textContent = `S/ ${product.price.toFixed(2)}`;
    document.getElementById('prodDesc').textContent = product.description;
    
    document.title = `${product.name} | M&M Shop`;

    // --- Gallery Logic ---
    const galleryTrack = document.getElementById('galleryTrack');
    const galleryDots = document.getElementById('galleryDots');
    const galleryThumbnails = document.getElementById('galleryThumbnails');
    
    if (galleryTrack && product.images) {
        galleryTrack.innerHTML = product.images.map((imgUrl, i) => `
            <div id="slide-${i}" class="w-full h-full flex-shrink-0 snap-center snap-always flex items-center justify-center p-8 md:p-12">
                <img src="${imgUrl}" alt="${product.name}" class="w-full h-full object-contain">
            </div>
        `).join('');
        
        if (galleryDots) {
            galleryDots.innerHTML = product.images.map((_, i) => `
                <button onclick="document.getElementById('galleryTrack').scrollTo({left: ${i} * document.getElementById('galleryTrack').clientWidth, behavior: 'smooth'})" 
                        class="w-2 h-2 rounded-full bg-darkText transition-all duration-300 dot-indicator ${i === 0 ? 'opacity-100 w-4' : 'opacity-30'}" data-index="${i}"></button>
            `).join('');
        }
        
        if (galleryThumbnails) {
            galleryThumbnails.innerHTML = product.images.map((imgUrl, i) => `
                <button onclick="document.getElementById('galleryTrack').scrollTo({left: ${i} * document.getElementById('galleryTrack').clientWidth, behavior: 'smooth'})" 
                        class="w-full aspect-square bg-white rounded-xl overflow-hidden border transition-all duration-300 flex items-center justify-center p-2 thumbnail-indicator ${i === 0 ? 'border-2 border-pink-600' : 'border-gray-200 hover:border-gray-300'}" data-index="${i}">
                    <img src="${imgUrl}" class="w-full h-full object-contain">
                </button>
            `).join('');
        }
        
        const updateArrows = (index) => {
            const prevBtn = document.getElementById('prevSlide');
            const nextBtn = document.getElementById('nextSlide');
            if (prevBtn) prevBtn.style.visibility = index === 0 ? 'hidden' : 'visible';
            if (nextBtn) nextBtn.style.visibility = index === product.images.length - 1 ? 'hidden' : 'visible';
        };

        galleryTrack.addEventListener('scroll', () => {
            const scrollLeft = galleryTrack.scrollLeft;
            const slideWidth = galleryTrack.clientWidth;
            const activeIndex = Math.round(scrollLeft / slideWidth);
            
            document.querySelectorAll('.dot-indicator').forEach((dot, i) => {
                if (i === activeIndex) {
                    dot.classList.add('opacity-100', 'w-4');
                    dot.classList.remove('opacity-30');
                } else {
                    dot.classList.remove('opacity-100', 'w-4');
                    dot.classList.add('opacity-30');
                }
            });
            
            document.querySelectorAll('.thumbnail-indicator').forEach((thumb, i) => {
                if (i === activeIndex) {
                    thumb.classList.add('border-2', 'border-pink-600');
                    thumb.classList.remove('border', 'border-gray-200', 'hover:border-gray-300');
                } else {
                    thumb.classList.remove('border-2', 'border-pink-600');
                    thumb.classList.add('border', 'border-gray-200', 'hover:border-gray-300');
                }
            });

            updateArrows(activeIndex);
        });

        const prevBtn = document.getElementById('prevSlide');
        const nextBtn = document.getElementById('nextSlide');
        
        // Inicializar estado de flechas
        updateArrows(0);
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                const scrollLeft = galleryTrack.scrollLeft;
                const slideWidth = galleryTrack.clientWidth;
                const currentIndex = Math.round(scrollLeft / slideWidth);
                const newIndex = Math.max(0, currentIndex - 1);
                galleryTrack.scrollTo({left: newIndex * slideWidth, behavior: 'smooth'});
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                const scrollLeft = galleryTrack.scrollLeft;
                const slideWidth = galleryTrack.clientWidth;
                const currentIndex = Math.round(scrollLeft / slideWidth);
                const newIndex = Math.min(product.images.length - 1, currentIndex + 1);
                galleryTrack.scrollTo({left: newIndex * slideWidth, behavior: 'smooth'});
            });
        }
    }

    let currentQty = 1;
    document.getElementById('qtyMinus').addEventListener('click', () => { if(currentQty > 1) { currentQty--; document.getElementById('qtyNum').textContent = currentQty; }});
    document.getElementById('qtyPlus').addEventListener('click', () => { currentQty++; document.getElementById('qtyNum').textContent = currentQty; });
    
    document.getElementById('addToCartBtn').addEventListener('click', () => {
        addToCart(product.id, currentQty);
    });
}

// --- Checkout Page Logic ---
function renderCheckout() {
    const checkoutItems = document.getElementById('checkoutItems');
    if (!checkoutItems) return;

    if (cart.length === 0) {
        window.location.href = 'catalog.html';
        return;
    }

    checkoutItems.innerHTML = cart.map(item => `
        <div class="flex items-center gap-4 mb-4">
            <div class="w-16 h-16 bg-gray-50 rounded-xl overflow-hidden relative border border-gray-100">
                <img src="${item.image}" class="w-full h-full object-cover">
                <span class="absolute -top-2 -right-2 bg-darkText text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center shadow-md">${item.quantity}</span>
            </div>
            <div class="flex-1">
                <h4 class="font-display font-medium text-sm leading-tight">${item.name}</h4>
                <p class="text-xs text-mutedText">S/ ${item.price.toFixed(2)} c/u</p>
            </div>
            <div class="font-medium text-darkText">
                S/ ${(item.price * item.quantity).toFixed(2)}
            </div>
        </div>
    `).join('');

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 0; // Promoción de apertura
    
    document.getElementById('checkoutSubtotal').textContent = `S/ ${subtotal.toFixed(2)}`;
    document.getElementById('checkoutShipping').textContent = shipping === 0 ? 'Gratis' : `S/ ${shipping.toFixed(2)}`;
    document.getElementById('checkoutTotal').textContent = `S/ ${(subtotal + shipping).toFixed(2)}`;
}

if (window.location.pathname.includes('checkout')) {
    renderCheckout();
    
    const checkoutForm = document.getElementById('checkoutForm');
    if(checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (cart.length === 0) {
                alert('Agrega productos al carrito antes de finalizar tu compra.');
                return;
            }

            const nombre = document.getElementById('c_nombre').value;
            const apellido = document.getElementById('c_apellido').value;
            const direccion = document.getElementById('c_direccion').value;
            
            let msg = `✨ Hola M&M Shop, me gustaría realizar el siguiente pedido:\n\n`;
            msg += `👤 *Cliente:* ${nombre} ${apellido}\n`;
            msg += `📍 *Dirección:* ${direccion}\n\n`;
            msg += `🛍️ *Pedido:*\n`;
            
            let subtotal = 0;
            cart.forEach(item => {
                msg += `- ${item.quantity}x ${item.name} (S/ ${(item.price * item.quantity).toFixed(2)})\n`;
                subtotal += (item.price * item.quantity);
            });
            
            const shipping = 0; // Promoción de apertura
            msg += `\n*Subtotal:* S/ ${subtotal.toFixed(2)}\n`;
            msg += `*Envío:* ${shipping === 0 ? 'Gratis' : 'S/ ' + shipping.toFixed(2)}\n`;
            msg += `*Total:* S/ ${(subtotal + shipping).toFixed(2)}\n\n`;
            msg += `¡Quedo a la espera de la confirmación!`;
            
            const whatsappUrl = `https://wa.me/923001532?text=${encodeURIComponent(msg)}`;
            
            const modal = document.getElementById('checkoutSuccessModal');
            if(modal) {
                modal.classList.remove('opacity-0', 'pointer-events-none');
                modal.classList.add('opacity-100');
                const content = document.getElementById('successModalContent');
                content.classList.remove('scale-95');
                content.classList.add('scale-100');
            }
            
            cart = [];
            localStorage.removeItem('mm_cart');
            updateCartUI();
            
            window.open(whatsappUrl, '_blank');
        });
    }
}

// --- Custom Toast UI ---
function showCustomToast(message) {
    const existing = document.getElementById('customToast');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.id = 'customToast';
    // Estilos base para el toast
    toast.className = 'fixed bottom-24 left-1/2 -translate-x-1/2 bg-darkText text-white px-6 py-3 rounded-full shadow-2xl z-[100] text-sm font-medium animate-slide-up-toast flex items-center gap-3 whitespace-nowrap';
    toast.innerHTML = `<i class="ph ph-warning-circle text-lg"></i> ${message}`;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translate(-50%, 20px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Block checkout navigation if cart is empty
document.addEventListener('click', (e) => {
    const checkoutLink = e.target.closest('a[href="checkout.html"]');
    if (checkoutLink && cart.length === 0) {
        e.preventDefault();
        showCustomToast('Tu carrito está vacío. Añade productos primero.');
    }
});

function closeSuccessModal() {
    const modal = document.getElementById('checkoutSuccessModal');
    if(modal) {
        modal.classList.add('opacity-0', 'pointer-events-none');
        modal.classList.remove('opacity-100');
        const content = document.getElementById('successModalContent');
        content.classList.add('scale-95');
        content.classList.remove('scale-100');
    }
}

// Scroll Animations
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.addEventListener('DOMContentLoaded', () => {
    const elementsToAnimate = document.querySelectorAll('.animate-on-scroll');
    elementsToAnimate.forEach(el => {
        observer.observe(el);
    });
});

// Initialize UI
updateCartUI();

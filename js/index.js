/**
 * RUBEN FERNÁNDEZ - FULL STACK DEVELOPER
 * JavaScript épico con funcionalidades avanzadas
 * Node.js Expert Portfolio - 2024
 */

// ===== INICIALIZACIÓN ÉPICA =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Ruben Fernández Portfolio - Cargando experiencia épica...');
    
    // Inicializar todas las funcionalidades épicas
    initEpicLoader();
    initHamburgerMenu();
    initScrollEffects();
    initParallaxEffects();
    initAnimationsOnScroll();
    initTypingEffect();
    initSkillBars();
    initTechStackHover();
    initSmoothScrolling();
    initHeaderScrollEffect();
    
    // Efectos visuales avanzados
    setTimeout(() => {
        initParticleSystem();
        console.log('✨ Portfolio completamente cargado - ¡Listo para impresionar!');
    }, 500);
});

// ===== LOADER ÉPICO =====
function initEpicLoader() {
    // Crear loader si no existe
    if (!document.querySelector('.epic-loader')) {
        const loader = document.createElement('div');
        loader.className = 'epic-loader';
        loader.innerHTML = `
            <div class="loader-content">
                <div class="loader-logo">⚡</div>
                <div class="loader-text">Cargando experiencia épica...</div>
                <div class="loader-progress">
                    <div class="loader-bar"></div>
                </div>
            </div>
        `;
        document.body.appendChild(loader);
        
        // Simular carga progresiva
        const progressBar = loader.querySelector('.loader-bar');
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            progressBar.style.width = Math.min(progress, 100) + '%';
            
            if (progress >= 100) {
                clearInterval(interval);
                setTimeout(() => {
                    loader.style.opacity = '0';
                    setTimeout(() => loader.remove(), 500);
                }, 300);
            }
        }, 100);
    }
}

// ===== MENÚ HAMBURGUESA ÉPICO =====
function initHamburgerMenu() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    if (!hamburger || !navMenu) return;
    
    // Crear overlay épico si no existe
    let overlay = document.getElementById('nav-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'nav-overlay';
        overlay.id = 'nav-overlay';
        document.body.appendChild(overlay);
    }
    
    // Event listeners con efectos suaves
    hamburger.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMobileMenu();
    });
    
    overlay.addEventListener('click', closeMobileMenu);
    
    // Cerrar menú al hacer clic en enlaces
    navLinks.forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });
    
    // Shortcuts de teclado
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeMobileMenu();
    });
    
    // Responsive handling
    window.addEventListener('resize', debounce(() => {
        if (window.innerWidth > 992) closeMobileMenu();
    }, 250));
}

// ===== EFECTOS DE SCROLL ÉPICOS =====
function initScrollEffects() {
    const header = document.getElementById('header');
    const heroSection = document.querySelector('.hero-section');
    let lastScrollY = window.scrollY;
    let ticking = false;
    
    function updateScroll() {
        const scrollY = window.scrollY;
        const scrollDelta = scrollY - lastScrollY;
        
        // Header glassmorphism effect
        if (header) {
            if (scrollY > 100) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
            
            // Header hide/show on scroll
            if (scrollY > 500) {
                if (scrollDelta > 0 && scrollY > lastScrollY) {
                    header.style.transform = 'translateY(-100%)';
                } else {
                    header.style.transform = 'translateY(0)';
                }
            }
        }
        
        // Parallax effect for hero
        if (heroSection && scrollY < window.innerHeight) {
            const particles = heroSection.querySelector('.hero-particles');
            if (particles) {
                particles.style.transform = `translateY(${scrollY * 0.5}px) rotate(${scrollY * 0.01}deg)`;
            }
        }
        
        lastScrollY = scrollY;
        ticking = false;
    }
    
    function requestTick() {
        if (!ticking) {
            requestAnimationFrame(updateScroll);
            ticking = true;
        }
    }
    
    window.addEventListener('scroll', requestTick, { passive: true });
}

// ===== ANIMACIONES ON SCROLL =====
function initAnimationsOnScroll() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
                
                // Animaciones especiales por tipo de elemento
                if (entry.target.classList.contains('service-card')) {
                    entry.target.style.animationDelay = `${Array.from(entry.target.parentNode.children).indexOf(entry.target) * 0.2}s`;
                }
                
                if (entry.target.classList.contains('portfolio-item')) {
                    entry.target.style.animationDelay = `${Array.from(entry.target.parentNode.children).indexOf(entry.target) * 0.15}s`;
                }
            }
        });
    }, observerOptions);
    
    // Observar elementos animables
    const animatableElements = document.querySelectorAll(`
        .service-card,
        .portfolio-item,
        .highlight-item,
        .stat-item,
        .about-text,
        .profile-card
    `);
    
    animatableElements.forEach(el => {
        el.classList.add('animate-on-scroll');
        observer.observe(el);
    });
}

// ===== EFECTO DE ESCRITURA ÉPICO =====
function initTypingEffect() {
    const heroTitle = document.querySelector('.hero-content h1');
    if (!heroTitle) return;
    
    const text = heroTitle.textContent;
    const highlight = heroTitle.querySelector('.hero-highlight');
    
    if (highlight) {
        const highlightText = highlight.textContent;
        let currentIndex = 0;
        let isDeleting = false;
        
        function typeEffect() {
            if (!isDeleting && currentIndex <= highlightText.length) {
                highlight.textContent = highlightText.substring(0, currentIndex);
                currentIndex++;
                setTimeout(typeEffect, 100);
            } else if (isDeleting && currentIndex >= 0) {
                highlight.textContent = highlightText.substring(0, currentIndex);
                currentIndex--;
                setTimeout(typeEffect, 50);
            } else if (!isDeleting && currentIndex > highlightText.length) {
                setTimeout(() => {
                    isDeleting = true;
                    typeEffect();
                }, 2000);
            } else if (isDeleting && currentIndex < 0) {
                setTimeout(() => {
                    isDeleting = false;
                    currentIndex = 0;
                    typeEffect();
                }, 1000);
            }
        }
        
        setTimeout(typeEffect, 1000);
    }
}

// ===== BARRAS DE HABILIDADES ANIMADAS =====
function initSkillBars() {
    const skillBars = document.querySelectorAll('.skill-progress');
    
    const skillObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const bar = entry.target;
                const width = bar.style.width;
                bar.style.width = '0%';
                
                setTimeout(() => {
                    bar.style.transition = 'width 2s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
                    bar.style.width = width;
                }, 200);
                
                skillObserver.unobserve(bar);
            }
        });
    }, { threshold: 0.5 });
    
    skillBars.forEach(bar => skillObserver.observe(bar));
}

// ===== EFECTOS HOVER TECH STACK =====
function initTechStackHover() {
    const techIcons = document.querySelectorAll('.tech-icon');
    
    techIcons.forEach(icon => {
        icon.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.1) rotateY(10deg)';
            this.style.boxShadow = '0 15px 30px rgba(102, 126, 234, 0.4)';
        });
        
        icon.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1) rotateY(0deg)';
            this.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.1)';
        });
    });
}

// ===== SMOOTH SCROLLING ÉPICO =====
function initSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const headerHeight = document.getElementById('header')?.offsetHeight || 0;
                const targetPosition = targetElement.offsetTop - headerHeight - 50;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ===== EFECTOS DE HEADER =====
function initHeaderScrollEffect() {
    const header = document.getElementById('header');
    if (!header) return;
    
    let scrollTimeout;
    
    window.addEventListener('scroll', () => {
        header.style.transition = 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            header.style.transition = '';
        }, 300);
    }, { passive: true });
}

// ===== SISTEMA DE PARTÍCULAS =====
function initParticleSystem() {
    const heroSection = document.querySelector('.hero-section');
    if (!heroSection) return;
    
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'particles-container';
    particlesContainer.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 1;
    `;
    
    // Crear partículas flotantes
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            position: absolute;
            width: ${Math.random() * 4 + 2}px;
            height: ${Math.random() * 4 + 2}px;
            background: rgba(102, 126, 234, ${Math.random() * 0.5 + 0.2});
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: float-particle ${Math.random() * 10 + 5}s infinite linear;
        `;
        particlesContainer.appendChild(particle);
    }
    
    heroSection.appendChild(particlesContainer);
}

// ===== EFECTOS PARALLAX =====
function initParallaxEffects() {
    const parallaxElements = document.querySelectorAll('[data-parallax]');
    
    function updateParallax() {
        const scrollY = window.pageYOffset;
        
        parallaxElements.forEach(element => {
            const speed = element.dataset.parallax || 0.5;
            const rect = element.getBoundingClientRect();
            
            if (rect.bottom >= 0 && rect.top <= window.innerHeight) {
                const yPos = scrollY * speed;
                element.style.transform = `translate3d(0, ${yPos}px, 0)`;
            }
        });
    }
    
    window.addEventListener('scroll', throttle(updateParallax, 16), { passive: true });
}

// ===== FUNCIONES DE MENÚ =====
function toggleMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const overlay = document.getElementById('nav-overlay');
    
    const isActive = hamburger.classList.contains('active');
    
    if (!isActive) {
        hamburger.classList.add('active');
        navMenu.classList.add('active');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Añadir animación de entrada
        navMenu.style.animation = 'slideInRight 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    } else {
        closeMobileMenu();
    }
}

function closeMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const overlay = document.getElementById('nav-overlay');
    
    if (hamburger.classList.contains('active')) {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
        
        // Animación de salida
        navMenu.style.animation = 'slideOutRight 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    }
}

// ===== FUNCIONES DE UTILIDAD =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ===== CONTADOR ANIMADO =====
function animateCounter(element, target, duration = 2000) {
    const start = 0;
    const startTime = performance.now();
    
    function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = Math.floor(start + (target - start) * easeOutQuart);
        
        element.textContent = current + (target > 100 ? '+' : '');
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        }
    }
    
    requestAnimationFrame(updateCounter);
}

// ===== INICIALIZACIÓN DE CONTADORES =====
function initCounters() {
    const counters = document.querySelectorAll('.stat-number');
    
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.textContent.replace(/\D/g, ''));
                
                if (!isNaN(target)) {
                    animateCounter(counter, target);
                }
                
                counterObserver.unobserve(counter);
            }
        });
    }, { threshold: 0.7 });
    
    counters.forEach(counter => counterObserver.observe(counter));
}

// ===== EFECTOS DE CURSOR =====
function initCursorEffects() {
    if (window.innerWidth <= 768) return; // Solo en desktop
    
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    cursor.style.cssText = `
        position: fixed;
        width: 20px;
        height: 20px;
        background: rgba(102, 126, 234, 0.6);
        border-radius: 50%;
        pointer-events: none;
        z-index: 10000;
        transition: all 0.1s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        transform: translate(-50%, -50%);
    `;
    document.body.appendChild(cursor);
    
    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });
    
    // Efectos hover en elementos interactivos
    const interactiveElements = document.querySelectorAll('a, button, .service-card, .portfolio-item');
    
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.style.transform = 'translate(-50%, -50%) scale(2)';
            cursor.style.background = 'rgba(102, 126, 234, 0.3)';
        });
        
        el.addEventListener('mouseleave', () => {
            cursor.style.transform = 'translate(-50%, -50%) scale(1)';
            cursor.style.background = 'rgba(102, 126, 234, 0.6)';
        });
    });
}

// ===== LOADING STATES =====
function showLoading(element, text = 'Cargando...') {
    const loader = document.createElement('div');
    loader.className = 'inline-loader';
    loader.innerHTML = `
        <div class="loading-spinner"></div>
        <span>${text}</span>
    `;
    element.innerHTML = '';
    element.appendChild(loader);
}

function hideLoading(element, content) {
    element.innerHTML = content;
}

// ===== NOTIFICACIONES TOAST =====
function showToast(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="toast-icon fas fa-${type === 'success' ? 'check' : type === 'error' ? 'times' : 'info'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#48bb78' : type === 'error' ? '#f56565' : '#667eea'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        backdrop-filter: blur(10px);
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// ===== INICIALIZACIÓN COMPLETA =====
function initAllFeatures() {
    initCounters();
    initCursorEffects();
    
    // Agregar clases CSS adicionales
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        @keyframes float-particle {
            0% { transform: translateY(0px) rotate(0deg); opacity: 0.2; }
            25% { opacity: 0.8; }
            50% { transform: translateY(-20px) rotate(180deg); opacity: 0.5; }
            75% { opacity: 0.9; }
            100% { transform: translateY(0px) rotate(360deg); opacity: 0.2; }
        }
        
        .epic-loader {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            transition: opacity 0.5s ease;
        }
        
        .loader-content {
            text-align: center;
            color: white;
        }
        
        .loader-logo {
            font-size: 4rem;
            margin-bottom: 1rem;
            animation: pulse 2s ease-in-out infinite;
        }
        
        .loader-text {
            font-size: 1.2rem;
            margin-bottom: 2rem;
            opacity: 0.8;
        }
        
        .loader-progress {
            width: 300px;
            height: 4px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 2px;
            overflow: hidden;
        }
        
        .loader-bar {
            height: 100%;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            width: 0%;
            transition: width 0.3s ease;
        }
    `;
    document.head.appendChild(style);
}

// Inicializar características adicionales después del DOM
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initAllFeatures, 100);
});

// ===== MANEJO DE ERRORES GLOBAL =====
window.addEventListener('error', (e) => {
    console.warn('Error capturado:', e.error);
});

// ===== PERFORMANCE MONITORING =====
window.addEventListener('load', () => {
    const loadTime = performance.now();
    console.log(`⚡ Portfolio cargado en ${Math.round(loadTime)}ms`);
});

/**
 * Inicializa la navegación y efectos del header
 */
function initNavigation() {
    const header = document.getElementById('header');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Efecto de scroll en el header
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            header.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
        } else {
            header.style.backgroundColor = '#ffffff';
            header.style.backdropFilter = 'none';
        }
    });
    
    // Smooth scroll para enlaces internos
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Si es un enlace a una sección de la misma página
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetSection = document.querySelector(href);
                if (targetSection) {
                    targetSection.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });
}

/**
 * Inicializa efectos de scroll y animaciones
 */
function initScrollEffects() {
    // Observador para animaciones al hacer scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observar elementos que necesitan animación
    const animatedElements = document.querySelectorAll('.service-card, .news-card, .about-content, .contact-item');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

/**
 * Datos de noticias de respaldo (para evitar problemas de CORS)
 */
const fallbackNews = {
    "noticias": [
        {
            "id": 1,
            "titulo": "Nuevas Tendencias en Diseño Web 2024",
            "extracto": "Descubre las últimas tendencias en diseño web que marcarán el año 2024. Desde colores vibrantes hasta animaciones sutiles.",
            "fecha": "2024-10-15",
            "imagen": "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=400&h=200&fit=crop&q=80",
            "enlace": "#",
            "categoria": "tendencias"
        },
        {
            "id": 2,
            "titulo": "La Importancia del SEO en E-commerce",
            "extracto": "Aprende cómo optimizar tu tienda online para mejorar su posicionamiento en buscadores y aumentar las ventas.",
            "fecha": "2024-10-08",
            "imagen": "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=200&fit=crop&q=80",
            "enlace": "#",
            "categoria": "seo"
        },
        {
            "id": 3,
            "titulo": "Aplicaciones Web Progresivas: El Futuro es Hoy",
            "extracto": "Las PWA están revolucionando la experiencia móvil. Conoce sus ventajas y cómo pueden beneficiar a tu negocio.",
            "fecha": "2024-09-30",
            "imagen": "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=200&fit=crop&q=80",
            "enlace": "#",
            "categoria": "tecnologia"
        },
        {
            "id": 4,
            "titulo": "Consejos para Mejorar la Velocidad de tu Web",
            "extracto": "La velocidad de carga es crucial para el éxito online. Te compartimos técnicas efectivas para optimizar tu sitio web.",
            "fecha": "2024-09-22",
            "imagen": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=200&fit=crop&q=80",
            "enlace": "#",
            "categoria": "rendimiento"
        },
        {
            "id": 5,
            "titulo": "Diseño Responsive: Más Importante que Nunca",
            "extracto": "Con el aumento del tráfico móvil, tener un diseño adaptable es esencial. Exploramos las mejores prácticas actuales.",
            "fecha": "2024-09-15",
            "imagen": "https://images.unsplash.com/photo-1541462608143-67571c6738dd?w=400&h=200&fit=crop&q=80",
            "enlace": "#",
            "categoria": "diseño"
        },
        {
            "id": 6,
            "titulo": "Seguridad Web: Protege tu Sitio y tus Usuarios",
            "extracto": "La ciberseguridad es fundamental en el desarrollo web. Conoce las medidas básicas para mantener tu sitio seguro.",
            "fecha": "2024-09-10",
            "imagen": "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400&h=200&fit=crop&q=80",
            "enlace": "#",
            "categoria": "seguridad"
        }
    ]
};

/**
 * Carga las noticias desde el archivo JSON o datos de respaldo
 */
function loadNews() {
    const newsContainer = document.getElementById('news-container');
    
    // Solo ejecutar si estamos en la página de inicio
    if (!newsContainer) return;
    
    // Simular una pequeña demora para mostrar el loading
    setTimeout(() => {
        // Intentar cargar desde archivo JSON primero
        fetch('data/noticias.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                console.log('Noticias cargadas desde archivo JSON');
                displayNews(data.noticias);
            })
            .catch(error => {
                console.warn('No se pudo cargar noticias.json (probablemente por CORS), usando datos de respaldo:', error);
                // Usar datos de respaldo si hay error de CORS
                displayNews(fallbackNews.noticias);
            });
    }, 1000);
}

/**
 * Muestra las noticias en el contenedor
 * @param {Array} noticias - Array de objetos noticia
 */
function displayNews(noticias) {
    const newsContainer = document.getElementById('news-container');
    
    if (!noticias || noticias.length === 0) {
        newsContainer.innerHTML = '<p class="no-news">No hay noticias disponibles en este momento.</p>';
        return;
    }
    
    let newsHTML = '';
    
    noticias.forEach((noticia, index) => {
        // Obtener imagen de placeholder temática o usar imagen definida
        const imageUrl = getNewsImage(noticia);
        
        newsHTML += `
            <article class="news-card" style="animation-delay: ${(index + 1) * 0.1}s">
                <div class="news-image">
                    <img src="${imageUrl}" alt="${noticia.titulo}" 
                         loading="lazy"
                         onerror="handleImageError(this)"
                         style="width:100%; height:200px; object-fit:cover; border-radius: 8px 8px 0 0;">
                </div>
                <div class="news-content">
                    <div class="news-date">
                        <i class="fas fa-calendar"></i> ${formatDate(noticia.fecha)}
                    </div>
                    <h3 class="news-title">${noticia.titulo}</h3>
                    <p class="news-excerpt">${noticia.extracto}</p>
                    <a href="${noticia.enlace || '#'}" class="news-link" target="_blank">
                        Leer más <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
            </article>
        `;
    });
    
    newsContainer.innerHTML = newsHTML;
}

/**
 * Muestra un mensaje de error al cargar noticias
 */
function showNewsError() {
    const newsContainer = document.getElementById('news-container');
    newsContainer.innerHTML = `
        <div class="news-error">
            <i class="fas fa-exclamation-triangle"></i>
            <p>Error al cargar las noticias. Por favor, inténtalo más tarde.</p>
        </div>
    `;
}

/**
 * Obtiene la imagen apropiada para una noticia
 * @param {Object} noticia - Objeto noticia
 * @returns {string} URL de la imagen
 */
function getNewsImage(noticia) {
    // Si la noticia tiene una imagen específica, usarla
    if (noticia.imagen && !noticia.imagen.includes('img/noticia')) {
        return noticia.imagen;
    }
    
    // Mapear categorías a imágenes temáticas
    const imageMap = {
        'tendencias': 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=400&h=200&fit=crop&q=80',
        'seo': 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=200&fit=crop&q=80',
        'tecnologia': 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=200&fit=crop&q=80',
        'rendimiento': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=200&fit=crop&q=80',
        'diseño': 'https://images.unsplash.com/photo-1541462608143-67571c6738dd?w=400&h=200&fit=crop&q=80',
        'seguridad': 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400&h=200&fit=crop&q=80'
    };
    
    // Obtener imagen por categoría o usar imagen genérica
    const defaultImages = [
        'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=400&h=200&fit=crop&q=80',
        'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=200&fit=crop&q=80',
        'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=200&fit=crop&q=80',
        'https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?w=400&h=200&fit=crop&q=80',
        'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=200&fit=crop&q=80',
        'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=400&h=200&fit=crop&q=80'
    ];
    
    return imageMap[noticia.categoria] || defaultImages[noticia.id % defaultImages.length] || defaultImages[0];
}

/**
 * Formatea una fecha en formato español
 * @param {string} dateString - Fecha en formato ISO
 * @returns {string} Fecha formateada
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return date.toLocaleDateString('es-ES', options);
}

/**
 * Genera un color aleatorio para las imágenes placeholder
 * @returns {string} Color hexadecimal
 */
function getRandomColor() {
    const colors = ['#3498db', '#e74c3c', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c', '#34495e'];
    return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * Utilidad para mostrar notificaciones toast
 * @param {string} message - Mensaje a mostrar
 * @param {string} type - Tipo de notificación (success, error, info)
 */
function showToast(message, type = 'info') {
    // Crear elemento toast
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
        max-width: 300px;
        font-size: 14px;
        display: flex;
        align-items: center;
        gap: 10px;
    `;
    
    // Icono según el tipo
    const icon = type === 'success' ? 'fas fa-check-circle' : 
                 type === 'error' ? 'fas fa-exclamation-circle' : 
                 'fas fa-info-circle';
    
    toast.innerHTML = `<i class="${icon}"></i> ${message}`;
    
    document.body.appendChild(toast);
    
    // Animar entrada
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(0)';
    }, 100);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

/**
 * Utilidad para validar email
 * @param {string} email - Email a validar
 * @returns {boolean} True si es válido
 */
function validateEmail(email) {
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    return emailRegex.test(email);
}

/**
 * Utilidad para sanitizar HTML
 * @param {string} str - String a sanitizar
 * @returns {string} String sanitizado
 */
function sanitizeHTML(str) {
    const temp = document.createElement('div');
    temp.textContent = str;
    return temp.innerHTML;
}

/**
 * Maneja errores de carga de imágenes
 * @param {HTMLImageElement} img - Elemento imagen que falló
 */
function handleImageError(img) {
    // Lista de imágenes de respaldo
    const fallbackImages = [
        'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=400&h=200&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=200&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=200&fit=crop&crop=center'
    ];
    
    // Evitar bucles infinitos
    if (img.getAttribute('data-fallback-attempt')) {
        // Si ya intentó con respaldo, usar color sólido
        img.style.backgroundColor = '#3498db';
        img.style.display = 'flex';
        img.style.alignItems = 'center';
        img.style.justifyContent = 'center';
        img.alt = 'Imagen no disponible';
        return;
    }
    
    // Marcar que ya intentó con respaldo
    img.setAttribute('data-fallback-attempt', 'true');
    
    // Usar primera imagen de respaldo
    img.src = fallbackImages[0];
}

// Exportar funciones globales (para compatibilidad con otros scripts)
window.WebDesignPro = {
    showToast,
    validateEmail,
    sanitizeHTML,
    formatDate,
    handleImageError,
    toggleMobileMenu,
    closeMobileMenu
};
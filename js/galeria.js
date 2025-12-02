/**
 * JAVASCRIPT PARA GALERÍA
 * Funcionalidades de filtrado y modales para la galería de proyectos
 * Autor: Estudiante
 * Fecha: 2024
 */

// Variables globales para la galería
let currentFilter = 'all';
let galleryItems = [];

// Inicializar cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('gallery-grid')) {
        initGallery();
    }
});

/**
 * Inicializa la funcionalidad de la galería
 */
function initGallery() {
    console.log('Inicializando galería...');
    
    // Obtener elementos de la galería
    galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    // Configurar event listeners para los filtros
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            setActiveFilter(this, filter);
            filterGallery(filter);
        });
    });
    
    // Configurar event listeners para los modales
    setupModalEvents();
    
    // Mostrar todos los elementos inicialmente con animación
    showAllItems();
    
    console.log(`Galería inicializada con ${galleryItems.length} elementos`);
}

/**
 * Establece el filtro activo en la interfaz
 * @param {Element} button - Botón clickeado
 * @param {string} filter - Filtro seleccionado
 */
function setActiveFilter(button, filter) {
    // Remover clase active de todos los botones
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Agregar clase active al botón clickeado
    button.classList.add('active');
    currentFilter = filter;
}

/**
 * Filtra los elementos de la galería
 * @param {string} filter - Categoría a filtrar
 */
function filterGallery(filter) {
    console.log(`Filtrando galería por: ${filter}`);
    
    galleryItems.forEach((item, index) => {
        const category = item.getAttribute('data-category');
        
        // Determinar si el elemento debe mostrarse
        const shouldShow = filter === 'all' || category === filter;
        
        if (shouldShow) {
            // Mostrar elemento con animación escalonada
            setTimeout(() => {
                item.style.display = 'block';
                item.style.opacity = '0';
                item.style.transform = 'scale(0.8) translateY(20px)';
                
                // Animar entrada
                setTimeout(() => {
                    item.style.transition = 'all 0.4s ease';
                    item.style.opacity = '1';
                    item.style.transform = 'scale(1) translateY(0)';
                }, 50);
            }, index * 100);
        } else {
            // Ocultar elemento con animación
            item.style.transition = 'all 0.3s ease';
            item.style.opacity = '0';
            item.style.transform = 'scale(0.8) translateY(-20px)';
            
            setTimeout(() => {
                item.style.display = 'none';
            }, 300);
        }
    });
}

/**
 * Muestra todos los elementos con animación inicial
 */
function showAllItems() {
    galleryItems.forEach((item, index) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            item.style.transition = 'all 0.6s ease';
            item.style.opacity = '1';
            item.style.transform = 'translateY(0)';
        }, index * 150);
    });
}

/**
 * Configura los event listeners para los modales
 */
function setupModalEvents() {
    // Cerrar modales al hacer clic fuera del contenido
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target.id);
        }
    });
    
    // Cerrar modales con la tecla Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const openModals = document.querySelectorAll('.modal[style*="display: block"]');
            openModals.forEach(modal => {
                closeModal(modal.id);
            });
        }
    });
}

/**
 * Abre un modal específico
 * @param {string} modalId - ID del modal a abrir
 */
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevenir scroll del body
        
        // Agregar animación de entrada
        const modalContent = modal.querySelector('.modal-content');
        if (modalContent) {
            modalContent.style.transform = 'scale(0.7) translateY(-50px)';
            modalContent.style.opacity = '0';
            
            setTimeout(() => {
                modalContent.style.transition = 'all 0.3s ease';
                modalContent.style.transform = 'scale(1) translateY(0)';
                modalContent.style.opacity = '1';
            }, 50);
        }
        
        console.log(`Modal ${modalId} abierto`);
        
        // Mostrar notificación
        if (window.WebDesignPro) {
            window.WebDesignPro.showToast('Proyecto cargado', 'info');
        }
    } else {
        console.error(`Modal con ID ${modalId} no encontrado`);
    }
}

/**
 * Cierra un modal específico
 * @param {string} modalId - ID del modal a cerrar
 */
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    
    if (modal) {
        const modalContent = modal.querySelector('.modal-content');
        
        if (modalContent) {
            modalContent.style.transition = 'all 0.3s ease';
            modalContent.style.transform = 'scale(0.7) translateY(-50px)';
            modalContent.style.opacity = '0';
        }
        
        setTimeout(() => {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto'; // Restaurar scroll del body
        }, 300);
        
        console.log(`Modal ${modalId} cerrado`);
    }
}

/**
 * Simula la visita a un proyecto externo
 * @param {string} projectName - Nombre del proyecto
 */
function visitProject(projectName) {
    if (window.WebDesignPro) {
        window.WebDesignPro.showToast(`Redirigiendo a ${projectName}...`, 'info');
    }
    
    // Simular redirección (en un proyecto real iría a la URL real)
    setTimeout(() => {
        console.log(`Visitando proyecto: ${projectName}`);
        if (window.WebDesignPro) {
            window.WebDesignPro.showToast('Proyecto no disponible (sitio ficticio)', 'error');
        }
    }, 1000);
}

/**
 * Obtiene estadísticas de la galería
 * @returns {Object} Objeto con estadísticas
 */
function getGalleryStats() {
    const stats = {
        total: galleryItems.length,
        web: galleryItems.filter(item => item.getAttribute('data-category') === 'web').length,
        ecommerce: galleryItems.filter(item => item.getAttribute('data-category') === 'ecommerce').length,
        mobile: galleryItems.filter(item => item.getAttribute('data-category') === 'mobile').length,
        currentFilter: currentFilter
    };
    
    console.log('Estadísticas de galería:', stats);
    return stats;
}

/**
 * Busca proyectos por texto
 * @param {string} searchTerm - Término de búsqueda
 */
function searchProjects(searchTerm) {
    if (!searchTerm) {
        filterGallery(currentFilter);
        return;
    }
    
    const term = searchTerm.toLowerCase();
    
    galleryItems.forEach(item => {
        const title = item.querySelector('.gallery-content h3')?.textContent.toLowerCase() || '';
        const description = item.querySelector('.gallery-content p')?.textContent.toLowerCase() || '';
        
        const matches = title.includes(term) || description.includes(term);
        
        if (matches) {
            item.style.display = 'block';
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
        } else {
            item.style.opacity = '0.3';
            item.style.transform = 'scale(0.95)';
        }
    });
    
    console.log(`Búsqueda realizada: "${searchTerm}"`);
}

/**
 * Reinicia todos los filtros y muestra todos los elementos
 */
function resetGallery() {
    // Resetear filtro activo
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector('.filter-btn[data-filter="all"]').classList.add('active');
    
    currentFilter = 'all';
    
    // Mostrar todos los elementos
    filterGallery('all');
    
    if (window.WebDesignPro) {
        window.WebDesignPro.showToast('Filtros reiniciados', 'success');
    }
}

// Hacer funciones disponibles globalmente
window.openModal = openModal;
window.closeModal = closeModal;
window.visitProject = visitProject;
window.searchProjects = searchProjects;
window.resetGallery = resetGallery;
window.getGalleryStats = getGalleryStats;
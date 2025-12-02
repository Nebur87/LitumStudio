/**
 * JAVASCRIPT PARA CONTACTO
 * Funcionalidades de mapa dinámico y formulario de contacto
 * Autor: Estudiante
 * Fecha: 2024
 */

// Variables globales para el mapa
let map;
let officeMarker;
let clientMarker;
let routeControl;

// Coordenadas de la oficina (Calle de Alcalá, Madrid)
const OFFICE_COORDS = [40.4200, -3.7026];

// Inicializar cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('map')) {
        initContactPage();
    }
});

/**
 * Inicializa la página de contacto
 */
function initContactPage() {
    console.log('Inicializando página de contacto...');
    
    initMap();
    setupContactForm();
    setupRouteCalculator();
}

/**
 * Inicializa el mapa con Leaflet
 */
function initMap() {
    console.log('Inicializando mapa...');
    
    try {
        // Crear el mapa centrado en Madrid
        map = L.map('map').setView(OFFICE_COORDS, 13);
        
        // Agregar tiles de OpenStreetMap
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(map);
        
        // Agregar marcador de la oficina
        officeMarker = L.marker(OFFICE_COORDS).addTo(map);
        officeMarker.bindPopup(`
            <div class="marker-popup">
                <h4><i class="fas fa-building"></i> WebDesign Pro</h4>
                <p><i class="fas fa-map-marker-alt"></i> Calle de Alcalá, 123<br>28009 Madrid, España</p>
                <p><i class="fas fa-phone"></i> +34 900 123 456</p>
                <p><i class="fas fa-envelope"></i> info@webdesignpro.es</p>
                <div class="popup-buttons">
                    <button onclick="getCurrentLocation()" class="btn-small">
                        <i class="fas fa-location-arrow"></i> Mi ubicación
                    </button>
                </div>
            </div>
        `).openPopup();
        
        // Event listener para clics en el mapa
        map.on('click', function(e) {
            calculateRouteToOffice(e.latlng);
        });
        
        console.log('Mapa inicializado correctamente');
        
        if (window.WebDesignPro) {
            window.WebDesignPro.showToast('Mapa cargado correctamente', 'success');
        }
        
    } catch (error) {
        console.error('Error inicializando el mapa:', error);
        showMapError();
    }
}

/**
 * Muestra un error en el mapa
 */
function showMapError() {
    const mapContainer = document.getElementById('map');
    mapContainer.innerHTML = `
        <div class="map-error">
            <i class="fas fa-exclamation-triangle"></i>
            <h4>Error al cargar el mapa</h4>
            <p>No se pudo cargar el mapa interactivo. Por favor, recarga la página.</p>
            <button onclick="location.reload()" class="btn-primary">
                <i class="fas fa-redo"></i> Recargar
            </button>
        </div>
    `;
}

/**
 * Configura el formulario de contacto
 */
function setupContactForm() {
    const contactForm = document.getElementById('contact-form');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitContactForm();
        });
    }
}

/**
 * Envía el formulario de contacto
 */
function submitContactForm() {
    const formData = {
        nombre: document.getElementById('contact-nombre').value.trim(),
        email: document.getElementById('contact-email').value.trim(),
        asunto: document.getElementById('contact-asunto').value,
        mensaje: document.getElementById('contact-mensaje').value.trim()
    };
    
    // Validaciones básicas
    if (!formData.nombre || !formData.email || !formData.asunto || !formData.mensaje) {
        if (window.WebDesignPro) {
            window.WebDesignPro.showToast('Por favor, completa todos los campos', 'error');
        }
        return;
    }
    
    if (window.WebDesignPro && !window.WebDesignPro.validateEmail(formData.email)) {
        if (window.WebDesignPro) {
            window.WebDesignPro.showToast('Por favor, introduce un email válido', 'error');
        }
        return;
    }
    
    // Simular envío
    if (window.WebDesignPro) {
        window.WebDesignPro.showToast('Enviando mensaje...', 'info');
    }
    
    setTimeout(() => {
        console.log('Formulario de contacto enviado:', formData);
        
        // Mostrar mensaje de éxito
        const successMessage = document.getElementById('contact-success');
        successMessage.style.display = 'block';
        
        // Limpiar formulario
        document.getElementById('contact-form').reset();
        
        if (window.WebDesignPro) {
            window.WebDesignPro.showToast('¡Mensaje enviado correctamente!', 'success');
        }
        
        // Ocultar mensaje después de 5 segundos
        setTimeout(() => {
            successMessage.style.display = 'none';
        }, 5000);
        
    }, 1500);
}

/**
 * Configura el calculador de rutas
 */
function setupRouteCalculator() {
    const calculateBtn = document.getElementById('calculate-route');
    const addressInput = document.getElementById('client-address');
    
    if (calculateBtn) {
        calculateBtn.addEventListener('click', function() {
            const address = addressInput.value.trim();
            if (address) {
                geocodeAndCalculateRoute(address);
            } else {
                if (window.WebDesignPro) {
                    window.WebDesignPro.showToast('Por favor, introduce una dirección', 'error');
                }
            }
        });
    }
    
    // Permitir calcular ruta con Enter
    if (addressInput) {
        addressInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                calculateBtn.click();
            }
        });
    }
}

/**
 * Geocodifica una dirección y calcula la ruta
 * @param {string} address - Dirección a geocodificar
 */
function geocodeAndCalculateRoute(address) {
    if (window.WebDesignPro) {
        window.WebDesignPro.showToast('Buscando dirección...', 'info');
    }
    
    // Usar Nominatim API para geocodificación
    const geocodeUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&countrycodes=es&limit=1`;
    
    fetch(geocodeUrl)
        .then(response => response.json())
        .then(data => {
            if (data && data.length > 0) {
                const result = data[0];
                const clientCoords = [parseFloat(result.lat), parseFloat(result.lon)];
                
                // Agregar marcador del cliente
                if (clientMarker) {
                    map.removeLayer(clientMarker);
                }
                
                clientMarker = L.marker(clientCoords).addTo(map);
                clientMarker.bindPopup(`
                    <div class="marker-popup">
                        <h4><i class="fas fa-map-marker-alt"></i> Tu ubicación</h4>
                        <p>${result.display_name}</p>
                    </div>
                `);
                
                // Calcular y mostrar ruta
                calculateRoute(clientCoords, OFFICE_COORDS);
                
                // Ajustar vista del mapa
                const group = new L.featureGroup([clientMarker, officeMarker]);
                map.fitBounds(group.getBounds().pad(0.1));
                
            } else {
                if (window.WebDesignPro) {
                    window.WebDesignPro.showToast('Dirección no encontrada', 'error');
                }
            }
        })
        .catch(error => {
            console.error('Error en geocodificación:', error);
            if (window.WebDesignPro) {
                window.WebDesignPro.showToast('Error al buscar la dirección', 'error');
            }
        });
}

/**
 * Calcula la ruta entre dos puntos
 * @param {Array} start - Coordenadas de inicio [lat, lng]
 * @param {Array} end - Coordenadas de destino [lat, lng]
 */
function calculateRoute(start, end) {
    // Remover ruta anterior si existe
    if (routeControl) {
        map.removeControl(routeControl);
    }
    
    try {
        // Crear control de ruta con Leaflet Routing Machine
        // Nota: En un proyecto real, necesitarías incluir la librería
        // Por simplicidad, simularemos los cálculos
        
        // Calcular distancia aproximada (fórmula de Haversine simplificada)
        const distance = calculateDistance(start[0], start[1], end[0], end[1]);
        const estimatedTime = Math.round(distance * 2); // Aproximación: 2 minutos por km
        
        // Mostrar información de la ruta
        displayRouteInfo(distance, estimatedTime);
        
        // Dibujar línea simple entre los puntos
        const routeLine = L.polyline([start, end], {
            color: '#3498db',
            weight: 4,
            opacity: 0.7
        }).addTo(map);
        
        if (window.WebDesignPro) {
            window.WebDesignPro.showToast('Ruta calculada', 'success');
        }
        
    } catch (error) {
        console.error('Error calculando ruta:', error);
        if (window.WebDesignPro) {
            window.WebDesignPro.showToast('Error al calcular la ruta', 'error');
        }
    }
}

/**
 * Calcula la distancia entre dos puntos usando la fórmula de Haversine
 * @param {number} lat1 - Latitud del punto 1
 * @param {number} lon1 - Longitud del punto 1
 * @param {number} lat2 - Latitud del punto 2
 * @param {number} lon2 - Longitud del punto 2
 * @returns {number} Distancia en kilómetros
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radio de la Tierra en km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

/**
 * Convierte grados a radianes
 * @param {number} degrees - Grados
 * @returns {number} Radianes
 */
function toRad(degrees) {
    return degrees * (Math.PI / 180);
}

/**
 * Muestra información de la ruta calculada
 * @param {number} distance - Distancia en km
 * @param {number} time - Tiempo estimado en minutos
 */
function displayRouteInfo(distance, time) {
    const routeInfo = document.getElementById('route-info');
    const routeDistance = document.getElementById('route-distance');
    const routeTime = document.getElementById('route-time');
    
    if (routeInfo && routeDistance && routeTime) {
        routeDistance.textContent = `${distance.toFixed(1)} km`;
        routeTime.textContent = `${time} minutos`;
        routeInfo.style.display = 'block';
    }
}

/**
 * Calcula ruta desde un punto clickeado hasta la oficina
 * @param {Object} latlng - Coordenadas del clic
 */
function calculateRouteToOffice(latlng) {
    const clientCoords = [latlng.lat, latlng.lng];
    
    // Agregar marcador temporal
    if (clientMarker) {
        map.removeLayer(clientMarker);
    }
    
    clientMarker = L.marker(clientCoords).addTo(map);
    clientMarker.bindPopup(`
        <div class="marker-popup">
            <h4><i class="fas fa-map-marker-alt"></i> Punto seleccionado</h4>
            <p>Lat: ${latlng.lat.toFixed(4)}, Lng: ${latlng.lng.toFixed(4)}</p>
            <button onclick="removeClientMarker()" class="btn-small">
                <i class="fas fa-times"></i> Quitar
            </button>
        </div>
    `);
    
    // Calcular ruta
    calculateRoute(clientCoords, OFFICE_COORDS);
}

/**
 * Obtiene la ubicación actual del usuario
 */
function getCurrentLocation() {
    if (navigator.geolocation) {
        if (window.WebDesignPro) {
            window.WebDesignPro.showToast('Obteniendo ubicación...', 'info');
        }
        
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const userCoords = [position.coords.latitude, position.coords.longitude];
                
                // Agregar marcador del usuario
                if (clientMarker) {
                    map.removeLayer(clientMarker);
                }
                
                clientMarker = L.marker(userCoords).addTo(map);
                clientMarker.bindPopup(`
                    <div class="marker-popup">
                        <h4><i class="fas fa-location-arrow"></i> Tu ubicación actual</h4>
                        <p>Precisión: ±${Math.round(position.coords.accuracy)} metros</p>
                    </div>
                `);
                
                // Calcular ruta
                calculateRoute(userCoords, OFFICE_COORDS);
                
                // Centrar mapa
                const group = new L.featureGroup([clientMarker, officeMarker]);
                map.fitBounds(group.getBounds().pad(0.1));
                
                if (window.WebDesignPro) {
                    window.WebDesignPro.showToast('Ubicación obtenida', 'success');
                }
            },
            function(error) {
                console.error('Error obteniendo ubicación:', error);
                let message = 'Error al obtener ubicación';
                
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        message = 'Permiso de ubicación denegado';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        message = 'Ubicación no disponible';
                        break;
                    case error.TIMEOUT:
                        message = 'Tiempo de espera agotado';
                        break;
                }
                
                if (window.WebDesignPro) {
                    window.WebDesignPro.showToast(message, 'error');
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000
            }
        );
    } else {
        if (window.WebDesignPro) {
            window.WebDesignPro.showToast('Geolocalización no soportada', 'error');
        }
    }
}

/**
 * Elimina el marcador del cliente
 */
function removeClientMarker() {
    if (clientMarker) {
        map.removeLayer(clientMarker);
        clientMarker = null;
    }
    
    if (routeControl) {
        map.removeControl(routeControl);
        routeControl = null;
    }
    
    // Ocultar información de ruta
    const routeInfo = document.getElementById('route-info');
    if (routeInfo) {
        routeInfo.style.display = 'none';
    }
    
    // Remover líneas de ruta
    map.eachLayer(function(layer) {
        if (layer instanceof L.Polyline && layer !== officeMarker) {
            map.removeLayer(layer);
        }
    });
    
    if (window.WebDesignPro) {
        window.WebDesignPro.showToast('Marcador eliminado', 'info');
    }
}

// Hacer funciones disponibles globalmente
window.getCurrentLocation = getCurrentLocation;
window.removeClientMarker = removeClientMarker;
window.calculateRouteToOffice = calculateRouteToOffice;
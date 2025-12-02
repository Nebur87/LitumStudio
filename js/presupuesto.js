/**
 * JAVASCRIPT PARA PRESUPUESTO
 * Validaciones de formulario y cálculo dinámico de presupuesto
 * Autor: Estudiante
 * Fecha: 2024
 */

// Variables globales para el presupuesto
let budgetData = {
    basePrice: 0,
    extras: 0,
    discount: 0,
    total: 0
};

// Inicializar cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('budget-form')) {
        initBudgetForm();
    }
});

/**
 * Inicializa el formulario de presupuesto
 */
function initBudgetForm() {
    console.log('Inicializando formulario de presupuesto...');
    
    setupFormValidation();
    setupBudgetCalculation();
    setupFormSubmission();
    setupFormReset();
    
    // Calcular presupuesto inicial
    calculateBudget();
}

/**
 * Configura las validaciones del formulario
 */
function setupFormValidation() {
    const form = document.getElementById('budget-form');
    
    // Validación en tiempo real para el nombre
    const nombreInput = document.getElementById('nombre');
    nombreInput.addEventListener('input', function() {
        validateNombre(this.value);
    });
    
    // Validación en tiempo real para los apellidos
    const apellidosInput = document.getElementById('apellidos');
    apellidosInput.addEventListener('input', function() {
        validateApellidos(this.value);
    });
    
    // Validación en tiempo real para el teléfono
    const telefonoInput = document.getElementById('telefono');
    telefonoInput.addEventListener('input', function() {
        validateTelefono(this.value);
    });
    
    // Validación en tiempo real para el email
    const emailInput = document.getElementById('email');
    emailInput.addEventListener('input', function() {
        validateEmailField(this.value);
    });
}

/**
 * Valida el campo nombre
 * @param {string} nombre - Nombre a validar
 * @returns {boolean} True si es válido
 */
function validateNombre(nombre) {
    const errorElement = document.getElementById('nombre-error');
    const input = document.getElementById('nombre');
    
    // Solo letras y máximo 15 caracteres
    const nombreRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/;
    
    if (!nombre.trim()) {
        showFieldError(errorElement, input, 'El nombre es obligatorio');
        return false;
    }
    
    if (nombre.length > 15) {
        showFieldError(errorElement, input, 'El nombre no puede tener más de 15 caracteres');
        return false;
    }
    
    if (!nombreRegex.test(nombre)) {
        showFieldError(errorElement, input, 'El nombre solo puede contener letras');
        return false;
    }
    
    showFieldSuccess(errorElement, input);
    return true;
}

/**
 * Valida el campo apellidos
 * @param {string} apellidos - Apellidos a validar
 * @returns {boolean} True si es válido
 */
function validateApellidos(apellidos) {
    const errorElement = document.getElementById('apellidos-error');
    const input = document.getElementById('apellidos');
    
    // Solo letras y máximo 40 caracteres
    const apellidosRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/;
    
    if (!apellidos.trim()) {
        showFieldError(errorElement, input, 'Los apellidos son obligatorios');
        return false;
    }
    
    if (apellidos.length > 40) {
        showFieldError(errorElement, input, 'Los apellidos no pueden tener más de 40 caracteres');
        return false;
    }
    
    if (!apellidosRegex.test(apellidos)) {
        showFieldError(errorElement, input, 'Los apellidos solo pueden contener letras');
        return false;
    }
    
    showFieldSuccess(errorElement, input);
    return true;
}

/**
 * Valida el campo teléfono
 * @param {string} telefono - Teléfono a validar
 * @returns {boolean} True si es válido
 */
function validateTelefono(telefono) {
    const errorElement = document.getElementById('telefono-error');
    const input = document.getElementById('telefono');
    
    // Solo números y máximo 9 dígitos
    const telefonoRegex = /^[0-9]*$/;
    
    if (!telefono.trim()) {
        showFieldError(errorElement, input, 'El teléfono es obligatorio');
        return false;
    }
    
    if (telefono.length > 9) {
        showFieldError(errorElement, input, 'El teléfono no puede tener más de 9 dígitos');
        return false;
    }
    
    if (!telefonoRegex.test(telefono)) {
        showFieldError(errorElement, input, 'El teléfono solo puede contener números');
        return false;
    }
    
    if (telefono.length < 9) {
        showFieldError(errorElement, input, 'El teléfono debe tener exactamente 9 dígitos');
        return false;
    }
    
    showFieldSuccess(errorElement, input);
    return true;
}

/**
 * Valida el campo email
 * @param {string} email - Email a validar
 * @returns {boolean} True si es válido
 */
function validateEmailField(email) {
    const errorElement = document.getElementById('email-error');
    const input = document.getElementById('email');
    
    if (!email.trim()) {
        showFieldError(errorElement, input, 'El correo electrónico es obligatorio');
        return false;
    }
    
    if (window.WebDesignPro && !window.WebDesignPro.validateEmail(email)) {
        showFieldError(errorElement, input, 'Por favor, introduce un correo electrónico válido');
        return false;
    }
    
    showFieldSuccess(errorElement, input);
    return true;
}

/**
 * Muestra error en un campo
 * @param {Element} errorElement - Elemento de error
 * @param {Element} input - Campo de entrada
 * @param {string} message - Mensaje de error
 */
function showFieldError(errorElement, input, message) {
    errorElement.textContent = message;
    errorElement.style.display = 'block';
    input.style.borderColor = '#e74c3c';
    input.classList.add('error');
}

/**
 * Muestra éxito en un campo
 * @param {Element} errorElement - Elemento de error
 * @param {Element} input - Campo de entrada
 */
function showFieldSuccess(errorElement, input) {
    errorElement.textContent = '';
    errorElement.style.display = 'none';
    input.style.borderColor = '#27ae60';
    input.classList.remove('error');
    input.classList.add('success');
}

/**
 * Configura el cálculo dinámico del presupuesto
 */
function setupBudgetCalculation() {
    const productoSelect = document.getElementById('producto');
    const plazoInput = document.getElementById('plazo');
    const extrasCheckboxes = document.querySelectorAll('input[name="extras"]');
    
    // Event listeners para recalcular el presupuesto
    productoSelect.addEventListener('change', calculateBudget);
    plazoInput.addEventListener('input', calculateBudget);
    
    extrasCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', calculateBudget);
    });
}

/**
 * Calcula el presupuesto total
 */
function calculateBudget() {
    // Obtener precio base del producto
    const productoSelect = document.getElementById('producto');
    const selectedOption = productoSelect.options[productoSelect.selectedIndex];
    budgetData.basePrice = parseInt(selectedOption.getAttribute('data-price')) || 0;
    
    // Calcular extras
    budgetData.extras = 0;
    const extrasCheckboxes = document.querySelectorAll('input[name="extras"]:checked');
    extrasCheckboxes.forEach(checkbox => {
        budgetData.extras += parseInt(checkbox.getAttribute('data-price')) || 0;
    });
    
    // Calcular descuento por plazo
    const plazo = parseInt(document.getElementById('plazo').value) || 0;
    let descuentoPorcentaje = 0;
    
    if (plazo > 90) {
        descuentoPorcentaje = 15;
    } else if (plazo > 60) {
        descuentoPorcentaje = 10;
    }
    
    const subtotal = budgetData.basePrice + budgetData.extras;
    budgetData.discount = Math.round((subtotal * descuentoPorcentaje) / 100);
    budgetData.total = subtotal - budgetData.discount;
    
    // Actualizar interfaz
    updateBudgetDisplay();
    
    console.log('Presupuesto calculado:', budgetData);
}

/**
 * Actualiza la visualización del presupuesto
 */
function updateBudgetDisplay() {
    document.getElementById('precio-base').textContent = `${budgetData.basePrice}€`;
    document.getElementById('precio-extras').textContent = `${budgetData.extras}€`;
    document.getElementById('descuento').textContent = budgetData.discount > 0 ? `-${budgetData.discount}€` : '0€';
    document.getElementById('presupuesto-total').innerHTML = `<strong>${budgetData.total}€</strong>`;
}

/**
 * Configura el envío del formulario
 */
function setupFormSubmission() {
    const form = document.getElementById('budget-form');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            submitBudgetForm();
        } else {
            if (window.WebDesignPro) {
                window.WebDesignPro.showToast('Por favor, corrige los errores del formulario', 'error');
            }
        }
    });
}

/**
 * Valida todo el formulario
 * @returns {boolean} True si el formulario es válido
 */
function validateForm() {
    const nombre = document.getElementById('nombre').value;
    const apellidos = document.getElementById('apellidos').value;
    const telefono = document.getElementById('telefono').value;
    const email = document.getElementById('email').value;
    const producto = document.getElementById('producto').value;
    const condiciones = document.getElementById('condiciones').checked;
    
    let isValid = true;
    
    // Validar campos de contacto
    if (!validateNombre(nombre)) isValid = false;
    if (!validateApellidos(apellidos)) isValid = false;
    if (!validateTelefono(telefono)) isValid = false;
    if (!validateEmailField(email)) isValid = false;
    
    // Validar producto seleccionado
    if (!producto) {
        const productoSelect = document.getElementById('producto');
        productoSelect.style.borderColor = '#e74c3c';
        isValid = false;
        
        if (window.WebDesignPro) {
            window.WebDesignPro.showToast('Por favor, selecciona un producto', 'error');
        }
    }
    
    // Validar condiciones aceptadas
    if (!condiciones) {
        const condicionesInput = document.getElementById('condiciones');
        condicionesInput.style.outline = '2px solid #e74c3c';
        isValid = false;
        
        if (window.WebDesignPro) {
            window.WebDesignPro.showToast('Debes aceptar las condiciones de privacidad', 'error');
        }
    }
    
    return isValid;
}

/**
 * Envía el formulario de presupuesto
 */
function submitBudgetForm() {
    // Simular envío del formulario
    if (window.WebDesignPro) {
        window.WebDesignPro.showToast('Enviando presupuesto...', 'info');
    }
    
    setTimeout(() => {
        // Recopilar datos del formulario
        const formData = {
            nombre: document.getElementById('nombre').value,
            apellidos: document.getElementById('apellidos').value,
            telefono: document.getElementById('telefono').value,
            email: document.getElementById('email').value,
            producto: document.getElementById('producto').options[document.getElementById('producto').selectedIndex].text,
            plazo: document.getElementById('plazo').value,
            extras: Array.from(document.querySelectorAll('input[name="extras"]:checked')).map(cb => cb.nextElementSibling.textContent),
            presupuesto: budgetData
        };
        
        console.log('Datos del formulario:', formData);
        
        // Mostrar confirmación
        showConfirmation(formData);
        
        if (window.WebDesignPro) {
            window.WebDesignPro.showToast('¡Presupuesto enviado correctamente!', 'success');
        }
    }, 2000);
}

/**
 * Muestra la confirmación del envío
 * @param {Object} formData - Datos del formulario
 */
function showConfirmation(formData) {
    const confirmationMessage = document.getElementById('confirmation-message');
    const confirmationDetails = document.getElementById('confirmation-details');
    
    const detailsHTML = `
        <div class="confirmation-details">
            <p><strong>Cliente:</strong> ${formData.nombre} ${formData.apellidos}</p>
            <p><strong>Email:</strong> ${formData.email}</p>
            <p><strong>Teléfono:</strong> ${formData.telefono}</p>
            <p><strong>Producto:</strong> ${formData.producto}</p>
            <p><strong>Plazo:</strong> ${formData.plazo} días</p>
            <p><strong>Extras:</strong> ${formData.extras.length > 0 ? formData.extras.join(', ') : 'Ninguno'}</p>
            <p class="total-price"><strong>Presupuesto Total: ${formData.presupuesto.total}€</strong></p>
        </div>
    `;
    
    confirmationDetails.innerHTML = detailsHTML;
    confirmationMessage.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

/**
 * Oculta la confirmación
 */
function hideConfirmation() {
    const confirmationMessage = document.getElementById('confirmation-message');
    confirmationMessage.style.display = 'none';
    document.body.style.overflow = 'auto';
    
    // Resetear formulario
    resetBudgetForm();
}

/**
 * Configura el reset del formulario
 */
function setupFormReset() {
    const resetBtn = document.getElementById('reset-btn');
    
    resetBtn.addEventListener('click', function() {
        if (confirm('¿Estás seguro de que quieres resetear el formulario?')) {
            resetBudgetForm();
        }
    });
}

/**
 * Resetea el formulario de presupuesto
 */
function resetBudgetForm() {
    const form = document.getElementById('budget-form');
    form.reset();
    
    // Limpiar errores visuales
    const inputs = form.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.style.borderColor = '';
        input.style.outline = '';
        input.classList.remove('error', 'success');
    });
    
    // Limpiar mensajes de error
    const errorMessages = form.querySelectorAll('.error-message');
    errorMessages.forEach(error => {
        error.textContent = '';
        error.style.display = 'none';
    });
    
    // Resetear presupuesto
    budgetData = {
        basePrice: 0,
        extras: 0,
        discount: 0,
        total: 0
    };
    
    updateBudgetDisplay();
    
    if (window.WebDesignPro) {
        window.WebDesignPro.showToast('Formulario reseteado', 'info');
    }
    
    console.log('Formulario reseteado');
}

// Hacer funciones disponibles globalmente
window.hideConfirmation = hideConfirmation;
window.calculateBudget = calculateBudget;
window.resetBudgetForm = resetBudgetForm;
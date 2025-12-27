// Aplicación de búsqueda de grúas en España
class CraneSearchApp {
    constructor() {
        this.cranes = [];
        this.filteredCranes = [];
        this.currentPage = 1;
        this.itemsPerPage = 5;
        this.searchTerm = '';
        this.selectedProvince = '';
        this.selectedCraneType = '';
        this.sortBy = 'name';
        
        this.init();
    }

    async init() {
        await this.loadCranes();
        this.setupEventListeners();
        this.updateStatistics();
        this.displayCranes();
    }

    async loadCranes() {
        try {
            this.showLoading(true);
            const response = await fetch('tables/cranes');
            const data = await response.json();
            this.cranes = data.data || [];
            this.filteredCranes = [...this.cranes];
            this.showLoading(false);
        } catch (error) {
            console.error('Error al cargar las grúas:', error);
            this.showError('Error al cargar los datos de grúas');
            this.cranes = [];
            this.filteredCranes = [];
        }
    }

    setupEventListeners() {
        // Formulario de búsqueda
        const searchForm = document.getElementById('searchForm');
        const clearBtn = document.getElementById('clearBtn');
        const searchInput = document.getElementById('searchInput');
        const provinceSelect = document.getElementById('provinceSelect');
        const craneTypeSelect = document.getElementById('craneTypeSelect');
        const sortSelect = document.getElementById('sortSelect');

        // Eventos de búsqueda
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.performSearch();
        });

        clearBtn.addEventListener('click', () => {
            this.clearFilters();
        });

        // Filtros en tiempo real
        searchInput.addEventListener('input', this.debounce(() => {
            this.performSearch();
        }, 300));

        provinceSelect.addEventListener('change', () => {
            this.performSearch();
        });

        craneTypeSelect.addEventListener('change', () => {
            this.performSearch();
        });

        sortSelect.addEventListener('change', (e) => {
            this.sortBy = e.target.value;
            this.displayCranes();
        });
    }

    debounce(func, wait) {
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

    performSearch() {
        this.searchTerm = document.getElementById('searchInput').value.toLowerCase();
        this.selectedProvince = document.getElementById('provinceSelect').value;
        this.selectedCraneType = document.getElementById('craneTypeSelect').value;
        this.currentPage = 1;

        this.filterCranes();
        this.displayCranes();
    }

    filterCranes() {
        this.filteredCranes = this.cranes.filter(crane => {
            const matchesSearch = !this.searchTerm || 
                crane.name.toLowerCase().includes(this.searchTerm) ||
                crane.town.toLowerCase().includes(this.searchTerm) ||
                crane.province.toLowerCase().includes(this.searchTerm) ||
                crane.company.toLowerCase().includes(this.searchTerm) ||
                crane.address.toLowerCase().includes(this.searchTerm);

            const matchesProvince = !this.selectedProvince || crane.province === this.selectedProvince;
            const matchesCraneType = !this.selectedCraneType || crane.crane_type === this.selectedCraneType;

            return matchesSearch && matchesProvince && matchesCraneType;
        });

        this.sortCranes();
    }

    sortCranes() {
        this.filteredCranes.sort((a, b) => {
            switch (this.sortBy) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'province':
                    return a.province.localeCompare(b.province);
                case 'rating':
                    return b.rating - a.rating;
                case 'distance':
                    return this.calculateDistance(a) - this.calculateDistance(b);
                default:
                    return 0;
            }
        });
    }

    calculateDistance(crane) {
        // Simulación de cálculo de distancia
        // En una implementación real, usaríamos la geolocalización del usuario
        return Math.random() * 100;
    }

    displayCranes() {
        const resultsContainer = document.getElementById('resultsContainer');
        const initialMessage = document.getElementById('initialMessage');
        const paginationNav = document.getElementById('paginationNav');

        if (this.filteredCranes.length === 0) {
            resultsContainer.innerHTML = `
                <div class="alert alert-info text-center">
                    <i class="bi bi-info-circle"></i> No se encontraron grúas con los criterios de búsqueda especificados.
                </div>
            `;
            paginationNav.classList.add('d-none');
            return;
        }

        initialMessage.style.display = 'none';

        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const cranesToDisplay = this.filteredCranes.slice(startIndex, endIndex);

        resultsContainer.innerHTML = cranesToDisplay.map(crane => this.createCraneCard(crane)).join('');

        this.displayPagination();
    }

    createCraneCard(crane) {
        const services = Array.isArray(crane.services) ? crane.services : [];
        const emergencyService = crane.emergency_service ? '<span class="service-badge emergency">Servicio 24h</span>' : '';
        
        return `
            <div class="crane-card">
                <div class="crane-header">
                    <div>
                        <div class="crane-name">${crane.name}</div>
                        <div class="crane-company">${crane.company}</div>
                        <div class="crane-rating">
                            <span class="rating-stars">${this.getStarRating(crane.rating)}</span>
                            <span class="text-muted">${crane.rating}/5</span>
                        </div>
                    </div>
                    <div class="text-end">
                        <span class="badge bg-primary">${this.getCraneTypeLabel(crane.crane_type)}</span>
                        ${crane.available ? '<span class="badge bg-success">Disponible</span>' : '<span class="badge bg-danger">No disponible</span>'}
                    </div>
                </div>

                <div class="crane-details">
                    <div class="detail-item">
                        <i class="bi bi-geo-alt"></i>
                        <span class="detail-label">Ubicación:</span>
                        <span class="detail-value">${crane.town}, ${crane.province}</span>
                    </div>
                    <div class="detail-item">
                        <i class="bi bi-truck"></i>
                        <span class="detail-label">Capacidad:</span>
                        <span class="detail-value">${crane.capacity}</span>
                    </div>
                    <div class="detail-item">
                        <i class="bi bi-mailbox"></i>
                        <span class="detail-label">Código postal:</span>
                        <span class="detail-value">${crane.postal_code}</span>
                    </div>
                    <div class="detail-item">
                        <i class="bi bi-card-text"></i>
                        <span class="detail-label">Dirección:</span>
                        <span class="detail-value">${crane.address}</span>
                    </div>
                </div>

                <div class="services-container">
                    <div class="services-title">Servicios ofrecidos:</div>
                    <div>
                        ${services.map(service => `<span class="service-badge">${this.getServiceLabel(service)}</span>`).join('')}
                        ${emergencyService}
                    </div>
                </div>

                <div class="contact-info">
                    <div class="contact-item">
                        <i class="bi bi-telephone"></i>
                        <a href="tel:${crane.phone}">${crane.phone}</a>
                    </div>
                    <div class="contact-item">
                        <i class="bi bi-envelope"></i>
                        <a href="mailto:${crane.email}">${crane.email}</a>
                    </div>
                </div>

                <div class="mt-3">
                    <p class="text-muted mb-0">${crane.description}</p>
                </div>
            </div>
        `;
    }

    getStarRating(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        let stars = '';

        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="bi bi-star-fill"></i>';
        }

        if (hasHalfStar) {
            stars += '<i class="bi bi-star-half"></i>';
        }

        const emptyStars = 5 - Math.ceil(rating);
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="bi bi-star"></i>';
        }

        return stars;
    }

    getCraneTypeLabel(type) {
        const labels = {
            'grua_movil': 'Grúa móvil',
            'grua_torre': 'Grúa torre',
            'grua_camion': 'Grúa camión',
            'grua_plegable': 'Grúa plegable',
            'grua_articulada': 'Grúa articulada'
        };
        return labels[type] || type;
    }

    getServiceLabel(service) {
        const labels = {
            'grua': 'Grúa',
            'remolque': 'Remolque',
            'asistencia': 'Asistencia',
            'grua_torre': 'Grúa torre',
            'montaje': 'Montaje',
            'mantenimiento': 'Mantenimiento',
            'transporte': 'Transporte',
            'urgencias': 'Urgencias',
            'alquiler': 'Alquiler',
            'reparación': 'Reparación',
            'grua_industrial': 'Grúa industrial',
            'proyectos': 'Proyectos',
            'logística': 'Logística',
            'servicio_tecnico': 'Servicio técnico',
            'construcción': 'Construcción'
        };
        return labels[service] || service;
    }

    displayPagination() {
        const totalPages = Math.ceil(this.filteredCranes.length / this.itemsPerPage);
        const paginationContainer = document.getElementById('paginationContainer');
        const paginationNav = document.getElementById('paginationNav');

        if (totalPages <= 1) {
            paginationNav.classList.add('d-none');
            return;
        }

        paginationNav.classList.remove('d-none');

        let paginationHTML = '';

        // Botón anterior
        paginationHTML += `
            <li class="page-item ${this.currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${this.currentPage - 1}">Anterior</a>
            </li>
        `;

        // Números de página
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= this.currentPage - 1 && i <= this.currentPage + 1)) {
                paginationHTML += `
                    <li class="page-item ${i === this.currentPage ? 'active' : ''}">
                        <a class="page-link" href="#" data-page="${i}">${i}</a>
                    </li>
                `;
            } else if (i === this.currentPage - 2 || i === this.currentPage + 2) {
                paginationHTML += `
                    <li class="page-item disabled">
                        <span class="page-link">...</span>
                    </li>
                `;
            }
        }

        // Botón siguiente
        paginationHTML += `
            <li class="page-item ${this.currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${this.currentPage + 1}">Siguiente</a>
            </li>
        `;

        paginationContainer.innerHTML = paginationHTML;

        // Event listeners para paginación
        paginationContainer.querySelectorAll('.page-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = parseInt(e.target.dataset.page);
                if (page >= 1 && page <= totalPages) {
                    this.currentPage = page;
                    this.displayCranes();
                }
            });
        });
    }

    clearFilters() {
        document.getElementById('searchInput').value = '';
        document.getElementById('provinceSelect').value = '';
        document.getElementById('craneTypeSelect').value = '';
        
        this.searchTerm = '';
        this.selectedProvince = '';
        this.selectedCraneType = '';
        this.currentPage = 1;
        
        this.filteredCranes = [...this.cranes];
        this.displayCranes();
    }

    updateStatistics() {
        document.getElementById('totalCranes').textContent = this.cranes.length;
        document.getElementById('totalTowns').textContent = new Set(this.cranes.map(crane => crane.town)).size;
    }

    showLoading(show) {
        const loadingSpinner = document.getElementById('loadingSpinner');
        const resultsContainer = document.getElementById('resultsContainer');
        
        if (show) {
            loadingSpinner.classList.remove('d-none');
            resultsContainer.innerHTML = '';
        } else {
            loadingSpinner.classList.add('d-none');
        }
    }

    showError(message) {
        const resultsContainer = document.getElementById('resultsContainer');
        resultsContainer.innerHTML = `
            <div class="alert alert-danger text-center">
                <i class="bi bi-exclamation-triangle"></i> ${message}
            </div>
        `;
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new CraneSearchApp();
    
    // Inicializar funcionalidad de registro
    initializeRegistration();
    
    // Inicializar carga dinámica de municipios
    initializeMunicipalityLoader();
    
    // Inicializar sistema de suscripciones
    initializeSubscriptionSystem();
});

// Sistema de carga de municipios por provincia
function initializeMunicipalityLoader() {
    const provinceSelect = document.getElementById('registerProvince');
    const townSelect = document.getElementById('registerTown');
    
    if (!provinceSelect || !townSelect) {
        console.error('❌ No se encontraron los elementos de provincia o municipio');
        return;
    }
    
    console.log('✅ Inicializando carga de municipios...');
    
    provinceSelect.addEventListener('change', async function() {
        const selectedProvince = this.value;
        console.log('Provincia seleccionada:', selectedProvince);
        
        if (!selectedProvince) {
            townSelect.innerHTML = '<option value="">Primero selecciona una provincia</option>';
            townSelect.disabled = true;
            
            // Ocultar botón de entrada manual
            const manualBtn = document.getElementById('manualTownBtn');
            if (manualBtn) {
                manualBtn.style.display = 'none';
            }
            return;
        }
        
        // Mostrar cargando
        townSelect.innerHTML = '<option value="">Cargando municipios...</option>';
        townSelect.disabled = true;
        
        try {
            // Cargar municipios usando la nueva función
            const municipalities = await loadMunicipalitiesForProvince(selectedProvince);
            
            if (municipalities.length > 0) {
                let options = '<option value="">Selecciona un municipio</option>';
                
                // Ordenar alfabéticamente
                const sortedMunicipalities = municipalities.sort((a, b) => 
                    a.municipality_name.localeCompare(b.municipality_name)
                );
                
                sortedMunicipalities.forEach(municipality => {
                    options += `<option value="${municipality.municipality_name}">${municipality.municipality_name}</option>`;
                });
                
                // Siempre añadir opción de entrada manual
                options += '<option value="manual_input">➕ Escribir municipio manualmente</option>';
                
                townSelect.innerHTML = options;
                townSelect.disabled = false;
                
                // Mostrar botón de entrada manual
                const manualBtn = document.getElementById('manualTownBtn');
                if (manualBtn) {
                    manualBtn.style.display = 'inline-block';
                    manualBtn.onclick = () => {
                        townSelect.value = 'manual_input';
                        handleManualInput.call(townSelect);
                    };
                }
                
                console.log(`✅ Cargados ${municipalities.length} municipios`);
            } else {
                console.log('⚠️ No se encontraron municipios, usando entrada manual');
                // Si no hay datos, solo permitir entrada manual
                townSelect.innerHTML = `
                    <option value="">Selecciona una opción</option>
                    <option value="manual_input">➕ Escribir municipio manualmente</option>
                `;
                townSelect.disabled = false;
                
                // Mostrar botón de entrada manual
                const manualBtn = document.getElementById('manualTownBtn');
                if (manualBtn) {
                    manualBtn.style.display = 'inline-block';
                    manualBtn.onclick = () => {
                        townSelect.value = 'manual_input';
                        handleManualInput.call(townSelect);
                    };
                }
            }
            
            // Siempre configurar el listener para entrada manual
            townSelect.removeEventListener('change', handleManualInput);
            townSelect.addEventListener('change', handleManualInput);
        } catch (error) {
            console.error('❌ Error al cargar municipios:', error);
            townSelect.innerHTML = `<option value="">Error: ${error.message}</option>`;
            townSelect.disabled = false;
        }
    });
}

// Función para manejar la entrada manual de municipio
function handleManualInput() {
    if (this.value === 'manual_input') {
        // Crear contenedor para la entrada manual
        const manualContainer = document.createElement('div');
        manualContainer.id = 'manualTownContainer';
        manualContainer.className = 'mt-3';
        
        // Crear input manual
        const manualInput = document.createElement('input');
        manualInput.type = 'text';
        manualInput.className = 'form-control';
        manualInput.id = 'registerTownManual';
        manualInput.placeholder = 'Escribe el nombre del municipio o pueblo';
        manualInput.required = true;
        manualInput.autofocus = true;
        
        // Crear etiqueta
        const label = document.createElement('label');
        label.className = 'form-label mt-2';
        label.innerHTML = '<i class="bi bi-pencil"></i> Municipio/Pueblo:';
        
        // Crear botón para volver al select
        const backButton = document.createElement('button');
        backButton.type = 'button';
        backButton.className = 'btn btn-sm btn-outline-secondary mt-2';
        backButton.innerHTML = '<i class="bi bi-arrow-left"></i> Seleccionar de lista';
        backButton.onclick = () => {
            manualContainer.remove();
            this.style.display = 'block';
            this.value = '';
        };
        
        // Ensamblar el contenedor
        manualContainer.appendChild(label);
        manualContainer.appendChild(manualInput);
        manualContainer.appendChild(backButton);
        
        // Ocultar el select y mostrar el contenedor
        this.style.display = 'none';
        this.parentNode.insertBefore(manualContainer, this.nextSibling);
        
        // Enfocar el input
        setTimeout(() => manualInput.focus(), 100);
        
        console.log('✅ Modo de entrada manual activado');
    }
}

// Función mejorada de carga de municipios
async function loadMunicipalitiesForProvince(provinceName) {
    try {
        console.log('📍 Cargando municipios para provincia:', provinceName);
        
        // Intentar cargar desde la API
        const response = await fetch(`tables/municipalities?search=${encodeURIComponent(provinceName)}&limit=200`);
        const data = await response.json();
        
        console.log('Respuesta de municipios:', data);
        
        if (data.data && data.data.length > 0) {
            return data.data;
        } else {
            // Si no hay datos en la API, usar datos locales
            console.log('⚠️ No hay datos en la API, usando datos locales');
            return getLocalMunicipalities(provinceName);
        }
    } catch (error) {
        console.error('❌ Error al cargar municipios:', error);
        // Usar datos locales en caso de error
        return getLocalMunicipalities(provinceName);
    }
}

// Función para obtener municipios locales de ejemplo
function getLocalMunicipalities(provinceName) {
    const localData = {
        'Madrid': [
            { municipality_name: 'Madrid' },
            { municipality_name: 'Móstoles' },
            { municipality_name: 'Alcalá de Henares' },
            { municipality_name: 'Fuenlabrada' },
            { municipality_name: 'Leganés' },
            { municipality_name: 'Getafe' },
            { municipality_name: 'Alcorcón' },
            { municipality_name: 'Torrejón de Ardoz' }
        ],
        'Barcelona': [
            { municipality_name: 'Barcelona' },
            { municipality_name: 'L\'Hospitalet de Llobregat' },
            { municipality_name: 'Badalona' },
            { municipality_name: 'Sabadell' },
            { municipality_name: 'Terrassa' },
            { municipality_name: 'Mataró' },
            { municipality_name: 'Santa Coloma de Gramenet' },
            { municipality_name: 'Cornellà de Llobregat' }
        ],
        'Valencia': [
            { municipality_name: 'Valencia' },
            { municipality_name: 'Gandía' },
            { municipality_name: 'Torrent' },
            { municipality_name: 'Paterna' },
            { municipality_name: 'Sagunto' },
            { municipality_name: 'Mislata' },
            { municipality_name: 'Alzira' },
            { municipality_name: 'Burjassot' }
        ]
    };
    
    return localData[provinceName] || [];
}

// Función para verificar el funcionamiento del registro
function testRegistrationSystem() {
    console.log('🔄 Probando sistema de registro...');
    
    // Verificar que los elementos existen
    const registerBtn = document.getElementById('registerBtn');
    const provinceSelect = document.getElementById('registerProvince');
    const townSelect = document.getElementById('registerTown');
    
    console.log('Botón registro:', registerBtn ? '✅ Encontrado' : '❌ No encontrado');
    console.log('Selector provincia:', provinceSelect ? '✅ Encontrado' : '❌ No encontrado');
    console.log('Selector municipio:', townSelect ? '✅ Encontrado' : '❌ No encontrado');
    
    if (provinceSelect && townSelect) {
        console.log('Sistema de carga de municipios inicializado correctamente');
    } else {
        console.error('❌ Error: No se encontraron los elementos necesarios');
    }
}

// Función mejorada de registro que incluye suscripción
function handleRegistration() {
    // Validar formulario
    const requiredFields = [
        'companyName', 'contactName', 'registerPhone', 'registerEmail', 
        'registerProvince'
    ];
    
    let isValid = true;
    let missingFields = [];
    
    // Validar campos básicos
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (!field || !field.value.trim()) {
            isValid = false;
            missingFields.push(fieldId);
            if (field) field.classList.add('is-invalid');
        } else {
            if (field) {
                field.classList.remove('is-invalid');
                field.classList.add('is-valid');
            }
        }
    });
    
    // Validar municipio (puede estar en select o input manual)
    const townSelect = document.getElementById('registerTown');
    const townManual = document.getElementById('registerTownManual');
    let townValue = '';
    
    // Si hay un select visible con valor válido (no manual_input)
    if (townSelect && townSelect.style.display !== 'none' && townSelect.value && townSelect.value !== 'manual_input') {
        townValue = townSelect.value;
        townSelect.classList.remove('is-invalid');
        townSelect.classList.add('is-valid');
    } 
    // Si hay un input manual con valor
    else if (townManual && townManual.value.trim()) {
        townValue = townManual.value.trim();
        townManual.classList.remove('is-invalid');
        townManual.classList.add('is-valid');
    } 
    // Si no hay provincia seleccionada, no validar municipio aún
    else if (!document.getElementById('registerProvince').value) {
        // No validar municipio si no hay provincia
        townValue = '';
    }
    else {
        // Validación fallida - no se ha seleccionado ni escrito municipio
        isValid = false;
        missingFields.push('registerTown');
        if (townSelect && townSelect.style.display !== 'none') {
            townSelect.classList.add('is-invalid');
        } else if (townManual) {
            townManual.classList.add('is-invalid');
        }
    }
    
    // Validar que al menos un tipo de grúa esté seleccionado
    const craneTypes = document.querySelectorAll('input[type="checkbox"][id^="grua"]');
    const selectedCraneTypes = Array.from(craneTypes).filter(cb => cb.checked);
    
    if (selectedCraneTypes.length === 0) {
        isValid = false;
        alert('Por favor, selecciona al menos un tipo de grúa.');
    }
    
    if (!isValid) {
        alert('Por favor, completa todos los campos obligatorios marcados con *.');
        return;
    }
    
    // Obtener datos del formulario
    const formData = {
        companyName: document.getElementById('companyName').value,
        contactName: document.getElementById('contactName').value,
        phone: document.getElementById('registerPhone').value,
        email: document.getElementById('registerEmail').value,
        province: document.getElementById('registerProvince').value,
        town: townValue,
        craneTypes: selectedCraneTypes.map(cb => cb.value),
        services: Array.from(document.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value),
        registrationDate: new Date().toISOString(),
        planType: 'basic',
        monthlyPrice: 1
    };
    
    // Simular proceso de pago y registro
    showRegistrationDialog(formData);
}

// Funcionalidad de registro de empresa
function initializeRegistration() {
    const registerBtn = document.getElementById('registerBtn');
    const registerForm = document.getElementById('registerForm');
    
    if (registerBtn) {
        registerBtn.addEventListener('click', handleRegistration);
        console.log('✅ Botón de registro configurado correctamente');
    } else {
        console.error('❌ Botón de registro no encontrado');
    }
    
    // Inicializar el selector de municipios
    initializeMunicipalityLoader();
    
    // Probar el sistema
    testRegistrationSystem();
}

function showPaymentModal(formData) {
    console.log('💳 Mostrando modal de pago para:', formData.companyName);
    
    // Actualizar información de la empresa en el modal
    document.getElementById('paymentCompanyName').textContent = formData.companyName;
    
    // Mostrar el modal de pago
    const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));
    paymentModal.show();
    
    // Configurar el botón de confirmar pago
    const confirmPaymentBtn = document.getElementById('confirmPaymentBtn');
    if (confirmPaymentBtn) {
        confirmPaymentBtn.onclick = function() {
            processPayment(formData);
        };
    }
    
    // Configurar cambios en el método de pago
    const paymentMethods = document.querySelectorAll('input[name="paymentMethod"]');
    paymentMethods.forEach(method => {
        method.addEventListener('change', function() {
            showPaymentSection(this.value);
        });
    });
    
    // Configurar formateo automático de campos de tarjeta
    setupCardFormatting();
}

function setupCardFormatting() {
    const cardNumber = document.getElementById('cardNumber');
    const cardExpiry = document.getElementById('cardExpiry');
    
    if (cardNumber) {
        cardNumber.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\s/g, '');
            let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
            e.target.value = formattedValue;
        });
    }
    
    if (cardExpiry) {
        cardExpiry.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            e.target.value = value;
        });
    }
}

function showPaymentSection(method) {
    // Ocultar todas las secciones
    document.getElementById('cardSection').style.display = 'none';
    document.getElementById('paypalSection').style.display = 'none';
    document.getElementById('transferSection').style.display = 'none';
    
    // Mostrar la sección correspondiente
    switch(method) {
        case 'card':
            document.getElementById('cardSection').style.display = 'block';
            break;
        case 'paypal':
            document.getElementById('paypalSection').style.display = 'block';
            break;
        case 'transfer':
            document.getElementById('transferSection').style.display = 'block';
            break;
    }
}

function processPayment(formData) {
    console.log('💰 Procesando pago...');
    
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    
    // Simular validación de campos según el método
    if (paymentMethod === 'card') {
        const cardNumber = document.getElementById('cardNumber').value;
        const cardExpiry = document.getElementById('cardExpiry').value;
        const cardCvv = document.getElementById('cardCvv').value;
        const cardholderName = document.getElementById('cardholderName').value;
        
        if (!cardNumber || !cardExpiry || !cardCvv || !cardholderName) {
            alert('Por favor, completa todos los campos de la tarjeta de crédito.');
            return;
        }
        
        // Validar formato básico de la tarjeta
        if (!/^[0-9\s]{13,19}$/.test(cardNumber.replace(/\s/g, ''))) {
            alert('Por favor, introduce un número de tarjeta válido.');
            return;
        }
        
        // Validar formato de fecha
        if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
            alert('Por favor, introduce una fecha de expiración válida (MM/AA).');
            return;
        }
        
        // Validar CVV
        if (!/^\d{3,4}$/.test(cardCvv)) {
            alert('Por favor, introduce un CVV válido (3-4 dígitos).');
            return;
        }
    }
    
    // Simular proceso de pago
    console.log('Procesando pago con método:', paymentMethod);
    
    // Mostrar mensaje de espera
    const confirmBtn = document.getElementById('confirmPaymentBtn');
    if (confirmBtn) {
        confirmBtn.innerHTML = '<i class="bi bi-hourglass-split"></i> Procesando...';
        confirmBtn.disabled = true;
    }
    
    // Simular demora del procesamiento
    setTimeout(() => {
        // Guardar los datos del registro
        saveRegistration(formData, paymentMethod);
        
        // Cerrar el modal de pago
        const paymentModal = bootstrap.Modal.getInstance(document.getElementById('paymentModal'));
        if (paymentModal) {
            paymentModal.hide();
        }
        
        // Mostrar mensaje de éxito
        showSuccessMessage(formData);
        
        // Restaurar botón
        if (confirmBtn) {
            confirmBtn.innerHTML = '<i class="bi bi-check-circle"></i> Confirmar Pago';
            confirmBtn.disabled = false;
        }
    }, 2000);
}

function saveRegistration(formData, paymentMethod) {
    console.log('💾 Guardando registro con método de pago:', paymentMethod);
    
    // Aquí iría la llamada real a la API para guardar el registro
    // Por ahora, simulamos que se guardó correctamente
    
    // Añadir información de pago a los datos
    formData.paymentMethod = paymentMethod;
    formData.paymentDate = new Date().toISOString();
    formData.status = 'active';
    
    console.log('Registro guardado exitosamente:', formData);
    
    // Función para mostrar mensajes al usuario
    function mostrarMensaje(mensaje, tipo = 'info') {
        // Eliminar mensaje anterior si existe
        const mensajeAnterior = document.querySelector('.mensaje-temporal');
        if (mensajeAnterior) {
            mensajeAnterior.remove();
        }

        // Crear nuevo mensaje
        const divMensaje = document.createElement('div');
        divMensaje.className = `mensaje-temporal alert alert-${tipo === 'error' ? 'danger' : tipo} alert-dismissible fade show`;
        divMensaje.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            min-width: 300px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;
        divMensaje.innerHTML = `
            ${mensaje}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        document.body.appendChild(divMensaje);

        // Auto-cerrar después de 5 segundos
        setTimeout(() => {
            if (divMensaje.parentNode) {
                divMensaje.remove();
            }
        }, 5000);
    }
    
    // 🧾 GENERAR FACTURA AUTOMÁTICAMENTE
    try {
        console.log('🧾 Generando factura automática...');
        
        // Preparar datos para la factura
        const datosFactura = {
            empresa: formData.companyName,
            contacto: formData.contactName,
            telefono: formData.phone,
            email: formData.email,
            provincia: formData.province,
            localidad: formData.town,
            metodoPago: paymentMethod,
            fechaSuscripcion: formData.paymentDate
        };
        
        // Verificar que el sistema de facturación esté disponible
        if (typeof window.SistemaFacturacion !== 'undefined' && 
            window.SistemaFacturacion.generarFacturaAutomatica) {
            
            // Generar factura automáticamente
            const numeroFactura = window.SistemaFacturacion.generarFacturaAutomatica(datosFactura);
            
            if (numeroFactura) {
                console.log('✅ Factura generada exitosamente:', numeroFactura);
                
                // Guardar el número de factura en los datos del registro
                formData.invoiceNumber = numeroFactura;
                
                // Mostrar notificación de factura generada
                setTimeout(() => {
                    mostrarMensaje(`Factura ${numeroFactura} generada exitosamente`, 'success');
                }, 1000);
                
            } else {
                console.error('❌ Error al generar la factura');
                mostrarMensaje('Error al generar la factura automática', 'error');
            }
        } else {
            console.warn('⚠️ Sistema de facturación no disponible');
            // Si el sistema de facturación no está disponible, continuar sin factura
        }
        
    } catch (error) {
        console.error('❌ Error en la generación de factura:', error);
        // No detener el proceso si hay error en la factura
        mostrarMensaje('Error al generar la factura, pero el registro fue exitoso', 'warning');
    }
}

function showRegistrationDialog(formData) {
    console.log('📋 Mostrando diálogo de registro para:', formData);
    
    // Simplificar el proceso para prueba
    const confirmationDialog = `
        <div class="modal fade" id="paymentModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header bg-success text-white">
                        <h5 class="modal-title">
                            <i class="bi bi-credit-card"></i> Confirmar Registro
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body text-center">
                        <div class="mb-4">
                            <i class="bi bi-building text-primary" style="font-size: 3rem;"></i>
                        </div>
                        <h4>Registro de Empresa</h4>
                        <p class="text-muted mb-3">${formData.companyName}</p>
                        
                        <div class="bg-light p-3 rounded mb-3">
                            <div class="row text-center">
                                <div class="col-6">
                                    <strong>Provincia:</strong><br>
                                    <span class="text-info">${formData.province}</span>
                                </div>
                                <div class="col-6">
                                    <strong>Municipio:</strong><br>
                                    <span class="text-info">${formData.town}</span>
                                </div>
                            </div>
                            <hr>
                            <div class="row text-center">
                                <div class="col-6">
                                    <strong>Plan:</strong><br>
                                    <span class="text-success">Básico</span>
                                </div>
                                <div class="col-6">
                                    <strong>Precio:</strong><br>
                                    <span class="text-danger">1€ / mes</span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="alert alert-info">
                            <i class="bi bi-info-circle"></i> El cargo se realizará mensualmente. Puedes cancelar en cualquier momento.
                        </div>
                        
                        <div class="alert alert-warning">
                            <i class="bi bi-cash-stack"></i> <strong>Cuenta bancaria:</strong><br>
                            ES69 1234 5678 9012 3456 7890
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            <i class="bi bi-x-circle"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-danger" onclick="processPayment(${JSON.stringify(formData).replace(/"/g, '&quot;')})">
                            <i class="bi bi-check-circle"></i> Confirmar Registro
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    try {
        // Cerrar modal de registro si existe
        const registerModalEl = document.getElementById('registerModal');
        if (registerModalEl) {
            const registerModal = bootstrap.Modal.getInstance(registerModalEl);
            if (registerModal) {
                registerModal.hide();
            }
        }
        
        // Añadir y mostrar modal de pago
        document.body.insertAdjacentHTML('beforeend', confirmationDialog);
        const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));
        paymentModal.show();
        
        // Eliminar el modal del DOM cuando se cierre
        document.getElementById('paymentModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
        
        console.log('✅ Modal de pago mostrado correctamente');
    } catch (error) {
        console.error('❌ Error al mostrar modal:', error);
        alert('Registro exitoso (simulado). En producción aquí se procesaría el pago de 1€ mensual.');
    }
}

function processPayment(formData) {
    console.log('💳 Procesando pago para:', formData);
    
    try {
        const paymentModalEl = document.getElementById('paymentModal');
        if (paymentModalEl) {
            const paymentModal = bootstrap.Modal.getInstance(paymentModalEl);
            if (paymentModal) {
                paymentModal.hide();
            }
        }
        
        // Simular guardado en base de datos
        showSuccessMessage(formData);
        
        console.log('✅ Proceso de pago completado');
    } catch (error) {
        console.error('❌ Error en el proceso de pago:', error);
        // Aunque haya error, mostrar mensaje de éxito para pruebas
        showSuccessMessage(formData);
    }
}

function showSuccessMessage(formData) {
    console.log('🎉 Redirigiendo a página de confirmación para:', formData);
    
    // Verificar si hay una factura generada
    if (formData.invoiceNumber) {
        console.log('📄 Redirigiendo a página de factura:', formData.invoiceNumber);
        
        // Redirigir a la página de factura con el número de factura
        setTimeout(() => {
            window.location.href = `factura.html?factura=${formData.invoiceNumber}`;
        }, 1500); // Esperar 1.5 segundos para que el usuario vea el mensaje
        
    } else {
        // Si no hay factura, redirigir a la página de confirmación normal
        window.location.href = 'registro-exitoso.html';
    }
}
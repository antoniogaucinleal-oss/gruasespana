# 🏗️ Grúas España - Sistema de Directorio y Facturación

Sistema completo de directorio web para empresas de grúas en España con registro de empresas, búsqueda avanzada y facturación automática.

## 🎯 Objetivo del Proyecto
Crear una plataforma web donde los usuarios puedan buscar servicios de grúas por ubicación y donde las empresas puedan registrarse para aparecer en el directorio con un sistema de suscripción mensual.

## ✨ Características Principales

### 🔍 Búsqueda de Grúas
- **Búsqueda inteligente**: Por pueblo, provincia o palabras clave
- **Filtros avanzados**: Por provincia, tipo de grúa, servicios
- **Resultados dinámicos**: Carga asíncrona con animaciones
- **Diseño responsive**: Funciona en móviles, tablets y desktop

### 📝 Registro de Empresas
- **Formulario completo**: Datos de empresa, contacto, ubicación
- **Selección dinámica**: Carga de municipios por provincia
- **Entrada manual**: Opción para escribir municipios no listados
- **Validación en tiempo real**: Campos obligatorios y formato
- **Suscripción**: Plan básico a 1€/mes sin permanencia mínima

### 💳 Sistema de Pago
- **Métodos disponibles**: Tarjeta de crédito, PayPal, Transferencia bancaria
- **Proceso seguro**: Validación de datos y confirmación
- **Precio transparente**: 1€/mes + IVA (1,21€ total)

### 🧾 Facturación Automática
- **Generación automática**: Al completar la suscripción
- **Diseño profesional**: Factura con todos los datos legales
- **Descarga PDF**: Conversión a PDF con un clic
- **Envío por email**: Simulación de envío al cliente
- **Gestión de facturas**: Almacenamiento local y búsqueda

## 🛠️ Tecnologías Utilizadas

### Frontend
- **HTML5**: Estructura semántica y accesible
- **CSS3**: Estilos modernos con animaciones y responsividad
- **JavaScript ES6+**: Lógica de aplicación y funcionalidad
- **Bootstrap 5**: Framework CSS para diseño responsive
- **Bootstrap Icons**: Iconografía moderna

### Librerías Externas
- **jsPDF**: Generación de PDFs desde HTML
- **html2canvas**: Captura de elementos HTML para PDF
- **Sweet Alert**: Notificaciones y alertas (simulado)

### APIs y Servicios
- **RESTful Table API**: Almacenamiento de datos de municipios
- **LocalStorage**: Almacenamiento de facturas y datos de sesión

## 📁 Estructura del Proyecto

```
gruas-espana/
├── index.html              # Página principal con búsqueda y registro
├── factura.html            # Página de visualización de facturas
├── registro-exitoso.html   # Página de confirmación de registro
├── css/
│   ├── style.css          # Estilos principales
│   └── responsive.css     # Estilos responsive
├── js/
│   ├── app.js             # Lógica principal de la aplicación
│   └── factura.js         # Sistema de facturación
└── README.md              # Este archivo
```

## 🚀 Funcionamiento del Sistema

### 1. Búsqueda de Grúas
1. El usuario ingresa su búsqueda en el campo de texto
2. Puede filtrar por provincia usando el selector
3. Al hacer clic en "Buscar", se muestran los resultados
4. Los resultados incluyen información de contacto de las empresas

### 2. Registro de Empresa
1. El usuario hace clic en "Registra tu empresa"
2. Completa el formulario con datos de empresa y contacto
3. Selecciona provincia (los municipios se cargan dinámicamente)
4. Puede escribir el municipio manualmente si no está en la lista
5. Selecciona tipos de grúa y servicios
6. Procede al pago de 1€/mes

### 3. Proceso de Pago
1. Selecciona método de pago (tarjeta, PayPal o transferencia)
2. Si es tarjeta, completa los datos de la tarjeta
3. Confirma el pago
4. Se procesa la suscripción

### 4. Facturación Automática
1. Al completar el pago, se genera automáticamente una factura
2. La factura incluye todos los datos legales y el desglose de IVA
3. El usuario puede descargarla en PDF
4. Se simula el envío por email
5. La factura se guarda en el sistema

## 🔧 APIs y Endpoints

### API de Municipios
```
GET /tables/municipalities?province={provincia}
```
Devuelve lista de municipios para una provincia dada.

### API de Registros (simulada)
```
POST /tables/registrations
```
Guarda un nuevo registro de empresa.

## 💰 Información de Facturación

### Precios
- **Suscripción mensual**: 1,00 €
- **IVA (21%)**: 0,21 €
- **Total**: 1,21 €

### Condiciones
- Sin permanencia mínima
- Renovación automática mensual
- Cancelación en cualquier momento
- Métodos de pago: Tarjeta, PayPal, Transferencia

### Datos de la Factura
- Número de factura único (formato: FYYYYMMDD-XXX)
- Datos completos del emisor y cliente
- Desglose de base imponible e IVA
- Información de pago y próxima fecha de cargo

## 🧪 Testing y Validación

### Funcionalidades Testeadas
- ✅ Búsqueda por provincia y pueblo
- ✅ Carga dinámica de municipios
- ✅ Entrada manual de municipios
- ✅ Validación de formularios
- ✅ Proceso de pago completo
- ✅ Generación de facturas
- ✅ Descarga de PDF
- ✅ Redirección después de registro

### Casos Edge Manejados
- Municipios no encontrados en la base de datos
- Provincias sin municipios cargados
- Validación de campos obligatorios
- Errores en el proceso de pago
- Fallos en la generación de facturas

## 📱 Responsive Design

### Breakpoints
- **Móviles**: < 576px
- **Tablets**: 576px - 768px
- **Desktop**: > 768px

### Características Responsive
- Menús adaptativos
- Formularios en columnas según tamaño
- Tablas scrollables en móviles
- Botones adaptables

## 🔒 Seguridad

### Medidas Implementadas
- Validación de entrada de datos
- Sanitización de inputs
- Protección contra inyección de código
- Manejo seguro de errores

### Notas de Seguridad
- En producción, implementar HTTPS
- Validación adicional en el servidor
- Protección contra CSRF
- Implementar autenticación para acceso a facturas

## 📊 Estadísticas y Métricas

### Datos del Sistema
- Más de 8.000 pueblos cubiertos
- Facturación mensual automática
- Generación de PDF en tiempo real
- Sistema de notificaciones integrado

## 🚀 Instalación y Uso

### Requisitos
- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Conexión a internet para cargar recursos externos

### Instalación
1. Clonar o descargar el proyecto
2. Abrir `index.html` en un navegador web
3. El sistema está listo para usar

### Uso
1. **Para buscar grúas**: Usar el formulario de búsqueda en la página principal
2. **Para registrar empresa**: Hacer clic en "Registra tu empresa" y seguir el proceso
3. **Para ver factura**: Después del registro, se redirige automáticamente
4. **Para descargar factura**: Usar el botón "Descargar PDF" en la página de factura

## 🔄 Flujo Completo del Usuario

```
Usuario → Búsqueda → Resultados → Decisión de Registro
   ↓
Formulario de Registro → Validación → Pago → Factura
   ↓
Confirmación → Redirección → Factura → Descarga PDF
```

## 📋 Mejoras Futuras Recomendadas

### Funcionalidades
- [ ] Sistema de autenticación para empresas
- [ ] Panel de administración para gestionar registros
- [ ] Sistema de reseñas y valoraciones
- [ ] Chat en tiempo real entre clientes y empresas
- [ ] Notificaciones por email reales
- [ ] Integración con pasarela de pago real

### Técnicas
- [ ] Implementar backend con Node.js/Python
- [ ] Base de datos real (MySQL/PostgreSQL)
- [ ] Sistema de caché para mejorar rendimiento
- [ ] API REST completa
- [ ] Tests automatizados
- [ ] Despliegue continuo

### UI/UX
- [ ] Tema oscuro/claro
- [ ] Animaciones más suaves
- [ ] Loading states mejorados
- [ ] Accesibilidad WCAG 2.1
- [ ] Multiidioma

## 📞 Soporte

### Contacto
- Email: info@gruas-espana.com
- Teléfono: 91 123 4567

### Documentación Adicional
- Ver comentarios en el código para detalles de implementación
- El código está documentado con JSDoc
- Hay logs en consola para debugging

## 📄 Licencia

Este proyecto es de código abierto para fines educativos.

---

**Última actualización**: Diciembre 2025
**Versión**: 2.0 - Sistema completo con facturación automática
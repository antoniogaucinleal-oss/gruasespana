// Sistema de Facturación Automática - Grúas España

// Datos de configuración de facturación
const CONFIG_FACTURACION = {
    EMPRESA: {
        nombre: "Grúas España S.L.",
        cif: "B12345678",
        direccion: "C/ Mayor 123, 28001 Madrid",
        telefono: "91 123 4567",
        email: "info@gruas-espana.com"
    },
    IVA: 0.21, // 21%
    PRECIO_BASE: 1.00, // 1€
    CONCEPTO: "Suscripción Plan Básico",
    DESCRIPCION: "Alta en el directorio de grúas con visibilidad básica"
};

// Clase para gestionar la facturación
class SistemaFacturacion {
    constructor() {
        this.facturaActual = null;
        this.numeroFactura = this.generarNumeroFactura();
    }

    // Generar número de factura único
    generarNumeroFactura() {
        const fecha = new Date();
        const año = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');
        const dia = String(fecha.getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        
        return `F${año}${mes}${dia}-${random}`;
    }

    // Calcular totales de la factura
    calcularTotales() {
        const base = CONFIG_FACTURACION.PRECIO_BASE;
        const iva = base * CONFIG_FACTURACION.IVA;
        const total = base + iva;

        return {
            baseImponible: base,
            iva: iva,
            totalFactura: total
        };
    }

    // Generar factura a partir de los datos de suscripción
    generarFactura(datosSuscripcion) {
        const fechaActual = new Date();
        const fechaSuscripcion = new Date(datosSuscripcion.fechaSuscripcion || fechaActual);
        const proximaFecha = new Date(fechaActual);
        proximaFecha.setMonth(proximaFecha.getMonth() + 1);

        const totales = this.calcularTotales();

        this.facturaActual = {
            numeroFactura: this.numeroFactura,
            fechaEmision: fechaActual,
            fechaSuscripcion: fechaSuscripcion,
            proximaFecha: proximaFecha,
            cliente: {
                empresa: datosSuscripcion.empresa || 'No especificado',
                contacto: datosSuscripcion.contacto || 'No especificado',
                telefono: datosSuscripcion.telefono || 'No especificado',
                email: datosSuscripcion.email || 'No especificado',
                provincia: datosSuscripcion.provincia || 'No especificado',
                localidad: datosSuscripcion.localidad || 'No especificado'
            },
            concepto: CONFIG_FACTURACION.CONCEPTO,
            descripcion: CONFIG_FACTURACION.DESCRIPCION,
            metodoPago: datosSuscripcion.metodoPago || 'No especificado',
            periodo: 'Mensual',
            baseImponible: totales.baseImponible,
            iva: totales.iva,
            totalFactura: totales.totalFactura,
            estado: 'Pago confirmado'
        };

        return this.facturaActual;
    }

    // Guardar factura en el sistema (simulado)
    async guardarFactura() {
        if (!this.facturaActual) {
            throw new Error('No hay factura actual para guardar');
        }

        try {
            // Guardar en el almacenamiento local
            const facturas = JSON.parse(localStorage.getItem('facturas_gruas') || '[]');
            facturas.push(this.facturaActual);
            localStorage.setItem('facturas_gruas', JSON.stringify(facturas));

            console.log('Factura guardada exitosamente:', this.facturaActual.numeroFactura);
            return true;
        } catch (error) {
            console.error('Error al guardar factura:', error);
            return false;
        }
    }

    // Obtener facturas guardadas
    obtenerFacturasGuardadas() {
        try {
            return JSON.parse(localStorage.getItem('facturas_gruas') || '[]');
        } catch (error) {
            console.error('Error al obtener facturas:', error);
            return [];
        }
    }

    // Buscar factura por número
    buscarFactura(numeroFactura) {
        const facturas = this.obtenerFacturasGuardadas();
        return facturas.find(factura => factura.numeroFactura === numeroFactura);
    }
}

// Instancia global del sistema de facturación
const sistemaFacturacion = new SistemaFacturacion();

// Función para formatear fecha
function formatearFecha(fecha) {
    if (!(fecha instanceof Date)) {
        fecha = new Date(fecha);
    }
    
    return fecha.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

// Función para formatear moneda
function formatearMoneda(cantidad) {
    return new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'EUR'
    }).format(cantidad);
}

// Cargar factura en la página
function cargarFacturaEnPagina() {
    // Obtener datos de la URL o del almacenamiento
    const urlParams = new URLSearchParams(window.location.search);
    const numeroFactura = urlParams.get('factura');

    let factura;
    if (numeroFactura) {
        // Buscar factura específica
        factura = sistemaFacturacion.buscarFactura(numeroFactura);
    } else {
        // Usar factura actual
        factura = sistemaFacturacion.facturaActual;
    }

    if (!factura) {
        // Intentar obtener factura del almacenamiento temporal
        const facturaTemp = sessionStorage.getItem('factura_actual');
        if (facturaTemp) {
            factura = JSON.parse(facturaTemp);
        }
    }

    if (!factura) {
        console.error('No se encontró factura para mostrar');
        document.body.innerHTML = '<div class="container text-center p-5"><h1>Error</h1><p>No se encontró la factura solicitada.</p><a href="index.html" class="btn btn-primary">Volver al inicio</a></div>';
        return;
    }

    // Rellenar campos de la factura
    document.getElementById('fechaEmision').textContent = formatearFecha(factura.fechaEmision);
    document.getElementById('fechaSuscripcion').textContent = formatearFecha(factura.fechaSuscripcion);
    document.getElementById('numeroFactura').textContent = factura.numeroFactura;
    
    // Datos del cliente
    document.getElementById('clienteEmpresa').textContent = factura.cliente.empresa;
    document.getElementById('clienteContacto').textContent = factura.cliente.contacto;
    document.getElementById('clienteTelefono').textContent = factura.cliente.telefono;
    document.getElementById('clienteEmail').textContent = factura.cliente.email;
    document.getElementById('clienteProvincia').textContent = factura.cliente.provincia;
    document.getElementById('clienteLocalidad').textContent = factura.cliente.localidad;
    
    // Información de pago
    document.getElementById('metodoPago').textContent = factura.metodoPago;
    document.getElementById('proximaFecha').textContent = formatearFecha(factura.proximaFecha);
    
    // Totales
    document.getElementById('baseImponible').textContent = formatearMoneda(factura.baseImponible);
    document.getElementById('iva').textContent = formatearMoneda(factura.iva);
    document.getElementById('totalFactura').textContent = formatearMoneda(factura.totalFactura);
}

// Descargar factura en PDF
async function descargarPDF() {
    try {
        const { jsPDF } = window.jspdf;
        const element = document.querySelector('.invoice-container');
        
        // Mostrar mensaje de progreso
        mostrarMensaje('Generando PDF...', 'info');

        // Capturar la factura como imagen
        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            backgroundColor: '#ffffff'
        });

        // Crear PDF
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        // Calcular dimensiones
        const imgWidth = 210;
        const pageHeight = 297;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;

        // Añadir imagen al PDF
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        // Si la factura es larga, añadir páginas adicionales
        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }

        // Descargar PDF
        const numeroFactura = document.getElementById('numeroFactura').textContent;
        pdf.save(`Factura_${numeroFactura}.pdf`);

        mostrarMensaje('PDF descargado exitosamente', 'success');
    } catch (error) {
        console.error('Error al generar PDF:', error);
        mostrarMensaje('Error al generar PDF', 'error');
    }
}

// Enviar factura por email (simulado)
async function enviarPorEmail() {
    try {
        const emailCliente = document.getElementById('clienteEmail').textContent;
        const numeroFactura = document.getElementById('numeroFactura').textContent;

        mostrarMensaje('Enviando factura por email...', 'info');

        // Simular envío de email
        await new Promise(resolve => setTimeout(resolve, 2000));

        // En una implementación real, aquí se enviaría el email
        console.log(`Factura ${numeroFactura} enviada a ${emailCliente}`);

        mostrarMensaje(`Factura enviada exitosamente a ${emailCliente}`, 'success');
    } catch (error) {
        console.error('Error al enviar email:', error);
        mostrarMensaje('Error al enviar factura por email', 'error');
    }
}

// Mostrar mensajes al usuario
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

// Función para generar factura automáticamente desde el registro
function generarFacturaAutomatica(datosRegistro) {
    try {
        console.log('Generando factura automática para:', datosRegistro);

        // Preparar datos para la factura
        const datosFactura = {
            empresa: datosRegistro.companyName,
            contacto: datosRegistro.contactName,
            telefono: datosRegistro.phone,
            email: datosRegistro.email,
            provincia: datosRegistro.province,
            localidad: datosRegistro.town,
            metodoPago: datosRegistro.paymentMethod,
            fechaSuscripcion: new Date().toISOString()
        };

        // Generar factura
        const factura = sistemaFacturacion.generarFactura(datosFactura);

        // Guardar factura
        sistemaFacturacion.guardarFactura();

        // Guardar factura en almacenamiento temporal para la página de factura
        sessionStorage.setItem('factura_actual', JSON.stringify(factura));

        console.log('Factura generada exitosamente:', factura.numeroFactura);

        // Retornar el número de factura para redirección
        return factura.numeroFactura;
    } catch (error) {
        console.error('Error al generar factura automática:', error);
        return null;
    }
}

// Función para obtener el resumen de facturación
function obtenerResumenFacturacion() {
    const facturas = sistemaFacturacion.obtenerFacturasGuardadas();
    
    const resumen = {
        totalFacturas: facturas.length,
        totalIngresos: facturas.reduce((sum, factura) => sum + factura.totalFactura, 0),
        facturasPendientes: facturas.filter(f => f.estado === 'Pendiente').length,
        ultimaFactura: facturas.length > 0 ? facturas[facturas.length - 1] : null
    };

    return resumen;
}

// Inicialización cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    // Si estamos en la página de factura, cargar la factura
    if (window.location.pathname.includes('factura.html')) {
        cargarFacturaEnPagina();
    }

    console.log('Sistema de facturación cargado exitosamente');
});

// Exportar funciones para usar en otros archivos
window.SistemaFacturacion = {
    generarFacturaAutomatica,
    obtenerResumenFacturacion,
    sistemaFacturacion
};
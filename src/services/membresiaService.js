/**
 * @file membresiaService.js
 * @description Servicio centralizado para validación de membresías, cálculo de fechas y control de asistencia.
 * 
 * REFACTORIZACIÓN APLICADA (Patrón Extract Method & DRY - Don't Repeat Yourself):
 * - Antes: La lógica de cálculo de vencimiento y verificación de vigencia estaba duplicada en 3 vistas distintas.
 * - Después: Se extrajo a funciones puras, documentadas y reutilizables por los módulos M3, M5 y M6.
 */

/**
 * Calcula la fecha de vencimiento sumando los días del plan a la fecha de inicio.
 * REFACTORIZACIÓN: Reemplaza concatenaciones manuales de strings por manejo seguro de objetos Date.
 * @param {string} fechaInicioISO - Fecha en formato YYYY-MM-DD
 * @param {number} duracionDias - Duración del plan en días enteros positivos
 * @returns {string} Fecha de fin en formato YYYY-MM-DD
 */
function calcularFechaVencimiento(fechaInicioISO, duracionDias) {
    if (!fechaInicioISO || duracionDias <= 0) {
        throw new Error("Parámetros inválidos para calcular vencimiento.");
    }
    const fecha = new Date(`${fechaInicioISO}T00:00:00`);
    fecha.setDate(fecha.getDate() + Number(duracionDias));
    return fecha.toISOString().split("T")[0];
}

/**
 * Determina si una membresía se encuentra vigente respecto a una fecha de referencia.
 * REFACTORIZACIÓN: Se aplica retorno temprano (Early Return) eliminando bloques if/else anidados.
 * @param {string} fechaFinISO - Fecha de expiración en formato YYYY-MM-DD
 * @param {string} [fechaReferenciaISO] - Fecha actual opcional
 * @returns {{ vigente: boolean, estado: string, diasRestantes: number }}
 */
function evaluarVigenciaMembresia(fechaFinISO, fechaReferenciaISO = new Date().toISOString().split("T")[0]) {
    if (!fechaFinISO) {
        return { vigente: false, estado: "SIN MEMBRESÍA", diasRestantes: 0 };
    }

    const msPorDia = 1000 * 60 * 60 * 24;
    const fin = new Date(`${fechaFinISO}T00:00:00`);
    const hoy = new Date(`${fechaReferenciaISO}T00:00:00`);
    const diasRestantes = Math.ceil((fin - hoy) / msPorDia);

    if (diasRestantes < 0) {
        return { vigente: false, estado: "VENCIDO", diasRestantes };
    }

    return { vigente: true, estado: "ACTIVO", diasRestantes };
}

/**
 * Valida formato básico de cédula ecuatoriana (10 dígitos numéricos) antes de enviar a MySQL.
 * REFACTORIZACIÓN: Extraído de socios.html para evitar duplicación entre registro y edición (M1).
 * @param {string} cedula
 * @returns {boolean}
 */
function esCedulaValida(cedula) {
    return /^\d{10}$/.test(String(cedula).trim());
}

module.exports = {
    calcularFechaVencimiento,
    evaluarVigenciaMembresia,
    esCedulaValida
};

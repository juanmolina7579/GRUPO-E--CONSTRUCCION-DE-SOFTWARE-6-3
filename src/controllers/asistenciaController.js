/**
 * @file asistenciaController.js
 * @description Controlador del Módulo M5 (Registro de ingreso/asistencia diaria).
 * Responsable: Morquecho Crow Dylan Alexander
 * 
 * REFACTORIZACIÓN Y TOLERANCIA A FALLOS APLICADAS:
 * - Se desacopló la validación de negocio delegándola a `evaluarVigenciaMembresia` (membresiaService.js).
 * - Se implementaron consultas parametrizadas (?) en MySQL para prevenir inyección SQL.
 * - Se incorporó Circuit Breaker, Reintento con Backoff Exponencial y Fallback ante fallos de conexión/BD.
 */

const { evaluarVigenciaMembresia, esCedulaValida } = require("../services/membresiaService");
const {
    CircuitBreaker,
    ejecutarConReintento,
    respuestaFallbackOperativa
} = require("../resilience/toleranciaFallos");

const breakerAsistencia = new CircuitBreaker({ umbralFallos: 3, tiempoEnfriamientoMs: 10000 });

async function registrarIngresoDiario(dbConnection, cedulaSocio) {
    // 1. Validación temprana de entrada (Guard Clause)
    if (!esCedulaValida(cedulaSocio)) {
        return { ok: false, mensaje: "La cédula ingresada debe contener exactamente 10 dígitos." };
    }

    const cedulaLimpia = String(cedulaSocio).trim();

    // 2. Ejecución protegida con Reintento + Circuit Breaker + Fallback
    return breakerAsistencia.ejecutar(
        async () => {
            return ejecutarConReintento(async () => {
                const [rows] = await dbConnection.execute(
                    "SELECT id_socio, nombre_completo, fecha_fin, dias_restantes, estado_membresia FROM vw_estado_socios WHERE cedula = ? LIMIT 1",
                    [cedulaLimpia]
                );

                if (!rows || rows.length === 0) {
                    return { ok: false, mensaje: "Socio no encontrado o sin membresía registrada." };
                }

                const socio = rows[0];
                const evaluacion = evaluarVigenciaMembresia(socio.fecha_fin);

                // 3. Bloqueo de acceso si la membresía está expirada
                if (!evaluacion.vigente) {
                    return {
                        ok: false,
                        mensaje: `Acceso denegado: la membresía de ${socio.nombre_completo} venció el ${socio.fecha_fin}.`
                    };
                }

                const diasValidos = Number.isFinite(Number(socio.dias_restantes))
                    ? Number(socio.dias_restantes)
                    : evaluacion.diasRestantes;

                // 4. Registro limpio en la tabla asistencias
                await dbConnection.execute(
                    "INSERT INTO asistencias (id_socio, observacion) VALUES (?, ?)",
                    [socio.id_socio, `Ingreso válido (${diasValidos} días restantes)`]
                );

                return {
                    ok: true,
                    mensaje: `Bienvenido/a ${socio.nombre_completo}. Días restantes: ${diasValidos}.`
                };
            }, 2, 150);
        },
        (error) => respuestaFallbackOperativa(error, { cedula: cedulaLimpia })
    );
}

module.exports = { registrarIngresoDiario, breakerAsistencia };

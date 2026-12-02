/**
 * @file toleranciaFallos.js
 * @description Técnicas de tolerancia a fallos aplicadas al Sistema de Gestión de Gimnasio Básico:
 *   1. Circuit Breaker (Cortocircuito) para proteger la base de datos MySQL ante fallos reiterados.
 *   2. Retry con Backoff Exponencial y Jitter para reintentos transitorios de conexión/operación.
 *   3. Fallback / Degradación Elegante para mantener consulta de socios o asistencia cuando ocurre un fallo.
 */

class CircuitBreaker {
    /**
     * @param {Object} opciones
     * @param {number} [opciones.umbralFallos=3] - Fallos consecutivos para abrir el circuito
     * @param {number} [opciones.tiempoEnfriamientoMs=10000] - Tiempo en ms antes de probar recuperación (HALF_OPEN)
     */
    constructor({ umbralFallos = 3, tiempoEnfriamientoMs = 10000 } = {}) {
        this.umbralFallos = umbralFallos;
        this.tiempoEnfriamientoMs = tiempoEnfriamientoMs;
        this.estado = "CLOSED"; // CLOSED | OPEN | HALF_OPEN
        this.fallosConsecutivos = 0;
        this.ultimoFalloEn = 0;
    }

    async ejecutar(operacionAsync, fallbackFn = null) {
        const ahora = Date.now();

        if (this.estado === "OPEN") {
            if (ahora - this.ultimoFalloEn >= this.tiempoEnfriamientoMs) {
                this.estado = "HALF_OPEN";
            } else {
                if (typeof fallbackFn === "function") {
                    return fallbackFn(new Error("Circuit Breaker OPEN: servicio de BD temporalmente protegido."));
                }
                throw new Error("Circuit Breaker OPEN: el servicio no está disponible temporalmente.");
            }
        }

        try {
            const resultado = await operacionAsync();
            this.registrarExito();
            return resultado;
        } catch (error) {
            this.registrarFallo();
            if (typeof fallbackFn === "function") {
                return fallbackFn(error);
            }
            throw error;
        }
    }

    registrarExito() {
        this.fallosConsecutivos = 0;
        this.estado = "CLOSED";
    }

    registrarFallo() {
        this.fallosConsecutivos += 1;
        this.ultimoFalloEn = Date.now();
        if (this.fallosConsecutivos >= this.umbralFallos) {
            this.estado = "OPEN";
        }
    }
}

/**
 * Reintenta una operación asíncrona ante fallos transitorios usando backoff exponencial.
 * @param {Function} operacionAsync
 * @param {number} [maxReintentos=3]
 * @param {number} [baseDelayMs=200]
 */
async function ejecutarConReintento(operacionAsync, maxReintentos = 3, baseDelayMs = 200) {
    let ultimoError;
    for (let intento = 1; intento <= maxReintentos; intento++) {
        try {
            return await operacionAsync();
        } catch (error) {
            ultimoError = error;
            if (intento === maxReintentos) {
                break;
            }
            const espera = baseDelayMs * Math.pow(2, intento - 1);
            await new Promise((resolve) => setTimeout(resolve, espera));
        }
    }
    throw ultimoError;
}

/**
 * Estrategia de fallback / degradación elegante para consulta de estado de socios o asistencia
 * cuando MySQL no responde de inmediato.
 */
function respuestaFallbackOperativa(motivoError, contexto = {}) {
    return {
        ok: false,
        degradado: true,
        modoContingencia: "FALLBACK_LOCAL",
        mensaje: "Contingencia activada: no se pudo confirmar en tiempo real con MySQL. Intente nuevamente o registre en cola local.",
        detalleTecnico: motivoError ? motivoError.message : "Error no especificado",
        contexto
    };
}

module.exports = {
    CircuitBreaker,
    ejecutarConReintento,
    respuestaFallbackOperativa
};

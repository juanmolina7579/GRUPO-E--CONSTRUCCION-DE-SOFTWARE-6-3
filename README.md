# Sistema de Gestión de Gimnasio Básico — Refactorización, Code Smells y Tolerancia a Fallos (Grupo E)

Proyecto grupal de la **Carrera de Software — Universidad de Guayaquil** (Docente: Ph.D. Franklin Parrales).

---

## 1. Cómo Abrir y Trabajar el Proyecto en Visual Studio Code
1. Descomprime el archivo `.zip` (o `.rar`) o clona el repositorio de GitHub en tu equipo.
2. Abre **Visual Studio Code**.
3. Ve a **Archivo > Abrir carpeta...** (*File > Open Folder...*), selecciona la carpeta **`Entrega_Refactorizacion_Gimnasio_MySQL`** y haz clic en **Seleccionar carpeta**.
4. En el **Explorador** de VS Code verifica que estén presentes:
   - `src/database/gimnasio_basico.sql`, `datos_prueba.sql` y `consulta_estado_socios.sql`
   - `src/services/membresiaService.js`
   - `src/controllers/asistenciaController.js`
   - `src/resilience/toleranciaFallos.js`
   - `Documento_Diseno_Detallado.docx`
   - `Plan_de_Pruebas_Gimnasio_Basico.docx`
   - `BIT_02_GRUPO-E_25112026.docx`
   - `Avance_Articulo_Refactorizacion.docx`

---

## 2. Configuración de MySQL y Ejecución en IDE
1. Abre **MySQL Workbench** (o tu cliente SQL conectado a `localhost`) y ejecuta **`src/database/gimnasio_basico.sql`** para crear `gimnasio_basico_db`, sus 6 tablas y la vista `vw_estado_socios`.
2. Ejecuta **`src/database/datos_prueba.sql`** y **`src/database/consulta_estado_socios.sql`** para comprobar los datos y la vista.
3. En VS Code, abre la terminal integrada (`Ctrl + Ñ` o **Terminal > Nueva terminal**) para probar los módulos de servicio, control y tolerancia a fallos.

---

## 3. Tolerancia a Fallos Implementada (`src/resilience/toleranciaFallos.js`)
- **Circuit Breaker:** protege las operaciones contra fallos repetidos abriendo el circuito tras alcanzar el umbral de fallos y probando recuperación tras el periodo de enfriamiento.
- **Reintento con Backoff Exponencial:** reintenta operaciones transitorias con espera creciente (`ejecutarConReintento`).
- **Fallback / Degradación Elegante:** retorna una respuesta controlada de contingencia (`respuestaFallbackOperativa`) ante errores de conexión o consulta.

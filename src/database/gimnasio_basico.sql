-- ============================================================================
-- SCRIPT DE BASE DE DATOS REFACTORIZADO - SISTEMA DE GESTIÓN DE GIMNASIO BÁSICO
-- Motor: MySQL 8.0 | Gestor: MySQL Workbench
-- REFACTORIZACIÓN APLICADA:
--   1. Normalización de tipos de datos y restricciones (UNIQUE, NOT NULL, CHECK).
--   2. Nomenclatura estandarizada (snake_case) en tablas, llaves y columnas.
--   3. Creación de índices en campos de búsqueda frecuente (cedula, fecha_fin).
--   4. Vista SQL optimizada para consulta rápida de socios activos vs. vencidos.
-- ============================================================================

DROP DATABASE IF EXISTS gimnasio_basico_db;
CREATE DATABASE gimnasio_basico_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gimnasio_basico_db;

-- M1: Tabla de Socios (Responsable: Molina Villacís Juan Diego)
CREATE TABLE socios (
    id_socio INT AUTO_INCREMENT PRIMARY KEY,
    cedula VARCHAR(10) NOT NULL UNIQUE,
    nombres VARCHAR(80) NOT NULL,
    apellidos VARCHAR(80) NOT NULL,
    telefono VARCHAR(15) NOT NULL,
    correo VARCHAR(100) NULL,
    fecha_registro DATE NOT NULL DEFAULT (CURRENT_DATE),
    estado ENUM('Activo', 'Inactivo') NOT NULL DEFAULT 'Activo',
    INDEX idx_socio_cedula (cedula)
);

-- M2: Tabla de Planes de Membresía (Responsable: Santana Obando Odalis Dayana)
CREATE TABLE planes_membresia (
    id_plan INT AUTO_INCREMENT PRIMARY KEY,
    nombre_plan VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(255) NULL,
    duracion_dias INT NOT NULL CHECK (duracion_dias > 0),
    precio DECIMAL(8,2) NOT NULL CHECK (precio >= 0),
    estado ENUM('Activo', 'Inactivo') NOT NULL DEFAULT 'Activo'
);

-- M3: Tabla de Asignación y Renovación de Membresías (Responsable: Merchan Mendoza Andy Josue)
CREATE TABLE membresias_socios (
    id_membresia INT AUTO_INCREMENT PRIMARY KEY,
    id_socio INT NOT NULL,
    id_plan INT NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    CONSTRAINT fk_membresia_socio FOREIGN KEY (id_socio) REFERENCES socios(id_socio),
    CONSTRAINT fk_membresia_plan FOREIGN KEY (id_plan) REFERENCES planes_membresia(id_plan),
    INDEX idx_fecha_fin (fecha_fin)
);

-- M4: Tablas de Entrenadores y Rutinas (Responsable: Dávila Obando Lia Alejandra)
CREATE TABLE entrenadores (
    id_entrenador INT AUTO_INCREMENT PRIMARY KEY,
    cedula VARCHAR(10) NOT NULL UNIQUE,
    nombres VARCHAR(80) NOT NULL,
    apellidos VARCHAR(80) NOT NULL,
    especialidad VARCHAR(60) NOT NULL,
    telefono VARCHAR(15) NOT NULL,
    estado ENUM('Activo', 'Inactivo') NOT NULL DEFAULT 'Activo'
);

CREATE TABLE rutinas (
    id_rutina INT AUTO_INCREMENT PRIMARY KEY,
    nombre_rutina VARCHAR(80) NOT NULL,
    objetivo VARCHAR(100) NOT NULL,
    descripcion_ejercicios TEXT NOT NULL,
    id_entrenador INT NOT NULL,
    id_socio INT NOT NULL,
    fecha_asignacion DATE NOT NULL DEFAULT (CURRENT_DATE),
    CONSTRAINT fk_rutina_entrenador FOREIGN KEY (id_entrenador) REFERENCES entrenadores(id_entrenador),
    CONSTRAINT fk_rutina_socio FOREIGN KEY (id_socio) REFERENCES socios(id_socio)
);

-- M5: Tabla de Asistencia Diaria (Responsable: Morquecho Crow Dylan Alexander)
CREATE TABLE asistencias (
    id_asistencia INT AUTO_INCREMENT PRIMARY KEY,
    id_socio INT NOT NULL,
    fecha_ingreso DATE NOT NULL DEFAULT (CURRENT_DATE),
    hora_ingreso TIME NOT NULL DEFAULT (CURRENT_TIME),
    observacion VARCHAR(150) NULL,
    CONSTRAINT fk_asistencia_socio FOREIGN KEY (id_socio) REFERENCES socios(id_socio),
    INDEX idx_asistencia_fecha (fecha_ingreso)
);

-- M6: Vista Refactorizada para Consulta de Socios Activos vs. Vencidos (Responsable: Acosta Cochea Violeta Lisbeth)
-- REFACTORIZACIÓN: Se reemplazan subconsultas repetitivas en el backend por una vista SQL centralizada.
CREATE OR REPLACE VIEW vw_estado_socios AS
SELECT 
    s.id_socio,
    s.cedula,
    CONCAT(s.nombres, ' ', s.apellidos) AS nombre_completo,
    p.nombre_plan,
    m.fecha_inicio,
    m.fecha_fin,
    DATEDIFF(m.fecha_fin, CURRENT_DATE) AS dias_restantes,
    CASE 
        WHEN m.fecha_fin >= CURRENT_DATE THEN 'ACTIVO'
        ELSE 'VENCIDO'
    END AS estado_membresia
FROM socios s
INNER JOIN membresias_socios m ON s.id_socio = m.id_socio
INNER JOIN planes_membresia p ON m.id_plan = p.id_plan
WHERE m.id_membresia = (
    SELECT MAX(m2.id_membresia)
    FROM membresias_socios m2
    WHERE m2.id_socio = s.id_socio
);

-- Datos semilla para pruebas inmediatas en el IDE
INSERT INTO planes_membresia (nombre_plan, descripcion, duracion_dias, precio) VALUES
('Pase Diario', 'Acceso general por 1 día', 1, 3.50),
('Plan Mensual', 'Acceso ilimitado a máquinas y pesas por 30 días', 30, 25.00),
('Plan Trimestral', 'Acceso ilimitado + evaluación física inicial', 90, 65.00);

USE gimnasio_basico_db;

INSERT IGNORE INTO planes_membresia (id_plan, nombre_plan, duracion_dias, precio)
VALUES (1, 'Plan Mensual', 30, 25.00);

INSERT IGNORE INTO socios (id_socio, cedula, nombres, apellidos, estado)
VALUES (1, '0912345678', 'Carlos', 'Mendoza', 'ACTIVO');


INSERT IGNORE INTO membresias_socios (id_membresia, id_socio, id_plan, fecha_inicio, fecha_fin)
VALUES (1, 1, 1, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY));
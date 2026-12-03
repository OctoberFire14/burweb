-- Database: hamburgueseria

-- DROP DATABASE IF EXISTS hamburgueseria;

CREATE DATABASE hamburgueseria
    WITH
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'Spanish_Mexico.1252'
    LC_CTYPE = 'Spanish_Mexico.1252'
    LOCALE_PROVIDER = 'libc'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1
    IS_TEMPLATE = False;



-- ==========================================
-- 1. USUARIOS
-- ==========================================

CREATE TABLE usuarios (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL
        CHECK (rol IN ('ADMIN', 'COCINERO')),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ==========================================
-- 2. CATEGORIAS
-- ==========================================

CREATE TABLE categorias (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL UNIQUE,
    descripcion VARCHAR(250),
    activa BOOLEAN NOT NULL DEFAULT TRUE
);


-- ==========================================
-- 3. PRODUCTOS
-- ==========================================

CREATE TABLE productos (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    categoria_id BIGINT NOT NULL,
    nombre VARCHAR(120) NOT NULL,
    descripcion TEXT,
    precio NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
    disponible BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_producto_categoria
        FOREIGN KEY (categoria_id)
        REFERENCES categorias(id)
);


-- ==========================================
-- 4. INGREDIENTES
-- ==========================================

CREATE TABLE ingredientes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion VARCHAR(250),
    activo BOOLEAN NOT NULL DEFAULT TRUE
);


-- ==========================================
-- 5. INGREDIENTES DE CADA PRODUCTO
-- ==========================================

CREATE TABLE producto_ingredientes (
    producto_id BIGINT NOT NULL,
    ingrediente_id BIGINT NOT NULL,

    PRIMARY KEY (producto_id, ingrediente_id),

    FOREIGN KEY (producto_id)
        REFERENCES productos(id) ON DELETE CASCADE,

    FOREIGN KEY (ingrediente_id)
        REFERENCES ingredientes(id) ON DELETE RESTRICT
);


-- ==========================================
-- 6. PEDIDOS
-- ==========================================

CREATE TABLE pedidos (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    folio VARCHAR(30) NOT NULL UNIQUE,

    usuario_admin_id BIGINT NOT NULL,
    usuario_cocinero_id BIGINT,

    estado VARCHAR(25) NOT NULL DEFAULT 'PENDIENTE'
        CHECK (estado IN (
            'PENDIENTE',
            'EN_PREPARACION',
            'LISTO',
            'ENTREGADO',
            'CANCELADO'
        )),

    forma_pago VARCHAR(20) NOT NULL
        CHECK (forma_pago IN (
            'EFECTIVO',
            'TARJETA',
            'TRANSFERENCIA'
        )),

    total NUMERIC(10,2) NOT NULL DEFAULT 0
        CHECK (total >= 0),

    fecha_creacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_entrega TIMESTAMP WITH TIME ZONE,

    FOREIGN KEY (usuario_admin_id)
        REFERENCES usuarios(id),

    FOREIGN KEY (usuario_cocinero_id)
        REFERENCES usuarios(id)
);


-- ==========================================
-- 7. DETALLE DE LOS PEDIDOS
-- ==========================================

CREATE TABLE detalle_pedido (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    pedido_id BIGINT NOT NULL,
    producto_id BIGINT,

    nombre_producto VARCHAR(120) NOT NULL,
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),

    precio_unitario NUMERIC(10,2) NOT NULL
        CHECK (precio_unitario >= 0),

    subtotal NUMERIC(10,2) NOT NULL
        CHECK (subtotal >= 0),

    termino_coccion VARCHAR(30),
    indicaciones TEXT,

    FOREIGN KEY (pedido_id)
        REFERENCES pedidos(id) ON DELETE CASCADE,

    FOREIGN KEY (producto_id)
        REFERENCES productos(id) ON DELETE SET NULL
);


-- ==========================================
-- 8. MODIFICACIONES DE LOS PRODUCTOS
-- ==========================================

CREATE TABLE modificaciones_detalle (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    detalle_pedido_id BIGINT NOT NULL,
    ingrediente_id BIGINT,

    nombre_ingrediente VARCHAR(100) NOT NULL,

    tipo_modificacion VARCHAR(15) NOT NULL
        CHECK (tipo_modificacion IN (
            'AGREGAR',
            'QUITAR',
            'EXTRA'
        )),

    ajuste_precio NUMERIC(10,2) NOT NULL DEFAULT 0
        CHECK (ajuste_precio >= 0),

    FOREIGN KEY (detalle_pedido_id)
        REFERENCES detalle_pedido(id) ON DELETE CASCADE,

    FOREIGN KEY (ingrediente_id)
        REFERENCES ingredientes(id) ON DELETE SET NULL
);


-- ==========================================
-- 9. HISTORIAL DE ESTADOS
-- ==========================================

CREATE TABLE historial_estados (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    pedido_id BIGINT NOT NULL,
    usuario_id BIGINT,

    estado_anterior VARCHAR(25),
    estado_nuevo VARCHAR(25) NOT NULL,

    fecha_cambio TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (pedido_id)
        REFERENCES pedidos(id) ON DELETE CASCADE,

    FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id),

    CHECK (estado_nuevo IN (
        'PENDIENTE',
        'EN_PREPARACION',
        'LISTO',
        'ENTREGADO',
        'CANCELADO'
    ))
);


-- ==========================================
-- 10. NOTIFICACIONES
-- ==========================================

CREATE TABLE notificaciones (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    pedido_id BIGINT NOT NULL,
    usuario_destino_id BIGINT NOT NULL,

    mensaje VARCHAR(250) NOT NULL,
    leida BOOLEAN NOT NULL DEFAULT FALSE,

    fecha_creacion TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (pedido_id)
        REFERENCES pedidos(id) ON DELETE CASCADE,

    FOREIGN KEY (usuario_destino_id)
        REFERENCES usuarios(id) ON DELETE CASCADE
);


-- ==========================================
-- INDICES PARA CONSULTAS FRECUENTES
-- ==========================================

CREATE INDEX idx_pedidos_estado
    ON pedidos(estado);

CREATE INDEX idx_pedidos_fecha
    ON pedidos(fecha_creacion);

CREATE INDEX idx_detalle_pedido_pedido
    ON detalle_pedido(pedido_id);

CREATE INDEX idx_historial_pedido
    ON historial_estados(pedido_id);

CREATE INDEX idx_notificaciones_destino
    ON notificaciones(usuario_destino_id, leida);


SELECT
    table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;


SELECT
    p.id,
    p.nombre,
    p.descripcion,
    p.precio,
    p.disponible,
    c.nombre AS categoria
FROM productos p
INNER JOIN categorias c
    ON p.categoria_id = c.id;

SELECT
    table_name,
    column_name,
    data_type,
    character_maximum_length,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('ingredientes', 'producto_ingredientes')
ORDER BY table_name, ordinal_position;

SELECT
    tc.table_name,
    tc.constraint_name,
    tc.constraint_type,
    kcu.column_name,
    ccu.table_name AS foreign_table,
    ccu.column_name AS foreign_column
FROM information_schema.table_constraints tc
LEFT JOIN information_schema.key_column_usage kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
LEFT JOIN information_schema.constraint_column_usage ccu
    ON tc.constraint_name = ccu.constraint_name
    AND tc.table_schema = ccu.table_schema
WHERE tc.table_schema = 'public'
  AND tc.table_name IN ('ingredientes', 'producto_ingredientes')
ORDER BY tc.table_name, tc.constraint_type;

SELECT
    p.id AS producto_id,
    p.nombre AS producto,
    i.id AS ingrediente_id,
    i.nombre AS ingrediente
FROM producto_ingredientes pi
INNER JOIN productos p
    ON pi.producto_id = p.id
INNER JOIN ingredientes i
    ON pi.ingrediente_id = i.id
ORDER BY p.id, i.nombre;


SELECT
    table_name,
    column_name,
    data_type,
    character_maximum_length,
    numeric_precision,
    numeric_scale,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN (
      'pedidos',
      'detalle_pedido',
      'modificaciones_detalle'
  )
ORDER BY table_name, ordinal_position;

SELECT
    tc.table_name,
    tc.constraint_name,
    tc.constraint_type,
    kcu.column_name,
    ccu.table_name AS foreign_table,
    ccu.column_name AS foreign_column
FROM information_schema.table_constraints tc
LEFT JOIN information_schema.key_column_usage kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
LEFT JOIN information_schema.constraint_column_usage ccu
    ON tc.constraint_name = ccu.constraint_name
    AND tc.table_schema = ccu.table_schema
WHERE tc.table_schema = 'public'
  AND tc.table_name IN (
      'pedidos',
      'detalle_pedido',
      'modificaciones_detalle'
  )
ORDER BY tc.table_name, tc.constraint_type;

SELECT
    conrelid::regclass AS tabla,
    conname AS nombre_restriccion,
    pg_get_constraintdef(oid) AS definicion
FROM pg_constraint
WHERE conrelid IN (
    'public.pedidos'::regclass,
    'public.detalle_pedido'::regclass,
    'public.modificaciones_detalle'::regclass
)
AND contype = 'c'
ORDER BY tabla, nombre_restriccion;

ALTER TABLE ingredientes
ADD COLUMN precio_extra NUMERIC(10,2) NOT NULL DEFAULT 0
CHECK (precio_extra >= 0);

SELECT * FROM usuarios;
SELECT * FROM pedidos;
SELECT * FROM detalle_pedido;

SELECT
    column_name,
    data_type,
    character_maximum_length,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'usuarios'
ORDER BY ordinal_position;

SELECT
    h.id,
    p.folio,
    u.nombre AS usuario,
    h.estado_anterior,
    h.estado_nuevo,
    h.fecha_cambio
FROM historial_estados h
INNER JOIN pedidos p ON p.id = h.pedido_id
INNER JOIN usuarios u ON u.id = h.usuario_id
ORDER BY h.fecha_cambio ASC;

SELECT
    n.id,
    p.folio,
    u.nombre AS destinatario,
    n.mensaje,
    n.leida,
    n.fecha_creacion
FROM notificaciones n
INNER JOIN pedidos p
    ON p.id = n.pedido_id
INNER JOIN usuarios u
    ON u.id = n.usuario_destino_id
ORDER BY n.fecha_creacion DESC;

-- ==========================================
-- OPCIONES CONFIGURABLES POR PRODUCTO
-- ==========================================

CREATE TABLE IF NOT EXISTS producto_opciones (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    producto_id BIGINT NOT NULL,
    ingrediente_id BIGINT NOT NULL,
    tipo_opcion VARCHAR(20) NOT NULL
        CHECK (tipo_opcion IN ('AGREGAR', 'EXTRA')),
    CONSTRAINT fk_producto_opciones_producto
        FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
    CONSTRAINT fk_producto_opciones_ingrediente
        FOREIGN KEY (ingrediente_id) REFERENCES ingredientes(id) ON DELETE RESTRICT,
    CONSTRAINT uk_producto_ingrediente_tipo
        UNIQUE (producto_id, ingrediente_id, tipo_opcion)
);

CREATE INDEX IF NOT EXISTS idx_producto_opciones_producto_id
    ON producto_opciones(producto_id);

-- Si ya existía configuración por categoría, copiarla a cada producto
-- de esa categoría. La migración es segura si la tabla antigua no existe.
DO $$
BEGIN
    IF to_regclass('public.categoria_opciones') IS NOT NULL THEN
        INSERT INTO producto_opciones (producto_id, ingrediente_id, tipo_opcion)
        SELECT p.id, co.ingrediente_id, co.tipo_opcion
        FROM productos p
        INNER JOIN categoria_opciones co ON co.categoria_id = p.categoria_id
        ON CONFLICT (producto_id, ingrediente_id, tipo_opcion) DO NOTHING;
    END IF;
END $$;

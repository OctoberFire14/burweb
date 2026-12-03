-- Ejecutar una sola vez en la base de datos PostgreSQL.
-- No elimina ni modifica producto_ingredientes ni categoria_opciones.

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

-- Conserva la configuración anterior: cada producto hereda las opciones
-- que tenía su categoría. La misma opción no se duplica al ejecutar el SQL.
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

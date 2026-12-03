# Cambio: complementos y extras por producto

## Archivos principales
- Backend: `ProductoOpcion`, `ProductoOpcionRepository`, `ProductoOpcionService`, `ProductoOpcionController`, DTOs y enum `TipoOpcionProducto`.
- Pedidos: `PedidoService` ahora valida AGREGAR/EXTRA contra la configuración del producto.
- Frontend: `pages/admin/Complementos.tsx` administra receta base, complementos y extras por producto.
- Frontend: `pages/admin/NuevoPedido.tsx` consulta opciones por producto.
- Servicio frontend: `services/productoOpcionService.ts`.

## Reglas
- `producto_ingredientes` contiene la receta base y no admite IDs repetidos (su clave primaria ya lo impide).
- `producto_opciones` almacena las opciones `AGREGAR` y `EXTRA` por producto.
- El mismo ingrediente puede estar en receta base y también como EXTRA.
- El mismo ingrediente puede configurarse como AGREGAR y EXTRA, pero no repetirse dos veces dentro del mismo tipo.
- QUITAR valida que el ingrediente pertenezca a la receta y tiene ajuste de precio cero.
- EXTRA valida que esté configurado para ese producto y suma `ingredientes.precio_extra`.

## Aplicación
1. Respaldar la base de datos.
2. Ejecutar `migracion_producto_opciones.sql` una sola vez (o usar el bloque agregado al final de `hamburgueseria.sql` en una instalación nueva).
3. Desplegar backend y frontend.
4. En Complementos, revisar la receta y configurar complementos/extras de cada producto. La migración copia las opciones antiguas por categoría cuando encuentra la tabla `categoria_opciones`.

## Validación
No fue posible ejecutar Maven ni el build de Vite en este entorno: el wrapper de Maven necesita descargar Maven desde internet y el proyecto no incluye `node_modules`. Los cambios quedan pendientes de compilar y probar en el entorno local.

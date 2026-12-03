
package com.hamburgueseria.backend.service;

import com.hamburgueseria.backend.dto.*;
import com.hamburgueseria.backend.exception.ResourceNotFoundException;
import com.hamburgueseria.backend.model.*;
import com.hamburgueseria.backend.model.enums.*;
import com.hamburgueseria.backend.repository.*;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final ProductoRepository productoRepository;
    private final IngredienteRepository ingredienteRepository;
    private final HistorialEstadoRepository historialEstadoRepository;
    private final UsuarioRepository usuarioRepository;
    private final NotificacionRepository notificacionRepository;
    private final CategoriaOpcionRepository categoriaOpcionRepository;

    // =========================================================
    // REGISTRAR PEDIDO
    // =========================================================

    @Transactional
    public PedidoResponseDTO registrarPedido(PedidoRequestDTO request) {

        if (request.detalles() == null || request.detalles().isEmpty()) {
            throw new IllegalArgumentException(
                "El pedido debe contener al menos un producto"
            );
        }

        Pedido pedido = new Pedido();

        pedido.setFolio(generarFolio());
        pedido.setUsuarioAdminId(request.usuarioAdminId());
        pedido.setEstado(EstadoPedido.PENDIENTE);
        pedido.setFormaPago(request.formaPago());

        BigDecimal totalPedido = BigDecimal.ZERO;

        List<DetallePedido> detalles = new ArrayList<>();

        for (DetallePedidoRequestDTO detalleRequest : request.detalles()) {

            DetallePedido detalle = construirDetalle(
                pedido,
                detalleRequest
            );

            detalles.add(detalle);
            totalPedido = totalPedido.add(detalle.getSubtotal());
        }

        pedido.setDetalles(detalles);
        pedido.setTotal(totalPedido);

        Pedido pedidoGuardado = pedidoRepository.save(pedido);

        notificarCocineros(
            pedidoGuardado,
            "Nuevo pedido " + pedidoGuardado.getFolio()
                + " pendiente de preparación."
        );

        return convertirAResponseDTO(pedidoGuardado);
    }

    // =========================================================
    // CONSTRUIR Y VALIDAR DETALLE
    // =========================================================

    private DetallePedido construirDetalle(
        Pedido pedido,
        DetallePedidoRequestDTO detalleRequest
    ) {

        Producto producto = productoRepository.findById(
            detalleRequest.productoId()
        ).orElseThrow(() -> new ResourceNotFoundException(
            "No se encontró el producto con ID: "
                + detalleRequest.productoId()
        ));

        if (!Boolean.TRUE.equals(producto.getDisponible())) {
            throw new IllegalArgumentException(
                "El producto " + producto.getNombre()
                    + " no está disponible"
            );
        }

        if (detalleRequest.cantidad() < 1) {
            throw new IllegalArgumentException(
                "La cantidad del producto debe ser mayor a cero"
            );
        }

        DetallePedido detalle = new DetallePedido();

        detalle.setPedido(pedido);
        detalle.setProducto(producto);
        detalle.setNombreProducto(producto.getNombre());
        detalle.setCantidad(detalleRequest.cantidad());
        detalle.setPrecioUnitario(producto.getPrecio());
        detalle.setTerminoCoccion(detalleRequest.terminoCoccion());
        detalle.setIndicaciones(detalleRequest.indicaciones());

        BigDecimal precioModificaciones = BigDecimal.ZERO;

        List<ModificacionDetalle> modificaciones = new ArrayList<>();

        Set<Long> ingredientesRegistrados = new HashSet<>();

        if (detalleRequest.modificaciones() != null) {

            for (ModificacionRequestDTO modificacionRequest
                    : detalleRequest.modificaciones()) {

                Long ingredienteId = modificacionRequest.ingredienteId();

                if (!ingredientesRegistrados.add(ingredienteId)) {
                    throw new IllegalArgumentException(
                        "No puedes registrar dos veces el mismo "
                            + "ingrediente en un producto"
                    );
                }

                Ingrediente ingrediente = ingredienteRepository
                    .findById(ingredienteId)
                    .orElseThrow(() -> new ResourceNotFoundException(
                        "No se encontró el ingrediente con ID: "
                            + ingredienteId
                    ));

                if (!Boolean.TRUE.equals(ingrediente.getActivo())) {
                    throw new IllegalArgumentException(
                        "El ingrediente " + ingrediente.getNombre()
                            + " no está activo"
                    );
                }

                TipoModificacion tipo =
                    modificacionRequest.tipoModificacion();

                if (tipo == null) {
                    throw new IllegalArgumentException(
                        "Debes especificar el tipo de modificación"
                    );
                }

                // Validar que la modificación sea válida
                // para la receta y categoría del producto.
                validarModificacion(producto, ingrediente, tipo);

                BigDecimal ajustePrecio = BigDecimal.ZERO;

                if (tipo == TipoModificacion.EXTRA) {

                    if (ingrediente.getPrecioExtra() == null
                            || ingrediente.getPrecioExtra()
                                .compareTo(BigDecimal.ZERO) < 0) {

                        throw new IllegalArgumentException(
                            "El ingrediente " + ingrediente.getNombre()
                                + " no tiene un precio de extra válido"
                        );
                    }

                    ajustePrecio = ingrediente.getPrecioExtra();

                    precioModificaciones =
                        precioModificaciones.add(ajustePrecio);
                }

                ModificacionDetalle modificacion =
                    new ModificacionDetalle();

                modificacion.setDetallePedido(detalle);
                modificacion.setIngrediente(ingrediente);
                modificacion.setNombreIngrediente(
                    ingrediente.getNombre()
                );
                modificacion.setTipoModificacion(tipo);
                modificacion.setAjustePrecio(ajustePrecio);

                modificaciones.add(modificacion);
            }
        }

        detalle.setModificaciones(
            new LinkedHashSet<>(modificaciones)
        );

        BigDecimal precioUnitarioFinal =
            producto.getPrecio().add(precioModificaciones);

        BigDecimal subtotal = precioUnitarioFinal.multiply(
            BigDecimal.valueOf(detalleRequest.cantidad())
        );

        detalle.setSubtotal(subtotal);

        return detalle;
    }

    // =========================================================
    // VALIDAR MODIFICACIONES
    // =========================================================

    private void validarModificacion(
        Producto producto,
        Ingrediente ingrediente,
        TipoModificacion tipo
    ) {

        // QUITAR: el ingrediente debe formar parte
        // de la receta original del producto.
        if (tipo == TipoModificacion.QUITAR) {

            if (!producto.getIngredientes().contains(ingrediente)) {
                throw new IllegalArgumentException(
                    "El ingrediente " + ingrediente.getNombre()
                        + " no forma parte de la receta original"
                );
            }

            return;
        }

        // AGREGAR y EXTRA: deben estar autorizados
        // en la configuración de la categoría.
        validarOpcionCategoria(producto, ingrediente, tipo);
    }

    private void validarOpcionCategoria(
        Producto producto,
        Ingrediente ingrediente,
        TipoModificacion tipo
    ) {

        TipoOpcionCategoria tipoOpcion;

        if (tipo == TipoModificacion.AGREGAR) {
            tipoOpcion = TipoOpcionCategoria.AGREGAR;
        } else if (tipo == TipoModificacion.EXTRA) {
            tipoOpcion = TipoOpcionCategoria.EXTRA;
        } else {
            throw new IllegalArgumentException(
                "Tipo de modificación no válido: " + tipo
            );
        }

        if (producto.getCategoria() == null) {
            throw new IllegalArgumentException(
                "El producto " + producto.getNombre()
                    + " no tiene una categoría asignada"
            );
        }

        boolean permitido =
            categoriaOpcionRepository
                .existsByCategoria_IdAndIngrediente_IdAndTipoOpcion(
                    producto.getCategoria().getId(),
                    ingrediente.getId(),
                    tipoOpcion
                );

        if (!permitido) {
            throw new IllegalArgumentException(
                "El ingrediente " + ingrediente.getNombre()
                    + " no está permitido como "
                    + tipo.name()
                    + " en la categoría "
                    + producto.getCategoria().getNombre()
            );
        }
    }

    // =========================================================
    // LISTAR PEDIDOS
    // =========================================================

    @Transactional(readOnly = true)
    public List<PedidoDetalleResponseDTO> listarPedidos() {

        return pedidoRepository.findAllByOrderByFechaCreacionDesc()
            .stream()
            .map(this::convertirARespuestaDetallada)
            .toList();
    }

    // =========================================================
    // CONSULTAR PEDIDO
    // =========================================================

    @Transactional(readOnly = true)
    public PedidoDetalleResponseDTO obtenerPorId(Long id) {

        Pedido pedido = pedidoRepository.findWithDetallesById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "No se encontró el pedido con ID: " + id
            ));

        return convertirARespuestaDetallada(pedido);
    }

    // =========================================================
    // ACTUALIZAR PEDIDO
    // =========================================================

    @Transactional
    public PedidoDetalleResponseDTO actualizarPedido(
        Long id,
        PedidoRequestDTO request
    ) {

        Pedido pedido = pedidoRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "No se encontró el pedido con ID: " + id
            ));

        if (pedido.getEstado() != EstadoPedido.PENDIENTE) {
            throw new IllegalArgumentException(
                "Solo se pueden actualizar pedidos pendientes"
            );
        }

        if (request.detalles() == null || request.detalles().isEmpty()) {
            throw new IllegalArgumentException(
                "El pedido debe contener al menos un producto"
            );
        }

        pedido.setFormaPago(request.formaPago());

        List<DetallePedido> nuevosDetalles = new ArrayList<>();

        BigDecimal totalPedido = BigDecimal.ZERO;

        for (DetallePedidoRequestDTO detalleRequest : request.detalles()) {

            DetallePedido detalle = construirDetalle(
                pedido,
                detalleRequest
            );

            nuevosDetalles.add(detalle);
            totalPedido = totalPedido.add(detalle.getSubtotal());
        }

        // Se conservan las relaciones existentes con orphanRemoval.
        pedido.getDetalles().clear();
        pedido.getDetalles().addAll(nuevosDetalles);

        pedido.setTotal(totalPedido);

        Pedido pedidoActualizado = pedidoRepository.save(pedido);

        return convertirARespuestaDetallada(pedidoActualizado);
    }

    // =========================================================
    // ELIMINAR PEDIDO
    // =========================================================

    @Transactional
    public void eliminarPedido(Long id) {

        Pedido pedido = pedidoRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "No se encontró el pedido con ID: " + id
            ));

        if (pedido.getEstado() != EstadoPedido.PENDIENTE) {
            throw new IllegalArgumentException(
                "Solo se pueden eliminar pedidos pendientes"
            );
        }

        pedidoRepository.delete(pedido);
    }

    // =========================================================
    // FILTRAR POR ESTADO
    // =========================================================

    @Transactional(readOnly = true)
    public List<PedidoDetalleResponseDTO> listarPorEstado(
        EstadoPedido estado
    ) {

        return pedidoRepository
            .findByEstadoOrderByFechaCreacionDesc(estado)
            .stream()
            .map(this::convertirARespuestaDetallada)
            .toList();
    }

    // =========================================================
    // HISTORIAL DE ESTADOS
    // =========================================================

    @Transactional(readOnly = true)
    public List<HistorialEstadoResponseDTO> consultarHistorial(
        Long pedidoId
    ) {

        if (!pedidoRepository.existsById(pedidoId)) {
            throw new ResourceNotFoundException(
                "No se encontró el pedido con ID: " + pedidoId
            );
        }

        return historialEstadoRepository
            .findByPedido_IdOrderByFechaCambioAsc(pedidoId)
            .stream()
            .map(historial -> new HistorialEstadoResponseDTO(
                historial.getId(),
                historial.getPedido().getId(),
                historial.getPedido().getFolio(),
                historial.getUsuario() != null
                    ? historial.getUsuario().getNombre()
                    : "Sistema",
                historial.getEstadoAnterior() != null
                    ? historial.getEstadoAnterior().name()
                    : null,
                historial.getEstadoNuevo().name(),
                historial.getFechaCambio()
            ))
            .toList();
    }

    // =========================================================
    // ACTUALIZAR ESTADO
    // =========================================================

    @Transactional
    public PedidoDetalleResponseDTO actualizarEstado(
        Long pedidoId,
        EstadoPedido nuevoEstado
    ) {

        Pedido pedido = pedidoRepository.findById(pedidoId)
            .orElseThrow(() -> new ResourceNotFoundException(
                "No se encontró el pedido con ID: " + pedidoId
            ));

        if (nuevoEstado == null) {
            throw new IllegalArgumentException(
                "Debes especificar el nuevo estado"
            );
        }

        EstadoPedido estadoAnterior = pedido.getEstado();

        Authentication autenticacion =
            SecurityContextHolder.getContext().getAuthentication();

        if (autenticacion == null
                || !autenticacion.isAuthenticated()
                || autenticacion.getName() == null) {

            throw new IllegalArgumentException(
                "No hay un usuario autenticado"
            );
        }

        Usuario usuario = usuarioRepository
            .findByCorreo(autenticacion.getName())
            .orElseThrow(() -> new ResourceNotFoundException(
                "No se encontró el usuario autenticado"
            ));

        if (!Boolean.TRUE.equals(usuario.getActivo())) {
            throw new IllegalArgumentException(
                "El usuario se encuentra desactivado"
            );
        }

        // Validar transición de estado.
        boolean transicionPermitida = switch (estadoAnterior) {

            case PENDIENTE ->
                nuevoEstado == EstadoPedido.EN_PREPARACION
                    || nuevoEstado == EstadoPedido.CANCELADO;

            case EN_PREPARACION ->
                nuevoEstado == EstadoPedido.LISTO
                    || nuevoEstado == EstadoPedido.CANCELADO;

            case LISTO ->
                nuevoEstado == EstadoPedido.ENTREGADO;

            case ENTREGADO, CANCELADO -> false;
        };

        if (!transicionPermitida) {
            throw new IllegalArgumentException(
                "No se permite cambiar el estado de "
                    + estadoAnterior + " a " + nuevoEstado
            );
        }

        // Validar permisos según el rol.
        RolUsuario rol = usuario.getRol();

        if ((nuevoEstado == EstadoPedido.EN_PREPARACION
                || nuevoEstado == EstadoPedido.LISTO)
                && rol != RolUsuario.COCINERO) {

            throw new IllegalArgumentException(
                "Solo un cocinero puede iniciar o finalizar la preparación"
            );
        }

        if ((nuevoEstado == EstadoPedido.ENTREGADO
                || nuevoEstado == EstadoPedido.CANCELADO)
                && rol != RolUsuario.ADMIN) {

            throw new IllegalArgumentException(
                "Solo un administrador puede entregar o cancelar pedidos"
            );
        }

        // Actualizar datos del pedido.
        pedido.setEstado(nuevoEstado);

        if (nuevoEstado == EstadoPedido.EN_PREPARACION) {
            pedido.setUsuarioCocineroId(usuario.getId());
        }

        if (nuevoEstado == EstadoPedido.ENTREGADO) {
            pedido.setFechaEntrega(OffsetDateTime.now());
        }

        // Registrar historial.
        HistorialEstado historial = new HistorialEstado();

        historial.setPedido(pedido);
        historial.setUsuario(usuario);
        historial.setEstadoAnterior(estadoAnterior);
        historial.setEstadoNuevo(nuevoEstado);

        historialEstadoRepository.save(historial);

        // Guardar el pedido antes de crear las notificaciones.
        Pedido pedidoActualizado = pedidoRepository.save(pedido);

        // Generar notificaciones según el nuevo estado.
        notificarCambioEstado(pedidoActualizado, nuevoEstado);

        return convertirARespuestaDetallada(pedidoActualizado);
    }

    // =========================================================
    // NOTIFICACIONES POR CAMBIO DE ESTADO
    // =========================================================

    private void notificarCambioEstado(
        Pedido pedido,
        EstadoPedido nuevoEstado
    ) {

        switch (nuevoEstado) {

            case EN_PREPARACION:

                notificarAdministrador(
                    pedido,
                    "El pedido " + pedido.getFolio()
                        + " comenzó a prepararse."
                );

                break;

            case LISTO:

                notificarAdministrador(
                    pedido,
                    "El pedido " + pedido.getFolio()
                        + " está listo para ser entregado."
                );

                break;

            case ENTREGADO:

                notificarCocineros(
                    pedido,
                    "El pedido " + pedido.getFolio()
                        + " fue entregado al cliente."
                );

                break;

            case CANCELADO:

                notificarCocineros(
                    pedido,
                    "El pedido " + pedido.getFolio()
                        + " fue cancelado."
                );

                break;

            default:
                break;
        }
    }

    private void notificarAdministrador(
        Pedido pedido,
        String mensaje
    ) {

        Usuario administrador = usuarioRepository
            .findById(pedido.getUsuarioAdminId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "No se encontró el administrador del pedido"
            ));

        crearNotificacion(pedido, administrador, mensaje);
    }

    // =========================================================
    // FOLIO
    // =========================================================

    private String generarFolio() {

        return "PED-" + UUID.randomUUID()
            .toString()
            .replace("-", "")
            .substring(0, 26);
    }

    // =========================================================
    // CONVERTIR RESPUESTAS
    // =========================================================

    private PedidoResponseDTO convertirAResponseDTO(Pedido pedido) {

        return new PedidoResponseDTO(
            pedido.getId(),
            pedido.getFolio(),
            pedido.getEstado(),
            pedido.getFormaPago(),
            pedido.getTotal(),
            pedido.getFechaCreacion(),
            pedido.getDetalles().size()
        );
    }

    private PedidoDetalleResponseDTO convertirARespuestaDetallada(
        Pedido pedido
    ) {

        List<DetallePedidoResponseDTO> detalles =
            pedido.getDetalles()
                .stream()
                .map(detalle -> {

                    List<ModificacionResponseDTO> modificaciones =
                        detalle.getModificaciones()
                            .stream()
                            .map(modificacion ->
                                new ModificacionResponseDTO(
                                    modificacion.getId(),
                                    modificacion.getNombreIngrediente(),
                                    modificacion.getTipoModificacion(),
                                    modificacion.getAjustePrecio()
                                )
                            )
                            .toList();

                    return new DetallePedidoResponseDTO(
                        detalle.getId(),
                        detalle.getProducto() != null
                            ? detalle.getProducto().getId()
                            : null,
                        detalle.getNombreProducto(),
                        detalle.getCantidad(),
                        detalle.getPrecioUnitario(),
                        detalle.getSubtotal(),
                        detalle.getTerminoCoccion(),
                        detalle.getIndicaciones(),
                        modificaciones
                    );
                })
                .toList();

        return new PedidoDetalleResponseDTO(
            pedido.getId(),
            pedido.getFolio(),
            pedido.getEstado(),
            pedido.getFormaPago(),
            pedido.getTotal(),
            pedido.getFechaCreacion(),
            detalles
        );
    }

    // =========================================================
    // CREAR NOTIFICACIONES
    // =========================================================

    private void crearNotificacion(
        Pedido pedido,
        Usuario destinatario,
        String mensaje
    ) {

        Notificacion notificacion = new Notificacion();

        notificacion.setPedido(pedido);
        notificacion.setUsuarioDestino(destinatario);
        notificacion.setMensaje(mensaje);
        notificacion.setLeida(false);

        notificacionRepository.save(notificacion);
    }

    private void notificarCocineros(
        Pedido pedido,
        String mensaje
    ) {

        List<Usuario> cocineros =
            usuarioRepository.findByRolAndActivoTrue(RolUsuario.COCINERO);

        for (Usuario cocinero : cocineros) {
            crearNotificacion(pedido, cocinero, mensaje);
        }
    }
}

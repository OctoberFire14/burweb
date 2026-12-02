package com.hamburgueseria.backend.controller;

import com.hamburgueseria.backend.dto.PedidoRequestDTO;
import com.hamburgueseria.backend.dto.PedidoResponseDTO;
import com.hamburgueseria.backend.model.enums.EstadoPedido;
import com.hamburgueseria.backend.dto.PedidoDetalleResponseDTO;
import com.hamburgueseria.backend.dto.EstadoPedidoRequestDTO;
import com.hamburgueseria.backend.dto.HistorialEstadoResponseDTO;
import com.hamburgueseria.backend.service.PedidoService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
@RequiredArgsConstructor
public class PedidoController {

    private final PedidoService pedidoService;

    // Registrar un pedido
    @PostMapping
    public ResponseEntity<PedidoResponseDTO> registrar(
            @Valid @RequestBody PedidoRequestDTO request) {

        PedidoResponseDTO respuesta =
            pedidoService.registrarPedido(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(respuesta);
    }

    // Consultar todos los pedidos
    @GetMapping
    public ResponseEntity<List<PedidoDetalleResponseDTO>> listar(
            @RequestParam(required = false) EstadoPedido estado) {

        if (estado == null) {
            return ResponseEntity.ok(
                pedidoService.listarPedidos()
            );
        }

        return ResponseEntity.ok(
            pedidoService.listarPorEstado(estado)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<PedidoDetalleResponseDTO> obtenerPorId(
            @PathVariable Long id) {

        return ResponseEntity.ok(pedidoService.obtenerPorId(id));
    }

    // Actualizar un pedido
    @PutMapping("/{id}")
    public ResponseEntity<PedidoDetalleResponseDTO> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody PedidoRequestDTO request) {

        return ResponseEntity.ok(
            pedidoService.actualizarPedido(id, request)
        );
    }

    @PatchMapping("/{id}/estado")
    public ResponseEntity<PedidoDetalleResponseDTO> actualizarEstado(
            @PathVariable Long id,
            @Valid @RequestBody EstadoPedidoRequestDTO request) {

        return ResponseEntity.ok(
            pedidoService.actualizarEstado(id, request.estado())
        );
    }

    // Eliminar un pedido
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        pedidoService.eliminarPedido(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/historial")
    public ResponseEntity<List<HistorialEstadoResponseDTO>> consultarHistorial(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            pedidoService.consultarHistorial(id)
        );
    }
}

package com.hamburgueseria.backend.controller;

import com.hamburgueseria.backend.dto.NotificacionResponseDTO;
import com.hamburgueseria.backend.service.NotificacionService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notificaciones")
@RequiredArgsConstructor
public class NotificacionController {

    private final NotificacionService notificacionService;

    // Consultar todas las notificaciones
    @GetMapping
    public ResponseEntity<List<NotificacionResponseDTO>> listar() {

        return ResponseEntity.ok(
            notificacionService.listar()
        );
    }

    // Consultar notificaciones no leídas
    @GetMapping("/no-leidas")
    public ResponseEntity<List<NotificacionResponseDTO>> listarNoLeidas() {

        return ResponseEntity.ok(
            notificacionService.listarNoLeidas()
        );
    }

    // Consultar cantidad de notificaciones no leídas
    @GetMapping("/no-leidas/conteo")
    public ResponseEntity<Long> contarNoLeidas() {

        return ResponseEntity.ok(
            notificacionService.contarNoLeidas()
        );
    }

    // Marcar notificación como leída
    @PatchMapping("/{id}/leer")
    public ResponseEntity<NotificacionResponseDTO> marcarComoLeida(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            notificacionService.marcarComoLeida(id)
        );
    }
}

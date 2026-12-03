package com.hamburgueseria.backend.controller;

import com.hamburgueseria.backend.dto.*;
import com.hamburgueseria.backend.service.ProductoOpcionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/productos/{productoId}/opciones")
@RequiredArgsConstructor
public class ProductoOpcionController {
    private final ProductoOpcionService service;

    @GetMapping
    public ResponseEntity<List<ProductoOpcionResponseDTO>> listar(@PathVariable Long productoId) {
        return ResponseEntity.ok(service.listar(productoId));
    }

    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ProductoOpcionResponseDTO>> actualizar(
        @PathVariable Long productoId, @Valid @RequestBody ProductoOpcionesActualizarDTO request) {
        return ResponseEntity.ok(service.actualizar(productoId, request.opciones()));
    }
}

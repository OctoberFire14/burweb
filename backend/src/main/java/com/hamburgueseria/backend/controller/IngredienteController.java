package com.hamburgueseria.backend.controller;

import com.hamburgueseria.backend.dto.IngredienteRequestDTO;
import com.hamburgueseria.backend.dto.IngredienteResponseDTO;

import com.hamburgueseria.backend.service.IngredienteService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/ingredientes")
public class IngredienteController {

    private final IngredienteService ingredienteService;

    public IngredienteController(IngredienteService ingredienteService) {
        this.ingredienteService = ingredienteService;
    }

    // Obtener todos
    @GetMapping
    public ResponseEntity<List<IngredienteResponseDTO>> obtenerTodos() {

        return ResponseEntity.ok(
            ingredienteService.obtenerTodos()
        );
    }

    // Obtener activos
    @GetMapping("/activos")
    public ResponseEntity<List<IngredienteResponseDTO>> obtenerActivos() {

        return ResponseEntity.ok(
            ingredienteService.obtenerActivos()
        );
    }

    // Obtener por ID
    @GetMapping("/{id}")
    public ResponseEntity<IngredienteResponseDTO> obtenerPorId(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            ingredienteService.obtenerPorId(id)
        );
    }

    // Crear
    @PostMapping
    public ResponseEntity<IngredienteResponseDTO> crear(
            @Valid @RequestBody IngredienteRequestDTO datos) {

        IngredienteResponseDTO creado = ingredienteService.crear(datos);

        URI ubicacion = URI.create(
            "/api/ingredientes/" + creado.id()
        );

        return ResponseEntity
                .created(ubicacion)
                .body(creado);
    }

    // Actualizar
    @PutMapping("/{id}")
    public ResponseEntity<IngredienteResponseDTO> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody IngredienteRequestDTO datos) {

        return ResponseEntity.ok(
            ingredienteService.actualizar(id, datos)
        );
    }

    // Eliminar
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id) {

        ingredienteService.eliminar(id);

        return ResponseEntity.noContent().build();
    }
}
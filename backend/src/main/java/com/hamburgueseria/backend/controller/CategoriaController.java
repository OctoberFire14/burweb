package com.hamburgueseria.backend.controller;

import com.hamburgueseria.backend.dto.CategoriaRequestDTO;
import com.hamburgueseria.backend.dto.CategoriaResponseDTO;

import com.hamburgueseria.backend.service.CategoriaService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/categorias")
public class CategoriaController {

    private final CategoriaService categoriaService;

    public CategoriaController(CategoriaService categoriaService) {
        this.categoriaService = categoriaService;
    }

    // Obtener todas las categorias
    @GetMapping
    public ResponseEntity<List<CategoriaResponseDTO>> obtenerTodas() {

        return ResponseEntity.ok(
            categoriaService.obtenerTodas()
        );
    }

    // Obtener una categoria por ID
    @GetMapping("/{id}")
    public ResponseEntity<CategoriaResponseDTO> obtenerPorId(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            categoriaService.obtenerPorId(id)
        );
    }

    // Registrar una categoria
    @PostMapping
    public ResponseEntity<CategoriaResponseDTO> crear(
            @Valid @RequestBody CategoriaRequestDTO datos) {

        CategoriaResponseDTO creada = categoriaService.crear(datos);

        URI ubicacion = URI.create(
            "/api/categorias/" + creada.id()
        );

        return ResponseEntity
                .created(ubicacion)
                .body(creada);
    }

    // Actualizar una categoria
    @PutMapping("/{id}")
    public ResponseEntity<CategoriaResponseDTO> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody CategoriaRequestDTO datos) {

        return ResponseEntity.ok(
            categoriaService.actualizar(id, datos)
        );
    }

    // Eliminar una categoria
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id) {

        categoriaService.eliminar(id);

        return ResponseEntity.noContent().build();
    }
}
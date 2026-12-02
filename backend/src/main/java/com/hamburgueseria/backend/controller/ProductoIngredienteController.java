package com.hamburgueseria.backend.controller;

import com.hamburgueseria.backend.dto.ProductoIngredientesRequestDTO;
import com.hamburgueseria.backend.dto.ProductoIngredientesResponseDTO;

import com.hamburgueseria.backend.service.ProductoIngredienteService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/productos/{productoId}/ingredientes")
public class ProductoIngredienteController {

    private final ProductoIngredienteService productoIngredienteService;

    public ProductoIngredienteController(
            ProductoIngredienteService productoIngredienteService) {

        this.productoIngredienteService = productoIngredienteService;
    }

    // Consultar ingredientes de un producto
    @GetMapping
    public ResponseEntity<ProductoIngredientesResponseDTO> obtenerIngredientes(
            @PathVariable Long productoId) {

        return ResponseEntity.ok(
            productoIngredienteService.obtenerIngredientes(productoId)
        );
    }

    // Asignar o reemplazar ingredientes
    @PutMapping
    public ResponseEntity<ProductoIngredientesResponseDTO> asignarIngredientes(
            @PathVariable Long productoId,
            @Valid @RequestBody ProductoIngredientesRequestDTO datos) {

        return ResponseEntity.ok(
            productoIngredienteService.asignarIngredientes(
                productoId,
                datos.ingredienteIds()
            )
        );
    }
}

package com.hamburgueseria.backend.controller;

import com.hamburgueseria.backend.dto.ProductoRequestDTO;
import com.hamburgueseria.backend.dto.ProductoResponseDTO;
import com.hamburgueseria.backend.service.ProductoService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/productos")
public class ProductoController {

    private final ProductoService productoService;

    public ProductoController(ProductoService productoService) {
        this.productoService = productoService;
    }

    // Consultar todos los productos
    @GetMapping
    public List<ProductoResponseDTO> obtenerTodos() {
        return productoService.obtenerTodos();
    }

    // Consultar productos disponibles
    @GetMapping("/disponibles")
    public List<ProductoResponseDTO> obtenerDisponibles() {
        return productoService.obtenerDisponibles();
    }

    // Consultar productos por categoria
    @GetMapping("/categoria/{categoriaId}")
    public List<ProductoResponseDTO> obtenerPorCategoria(
            @PathVariable Long categoriaId) {

        return productoService.obtenerPorCategoria(categoriaId);
    }

    // Consultar un producto por ID
    @GetMapping("/{id}")
    public ProductoResponseDTO obtenerPorId(@PathVariable Long id) {
        return productoService.obtenerPorId(id);
    }

    // Registrar un producto
    @PostMapping
    public ProductoResponseDTO crear(
            @Valid @RequestBody ProductoRequestDTO datos) {

        return productoService.crear(datos);
    }

    // Actualizar un producto
    @PutMapping("/{id}")
    public ProductoResponseDTO actualizar(
            @PathVariable Long id,
            @Valid @RequestBody ProductoRequestDTO datos) {

        return productoService.actualizar(id, datos);
    }

    // Eliminar un producto
    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        productoService.eliminar(id);
    }
}

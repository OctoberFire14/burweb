package com.hamburgueseria.backend.service;

import com.hamburgueseria.backend.dto.ProductoIngredientesResponseDTO;
import com.hamburgueseria.backend.dto.IngredienteResponseDTO;

import com.hamburgueseria.backend.exception.ResourceNotFoundException;

import com.hamburgueseria.backend.model.Producto;
import com.hamburgueseria.backend.model.Ingrediente;

import com.hamburgueseria.backend.repository.ProductoRepository;
import com.hamburgueseria.backend.repository.IngredienteRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.HashSet;
import java.util.LinkedHashSet;

@Service
@Transactional
public class ProductoIngredienteService {

    private final ProductoRepository productoRepository;
    private final IngredienteRepository ingredienteRepository;

    public ProductoIngredienteService(
            ProductoRepository productoRepository,
            IngredienteRepository ingredienteRepository) {

        this.productoRepository = productoRepository;
        this.ingredienteRepository = ingredienteRepository;
    }

    // Consultar ingredientes de un producto
    @Transactional(readOnly = true)
    public ProductoIngredientesResponseDTO obtenerIngredientes(Long productoId) {

        Producto producto = buscarProducto(productoId);

        List<IngredienteResponseDTO> ingredientes = producto.getIngredientes()
                .stream()
                .sorted((a, b) -> a.getNombre().compareToIgnoreCase(b.getNombre()))
                .map(this::convertirAResponseDTO)
                .toList();

        return new ProductoIngredientesResponseDTO(
            producto.getId(),
            producto.getNombre(),
            ingredientes
        );
    }

    // Reemplazar ingredientes de un producto
    public ProductoIngredientesResponseDTO asignarIngredientes(
            Long productoId,
            List<Long> ingredienteIds) {

        Producto producto = buscarProducto(productoId);

        // Evitar IDs repetidos
        Set<Long> idsUnicos = new HashSet<>(ingredienteIds);

        if (idsUnicos.size() != ingredienteIds.size()) {
            throw new IllegalArgumentException(
                "La lista contiene ingredientes duplicados"
            );
        }

        // Buscar los ingredientes solicitados
        List<Ingrediente> ingredientesEncontrados =
                ingredienteRepository.findAllById(ingredienteIds);

        // Comprobar que todos existan
        if (ingredientesEncontrados.size() != ingredienteIds.size()) {
            throw new ResourceNotFoundException(
                "Uno o varios ingredientes no existen"
            );
        }

        // Comprobar que todos estén activos
        for (Ingrediente ingrediente : ingredientesEncontrados) {

            if (!Boolean.TRUE.equals(ingrediente.getActivo())) {
                throw new IllegalArgumentException(
                    "El ingrediente " + ingrediente.getNombre()
                    + " no esta activo"
                );
            }
        }

        // Crear colección sin duplicados
        Set<Ingrediente> nuevosIngredientes =
                new LinkedHashSet<>(ingredientesEncontrados);

        // Reemplazar las relaciones anteriores
        producto.getIngredientes().clear();
        producto.getIngredientes().addAll(nuevosIngredientes);

        productoRepository.save(producto);

        return obtenerIngredientes(productoId);
    }

    // Buscar producto
    private Producto buscarProducto(Long id) {

        return productoRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Producto no encontrado con ID: " + id
                    )
                );
    }

    // Convertir ingrediente a DTO
    private IngredienteResponseDTO convertirAResponseDTO(
            Ingrediente ingrediente) {

        return new IngredienteResponseDTO(
            ingrediente.getId(),
            ingrediente.getNombre(),
            ingrediente.getDescripcion(),
            ingrediente.getActivo(),
            ingrediente.getPrecioExtra()
        );
    }
}
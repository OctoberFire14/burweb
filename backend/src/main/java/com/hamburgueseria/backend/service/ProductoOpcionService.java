package com.hamburgueseria.backend.service;

import com.hamburgueseria.backend.dto.*;
import com.hamburgueseria.backend.exception.ResourceNotFoundException;
import com.hamburgueseria.backend.model.*;
import com.hamburgueseria.backend.model.enums.TipoOpcionProducto;
import com.hamburgueseria.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ProductoOpcionService {
    private final ProductoOpcionRepository opcionRepository;
    private final ProductoRepository productoRepository;
    private final IngredienteRepository ingredienteRepository;

    @Transactional(readOnly = true)
    public List<ProductoOpcionResponseDTO> listar(Long productoId) {
        if (!productoRepository.existsById(productoId)) {
            throw new ResourceNotFoundException("No se encontró el producto con ID: " + productoId);
        }
        return opcionRepository.findByProducto_IdOrderByIdAsc(productoId)
            .stream().map(this::toDTO).toList();
    }

    @Transactional
    public List<ProductoOpcionResponseDTO> actualizar(Long productoId, List<ProductoOpcionRequestDTO> opciones) {
        Producto producto = productoRepository.findById(productoId)
            .orElseThrow(() -> new ResourceNotFoundException("No se encontró el producto con ID: " + productoId));

        Set<String> claves = new HashSet<>();
        List<ProductoOpcion> nuevas = new ArrayList<>();
        for (ProductoOpcionRequestDTO dto : opciones) {
            String clave = dto.ingredienteId() + ":" + dto.tipoOpcion();
            if (!claves.add(clave)) {
                throw new IllegalArgumentException("El ingrediente está duplicado en el mismo tipo de opción.");
            }
            Ingrediente ingrediente = ingredienteRepository.findById(dto.ingredienteId())
                .orElseThrow(() -> new ResourceNotFoundException("No se encontró el ingrediente con ID: " + dto.ingredienteId()));
            if (!Boolean.TRUE.equals(ingrediente.getActivo())) {
                throw new IllegalArgumentException("El ingrediente " + ingrediente.getNombre() + " está inactivo.");
            }
            if (dto.tipoOpcion() == TipoOpcionProducto.EXTRA &&
                (ingrediente.getPrecioExtra() == null || ingrediente.getPrecioExtra().signum() < 0)) {
                throw new IllegalArgumentException("El ingrediente no tiene un precio de extra válido.");
            }
            nuevas.add(ProductoOpcion.builder().producto(producto).ingrediente(ingrediente).tipoOpcion(dto.tipoOpcion()).build());
        }

        opcionRepository.deleteByProducto_Id(productoId);
        opcionRepository.flush();
        return opcionRepository.saveAll(nuevas).stream().map(this::toDTO).toList();
    }

    private ProductoOpcionResponseDTO toDTO(ProductoOpcion opcion) {
        Ingrediente ingrediente = opcion.getIngrediente();
        return new ProductoOpcionResponseDTO(opcion.getId(), ingrediente.getId(), ingrediente.getNombre(),
            opcion.getTipoOpcion(), ingrediente.getPrecioExtra(), Boolean.TRUE.equals(ingrediente.getActivo()));
    }
}

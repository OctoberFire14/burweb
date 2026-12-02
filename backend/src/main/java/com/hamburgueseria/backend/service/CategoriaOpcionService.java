
package com.hamburgueseria.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.hamburgueseria.backend.dto.CategoriaOpcionRequestDTO;
import com.hamburgueseria.backend.dto.CategoriaOpcionResponseDTO;
import com.hamburgueseria.backend.model.Categoria;
import com.hamburgueseria.backend.model.CategoriaOpcion;
import com.hamburgueseria.backend.model.Ingrediente;
import com.hamburgueseria.backend.model.enums.TipoOpcionCategoria;
import com.hamburgueseria.backend.exception.ResourceNotFoundException;
import com.hamburgueseria.backend.repository.CategoriaOpcionRepository;
import com.hamburgueseria.backend.repository.CategoriaRepository;
import com.hamburgueseria.backend.repository.IngredienteRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CategoriaOpcionService {

    private final CategoriaOpcionRepository categoriaOpcionRepository;
    private final CategoriaRepository categoriaRepository;
    private final IngredienteRepository ingredienteRepository;

    @Transactional(readOnly = true)
    public List<CategoriaOpcionResponseDTO> listarPorCategoria(Long categoriaId) {

        if (!categoriaRepository.existsById(categoriaId)) {
            throw new ResourceNotFoundException(
                "No se encontró la categoría con ID: " + categoriaId
            );
        }

        return categoriaOpcionRepository
            .findByCategoria_IdOrderByIdAsc(categoriaId)
            .stream()
            .map(this::convertirDTO)
            .toList();
    }

    @Transactional
    public List<CategoriaOpcionResponseDTO> actualizarOpciones(
        Long categoriaId,
        List<CategoriaOpcionRequestDTO> opciones
    ) {

        Categoria categoria = categoriaRepository.findById(categoriaId)
            .orElseThrow(() -> new ResourceNotFoundException(
                "No se encontró la categoría con ID: " + categoriaId
            ));

        // Validar antes de reemplazar las asociaciones existentes.
        for (CategoriaOpcionRequestDTO opcion : opciones) {

            Ingrediente ingrediente = ingredienteRepository.findById(
                opcion.ingredienteId()
            ).orElseThrow(() -> new ResourceNotFoundException(
                "No se encontró el ingrediente con ID: " + opcion.ingredienteId()
            ));

            if (!ingrediente.getActivo()) {
                throw new IllegalArgumentException(
                    "El ingrediente " + ingrediente.getNombre() + " está inactivo."
                );
            }

            if (opcion.tipoOpcion() == TipoOpcionCategoria.EXTRA
                    && ingrediente.getPrecioExtra() == null) {
                throw new IllegalArgumentException(
                    "El ingrediente no tiene un precio de extra configurado."
                );
            }
        }

        categoriaOpcionRepository.deleteByCategoria_Id(categoriaId);

        List<CategoriaOpcion> nuevasOpciones = opciones.stream()
            .map(opcion -> {
                Ingrediente ingrediente = ingredienteRepository
                    .findById(opcion.ingredienteId())
                    .orElseThrow();

                return CategoriaOpcion.builder()
                    .categoria(categoria)
                    .ingrediente(ingrediente)
                    .tipoOpcion(opcion.tipoOpcion())
                    .build();
            })
            .toList();

        return categoriaOpcionRepository.saveAll(nuevasOpciones)
            .stream()
            .map(this::convertirDTO)
            .toList();
    }

    private CategoriaOpcionResponseDTO convertirDTO(CategoriaOpcion opcion) {

        Ingrediente ingrediente = opcion.getIngrediente();

        return new CategoriaOpcionResponseDTO(
            opcion.getId(),
            ingrediente.getId(),
            ingrediente.getNombre(),
            opcion.getTipoOpcion(),
            ingrediente.getPrecioExtra(),
            ingrediente.getActivo()
        );
    }
}

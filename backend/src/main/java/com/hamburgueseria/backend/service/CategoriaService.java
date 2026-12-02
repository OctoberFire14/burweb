package com.hamburgueseria.backend.service;

import com.hamburgueseria.backend.dto.CategoriaRequestDTO;
import com.hamburgueseria.backend.dto.CategoriaResponseDTO;

import com.hamburgueseria.backend.exception.ResourceNotFoundException;
import com.hamburgueseria.backend.exception.ResourceAlreadyExistsException;

import com.hamburgueseria.backend.model.Categoria;
import com.hamburgueseria.backend.repository.CategoriaRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    public CategoriaService(CategoriaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    // Obtener todas las categorias
    @Transactional(readOnly = true)
    public List<CategoriaResponseDTO> obtenerTodas() {

        return categoriaRepository.findAll()
                .stream()
                .map(this::convertirAResponseDTO)
                .toList();
    }

    // Obtener una categoria por ID
    @Transactional(readOnly = true)
    public CategoriaResponseDTO obtenerPorId(Long id) {

        Categoria categoria = buscarCategoria(id);

        return convertirAResponseDTO(categoria);
    }

    // Registrar una categoria
    public CategoriaResponseDTO crear(CategoriaRequestDTO datos) {

        String nombre = datos.nombre().trim();

        if (categoriaRepository.existsByNombre(nombre)) {
            throw new ResourceAlreadyExistsException(
                "Ya existe una categoria con el nombre: " + nombre
            );
        }

        Categoria categoria = new Categoria();

        categoria.setNombre(nombre);
        categoria.setDescripcion(datos.descripcion());
        categoria.setActiva(datos.activa());

        Categoria guardada = categoriaRepository.save(categoria);

        return convertirAResponseDTO(guardada);
    }

    // Actualizar una categoria
    public CategoriaResponseDTO actualizar(
            Long id,
            CategoriaRequestDTO datos) {

        Categoria categoria = buscarCategoria(id);

        String nombre = datos.nombre().trim();

        if (categoriaRepository.existsByNombreAndIdNot(nombre, id)) {
            throw new ResourceAlreadyExistsException(
                "Ya existe otra categoria con el nombre: " + nombre
            );
        }

        categoria.setNombre(nombre);
        categoria.setDescripcion(datos.descripcion());
        categoria.setActiva(datos.activa());

        Categoria actualizada = categoriaRepository.save(categoria);

        return convertirAResponseDTO(actualizada);
    }

    // Eliminar una categoria
    public void eliminar(Long id) {

        Categoria categoria = buscarCategoria(id);

        categoriaRepository.delete(categoria);
    }

    // Buscar una categoria por ID
    private Categoria buscarCategoria(Long id) {

        return categoriaRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Categoria no encontrada con ID: " + id
                    )
                );
    }

    // Convertir entidad a DTO de respuesta
    private CategoriaResponseDTO convertirAResponseDTO(Categoria categoria) {

        return new CategoriaResponseDTO(
            categoria.getId(),
            categoria.getNombre(),
            categoria.getDescripcion(),
            categoria.getActiva()
        );
    }
}
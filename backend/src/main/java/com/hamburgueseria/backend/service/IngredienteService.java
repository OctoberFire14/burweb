package com.hamburgueseria.backend.service;

import com.hamburgueseria.backend.dto.IngredienteRequestDTO;
import com.hamburgueseria.backend.dto.IngredienteResponseDTO;

import com.hamburgueseria.backend.exception.ResourceNotFoundException;
import com.hamburgueseria.backend.exception.ResourceAlreadyExistsException;

import com.hamburgueseria.backend.model.Ingrediente;
import com.hamburgueseria.backend.repository.IngredienteRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class IngredienteService {

    private final IngredienteRepository ingredienteRepository;

    public IngredienteService(IngredienteRepository ingredienteRepository) {
        this.ingredienteRepository = ingredienteRepository;
    }

    // Obtener todos los ingredientes
    @Transactional(readOnly = true)
    public List<IngredienteResponseDTO> obtenerTodos() {

        return ingredienteRepository.findAll()
                .stream()
                .map(this::convertirAResponseDTO)
                .toList();
    }

    // Obtener ingredientes activos
    @Transactional(readOnly = true)
    public List<IngredienteResponseDTO> obtenerActivos() {

        return ingredienteRepository.findByActivoTrue()
                .stream()
                .map(this::convertirAResponseDTO)
                .toList();
    }

    // Obtener ingrediente por ID
    @Transactional(readOnly = true)
    public IngredienteResponseDTO obtenerPorId(Long id) {

        Ingrediente ingrediente = buscarIngrediente(id);

        return convertirAResponseDTO(ingrediente);
    }

    // Crear ingrediente
    public IngredienteResponseDTO crear(IngredienteRequestDTO datos) {

        String nombre = datos.nombre().trim();

        if (ingredienteRepository.existsByNombre(nombre)) {
            throw new ResourceAlreadyExistsException(
                "Ya existe un ingrediente con el nombre: " + nombre
            );
        }

        Ingrediente ingrediente = new Ingrediente();

        ingrediente.setNombre(nombre);
        ingrediente.setDescripcion(datos.descripcion());
        ingrediente.setActivo(datos.activo());
        ingrediente.setPrecioExtra(datos.precioExtra());

        Ingrediente guardado = ingredienteRepository.save(ingrediente);

        return convertirAResponseDTO(guardado);
    }

    // Actualizar ingrediente
    public IngredienteResponseDTO actualizar(
            Long id,
            IngredienteRequestDTO datos) {

        Ingrediente ingrediente = buscarIngrediente(id);

        String nombre = datos.nombre().trim();

        if (ingredienteRepository.existsByNombreAndIdNot(nombre, id)) {
            throw new ResourceAlreadyExistsException(
                "Ya existe otro ingrediente con el nombre: " + nombre
            );
        }

        ingrediente.setNombre(nombre);
        ingrediente.setDescripcion(datos.descripcion());
        ingrediente.setActivo(datos.activo());
        ingrediente.setPrecioExtra(datos.precioExtra());

        Ingrediente actualizado = ingredienteRepository.save(ingrediente);

        return convertirAResponseDTO(actualizado);
    }

    // Eliminar ingrediente
    public void eliminar(Long id) {

        Ingrediente ingrediente = buscarIngrediente(id);

        ingredienteRepository.delete(ingrediente);
    }

    // Buscar ingrediente
    private Ingrediente buscarIngrediente(Long id) {

        return ingredienteRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Ingrediente no encontrado con ID: " + id
                    )
                );
    }

    // Convertir entidad a DTO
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
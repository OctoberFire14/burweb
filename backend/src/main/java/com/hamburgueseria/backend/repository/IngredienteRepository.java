package com.hamburgueseria.backend.repository;

import com.hamburgueseria.backend.model.Ingrediente;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IngredienteRepository
        extends JpaRepository<Ingrediente, Long> {

    boolean existsByNombre(String nombre);

    boolean existsByNombreAndIdNot(String nombre, Long id);

    List<Ingrediente> findByActivoTrue();
}
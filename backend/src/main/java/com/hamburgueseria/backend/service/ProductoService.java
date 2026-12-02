
package com.hamburgueseria.backend.service;

import com.hamburgueseria.backend.dto.ProductoRequestDTO;
import com.hamburgueseria.backend.dto.ProductoResponseDTO;
import com.hamburgueseria.backend.exception.ResourceNotFoundException;
import com.hamburgueseria.backend.model.Producto;
import com.hamburgueseria.backend.model.Categoria;

import com.hamburgueseria.backend.repository.ProductoRepository;
import com.hamburgueseria.backend.repository.CategoriaRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;

    public ProductoService(
            ProductoRepository productoRepository,
            CategoriaRepository categoriaRepository) {

        this.productoRepository = productoRepository;
        this.categoriaRepository = categoriaRepository;
    }

    // Consultar todos los productos
    @Transactional(readOnly = true)
    public List<ProductoResponseDTO> obtenerTodos() {

        return productoRepository.findAll()
                .stream()
                .map(this::convertirAResponseDTO)
                .toList();
    }

    // Consultar productos disponibles
    @Transactional(readOnly = true)
    public List<ProductoResponseDTO> obtenerDisponibles() {

        return productoRepository.findByDisponibleTrue()
                .stream()
                .map(this::convertirAResponseDTO)
                .toList();
    }

    // Consultar productos por categoria
    @Transactional(readOnly = true)
    public List<ProductoResponseDTO> obtenerPorCategoria(Long categoriaId) {

        if (!categoriaRepository.existsById(categoriaId)) {
            throw new ResourceNotFoundException(
                "Categoria no encontrada con ID: " + categoriaId
            );
        }

        return productoRepository.findByCategoriaId(categoriaId)
                .stream()
                .map(this::convertirAResponseDTO)
                .toList();
    }

    // Consultar un producto por ID
    @Transactional(readOnly = true)
    public ProductoResponseDTO obtenerPorId(Long id) {

        Producto producto = buscarProducto(id);

        return convertirAResponseDTO(producto);
    }

    // Registrar un producto
    public ProductoResponseDTO crear(ProductoRequestDTO datos) {

        validarCategoria(datos.categoriaId());

        Categoria categoria = categoriaRepository
                .findById(datos.categoriaId())
                .orElseThrow(() ->
                    new RuntimeException("La categoria no existe")
                );

        Producto producto = new Producto();

        producto.setNombre(datos.nombre());
        producto.setDescripcion(datos.descripcion());
        producto.setPrecio(datos.precio());
        producto.setDisponible(datos.disponible());
        producto.setCategoria(categoria);

        Producto guardado = productoRepository.save(producto);

        return convertirAResponseDTO(guardado);
    }

    // Actualizar un producto
    public ProductoResponseDTO actualizar(
            Long id,
            ProductoRequestDTO datos) {

        Producto producto = buscarProducto(id);

        validarCategoria(datos.categoriaId());

        Categoria categoria = categoriaRepository
                .findById(datos.categoriaId())
                .orElseThrow(() ->
                    new RuntimeException("La categoria no existe")
                );

        producto.setNombre(datos.nombre());
        producto.setDescripcion(datos.descripcion());
        producto.setPrecio(datos.precio());
        producto.setDisponible(datos.disponible());
        producto.setCategoria(categoria);

        Producto actualizado = productoRepository.save(producto);

        return convertirAResponseDTO(actualizado);
    }

    // Eliminar un producto
    public void eliminar(Long id) {

        Producto producto = buscarProducto(id);

        productoRepository.delete(producto);
    }

    // Buscar producto por ID
    
    private Producto buscarProducto(Long id) {

        return productoRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Producto no encontrado con ID: " + id
                    )
                );
    }


    // Comprobar que la categoria exista
    private void validarCategoria(Long categoriaId) {

        if (categoriaId == null ||
                !categoriaRepository.existsById(categoriaId)) {

            throw new ResourceNotFoundException(
                "Categoria no encontrada con ID: " + categoriaId
            );
        }
    }


    // Convertir entidad Producto a ProductoResponseDTO
    private ProductoResponseDTO convertirAResponseDTO(Producto producto) {

        return new ProductoResponseDTO(
                producto.getId(),
                producto.getNombre(),
                producto.getDescripcion(),
                producto.getPrecio(),
                producto.getDisponible(),
                producto.getCategoria().getId(),
                producto.getCategoria().getNombre()
        );
    }
}

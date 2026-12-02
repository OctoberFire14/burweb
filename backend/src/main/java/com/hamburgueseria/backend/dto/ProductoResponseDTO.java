
package com.hamburgueseria.backend.dto;

import java.math.BigDecimal;

public record ProductoResponseDTO(

    Long id,

    String nombre,

    String descripcion,

    BigDecimal precio,

    Boolean disponible,

    Long categoriaId,

    String categoriaNombre

) {
}

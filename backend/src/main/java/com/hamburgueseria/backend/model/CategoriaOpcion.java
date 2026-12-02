
package com.hamburgueseria.backend.model;

import com.hamburgueseria.backend.model.enums.TipoOpcionCategoria;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "categoria_opciones",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_categoria_ingrediente_tipo",
            columnNames = {"categoria_id", "ingrediente_id", "tipo_opcion"}
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoriaOpcion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "categoria_id", nullable = false)
    private Categoria categoria;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ingrediente_id", nullable = false)
    private Ingrediente ingrediente;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_opcion", nullable = false, length = 20)
    private TipoOpcionCategoria tipoOpcion;
}

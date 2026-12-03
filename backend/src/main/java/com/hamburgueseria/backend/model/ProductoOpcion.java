package com.hamburgueseria.backend.model;

import com.hamburgueseria.backend.model.enums.TipoOpcionProducto;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "producto_opciones",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_producto_ingrediente_tipo",
        columnNames = {"producto_id", "ingrediente_id", "tipo_opcion"}
    )
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductoOpcion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "producto_id", nullable = false)
    private Producto producto;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ingrediente_id", nullable = false)
    private Ingrediente ingrediente;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_opcion", nullable = false, length = 20)
    private TipoOpcionProducto tipoOpcion;
}

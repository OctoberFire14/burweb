
package com.hamburgueseria.backend.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .cors(cors -> cors.configurationSource(corsConfigurationSource()))

            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
            )

            .securityContext(context -> context
                .requireExplicitSave(false)
            )

            .authorizeHttpRequests(auth -> auth

                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // Autenticación
                .requestMatchers("/api/auth/login").permitAll()
                .requestMatchers("/api/auth/me", "/api/auth/logout")
                    .authenticated()

                // Administración de usuarios
                .requestMatchers("/api/usuarios/**")
                    .hasRole("ADMIN")

                // Administración del catálogo
                .requestMatchers(
                    "/api/categorias",
                    "/api/categorias/**",
                    "/api/productos",
                    "/api/productos/**",
                    "/api/ingredientes",
                    "/api/ingredientes/**"
                ).hasRole("ADMIN")

                // Registrar pedidos
                .requestMatchers(HttpMethod.POST, "/api/pedidos/**")
                    .hasRole("ADMIN")

                // Consultar pedidos
                .requestMatchers(HttpMethod.GET, "/api/pedidos/**")
                    .hasAnyRole("ADMIN", "COCINERO")

                // Actualizar pedidos
                .requestMatchers(
                    HttpMethod.PUT, "/api/pedidos/**"
                ).hasAnyRole("ADMIN", "COCINERO")

                .requestMatchers(
                    HttpMethod.PATCH, "/api/pedidos/**"
                ).hasAnyRole("ADMIN", "COCINERO")

                // Eliminar pedidos
                .requestMatchers(HttpMethod.DELETE, "/api/pedidos/**")
                    .hasRole("ADMIN")

                // Notificaciones
                .requestMatchers("/api/notificaciones/**")
                    .hasAnyRole("ADMIN", "COCINERO")

                // Estadísticas
                .requestMatchers("/api/estadisticas/**")
                    .hasRole("ADMIN")

                .anyRequest().authenticated()
            );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        String frontendUrl = System.getenv("FRONTEND_URL");

        if (frontendUrl == null || frontendUrl.isBlank()) {
            configuration.setAllowedOrigins(
                List.of("http://localhost:5173")
            );
        } else {
            configuration.setAllowedOrigins(
                List.of(
                    "http://localhost:5173",
                    frontendUrl
                )
            );
        }

        configuration.setAllowedMethods(
            List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
        );

        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
            new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}

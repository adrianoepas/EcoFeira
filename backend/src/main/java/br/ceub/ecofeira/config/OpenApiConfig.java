package br.ceub.ecofeira.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

/** Swagger em /api/docs — botão "Authorize" aceita o JWT do login. */
@Configuration
@OpenAPIDefinition(info = @Info(
        title = "EcoFeira API",
        version = "2.0",
        description = "Marketplace de plantas de viveiros locais — Spring Boot 3 + JPA + JWT"))
@SecurityScheme(name = "bearerAuth", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT")
public class OpenApiConfig {
}

package br.ceub.ecofeira.web.dto;

import br.ceub.ecofeira.domain.enums.Role;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @Schema(example = "João Silva")
        @NotBlank(message = "Informe o nome") @Size(max = 120) String nome,

        @Schema(example = "joao@email.com")
        @NotBlank(message = "Informe o e-mail") @Email(message = "E-mail inválido") String email,

        @Schema(example = "senha123")
        @NotBlank(message = "Informe a senha")
        @Size(min = 6, max = 72, message = "Senha deve ter entre 6 e 72 caracteres") String senha,

        @Schema(description = "CONSUMIDOR ou PRODUTOR (ADMIN não pode ser escolhido no cadastro)")
        Role role) {
}

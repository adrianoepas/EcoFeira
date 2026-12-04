package br.ceub.ecofeira.web.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @Schema(example = "cliente@ecofeira.com")
        @NotBlank(message = "Informe o e-mail") @Email(message = "E-mail inválido") String email,

        @Schema(example = "123456")
        @NotBlank(message = "Informe a senha") String senha) {
}

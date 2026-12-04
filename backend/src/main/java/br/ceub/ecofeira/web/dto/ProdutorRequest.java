package br.ceub.ecofeira.web.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ProdutorRequest(
        @Schema(example = "Sítio Verde Vivo")
        @NotBlank(message = "Informe o nome fantasia") @Size(max = 120) String nomeFantasia,

        @Schema(example = "123.456.789-00")
        @NotBlank(message = "Informe o CPF/CNPJ")
        @Pattern(regexp = "^[0-9./-]{11,18}$", message = "CPF/CNPJ inválido") String cpfCnpj,

        Boolean certificacaoOrganica,
        @Size(max = 60) String numeroCertificacao,
        @Size(max = 1000) String descricao,
        Double latitude,
        Double longitude,

        @Schema(example = "Brasília")
        @NotBlank(message = "Informe a cidade") @Size(max = 80) String cidade,

        @Schema(example = "DF")
        @NotBlank(message = "Informe o estado")
        @Pattern(regexp = "^[A-Za-z]{2}$", message = "Estado deve ser a sigla (ex.: DF)") String estado) {
}

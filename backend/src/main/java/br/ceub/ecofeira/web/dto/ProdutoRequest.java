package br.ceub.ecofeira.web.dto;

import br.ceub.ecofeira.domain.enums.Categoria;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ProdutoRequest(
        @Schema(example = "Costela-de-adão")
        @NotBlank(message = "Informe o nome") @Size(max = 120) String nome,

        @Schema(example = "Folhas grandes e recortadas")
        @Size(max = 1000) String descricao,

        @Schema(example = "89.90")
        @NotNull(message = "Informe o preço")
        @DecimalMin(value = "0.01", message = "Preço deve ser maior que zero")
        @Digits(integer = 8, fraction = 2, message = "Preço com no máximo 2 casas decimais") BigDecimal preco,

        @Schema(example = "vaso 21 cm")
        @NotBlank(message = "Informe a unidade") @Size(max = 20) String unidade,

        @Schema(example = "100")
        @NotNull(message = "Informe o estoque") @Min(value = 0, message = "Estoque não pode ser negativo") Integer estoque,

        @NotNull(message = "Informe a categoria") Categoria categoria,

        @Schema(example = "https://upload.wikimedia.org/...jpg")
        @Size(max = 500) String imagem,

        @Schema(example = "Luz indireta")
        @Size(max = 40) String luz,

        @Schema(example = "1x por semana")
        @Size(max = 40) String rega) {
}

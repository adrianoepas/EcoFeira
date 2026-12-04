package br.ceub.ecofeira.web.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record PedidoRequest(
        @NotEmpty(message = "O pedido precisa ter pelo menos um item") List<@Valid Item> itens,

        @Schema(example = "SQS 308 Bloco C, Asa Sul, Brasília - DF")
        @NotBlank(message = "Informe o endereço de entrega") @Size(max = 300) String enderecoEntrega) {

    public record Item(
            @NotBlank(message = "Informe o produto") String produtoId,
            @NotNull @Min(value = 1, message = "Quantidade mínima é 1")
            @Max(value = 999, message = "Quantidade máxima é 999") Integer quantidade) {
    }
}

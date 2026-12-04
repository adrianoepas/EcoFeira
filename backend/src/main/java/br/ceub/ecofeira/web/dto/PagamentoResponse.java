package br.ceub.ecofeira.web.dto;

import br.ceub.ecofeira.domain.entity.Pagamento;
import br.ceub.ecofeira.domain.enums.StatusPagamento;

import java.math.BigDecimal;

public record PagamentoResponse(String pagamentoId, String pedidoId, BigDecimal valor, StatusPagamento status,
                                String metodoPagamento, String clientSecret, String mensagem) {

    public static PagamentoResponse de(Pagamento p, String mensagem) {
        return new PagamentoResponse(p.getId(), p.getPedido().getId(), p.getValor(), p.getStatus(),
                p.getMetodoPagamento(), p.getStripePaymentId(), mensagem);
    }
}

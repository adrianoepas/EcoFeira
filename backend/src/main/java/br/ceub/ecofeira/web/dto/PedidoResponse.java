package br.ceub.ecofeira.web.dto;

import br.ceub.ecofeira.domain.entity.ItemPedido;
import br.ceub.ecofeira.domain.entity.Pagamento;
import br.ceub.ecofeira.domain.entity.Pedido;
import br.ceub.ecofeira.domain.enums.StatusPagamento;
import br.ceub.ecofeira.domain.enums.StatusPedido;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record PedidoResponse(String id, StatusPedido status, BigDecimal total, String enderecoEntrega,
                             Instant criadoEm, List<ItemResponse> itens, PagamentoResumo pagamento) {

    public record ItemResponse(String id, int quantidade, BigDecimal precoUnit, BigDecimal subtotal,
                               ProdutoItem produto) {
    }

    public record ProdutoItem(String id, String nome, String unidade, String imagem) {
    }

    public record PagamentoResumo(String id, StatusPagamento status, String metodoPagamento) {
    }

    public static PedidoResponse de(Pedido p) {
        List<ItemResponse> itens = p.getItens().stream().map(PedidoResponse::item).toList();
        Pagamento pg = p.getPagamento();
        PagamentoResumo pagamento = pg == null ? null
                : new PagamentoResumo(pg.getId(), pg.getStatus(), pg.getMetodoPagamento());
        return new PedidoResponse(p.getId(), p.getStatus(), p.getTotal(), p.getEnderecoEntrega(),
                p.getCriadoEm(), itens, pagamento);
    }

    private static ItemResponse item(ItemPedido i) {
        var produto = i.getProduto();
        return new ItemResponse(i.getId(), i.getQuantidade(), i.getPrecoUnit(), i.getSubtotal(),
                new ProdutoItem(produto.getId(), produto.getNome(), produto.getUnidade(), produto.getImagem()));
    }
}

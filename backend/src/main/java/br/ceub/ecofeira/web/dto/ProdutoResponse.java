package br.ceub.ecofeira.web.dto;

import br.ceub.ecofeira.domain.entity.Produto;
import br.ceub.ecofeira.domain.enums.Categoria;

import java.math.BigDecimal;
import java.time.Instant;

public record ProdutoResponse(String id, String nome, String descricao, BigDecimal preco, String unidade,
                              int estoque, Categoria categoria, String imagem, String luz, String rega,
                              Instant criadoEm,
                              ProdutorResumo produtor) {

    public static ProdutoResponse de(Produto p) {
        return new ProdutoResponse(p.getId(), p.getNome(), p.getDescricao(), p.getPreco(), p.getUnidade(),
                p.getEstoque(), p.getCategoria(), p.getImagem(), p.getLuz(), p.getRega(), p.getCriadoEm(),
                ProdutorResumo.de(p.getProdutor()));
    }
}

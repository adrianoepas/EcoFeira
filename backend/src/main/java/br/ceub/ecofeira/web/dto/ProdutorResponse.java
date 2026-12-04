package br.ceub.ecofeira.web.dto;

import br.ceub.ecofeira.domain.entity.Produtor;

import java.util.List;

public record ProdutorResponse(String id, String nomeFantasia, String descricao, String cidade, String estado,
                               boolean certificacaoOrganica, String numeroCertificacao,
                               Double latitude, Double longitude, long totalProdutos,
                               List<ProdutoResponse> produtos) {

    public static ProdutorResponse de(Produtor p, List<ProdutoResponse> produtos) {
        return new ProdutorResponse(p.getId(), p.getNomeFantasia(), p.getDescricao(), p.getCidade(), p.getEstado(),
                p.isCertificacaoOrganica(), p.getNumeroCertificacao(), p.getLatitude(), p.getLongitude(),
                produtos.size(), produtos);
    }
}

package br.ceub.ecofeira.web.dto;

import br.ceub.ecofeira.domain.entity.Produtor;

/** Dados do produtor exibidos junto de cada produto no catálogo. */
public record ProdutorResumo(String id, String nomeFantasia, String cidade, String estado,
                             Double latitude, Double longitude, boolean certificacaoOrganica) {

    public static ProdutorResumo de(Produtor p) {
        return new ProdutorResumo(p.getId(), p.getNomeFantasia(), p.getCidade(), p.getEstado(),
                p.getLatitude(), p.getLongitude(), p.isCertificacaoOrganica());
    }
}

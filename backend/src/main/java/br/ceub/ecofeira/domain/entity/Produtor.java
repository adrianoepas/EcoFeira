package br.ceub.ecofeira.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

/** tbl_002_produtores — perfil do produtor e certificação orgânica. */
@Entity
@Table(name = "tbl_002_produtores")
public class Produtor extends EntidadeBase {

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false, unique = true)
    private Usuario usuario;

    @Column(name = "nome_fantasia", nullable = false, length = 120)
    private String nomeFantasia;

    @Column(name = "cpf_cnpj", nullable = false, unique = true, length = 20)
    private String cpfCnpj;

    @Column(name = "certificacao_organica", nullable = false)
    private boolean certificacaoOrganica;

    @Column(name = "numero_certificacao", length = 60)
    private String numeroCertificacao;

    @Column(length = 1000)
    private String descricao;

    private Double latitude;
    private Double longitude;

    @Column(nullable = false, length = 80)
    private String cidade;

    @Column(nullable = false, length = 2)
    private String estado;

    @Column(nullable = false)
    private boolean ativo = true;

    protected Produtor() {
    }

    public Produtor(Usuario usuario, String nomeFantasia, String cpfCnpj, String cidade, String estado) {
        this.usuario = usuario;
        this.nomeFantasia = nomeFantasia;
        this.cpfCnpj = cpfCnpj;
        this.cidade = cidade;
        this.estado = estado;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public String getNomeFantasia() {
        return nomeFantasia;
    }

    public String getCpfCnpj() {
        return cpfCnpj;
    }

    public boolean isCertificacaoOrganica() {
        return certificacaoOrganica;
    }

    public void setCertificacaoOrganica(boolean certificacaoOrganica) {
        this.certificacaoOrganica = certificacaoOrganica;
    }

    public String getNumeroCertificacao() {
        return numeroCertificacao;
    }

    public void setNumeroCertificacao(String numeroCertificacao) {
        this.numeroCertificacao = numeroCertificacao;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public Double getLatitude() {
        return latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setCoordenadas(Double latitude, Double longitude) {
        this.latitude = latitude;
        this.longitude = longitude;
    }

    public String getCidade() {
        return cidade;
    }

    public String getEstado() {
        return estado;
    }

    public boolean isAtivo() {
        return ativo;
    }
}

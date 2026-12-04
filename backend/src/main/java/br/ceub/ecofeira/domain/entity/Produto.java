package br.ceub.ecofeira.domain.entity;

import br.ceub.ecofeira.domain.enums.Categoria;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;

/** tbl_003_produtos — catálogo de plantas com estoque. */
@Entity
@Table(name = "tbl_003_produtos")
public class Produto extends EntidadeBase {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "produtor_id", nullable = false)
    private Produtor produtor;

    @Column(nullable = false, length = 120)
    private String nome;

    @Column(length = 1000)
    private String descricao;

    /** BigDecimal: dinheiro nunca deve ser double (erro de arredondamento). */
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal preco;

    @Column(nullable = false, length = 20)
    private String unidade;

    @Column(nullable = false)
    private int estoque;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Categoria categoria;

    @Column(length = 500)
    private String imagem;

    /** Cuidados da planta, exibidos na página do produto (ex.: "Meia-sombra"). */
    @Column(length = 40)
    private String luz;

    @Column(length = 40)
    private String rega;

    @Column(nullable = false)
    private boolean ativo = true;

    protected Produto() {
    }

    public Produto(Produtor produtor) {
        this.produtor = produtor;
    }

    /** Regra de negócio fica na entidade: baixa de estoque nunca deixa saldo negativo. */
    public void baixarEstoque(int quantidade) {
        if (quantidade > estoque) {
            throw new IllegalStateException("Estoque insuficiente para " + nome);
        }
        estoque -= quantidade;
    }

    public void devolverEstoque(int quantidade) {
        estoque += quantidade;
    }

    public void desativar() {
        ativo = false;
    }

    public Produtor getProdutor() {
        return produtor;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public BigDecimal getPreco() {
        return preco;
    }

    public void setPreco(BigDecimal preco) {
        this.preco = preco;
    }

    public String getUnidade() {
        return unidade;
    }

    public void setUnidade(String unidade) {
        this.unidade = unidade;
    }

    public int getEstoque() {
        return estoque;
    }

    public void setEstoque(int estoque) {
        this.estoque = estoque;
    }

    public Categoria getCategoria() {
        return categoria;
    }

    public void setCategoria(Categoria categoria) {
        this.categoria = categoria;
    }

    public String getImagem() {
        return imagem;
    }

    public void setImagem(String imagem) {
        this.imagem = imagem;
    }

    public String getLuz() {
        return luz;
    }

    public void setLuz(String luz) {
        this.luz = luz;
    }

    public String getRega() {
        return rega;
    }

    public void setRega(String rega) {
        this.rega = rega;
    }

    public boolean isAtivo() {
        return ativo;
    }
}

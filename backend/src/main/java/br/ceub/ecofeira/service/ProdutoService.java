package br.ceub.ecofeira.service;

import br.ceub.ecofeira.domain.entity.Produto;
import br.ceub.ecofeira.domain.entity.Produtor;
import br.ceub.ecofeira.domain.enums.Categoria;
import br.ceub.ecofeira.exception.AcessoNegadoException;
import br.ceub.ecofeira.exception.RecursoNaoEncontradoException;
import br.ceub.ecofeira.exception.RegraNegocioException;
import br.ceub.ecofeira.repository.ProdutoRepository;
import br.ceub.ecofeira.repository.ProdutorRepository;
import br.ceub.ecofeira.security.UsuarioAutenticado;
import br.ceub.ecofeira.web.dto.ProdutoRequest;
import br.ceub.ecofeira.web.dto.ProdutoResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProdutoService {

    private final ProdutoRepository produtoRepository;
    private final ProdutorRepository produtorRepository;

    public ProdutoService(ProdutoRepository produtoRepository, ProdutorRepository produtorRepository) {
        this.produtoRepository = produtoRepository;
        this.produtorRepository = produtorRepository;
    }

    @Transactional(readOnly = true)
    public List<ProdutoResponse> listar(Categoria categoria, String cidade, String busca) {
        return produtoRepository
                .buscarCatalogo(categoria, Filtros.padraoLike(cidade), Filtros.padraoLike(busca))
                .stream()
                .map(ProdutoResponse::de)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProdutoResponse buscarPorId(String id) {
        return ProdutoResponse.de(buscarAtivo(id));
    }

    @Transactional(readOnly = true)
    public List<ProdutoResponse> meusProdutos(String usuarioId) {
        Produtor produtor = produtorDoUsuario(usuarioId);
        return produtoRepository.findByProdutorIdAndAtivoTrueOrderByNome(produtor.getId()).stream()
                .map(ProdutoResponse::de)
                .toList();
    }

    /** O produto é sempre criado para o produtor do usuário logado — nunca por id vindo do cliente. */
    @Transactional
    public ProdutoResponse criar(String usuarioId, ProdutoRequest request) {
        Produto produto = new Produto(produtorDoUsuario(usuarioId));
        aplicar(produto, request);
        return ProdutoResponse.de(produtoRepository.save(produto));
    }

    @Transactional
    public ProdutoResponse atualizar(String id, UsuarioAutenticado usuario, ProdutoRequest request) {
        Produto produto = buscarAtivo(id);
        garantirDono(produto, usuario);
        aplicar(produto, request);
        return ProdutoResponse.de(produto);
    }

    /** Exclusão lógica: o produto some do catálogo mas o histórico de pedidos continua íntegro. */
    @Transactional
    public void remover(String id, UsuarioAutenticado usuario) {
        Produto produto = buscarAtivo(id);
        garantirDono(produto, usuario);
        produto.desativar();
    }

    private Produto buscarAtivo(String id) {
        return produtoRepository.buscarComProdutor(id)
                .filter(Produto::isAtivo)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produto não encontrado"));
    }

    private Produtor produtorDoUsuario(String usuarioId) {
        return produtorRepository.findByUsuarioId(usuarioId)
                .orElseThrow(() -> new RegraNegocioException(
                        "Cadastre seu perfil de produtor antes de anunciar produtos"));
    }

    private void garantirDono(Produto produto, UsuarioAutenticado usuario) {
        boolean dono = produto.getProdutor().getUsuario().getId().equals(usuario.id());
        if (!dono && !usuario.isAdmin()) {
            throw new AcessoNegadoException("Você só pode alterar os seus próprios produtos");
        }
    }

    private void aplicar(Produto produto, ProdutoRequest r) {
        produto.setNome(r.nome().trim());
        produto.setDescricao(r.descricao());
        produto.setPreco(r.preco());
        produto.setUnidade(r.unidade().trim());
        produto.setEstoque(r.estoque());
        produto.setCategoria(r.categoria());
        produto.setImagem(r.imagem());
        produto.setLuz(r.luz());
        produto.setRega(r.rega());
    }
}

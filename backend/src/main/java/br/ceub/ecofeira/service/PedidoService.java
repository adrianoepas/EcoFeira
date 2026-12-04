package br.ceub.ecofeira.service;

import br.ceub.ecofeira.domain.entity.ItemPedido;
import br.ceub.ecofeira.domain.entity.Pedido;
import br.ceub.ecofeira.domain.entity.Produto;
import br.ceub.ecofeira.domain.entity.Usuario;
import br.ceub.ecofeira.domain.enums.StatusPedido;
import br.ceub.ecofeira.exception.RecursoNaoEncontradoException;
import br.ceub.ecofeira.exception.RegraNegocioException;
import br.ceub.ecofeira.repository.PedidoRepository;
import br.ceub.ecofeira.repository.ProdutoRepository;
import br.ceub.ecofeira.repository.UsuarioRepository;
import br.ceub.ecofeira.web.dto.PedidoRequest;
import br.ceub.ecofeira.web.dto.PedidoResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final ProdutoRepository produtoRepository;
    private final UsuarioRepository usuarioRepository;

    public PedidoService(PedidoRepository pedidoRepository, ProdutoRepository produtoRepository,
                         UsuarioRepository usuarioRepository) {
        this.pedidoRepository = pedidoRepository;
        this.produtoRepository = produtoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    /**
     * Checkout. Tudo numa transação: se um item falhar (sem estoque, inativo),
     * nenhum estoque é baixado e nenhum pedido é gravado.
     * O preço vem do banco, nunca do front — o cliente não consegue alterar o valor.
     */
    @Transactional
    public PedidoResponse criar(String usuarioId, PedidoRequest request) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Usuário não encontrado"));
        Pedido pedido = new Pedido(usuario, request.enderecoEntrega().trim());

        for (Map.Entry<String, Integer> item : agruparItens(request).entrySet()) {
            Produto produto = produtoRepository.findById(item.getKey())
                    .filter(Produto::isAtivo)
                    .orElseThrow(() -> new RegraNegocioException("Produto não disponível: " + item.getKey()));
            produto.baixarEstoque(item.getValue());
            pedido.adicionarItem(produto, item.getValue());
        }
        return PedidoResponse.de(pedidoRepository.save(pedido));
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse> listarPorUsuario(String usuarioId) {
        return pedidoRepository.findByUsuarioIdOrderByCriadoEmDesc(usuarioId).stream()
                .map(PedidoResponse::de)
                .toList();
    }

    @Transactional(readOnly = true)
    public PedidoResponse buscarPorId(String id, String usuarioId) {
        return PedidoResponse.de(buscarDoUsuario(id, usuarioId));
    }

    /** Só pedidos ainda pendentes podem ser cancelados; o estoque volta para o produtor. */
    @Transactional
    public PedidoResponse cancelar(String id, String usuarioId) {
        Pedido pedido = buscarDoUsuario(id, usuarioId);
        if (pedido.getStatus() != StatusPedido.PENDENTE) {
            throw new RegraNegocioException("Só é possível cancelar pedidos pendentes");
        }
        for (ItemPedido item : pedido.getItens()) {
            item.getProduto().devolverEstoque(item.getQuantidade());
        }
        pedido.setStatus(StatusPedido.CANCELADO);
        return PedidoResponse.de(pedido);
    }

    Pedido buscarDoUsuario(String id, String usuarioId) {
        // Filtra pelo dono: um usuário nunca enxerga o pedido de outro (OWASP — IDOR).
        return pedidoRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido não encontrado"));
    }

    /** Se o mesmo produto vier duas vezes no carrinho, soma as quantidades. */
    private Map<String, Integer> agruparItens(PedidoRequest request) {
        Map<String, Integer> itens = new LinkedHashMap<>();
        request.itens().forEach(i -> itens.merge(i.produtoId(), i.quantidade(), Integer::sum));
        return itens;
    }
}

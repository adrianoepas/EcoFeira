package br.ceub.ecofeira.service;

import br.ceub.ecofeira.domain.entity.Pagamento;
import br.ceub.ecofeira.domain.entity.Pedido;
import br.ceub.ecofeira.domain.enums.StatusPagamento;
import br.ceub.ecofeira.domain.enums.StatusPedido;
import br.ceub.ecofeira.exception.RecursoNaoEncontradoException;
import br.ceub.ecofeira.exception.RegraNegocioException;
import br.ceub.ecofeira.repository.PagamentoRepository;
import br.ceub.ecofeira.web.dto.PagamentoResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Pagamento simulado. O ponto de integração com o Stripe é {@link #criarIntencaoNoGateway}:
 * em produção ele chamaria a API do Stripe e devolveria o client_secret real.
 */
@Service
public class PagamentoService {

    private final PagamentoRepository pagamentoRepository;
    private final PedidoService pedidoService;

    public PagamentoService(PagamentoRepository pagamentoRepository, PedidoService pedidoService) {
        this.pagamentoRepository = pagamentoRepository;
        this.pedidoService = pedidoService;
    }

    @Transactional
    public PagamentoResponse iniciar(String pedidoId, String usuarioId, String metodo) {
        Pedido pedido = pedidoService.buscarDoUsuario(pedidoId, usuarioId);
        if (pedido.getStatus() == StatusPedido.CANCELADO) {
            throw new RegraNegocioException("Pedido cancelado não pode ser pago");
        }
        // Idempotente: clicar duas vezes em "pagar" não cria dois pagamentos.
        Pagamento pagamento = pagamentoRepository.findByPedidoId(pedidoId).orElseGet(() -> {
            Pagamento novo = new Pagamento(pedido, metodo == null ? "PIX" : metodo);
            novo.setStripePaymentId(criarIntencaoNoGateway(pedido));
            pedido.setPagamento(novo);
            return pagamentoRepository.save(novo);
        });
        return PagamentoResponse.de(pagamento, "Pagamento iniciado (ambiente de demonstração)");
    }

    @Transactional
    public PagamentoResponse confirmar(String pagamentoId, String usuarioId) {
        Pagamento pagamento = pagamentoRepository.findById(pagamentoId)
                .filter(p -> p.getPedido().getUsuario().getId().equals(usuarioId))
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pagamento não encontrado"));
        if (pagamento.getStatus() != StatusPagamento.APROVADO) {
            pagamento.setStatus(StatusPagamento.APROVADO);
            pagamento.getPedido().setStatus(StatusPedido.CONFIRMADO);
        }
        return PagamentoResponse.de(pagamento, "Pagamento aprovado");
    }

    private String criarIntencaoNoGateway(Pedido pedido) {
        return "pi_demo_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);
    }
}

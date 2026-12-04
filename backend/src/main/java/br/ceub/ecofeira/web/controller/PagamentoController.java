package br.ceub.ecofeira.web.controller;

import br.ceub.ecofeira.security.UsuarioAutenticado;
import br.ceub.ecofeira.service.PagamentoService;
import br.ceub.ecofeira.web.dto.PagamentoResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/pagamentos")
@Tag(name = "pagamentos")
@SecurityRequirement(name = "bearerAuth")
public class PagamentoController {

    private final PagamentoService pagamentoService;

    public PagamentoController(PagamentoService pagamentoService) {
        this.pagamentoService = pagamentoService;
    }

    @PostMapping("/{pedidoId}/iniciar")
    @Operation(summary = "Iniciar pagamento do pedido (PIX ou CARTAO — simulado)")
    public PagamentoResponse iniciar(@PathVariable String pedidoId,
                                     @RequestParam(required = false) String metodo,
                                     @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return pagamentoService.iniciar(pedidoId, usuario.id(), metodo);
    }

    @PostMapping("/{id}/confirmar")
    @Operation(summary = "Confirmar pagamento — pedido passa para CONFIRMADO")
    public PagamentoResponse confirmar(@PathVariable String id, @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return pagamentoService.confirmar(id, usuario.id());
    }
}

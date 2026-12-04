package br.ceub.ecofeira.web.controller;

import br.ceub.ecofeira.security.UsuarioAutenticado;
import br.ceub.ecofeira.service.PedidoService;
import br.ceub.ecofeira.web.dto.PedidoRequest;
import br.ceub.ecofeira.web.dto.PedidoResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/pedidos")
@Tag(name = "pedidos")
@SecurityRequirement(name = "bearerAuth")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Checkout — cria o pedido e baixa o estoque")
    public PedidoResponse criar(@AuthenticationPrincipal UsuarioAutenticado usuario,
                                @Valid @RequestBody PedidoRequest request) {
        return pedidoService.criar(usuario.id(), request);
    }

    @GetMapping
    @Operation(summary = "Meus pedidos")
    public List<PedidoResponse> listar(@AuthenticationPrincipal UsuarioAutenticado usuario) {
        return pedidoService.listarPorUsuario(usuario.id());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Detalhe do pedido")
    public PedidoResponse detalhar(@PathVariable String id, @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return pedidoService.buscarPorId(id, usuario.id());
    }

    @PostMapping("/{id}/cancelar")
    @Operation(summary = "Cancelar pedido pendente (devolve o estoque)")
    public PedidoResponse cancelar(@PathVariable String id, @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return pedidoService.cancelar(id, usuario.id());
    }
}

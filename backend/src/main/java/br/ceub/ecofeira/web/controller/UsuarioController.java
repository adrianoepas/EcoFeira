package br.ceub.ecofeira.web.controller;

import br.ceub.ecofeira.security.UsuarioAutenticado;
import br.ceub.ecofeira.service.UsuarioService;
import br.ceub.ecofeira.web.dto.UsuarioResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/usuarios")
@Tag(name = "usuarios")
@SecurityRequirement(name = "bearerAuth")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping("/me")
    @Operation(summary = "Dados do usuário logado")
    public UsuarioResponse meuPerfil(@AuthenticationPrincipal UsuarioAutenticado usuario) {
        return usuarioService.meuPerfil(usuario.id());
    }

    @GetMapping
    @Operation(summary = "Listar usuários (somente ADMIN)")
    public List<UsuarioResponse> listar() {
        return usuarioService.listar();
    }
}

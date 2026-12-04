package br.ceub.ecofeira.web.controller;

import br.ceub.ecofeira.security.UsuarioAutenticado;
import br.ceub.ecofeira.service.ProdutorService;
import br.ceub.ecofeira.web.dto.ProdutorRequest;
import br.ceub.ecofeira.web.dto.ProdutorResponse;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/produtores")
@Tag(name = "produtores")
public class ProdutorController {

    private final ProdutorService produtorService;

    public ProdutorController(ProdutorService produtorService) {
        this.produtorService = produtorService;
    }

    @GetMapping
    @Operation(summary = "Listar produtores (filtro opcional por cidade)")
    public List<ProdutorResponse> listar(@RequestParam(required = false) String cidade) {
        return produtorService.listar(cidade);
    }

    @GetMapping("/me")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Meu perfil de produtor")
    public ProdutorResponse meuPerfil(@AuthenticationPrincipal UsuarioAutenticado usuario) {
        return produtorService.meuPerfil(usuario.id());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Perfil público do produtor com seus produtos")
    public ProdutorResponse buscarPorId(@PathVariable String id) {
        return produtorService.buscarPorId(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Cadastrar meu perfil de produtor")
    public ProdutorResponse criar(@AuthenticationPrincipal UsuarioAutenticado usuario,
                                  @Valid @RequestBody ProdutorRequest request) {
        return produtorService.criar(usuario.id(), request);
    }
}

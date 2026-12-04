package br.ceub.ecofeira.web.controller;

import br.ceub.ecofeira.domain.enums.Categoria;
import br.ceub.ecofeira.security.UsuarioAutenticado;
import br.ceub.ecofeira.service.ProdutoService;
import br.ceub.ecofeira.web.dto.ProdutoRequest;
import br.ceub.ecofeira.web.dto.ProdutoResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/produtos")
@Tag(name = "produtos", description = "Catálogo de produtos")
public class ProdutoController {

    private final ProdutoService produtoService;

    public ProdutoController(ProdutoService produtoService) {
        this.produtoService = produtoService;
    }

    @GetMapping
    @Operation(summary = "Catálogo com filtros opcionais de categoria, cidade e nome")
    public List<ProdutoResponse> listar(@RequestParam(required = false) Categoria categoria,
                                        @RequestParam(required = false) String cidade,
                                        @RequestParam(required = false) String busca) {
        return produtoService.listar(categoria, cidade, busca);
    }

    @GetMapping("/meus")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Produtos do produtor logado")
    public List<ProdutoResponse> meus(@AuthenticationPrincipal UsuarioAutenticado usuario) {
        return produtoService.meusProdutos(usuario.id());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Detalhe do produto")
    public ProdutoResponse buscarPorId(@PathVariable String id) {
        return produtoService.buscarPorId(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Anunciar produto (produtor logado)")
    public ProdutoResponse criar(@AuthenticationPrincipal UsuarioAutenticado usuario,
                                 @Valid @RequestBody ProdutoRequest request) {
        return produtoService.criar(usuario.id(), request);
    }

    @PutMapping("/{id}")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Atualizar produto (somente o dono ou ADMIN)")
    public ProdutoResponse atualizar(@PathVariable String id,
                                     @AuthenticationPrincipal UsuarioAutenticado usuario,
                                     @Valid @RequestBody ProdutoRequest request) {
        return produtoService.atualizar(id, usuario, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Remover produto (exclusão lógica)")
    public void remover(@PathVariable String id, @AuthenticationPrincipal UsuarioAutenticado usuario) {
        produtoService.remover(id, usuario);
    }
}

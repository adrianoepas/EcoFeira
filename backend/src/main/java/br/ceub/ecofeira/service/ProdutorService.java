package br.ceub.ecofeira.service;

import br.ceub.ecofeira.domain.entity.Produtor;
import br.ceub.ecofeira.domain.entity.Usuario;
import br.ceub.ecofeira.domain.enums.Role;
import br.ceub.ecofeira.exception.ConflitoException;
import br.ceub.ecofeira.exception.RecursoNaoEncontradoException;
import br.ceub.ecofeira.repository.ProdutoRepository;
import br.ceub.ecofeira.repository.ProdutorRepository;
import br.ceub.ecofeira.repository.UsuarioRepository;
import br.ceub.ecofeira.web.dto.ProdutoResponse;
import br.ceub.ecofeira.web.dto.ProdutorRequest;
import br.ceub.ecofeira.web.dto.ProdutorResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProdutorService {

    private final ProdutorRepository produtorRepository;
    private final ProdutoRepository produtoRepository;
    private final UsuarioRepository usuarioRepository;

    public ProdutorService(ProdutorRepository produtorRepository, ProdutoRepository produtoRepository,
                           UsuarioRepository usuarioRepository) {
        this.produtorRepository = produtorRepository;
        this.produtoRepository = produtoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional
    public ProdutorResponse criar(String usuarioId, ProdutorRequest request) {
        if (produtorRepository.existsByUsuarioId(usuarioId)) {
            throw new ConflitoException("Você já possui um perfil de produtor");
        }
        if (produtorRepository.existsByCpfCnpj(request.cpfCnpj())) {
            throw new ConflitoException("CPF/CNPJ já cadastrado");
        }
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Usuário não encontrado"));

        Produtor produtor = new Produtor(usuario, request.nomeFantasia().trim(), request.cpfCnpj(),
                request.cidade().trim(), request.estado().toUpperCase());
        produtor.setCertificacaoOrganica(Boolean.TRUE.equals(request.certificacaoOrganica()));
        produtor.setNumeroCertificacao(request.numeroCertificacao());
        produtor.setDescricao(request.descricao());
        produtor.setCoordenadas(request.latitude(), request.longitude());

        // Quem cria perfil de produtor passa a ter o papel PRODUTOR.
        if (usuario.getRole() == Role.CONSUMIDOR) {
            usuario.setRole(Role.PRODUTOR);
        }
        return ProdutorResponse.de(produtorRepository.save(produtor), List.of());
    }

    @Transactional(readOnly = true)
    public List<ProdutorResponse> listar(String cidade) {
        return produtorRepository.buscarAtivos(Filtros.padraoLike(cidade)).stream()
                .map(p -> ProdutorResponse.de(p, produtosDe(p)))
                .toList();
    }

    @Transactional(readOnly = true)
    public ProdutorResponse buscarPorId(String id) {
        Produtor produtor = produtorRepository.findById(id)
                .filter(Produtor::isAtivo)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produtor não encontrado"));
        return ProdutorResponse.de(produtor, produtosDe(produtor));
    }

    @Transactional(readOnly = true)
    public ProdutorResponse meuPerfil(String usuarioId) {
        Produtor produtor = produtorRepository.findByUsuarioId(usuarioId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Você ainda não tem perfil de produtor"));
        return ProdutorResponse.de(produtor, produtosDe(produtor));
    }

    private List<ProdutoResponse> produtosDe(Produtor produtor) {
        return produtoRepository.findByProdutorIdAndAtivoTrueOrderByNome(produtor.getId()).stream()
                .map(ProdutoResponse::de)
                .toList();
    }
}

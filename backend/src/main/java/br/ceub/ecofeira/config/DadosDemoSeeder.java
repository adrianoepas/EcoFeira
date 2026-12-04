package br.ceub.ecofeira.config;

import br.ceub.ecofeira.domain.entity.Produto;
import br.ceub.ecofeira.domain.entity.Produtor;
import br.ceub.ecofeira.domain.entity.Usuario;
import br.ceub.ecofeira.domain.enums.Categoria;
import br.ceub.ecofeira.domain.enums.Role;
import br.ceub.ecofeira.repository.ProdutoRepository;
import br.ceub.ecofeira.repository.ProdutorRepository;
import br.ceub.ecofeira.repository.UsuarioRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.math.BigDecimal;
import java.util.List;

/**
 * Popula o banco com dados de demonstração (dados-demo.json) quando ele está vazio.
 * Desligue com app.seed.enabled=false.
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DadosDemoSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DadosDemoSeeder.class);

    record UsuarioSeed(String nome, String email, String senha, Role role) {
    }

    record ProdutoSeed(String nome, String descricao, BigDecimal preco, String unidade, int estoque,
                       Categoria categoria, String imagem, String luz, String rega) {
    }

    record ProdutorSeed(UsuarioSeed usuario, String nomeFantasia, String cpfCnpj, boolean certificacaoOrganica,
                        String numeroCertificacao, String descricao, String cidade, String estado,
                        Double latitude, Double longitude, List<ProdutoSeed> produtos) {
    }

    record DadosSeed(List<UsuarioSeed> usuarios, List<ProdutorSeed> produtores) {
    }

    private final UsuarioRepository usuarioRepository;
    private final ProdutorRepository produtorRepository;
    private final ProdutoRepository produtoRepository;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;

    public DadosDemoSeeder(UsuarioRepository usuarioRepository, ProdutorRepository produtorRepository,
                           ProdutoRepository produtoRepository, PasswordEncoder passwordEncoder,
                           ObjectMapper objectMapper) {
        this.usuarioRepository = usuarioRepository;
        this.produtorRepository = produtorRepository;
        this.produtoRepository = produtoRepository;
        this.passwordEncoder = passwordEncoder;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws Exception {
        if (usuarioRepository.count() > 0) {
            return;
        }
        DadosSeed dados;
        try (InputStream in = new ClassPathResource("dados-demo.json").getInputStream()) {
            dados = objectMapper.readValue(in, DadosSeed.class);
        }

        dados.usuarios().forEach(u -> criarUsuario(u, u.role()));

        int totalProdutos = 0;
        for (ProdutorSeed p : dados.produtores()) {
            Usuario dono = criarUsuario(p.usuario(), Role.PRODUTOR);
            Produtor produtor = new Produtor(dono, p.nomeFantasia(), p.cpfCnpj(), p.cidade(), p.estado());
            produtor.setCertificacaoOrganica(p.certificacaoOrganica());
            produtor.setNumeroCertificacao(p.numeroCertificacao());
            produtor.setDescricao(p.descricao());
            produtor.setCoordenadas(p.latitude(), p.longitude());
            produtorRepository.save(produtor);

            for (ProdutoSeed ps : p.produtos()) {
                Produto produto = new Produto(produtor);
                produto.setNome(ps.nome());
                produto.setDescricao(ps.descricao());
                produto.setPreco(ps.preco());
                produto.setUnidade(ps.unidade());
                produto.setEstoque(ps.estoque());
                produto.setCategoria(ps.categoria());
                produto.setImagem(ps.imagem());
                produto.setLuz(ps.luz());
                produto.setRega(ps.rega());
                produtoRepository.save(produto);
                totalProdutos++;
            }
        }
        log.info("Dados de demonstração criados: {} produtores, {} produtos. Login: cliente@ecofeira.com / 123456",
                dados.produtores().size(), totalProdutos);
    }

    private Usuario criarUsuario(UsuarioSeed u, Role role) {
        return usuarioRepository.save(new Usuario(u.nome(), u.email(), passwordEncoder.encode(u.senha()), role));
    }
}

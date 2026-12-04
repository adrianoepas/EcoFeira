package br.ceub.ecofeira.repository;

import br.ceub.ecofeira.domain.entity.Produtor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProdutorRepository extends JpaRepository<Produtor, String> {

    Optional<Produtor> findByUsuarioId(String usuarioId);

    boolean existsByUsuarioId(String usuarioId);

    boolean existsByCpfCnpj(String cpfCnpj);

    /** cidadePadrao chega já em minúsculas e com '%' (ex.: "%brasília%"), ou "%" para todas. */
    @Query("""
            select p from Produtor p
            where p.ativo = true and lower(p.cidade) like :cidadePadrao
            order by p.nomeFantasia
            """)
    List<Produtor> buscarAtivos(@Param("cidadePadrao") String cidadePadrao);
}

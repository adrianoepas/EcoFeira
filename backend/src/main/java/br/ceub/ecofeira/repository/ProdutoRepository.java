package br.ceub.ecofeira.repository;

import br.ceub.ecofeira.domain.entity.Produto;
import br.ceub.ecofeira.domain.enums.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProdutoRepository extends JpaRepository<Produto, String> {

    /**
     * Catálogo com filtros opcionais. O "join fetch" traz o produtor na mesma
     * consulta e evita o problema N+1 (uma consulta extra por produto).
     */
    @Query("""
            select p from Produto p join fetch p.produtor pr
            where p.ativo = true
              and (:categoria is null or p.categoria = :categoria)
              and lower(pr.cidade) like :cidadePadrao
              and lower(p.nome) like :buscaPadrao
            order by p.criadoEm desc
            """)
    List<Produto> buscarCatalogo(@Param("categoria") Categoria categoria,
                                 @Param("cidadePadrao") String cidadePadrao,
                                 @Param("buscaPadrao") String buscaPadrao);

    @Query("select p from Produto p join fetch p.produtor where p.id = :id")
    Optional<Produto> buscarComProdutor(@Param("id") String id);

    List<Produto> findByProdutorIdAndAtivoTrueOrderByNome(String produtorId);

    long countByProdutorIdAndAtivoTrue(String produtorId);
}

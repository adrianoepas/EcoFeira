package br.ceub.ecofeira.repository;

import br.ceub.ecofeira.domain.entity.Pedido;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PedidoRepository extends JpaRepository<Pedido, String> {

    @EntityGraph(attributePaths = {"itens", "itens.produto", "pagamento"})
    List<Pedido> findByUsuarioIdOrderByCriadoEmDesc(String usuarioId);

    @EntityGraph(attributePaths = {"itens", "itens.produto", "pagamento"})
    Optional<Pedido> findByIdAndUsuarioId(String id, String usuarioId);
}

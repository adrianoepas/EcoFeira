package br.ceub.ecofeira.repository;

import br.ceub.ecofeira.domain.entity.Pagamento;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PagamentoRepository extends JpaRepository<Pagamento, String> {

    Optional<Pagamento> findByPedidoId(String pedidoId);
}

package br.ceub.ecofeira.security;

import br.ceub.ecofeira.domain.enums.Role;

/**
 * Dados do usuário extraídos do JWT. É o "principal" da requisição e chega
 * aos controllers via @AuthenticationPrincipal — sem consulta extra ao banco.
 */
public record UsuarioAutenticado(String id, String email, Role role) {

    public boolean isAdmin() {
        return role == Role.ADMIN;
    }
}

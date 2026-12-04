package br.ceub.ecofeira.web.dto;

import br.ceub.ecofeira.domain.entity.Usuario;
import br.ceub.ecofeira.domain.enums.Role;

import java.time.Instant;

/** Nunca expõe a senha (LGPD/OWASP). */
public record UsuarioResponse(String id, String nome, String email, Role role, Instant criadoEm) {

    public static UsuarioResponse de(Usuario u) {
        return new UsuarioResponse(u.getId(), u.getNome(), u.getEmail(), u.getRole(), u.getCriadoEm());
    }
}

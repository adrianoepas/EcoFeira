package br.ceub.ecofeira.web.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record AuthResponse(@JsonProperty("access_token") String accessToken, UsuarioResponse usuario) {
}

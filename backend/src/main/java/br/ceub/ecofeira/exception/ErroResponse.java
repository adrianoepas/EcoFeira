package br.ceub.ecofeira.exception;

import java.time.Instant;

/** Formato único de erro da API — o front lê sempre o campo "message". */
public record ErroResponse(int statusCode, String message, String path, Instant timestamp) {

    public static ErroResponse de(int status, String mensagem, String path) {
        return new ErroResponse(status, mensagem, path, Instant.now());
    }
}

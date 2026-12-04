package br.ceub.ecofeira.exception;

/** HTTP 403 — autenticado, mas sem permissão sobre o recurso. */
public class AcessoNegadoException extends RuntimeException {
    public AcessoNegadoException(String mensagem) {
        super(mensagem);
    }
}

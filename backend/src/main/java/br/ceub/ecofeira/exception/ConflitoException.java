package br.ceub.ecofeira.exception;

/** HTTP 409 — recurso já existe (e-mail, CPF/CNPJ...). */
public class ConflitoException extends RuntimeException {
    public ConflitoException(String mensagem) {
        super(mensagem);
    }
}

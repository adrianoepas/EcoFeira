package br.ceub.ecofeira.service;

import java.util.Locale;

/** Utilitário para montar padrões de busca "contém, sem diferenciar maiúsculas". */
final class Filtros {

    private Filtros() {
    }

    /** "Brasília" → "%brasília%"; vazio/nulo → "%" (aceita tudo). */
    static String padraoLike(String valor) {
        if (valor == null || valor.isBlank()) {
            return "%";
        }
        String limpo = valor.trim().toLowerCase(Locale.ROOT).replace("%", "").replace("_", "");
        return "%" + limpo + "%";
    }
}

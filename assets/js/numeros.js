/*  Utilitários para campos numéricos.
    Os campos numéricos são <input type="text" inputmode="decimal" (ou "numeric", para inteiros)>: assim o navegador não
    decide sozinho (por idioma/região) se aceita vírgula ou ponto, e o site aceita os dois. */

/*  Converte o texto de um campo em número, aceitando vírgula ou ponto como separador decimal.
    Retorna NaN se o texto estiver vazio ou inválido (letras, sinais, mais de um separador...).
    Ex.: "3,5" -> 3.5 | "3.5" -> 3.5 | "7" -> 7 | "" -> NaN | "abc" -> NaN | "1,2,3" -> NaN */
function lerNumero(texto) {
    var t = String(texto).trim();
    if (!/^(\d+([.,]\d*)?|[.,]\d+)$/.test(t)) return NaN;
    return parseFloat(t.replace(",", "."));
}

/*  Converte o texto de um campo em número inteiro (só dígitos). NaN se vazio ou inválido.
    Ex.: "12" -> 12 | "2,5" -> NaN | "" -> NaN */
function lerInteiro(texto) {
    var t = String(texto).trim();
    return /^\d+$/.test(t) ? parseInt(t, 10) : NaN;
}

/*  Formata um valor em reais, no padrão brasileiro. Ex.: 12.5 -> "R$ 12,50" */
function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/*  Formata um número com vírgula decimal e quantidade fixa de casas. Ex.: (6.75, 2) -> "6,75" */
function formatarDecimal(valor, casas) {
    return Number(valor).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

/*  Lê uma duração e devolve o valor em horas (decimal). Formatos aceitos:
    "3h30m", "3h30", "3,5h", "3.5h", "3h", "40m", "40min" e só o número ("3,5" ou "3" = horas).
    NaN se vazio/inválido (e os minutos precisam ser menores que 60 quando vêm junto das horas).
    Ex.: "1h40m" -> 1.666... | "3,5h" -> 3.5 | "3" -> 3 | "1h70m" -> NaN | "abc" -> NaN */
function lerDuracao(texto) {
    var t = String(texto).trim().toLowerCase().replace(/\s+/g, "");
    var partes;

    // só horas, com ou sem "h" no final (aceita decimal com vírgula ou ponto)
    if ((partes = t.match(/^(\d+(?:[.,]\d+)?)h?$/))) {
        return parseFloat(partes[1].replace(",", "."));
    }
    // horas e minutos: 3h30, 3h30m, 3h30min
    if ((partes = t.match(/^(\d+)h(\d{1,2})(?:m|min)?$/))) {
        var minutos = parseInt(partes[2], 10);
        return minutos < 60 ? parseInt(partes[1], 10) + minutos / 60 : NaN;
    }
    // só minutos: 40m, 40min
    if ((partes = t.match(/^(\d+)(?:m|min)$/))) {
        return parseInt(partes[1], 10) / 60;
    }
    return NaN;
}

/*  Completa a unidade que faltou numa duração válida: "3,5" -> "3,5h" e "3h30" -> "3h30m".
    Qualquer outro texto é devolvido como está. */
function completarDuracao(texto) {
    var t = String(texto).trim();
    if (/^\d+([.,]\d+)?$/.test(t)) return t + "h";
    if (/^\d+\s*[hH]\s*\d{1,2}$/.test(t)) return t + "m";
    return t;
}

// escreve a quantidade com o substantivo no singular ou plural. Ex.: (1, "dia", "dias") -> "1 dia"
function plural(quantidade, singular, plural) {
    return quantidade + " " + (quantidade == 1 ? singular : plural);
}

/*  Barreira de digitação, conforme o tipo do campo (atributo data-filtro ou, na falta dele, inputmode),
    lido a cada digitação, pois alguns campos mudam de tipo:
    - "decimal": só dígitos, vírgula e ponto;
    - "numeric" (inteiros, como dias e viagens): só dígitos, então ponto e vírgula nem chegam a ser digitados;
    - "duracao": dígitos, vírgula, ponto e as letras de "h", "m" e "min" (ex.: 3h30m).
    (A validação final continua sendo feita pelo script de cada página.) */
var FILTROS_DIGITACAO = {
    decimal: /[^0-9.,]/g,
    numeric: /\D/g,
    duracao: /[^0-9.,hmin\s]/gi
};

document.addEventListener("input", function (event) {
    var campo = event.target;
    if (!campo.getAttribute) return;
    var tipo = campo.getAttribute("data-filtro") || campo.getAttribute("inputmode");
    var permitido = FILTROS_DIGITACAO[tipo];
    if (!permitido) return;

    var limpo = campo.value.replace(permitido, "");
    if (limpo !== campo.value) campo.value = limpo;
});

// atribuindo o botão da página a uma variável
var botaoCalcular = document.querySelector(".calcular");

// elementos do campo "por dia", que pode ser informado em aulas ou em horas
var campoPorDia = document.querySelector(".carga-diaria");
var rotuloPorDia = document.getElementById("rotulo-carga-diaria");
var ajudaPorDia = document.getElementById("ajuda-carga-diaria");
var opcoesModo = document.querySelectorAll('input[name="modo-carga-diaria"]');

// limite de segurança: mais aulas que isso em um único dia é considerado absurdo
var MAX_AULAS_POR_DIA = 12;

// textos, teclado e filtro de digitação de cada modo
var MODOS = {
    aulas: {
        rotulo: "Aulas por dia",
        teclado: "numeric",
        filtro: "",
        placeholder: "ex.: 2",
        ajuda: "Quantas aulas dessa disciplina você tem em cada dia de aula (ex.: 2).",
        msgVazio: "Preencha a quantidade de aulas por dia.",
        msgInvalido: "Aulas por dia inválidas: informe um número inteiro maior que zero."
    },
    horas: {
        rotulo: "Horas por dia",
        teclado: "text", // precisa do teclado de letras, por causa do "h" e do "m"
        filtro: "duracao",
        placeholder: "ex.: 3h30m",
        ajuda: "Duração do bloco de aula no dia, do início ao fim. Ex.: 3h30m, 3,5h ou 1h40m. Convertemos para aulas de 50 min.",
        msgVazio: "Preencha as horas de aula por dia.",
        msgInvalido: "Horas por dia inválidas: use um formato como 3h30m, 3,5h ou 3 (horas), com minutos menores que 60."
    }
};

// retorna o modo escolhido pelo usuário: "aulas" (padrão) ou "horas"
function modoAtual() {
    return document.querySelector('input[name="modo-carga-diaria"]:checked').value;
}

// ajusta rótulo, ajuda e teclado do campo conforme o modo, e limpa o valor (que não vale no outro modo)
function aplicarModo() {
    var modo = MODOS[modoAtual()];
    rotuloPorDia.textContent = modo.rotulo;
    ajudaPorDia.textContent = modo.ajuda;
    campoPorDia.setAttribute("inputmode", modo.teclado);
    campoPorDia.placeholder = modo.placeholder;
    if (modo.filtro) campoPorDia.setAttribute("data-filtro", modo.filtro);
    else campoPorDia.removeAttribute("data-filtro");
    campoPorDia.value = "";
    campoPorDia.classList.remove("is-invalid");
}

opcoesModo.forEach(function (opcao) {
    opcao.addEventListener("change", function () {
        aplicarModo();
        campoPorDia.focus();
    });
});
aplicarModo();

/* cria um event listener para executar a função sempre
que o botão for clicado */
botaoCalcular.addEventListener("click", function (event) {
    limparErros();

    // lendo valores do documento html e atribuindo a variáveis
    var nomeDisciplina = document.querySelector(".nome-disciplina");
    var cargaHorariaTotal = document.querySelector(".carga-horaria-total");
    var modo = modoAtual();

    // aulas por dia: informadas direto (inteiro) ou convertidas a partir das horas (NaN se vazio/inválido)
    var aulasPorDia;
    if (modo == "aulas") {
        aulasPorDia = lerInteiro(campoPorDia.value);
    }
    else {
        aulasPorDia = horasParaAulas(lerDuracao(campoPorDia.value));
        // duração válida sem unidade completa ganha o "h" (ou "m") no final: "3,5" -> "3,5h"
        if (aulasPorDia > 0) campoPorDia.value = completarDuracao(campoPorDia.value);
    }

    // armazenando o resultado da funcão que calcula o número de faltas que o aluno poderá ter sem ser reprovado
    var numeroFaltas = calculaNumeroFaltas(cargaHorariaTotal);

    // armazenando o resultado da funcão que calcula quantos dias o aluno poderá faltar
    var numeroDias = calculaNumeroDias(numeroFaltas, aulasPorDia);

    // validando os campos obrigatórios (o nome da disciplina é opcional)
    var erros = [
        validarCampo(cargaHorariaTotal, lerNumero(cargaHorariaTotal.value) > 0,
            "Preencha a Carga Horária Total (C.H.T.).",
            "Carga Horária Total inválida: informe um número maior que zero."),
        validarCampo(campoPorDia, aulasPorDia > 0, MODOS[modo].msgVazio, MODOS[modo].msgInvalido)
    ].filter(Boolean);

    // checagens de bom senso, só quando os dois campos estão válidos
    if (erros.length === 0) {
        var cht = lerNumero(cargaHorariaTotal.value);
        var detalhe = modo == "horas" ? " (" + campoPorDia.value + " equivalem a " + plural(aulasPorDia, "aula", "aulas") + ")" : "";
        if (aulasPorDia >= cht) {
            // um dia de aula não pode ter tanto quanto a disciplina inteira
            erros.push({ campo: campoPorDia, msg: "O valor por dia" + detalhe + " precisa ser menor que a carga horária total da disciplina." });
        }
        else if (aulasPorDia > MAX_AULAS_POR_DIA) {
            erros.push({ campo: campoPorDia, msg: "O valor por dia" + detalhe + " é muito alto: o máximo aceito é " + MAX_AULAS_POR_DIA + " aulas por dia." });
        }
    }

    if (erros.length === 0) {
        // caso os dados sejam válidos
        // o nome da disciplina é opcional: com ele, aparece no meio da frase; sem ele, usa-se um texto genérico
        let nome = nomeDisciplina.value.trim();
        let msg = nome != "" ? "Você" : "Nessa disciplina, você";
        msg += " pode faltar em até " + plural(numeroFaltas, "aula", "aulas") + (nome != "" ? " de " + nome : "") + " (cada aula é uma falta no boletim),";
        msg += " o que equivale a no máximo " + plural(numeroDias, "dia", "dias") + ".";
        if (modo == "horas") {
            // deixa claro como as horas foram convertidas
            msg += " Seu bloco de " + campoPorDia.value + " por dia foi considerado como "
                + plural(aulasPorDia, "aula", "aulas") + " por dia.";
        }
        mostrarResultado(msg);
    }
    else {
        // caso algum dado esteja vazio ou inválido
        mostrarErros(erros);
    }
});

// função para calcular o número de faltas que o aluno pode ter sem ser reprovado
function calculaNumeroFaltas(cargaHorariaTotal) {
    // carga horária total (numero total de horas/aula) da disciplina
    var cht = lerNumero(cargaHorariaTotal.value);
    // de acordo com o regimento da UFAL, o aluno deve ter 75% de frequência.
    // portanto, o número máximo de faltas possível é de 25% das aulas
    return parseInt(cht * 0.25);
}

// função para calcular o número de dias que o aluno pode faltar
function calculaNumeroDias(numeroFaltas, aulasPorDia) {
    // o número de dias que podem ser faltados é a divisão do número máximo de faltas pelas aulas por dia
    return parseInt(numeroFaltas / aulasPorDia);
}

/*  converte as horas de um bloco de aula (do início ao fim) em quantidade de aulas.
    Cada aula tem 50 min; duas aulas seguidas formam um bloco sem intervalo (2 aulas = 100 min),
    e entre blocos de 2 aulas há 10 min (4 aulas = 210 min, 6 aulas = 320 min).
    Logo, n aulas ocupam cerca de 55n - 10 minutos, e n = (minutos + 10) / 55.
    Ex.: 13h30 às 17h = 3,5 h = 210 min -> 4 aulas. Arredonda para o inteiro mais próximo. */
function horasParaAulas(horas) {
    if (!(horas > 0)) return NaN;
    return Math.max(1, Math.round((horas * 60 + 10) / 55));
}

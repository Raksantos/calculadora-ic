/*  Validação dos formulários e exibição dos alertas (resultado e erros).
    Campo vazio -> pede para preencher; valor fora do aceitável -> avisa que é inválido.
    Os campos com problema ficam com a borda vermelha (classe is-invalid do Bootstrap). */

// true se o campo está vazio (ou só com espaços)
function campoVazio(campo) {
    return campo.value.trim() === "";
}

/*  Valida um campo digitado. Devolve o erro ({campo, msg}) ou null se estiver tudo certo.
    ehValido: resultado da checagem do valor já convertido (ex.: lerNumero(...) > 0) */
function validarCampo(campo, ehValido, msgVazio, msgInvalido) {
    if (campoVazio(campo)) return { campo: campo, msg: msgVazio };
    if (!ehValido) return { campo: campo, msg: msgInvalido };
    return null;
}

// Valida um <select> com opção "Selecione..." (value 0). Devolve o erro ou null.
function validarSelecao(campo, msg) {
    if (campo.value == 0) return { campo: campo, msg: msg };
    return null;
}

// remove a borda vermelha de todos os campos
function limparErros() {
    document.querySelectorAll(".is-invalid").forEach(function (campo) {
        campo.classList.remove("is-invalid");
    });
}

var TIPOS_ALERTA = ["alert-success", "alert-warning", "alert-danger"];

/*  Exibe o bloco de alerta da página.
    titulo: texto do cabeçalho; linhas: lista de textos (uma por linha);
    tipo: "success" (verde), "warning" (amarelo) ou "danger" (vermelho).
    Usa textContent, então nada do que o usuário digitou é interpretado como HTML. */
function exibirAlerta(titulo, linhas, tipo) {
    var alerta = document.querySelector(".alert");
    TIPOS_ALERTA.forEach(function (classe) { alerta.classList.remove(classe); });
    alerta.classList.add("alert-" + tipo);
    alerta.classList.remove("invisivel");

    document.getElementById("titulo-alert").textContent = titulo;

    var paragrafo = document.getElementById("paragrafo-alert");
    paragrafo.textContent = "";
    linhas.forEach(function (linha, i) {
        if (i > 0) paragrafo.appendChild(document.createElement("br"));
        paragrafo.appendChild(document.createTextNode(linha));
    });

    // garante que o alerta apareça na tela (em celulares ele fica abaixo do botão);
    // sem animação para quem pediu menos movimento nas configurações do sistema
    var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    alerta.scrollIntoView({ behavior: reduzMovimento ? "auto" : "smooth", block: "nearest" });
}

// Mostra o resultado de um cálculo. tipo é opcional (padrão: "success").
function mostrarResultado(mensagem, tipo) {
    exibirAlerta("Resultado", [mensagem], tipo || "success");
}

/*  Mostra os erros: borda vermelha nos campos com problema, mensagens no alerta
    e foco no primeiro deles. erros = lista de {campo, msg}. */
function mostrarErros(erros) {
    limparErros();
    erros.forEach(function (erro) {
        erro.campo.classList.add("is-invalid");
    });

    exibirAlerta(
        erros.length > 1 ? "Confira os campos" : "Confira o campo",
        erros.map(function (erro) { return erro.msg; }),
        "danger"
    );

    // em telas de toque o foco abriria o teclado e esconderia o alerta, então só foca com mouse
    if (!window.matchMedia("(pointer: coarse)").matches) {
        erros[0].campo.focus({ preventScroll: true });
    }
}

// ao editar um campo, a borda vermelha dele some
function tiraVermelho(event) {
    event.target.classList.remove("is-invalid");
}
document.addEventListener("input", tiraVermelho);
document.addEventListener("change", tiraVermelho);

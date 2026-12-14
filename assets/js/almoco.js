/* atribui o botão da página à variável "botaoCalcular" */
var botaoCalcular = document.querySelector(".calcular");

var tipoAlmoco = document.querySelector(".tipo-almoco");
var grupoValorFixo = document.getElementById("grupo-valor-fixo");
var grupoPeso = document.getElementById("grupo-peso");
var valorFixo = document.querySelector(".valor-fixo");
var precoPeso = document.querySelector(".preco-peso");
var pesoPrato = document.querySelector(".peso-prato");
var quantidade = document.querySelector(".quantidade");
var tamanhosPrato = document.querySelectorAll('input[name="tamanho-prato"]');

// mostra só os campos do tipo de almoço escolhido
tipoAlmoco.addEventListener("change", function () {
    grupoValorFixo.hidden = tipoAlmoco.value !== "fixo";
    grupoPeso.hidden = tipoAlmoco.value !== "peso";
});

// escolher um tamanho de prato preenche o peso (que continua editável)
tamanhosPrato.forEach(function (opcao) {
    opcao.addEventListener("change", function () {
        pesoPrato.value = opcao.value;
        pesoPrato.classList.remove("is-invalid");
    });
});

// se o peso for digitado à mão, nenhum tamanho de prato fica marcado
pesoPrato.addEventListener("input", function () {
    tamanhosPrato.forEach(function (opcao) { opcao.checked = false; });
});

/* cria um event listener para executar a função sempre
que o botão for clicado */
botaoCalcular.addEventListener("click", function (event) {
    limparErros();

    var tipo = tipoAlmoco.value;

    // verificando erros de entrada (só dos campos que aparecem para o tipo escolhido)
    var erros = [validarSelecao(tipoAlmoco, "Selecione o tipo de almoço.")];

    if (tipo === "fixo") {
        erros.push(validarCampo(valorFixo, lerNumero(valorFixo.value) > 0,
            "Preencha o valor do almoço.",
            "Valor do almoço inválido: informe um número maior que zero (ex.: 25,00)."));
    }
    else if (tipo === "peso") {
        erros.push(validarCampo(precoPeso, lerNumero(precoPeso.value) > 0,
            "Preencha o preço do almoço por peso.",
            "Preço inválido: informe um número maior que zero (ex.: 59,90)."));
        erros.push(validarCampo(pesoPrato, lerNumero(pesoPrato.value) > 0,
            "Escolha o tamanho do prato ou preencha o peso, em gramas.",
            "Peso do prato inválido: informe um valor maior que zero, em gramas (ex.: 450)."));
    }

    // sem tipo escolhido, os campos de quantidade ainda não fazem sentido
    if (tipo !== "0") {
        erros.push(validarCampo(quantidade, lerInteiro(quantidade.value) > 0,
            "Preencha a quantidade de almoços no mês.",
            "Quantidade inválida: informe um número inteiro maior que zero."));
    }
    erros = erros.filter(Boolean);

    if (erros.length > 0) {
        mostrarErros(erros);
        return;
    }

    var qtd = lerInteiro(quantidade.value);

    if (tipo === "ru") {
        mostrarResultado("Você pagará " + formatarMoeda(PRECOS.almocoRU * qtd) + " de almoço no Restaurante Universitário esse mês.");
    }
    else if (tipo === "fixo") {
        mostrarResultado("Você pagará " + formatarMoeda(lerNumero(valorFixo.value) * qtd) + " de almoço esse mês.");
    }
    else {
        var gramas = lerNumero(pesoPrato.value);
        // preço por kg; se foi informado por 100 g, multiplica por 10
        var precoKg = lerNumero(precoPeso.value) * (document.getElementById("unidade-100g").checked ? 10 : 1);
        var precoPrato = precoKg * gramas / 1000;
        mostrarResultado("Um prato de " + gramas.toLocaleString("pt-BR") + " g custa cerca de " + formatarMoeda(precoPrato)
            + ". Com " + plural(qtd, "almoço", "almoços") + " no mês, você pagará " + formatarMoeda(precoPrato * qtd) + ".");
    }
});

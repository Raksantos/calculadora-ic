/* atribui o botão da página à variável "botaoCalcular" */
var botaoCalcular = document.querySelector(".calcular");

/* cria um event listener para executar a função sempre
que o botão for clicado */
botaoCalcular.addEventListener("click", function (event) {
    limparErros();

    var produto = document.querySelector(".produto");
    var preco = document.querySelector(".preco");
    var quantidade = document.querySelector(".quantidade");

    // verificando erros de entrada (o produto é opcional, só aparece na frase do resultado)
    var erros = [
        validarCampo(preco, lerNumero(preco.value) > 0,
            "Preencha o preço unitário.",
            "Preço inválido: informe um número maior que zero (ex.: 2,50)."),
        validarCampo(quantidade, lerInteiro(quantidade.value) > 0,
            "Preencha a quantidade no mês.",
            "Quantidade inválida: informe um número inteiro maior que zero.")
    ].filter(Boolean);

    if (erros.length > 0) {
        mostrarErros(erros);
        return;
    }

    var precoUnitario = lerNumero(preco.value);
    var qtd = lerInteiro(quantidade.value);
    // sem nome de produto, usa-se um texto genérico
    var nome = produto.value.trim().toLowerCase() || "lanche";

    mostrarResultado("Você gastará " + formatarMoeda(precoUnitario * qtd) + " com " + nome + " esse mês ("
        + qtd + " × " + formatarMoeda(precoUnitario) + ").");
});

/* atribui o botão da página à variável "botaoCalcular" */
var botaoCalcular = document.querySelector(".calcular");

var meioTransporte = document.querySelector(".meio-transporte");
var grupoValorPassagem = document.getElementById("grupo-valor-passagem");
var valorPassagem = document.querySelector(".valor-passagem");
var qtdViagens = document.querySelector(".qtd-viagens");
var checkboxCarteirinha = document.getElementById("checkbox-desconto");

// monta as opções do select a partir da tabela de preços (assets/js/precos.js)
PRECOS.passagens.forEach(function (meio) {
  var opcao = document.createElement("option");
  opcao.value = meio.id;
  opcao.text = meio.nome + " (" + formatarMoeda(meio.preco) + ")";
  meioTransporte.appendChild(opcao);
});
var opcaoOutro = document.createElement("option");
opcaoOutro.value = "outro";
opcaoOutro.text = "Outro (informar o valor)";
meioTransporte.appendChild(opcaoOutro);

// meio de transporte escolhido na tabela de preços (undefined se for "Outro" ou nada selecionado)
function meioEscolhido() {
  return PRECOS.passagens.find(function (m) { return m.id === meioTransporte.value; });
}

// a carteirinha (viagens gratuitas + meias) só vale para os meios marcados em precos.js
function usaCarteirinha() {
  var meio = meioEscolhido();
  return !!meio && meio.carteirinha === true;
}

// o texto do checkbox muda conforme o meio de transporte: carteirinha ou desconto simples de 50%
function atualizaTextoDesconto() {
  document.getElementById("texto-carteirinha").textContent = usaCarteirinha()
    ? "Marque se possuir carteirinha de estudante (" + PRECOS.carteirinha.gratuitas + " viagens gratuitas e "
      + PRECOS.carteirinha.meias + " a 50% do valor por mês)"
    : "Marque se possuir desconto de estudante (50% do valor da passagem)";
}
atualizaTextoDesconto();

meioTransporte.addEventListener("change", function () {
  // o campo de valor só aparece quando o meio de transporte é "Outro"
  grupoValorPassagem.hidden = meioTransporte.value !== "outro";
  atualizaTextoDesconto();
});

/* cria um event listener para executar a função sempre
que o botão for clicado */
botaoCalcular.addEventListener("click", function (event) {
  limparErros();

  var outro = meioTransporte.value === "outro";
  var meio = meioEscolhido();

  // verificando erros de entrada
  var erros = [
    validarSelecao(meioTransporte, "Selecione um meio de transporte."),
    outro ? validarCampo(valorPassagem, lerNumero(valorPassagem.value) > 0,
      "Preencha o valor da passagem.",
      "Valor da passagem inválido: informe um número maior que zero (ex.: 4,50).") : null,
    validarCampo(qtdViagens, lerInteiro(qtdViagens.value) > 0,
      "Preencha a quantidade de viagens.",
      "Quantidade inválida: informe um número inteiro maior que zero.")
  ].filter(Boolean);

  if (erros.length > 0) {
    mostrarErros(erros);
    return;
  }

  var preco = outro ? lerNumero(valorPassagem.value) : meio.preco;
  var nomeTransporte = outro ? "transporte" : meio.nomeNaFrase;
  var viagens = lerInteiro(qtdViagens.value);
  var desconto = checkboxCarteirinha.checked;
  var carteirinha = desconto && usaCarteirinha();
  // sem carteirinha, o desconto de estudante é só a meia passagem (50% em todas as viagens)
  var conta = calculaPassagens(preco * (desconto && !carteirinha ? 0.5 : 1), viagens, carteirinha);

  let msg = "Você pagará " + formatarMoeda(conta.total) + " de passagem de " + nomeTransporte + " esse mês.";
  if (carteirinha) {
    msg += " Com a carteirinha, suas " + plural(viagens, "viagem", "viagens") + " ficam assim: " + descreveFaixas(conta) + ".";
  }
  mostrarResultado(msg);
});

/*  calcula o total das viagens. Sem carteirinha, tudo é tarifa cheia. Com carteirinha, no mês:
    as primeiras viagens são gratuitas, as seguintes custam 50% e as demais, tarifa cheia.
    Retorna o total e quantas viagens caíram em cada faixa. */
function calculaPassagens(preco, viagens, carteirinha) {
  if (!carteirinha) {
    return { total: preco * viagens, gratuitas: 0, meias: 0, inteiras: viagens };
  }
  var gratuitas = Math.min(viagens, PRECOS.carteirinha.gratuitas);
  var meias = Math.min(viagens - gratuitas, PRECOS.carteirinha.meias);
  var inteiras = viagens - gratuitas - meias;
  return { total: meias * preco / 2 + inteiras * preco, gratuitas: gratuitas, meias: meias, inteiras: inteiras };
}

// texto com as faixas usadas, sem as que ficaram zeradas. Ex.: "44 gratuitas, 36 a meia e 10 inteiras"
function descreveFaixas(conta) {
  var partes = [];
  if (conta.gratuitas > 0) partes.push(plural(conta.gratuitas, "gratuita", "gratuitas"));
  if (conta.meias > 0) partes.push(conta.meias + " a meia");
  if (conta.inteiras > 0) partes.push(plural(conta.inteiras, "inteira", "inteiras"));
  if (partes.length === 1) return partes[0];
  return partes.slice(0, -1).join(", ") + " e " + partes[partes.length - 1];
}

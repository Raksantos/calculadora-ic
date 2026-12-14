// atribuindo o botão da página a uma variável
var botaoCalcular = document.querySelector(".calcular");

/* cria um event listener para executar a função sempre
que o botão for clicado */
botaoCalcular.addEventListener("click", function (event) {
    limparErros();

    // lendo valores do documento html e atribuindo-os às respectivas variáveis
    var ab1 = document.querySelector(".ab1");
    var ab2 = document.querySelector(".ab2");
    var reav = document.querySelector(".reav");
    var nomeDisciplina = document.querySelector(".nome-disciplina");

    // o nome da disciplina é opcional: com ele, aparece no meio da frase do resultado
    var nome = nomeDisciplina.value.trim();

    // AB1 ou AB2 vazias significam prova não feita (nota 0): preenche com 0 e calcula mesmo assim.
    // O 0 fica visível no campo para o usuário poder editar. A reavaliação é opcional e fica como está.
    if (ab1.value.trim() === "") ab1.value = 0;
    if (ab2.value.trim() === "") ab2.value = 0;

    // atribuindo o componente de saída a uma variável

    // calculando a media com a função calculaNota
    // convertendo os textos dos campos em números (aceita vírgula ou ponto; NaN se vazio/inválido)
    var nAb1 = lerNumero(ab1.value);
    var nAb2 = lerNumero(ab2.value);
    var nReav = lerNumero(reav.value);

    var media = calculaNota(nAb1, nAb2, nReav).toFixed(2);

    // verificando erros (AB1 e AB2 nunca ficam vazias aqui, pois viram 0; a reavaliação é opcional)
    var erros = [
        validarCampo(ab1, nAb1 >= 0 && nAb1 <= 10,
            "Informe a nota da AB1.", "AB1 inválida: informe uma nota entre 0 e 10."),
        validarCampo(ab2, nAb2 >= 0 && nAb2 <= 10,
            "Informe a nota da AB2.", "AB2 inválida: informe uma nota entre 0 e 10."),
        campoVazio(reav) ? null : validarCampo(reav, nReav >= 0 && nReav <= 10,
            "", "Reavaliação inválida: informe uma nota entre 0 e 10.")
    ].filter(Boolean);

    if (erros.length > 0) {
        mostrarErros(erros);
    }
    else if (media >= 7) {
        // caso nao existam erros, e a nota for maior ou igual a 7
        // informando que o aluno está APROVADO
        let msg = "Com média " + formatarDecimal(media, 2) + (nome != "" ? " em " + nome : "") + " você já está aprovado e não precisa fazer a avaliação final!";
        mostrarResultado(msg);
    }
    else if (media < 5.0) {
        // caso nao existam erros, e a nota for menor que 5
        // informando que o aluno está REPROVADO
        let msg = "Você foi reprovado" + (nome != "" ? " em " + nome : "") + " e não poderá fazer a avaliação final, pois a média " + formatarDecimal(media, 2) + " é menor que 5!";
        mostrarResultado(msg, "danger");
    }
    else {
        // caso nao existam erros, e a nota for maior que 5 e menor que 7
        // calculando a nota necessária para ser aprovado na avaliação final
        // a partir da fórmula: (6 * MediaAB1,AB2 + 4 * NotaProvaFinal) / 10 = 5,5
        // tem-se NotaProvaFinal = 55 - (6 * MediaAB1,AB2 / 4)
        var notaFinal = ((55 - parseFloat(6 * parseFloat(media))) / 4.0).toFixed(2);
        // informando nota necessária na final
        let msg = "Para ser aprovado, você precisará tirar, no mínimo, " + formatarDecimal(notaFinal, 2) + " na avaliação final" + (nome != "" ? " de " + nome : "") + "!";
        mostrarResultado(msg, "warning");
    }
});

// função para calcular a nota (média) do aluno
// recebe o valor da ab1, da ab2 e da reavaliação
function calculaNota(ab1, ab2, reav) {
    // SE ab1 > ab2 E reav > ab2
    if (parseFloat(ab1) > parseFloat(ab2) && parseFloat(reav) > parseFloat(ab2)) {
        // nota da ab2 é substituida pela nota da reavaliação
        ab2 = parseFloat(reav);
        // retorna o resultado do cálculo da média (media = (ab1 + ab2) / 2)
        // nota-se que a ab2 agora possui o valor da reavaliação
        return (parseFloat(ab1) + parseFloat(ab2)) / 2.0;
    }
    // SE NAO, SE ab1 > ab2 E reav > ab2
    else if (parseFloat(ab2) > parseFloat(ab1) && parseFloat(reav) > parseFloat(ab1)) {
        // nota da ab1 é substituida pela nota da reavaliação
        ab1 = parseFloat(reav);
        // retorna o resultado do cálculo da média (media = (ab1 + ab2) / 2)
        // nota-se que a ab1 agora possui o valor da reavaliação
        return (parseFloat(ab1) + parseFloat(ab2)) / 2.0;
    }
    // SE NAO, SE ab1 == ab2 E reav > ab1
    else if (parseFloat(ab1) == parseFloat(ab2) && parseFloat(reav) > parseFloat(ab1)) {
        /*  quando ab1 e ab2 são iguais, e a reavaliação tem nota maior que elas,
            a nota da ab1 é substituida pela nota da reavaliação */
        ab1 = parseFloat(reav);
        // retorna o resultado do cálculo da média (media = (ab1 + ab2) / 2)
        // nota-se que a ab1 agora possui o valor da reavaliação
        return (parseFloat(ab1) + parseFloat(ab2)) / 2.0;
    }
    // SE NAO
    else {
        // quando a reavaliação não é maior que ab1 nem ab2, nenhuma nota é substituida
        // retorna o resultado do cálculo da média (media = (ab1 + ab2) / 2)
        return (parseFloat(ab1) + parseFloat(ab2)) / 2.0;
    }
}

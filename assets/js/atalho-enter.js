/*  Atalho do Enter nas calculadoras:
    - Enter em um campo move o foco para o próximo campo preenchível;
    - Enter no último campo equivale a clicar no botão "Calcular".
    A validação continua sendo feita pelo script de cada página, ao "clicar" no botão. */
(function () {
    var botaoCalcular = document.querySelector(".calcular");
    if (!botaoCalcular) return;

    // campos considerados são só os do bloco principal (não pega navbar nem footer)
    var area = botaoCalcular.closest(".container");

    // campos de digitação/seleção visíveis, na ordem da página
    // (campos escondidos, como o de peso no almoço quando não se aplica, são pulados)
    function camposVisiveis() {
        return Array.prototype.filter.call(area.querySelectorAll("input, select"), function (campo) {
            return !campo.disabled && campo.type !== "hidden" && campo.type !== "checkbox" && campo.type !== "radio" && campo.offsetParent !== null;
        });
    }

    document.addEventListener("keydown", function (event) {
        // isComposing evita disparar quando o Enter só confirma um texto de teclado IME
        if (event.key !== "Enter" || event.isComposing) return;

        var campo = event.target;
        if (!area.contains(campo) || !campo.matches("input, select")) return;

        // campo com lista de sugestões: o Enter também pode estar escolhendo uma sugestão,
        // então o evento não é cancelado e o foco só muda logo depois
        var comSugestoes = !!campo.list;
        if (!comSugestoes) event.preventDefault();

        var campos = camposVisiveis();
        // checkbox e radio não entram na sequência (são marcados com clique/toque): Enter neles já calcula
        var posicao = campos.indexOf(campo);
        var proximo = posicao >= 0 ? campos[posicao + 1] : null;

        function avancar() {
            if (proximo) {
                proximo.focus();
            } else {
                botaoCalcular.click();
            }
        }

        if (comSugestoes) setTimeout(avancar, 0);
        else avancar();
    });
})();

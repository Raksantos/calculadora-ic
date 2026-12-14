/*  Valores usados nos cálculos: o ÚNICO lugar para atualizar preços e regras de benefício.
    Atualizado em dezembro/2026 com valores informados por alunos. Confira e ajuste se mudarem. */
var PRECOS = {
    // almoço no Restaurante Universitário (R.U.)
    almocoRU: 3,

    // meios de transporte com tarifa fixa (preco em reais, por viagem)
    // carteirinha: true = a carteirinha de estudante (regra abaixo) vale para este meio de transporte;
    // nos demais, o desconto de estudante é só a meia passagem (50%)
    passagens: [
        { id: "maceio", nome: "Ônibus - Maceió", nomeNaFrase: "ônibus", preco: 4, carteirinha: true },
        { id: "metropolitano", nome: "Ônibus - Metropolitano/Rio Largo", nomeNaFrase: "ônibus metropolitano", preco: 8 },
        { id: "van", nome: "Van", nomeNaFrase: "van", preco: 8 }
    ],

    // carteirinha de estudante (só ônibus de Maceió): por mês, as primeiras viagens são gratuitas, as seguintes custam 50%
    // e, acabando as duas faixas, volta a tarifa cheia
    carteirinha: { gratuitas: 44, meias: 36 }
};

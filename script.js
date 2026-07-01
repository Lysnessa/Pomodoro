let variavelDoCronometro = null;
let cronometroEstaRodando = false;
let modoAtual = "foco";
const temposPadraoPorModo = {
    foco: 50 * 60,
    pausaCurta: 15 * 60,
    pausaLonga: 30 * 60
};
const temposRestantesPorModo = {
    foco: temposPadraoPorModo.foco,
    pausaCurta: temposPadraoPorModo.pausaCurta,
    pausaLonga: temposPadraoPorModo.pausaLonga
};
let tempoRestanteEmSegundos = temposRestantesPorModo[modoAtual];
let contextoAudioAlarme = null;
let intervaloDoAlarme = null;

function tocarBipe() {
    const osc = contextoAudioAlarme.createOscillator();
    const ganho = contextoAudioAlarme.createGain();
    osc.connect(ganho);
    ganho.connect(contextoAudioAlarme.destination);
    osc.type = "sine";
    osc.frequency.value = 880;
    const inicio = contextoAudioAlarme.currentTime;
    const fim = inicio + 0.35;
    ganho.gain.setValueAtTime(0.0001, inicio);
    ganho.gain.linearRampToValueAtTime(0.3, inicio + 0.02);
    ganho.gain.exponentialRampToValueAtTime(0.0001, fim);
    osc.start(inicio);
    osc.stop(fim);
}

function tocarAlarme() {
    try {
        contextoAudioAlarme = new (window.AudioContext || window.webkitAudioContext)();
        tocarBipe();
        intervaloDoAlarme = setInterval(tocarBipe, 700);
        modalAlarme.classList.remove("escondido");
    } catch (erro) {
        console.error("Não foi possível tocar o alarme:", erro);
    }
}

function pararAlarme() {
    clearInterval(intervaloDoAlarme);
    intervaloDoAlarme = null;
    if (contextoAudioAlarme) {
        contextoAudioAlarme.close();
        contextoAudioAlarme = null;
    }
    modalAlarme.classList.add("escondido");
}

const telaExibicaoTempo = document.getElementById("exibicao-tempo");
const botaoIniciarPausar = document.getElementById("botao-iniciar-pausar");
const abaFoco = document.getElementById("botao-foco");
const abaPausaCurta = document.getElementById("botao-pausa-curta");
const abaPausaLonga = document.getElementById("botao-pausa-longa");
const modalAlarme = document.getElementById("modal-alarme");

function atualizarTela() {
    let minutos = Math.floor(tempoRestanteEmSegundos / 60);
    let segundos = tempoRestanteEmSegundos % 60;
    if (minutos < 10) minutos = "0" + minutos;
    if (segundos < 10) segundos = "0" + segundos;
    telaExibicaoTempo.innerText = minutos + ":" + segundos;
}

function alternarCronometro() {
    if (cronometroEstaRodando) {
        clearInterval(variavelDoCronometro);
        cronometroEstaRodando = false;
        botaoIniciarPausar.innerText = "Iniciar";
    } else {
        cronometroEstaRodando = true;
        botaoIniciarPausar.innerText = "Pausar";
        variavelDoCronometro = setInterval(function () {
            if (tempoRestanteEmSegundos > 0) {
                tempoRestanteEmSegundos--;
                temposRestantesPorModo[modoAtual] = tempoRestanteEmSegundos;
                atualizarTela();
            } else {
                clearInterval(variavelDoCronometro);
                cronometroEstaRodando = false;
                botaoIniciarPausar.innerText = "Iniciar";
                tocarAlarme();
                reiniciarCronometro();
            }
        }, 1000);
    }
}

function reiniciarCronometro() {
    clearInterval(variavelDoCronometro);
    cronometroEstaRodando = false;
    botaoIniciarPausar.innerText = "Iniciar";
    tempoRestanteEmSegundos = temposPadraoPorModo[modoAtual];
    temposRestantesPorModo[modoAtual] = tempoRestanteEmSegundos;
    atualizarTela();
}

function limparAbasAtivas() {
    abaFoco.classList.remove("ativa");
    abaPausaCurta.classList.remove("ativa");
    abaPausaLonga.classList.remove("ativa");
}

function trocarParaModo(novoModo) {
    if (cronometroEstaRodando) {
        clearInterval(variavelDoCronometro);
        cronometroEstaRodando = false;
        botaoIniciarPausar.innerText = "Iniciar";
    }
    modoAtual = novoModo;
    tempoRestanteEmSegundos = temposRestantesPorModo[modoAtual];
    atualizarTela();
}

function mudarParaFoco() {
    limparAbasAtivas();
    abaFoco.classList.add("ativa");
    trocarParaModo("foco");
}

function mudarParaPausaCurta() {
    limparAbasAtivas();
    abaPausaCurta.classList.add("ativa");
    trocarParaModo("pausaCurta");
}

function mudarParaPausaLonga() {
    limparAbasAtivas();
    abaPausaLonga.classList.add("ativa");
    trocarParaModo("pausaLonga");
}

atualizarTela();
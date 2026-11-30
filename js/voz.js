"use strict";
// Use the device's speech engine directly from the user's tap; no server or API key.
window.SafeStepVoice = (() => {
  const synth = window.speechSynthesis;
  let voices = [],
    utterance = null;
  let state = {
    status: "idle",
    message: "Toca el botón de lectura para escuchar una indicación.",
  };
  const supported =
    !!synth && typeof window.SpeechSynthesisUtterance === "function";
  function notify(status, message) {
    state = { status, message };
    window.dispatchEvent(new CustomEvent("safestep:voice", { detail: state }));
  }
  function refreshVoices() {
    try {
      voices = synth?.getVoices() || [];
    } catch {
      voices = [];
    }
  }
  function stop() {
    if (utterance)
      utterance.onstart = utterance.onend = utterance.onerror = null;
    utterance = null;
    try {
      synth?.cancel();
    } catch {}
    notify("idle", "Lectura detenida. Puedes volver a escuchar la indicación.");
  }
  function play(text) {
    if (!supported) {
      notify(
        "unavailable",
        "Este navegador no ofrece lectura por voz. Las instrucciones siguen visibles en pantalla.",
      );
      return false;
    }
    // Cancel an earlier instruction without cancelling an unused mobile engine.
    if (utterance || synth.speaking || synth.pending) stop();
    refreshVoices();
    const spanish = voices.filter((v) => /^es(?:[-_]|$)/i.test(v.lang));
    const voice =
      spanish.find((v) => /^es[-_]PE$/i.test(v.lang)) ||
      spanish.find((v) => v.localService) ||
      spanish[0];
    const current = new SpeechSynthesisUtterance(text);
    if (voice) current.voice = voice;
    current.lang = voice?.lang || "es-ES";
    current.rate = 1;
    // Retain the utterance until it ends, including after the panel is redrawn.
    utterance = current;
    current.onstart = () => {
      if (utterance === current)
        notify("speaking", "Leyendo la indicación en voz alta…");
    };
    current.onend = () => {
      if (utterance !== current) return;
      utterance = null;
      notify(
        "idle",
        "Lectura finalizada. Puedes volver a escuchar la indicación.",
      );
    };
    current.onerror = (event) => {
      if (utterance !== current) return;
      utterance = null;
      const message =
        event.error === "not-allowed"
          ? "El navegador bloqueó la voz. Toca Probar lectura o Escuchar indicación para activarla."
          : /language-unavailable|voice-unavailable/.test(event.error)
            ? "No hay una voz en español disponible. Actívala en los ajustes de voz del dispositivo y vuelve a probar."
            : "No se pudo reproducir la voz. Comprueba el volumen y vuelve a tocar el botón de lectura.";
      notify("error", message);
    };
    notify("starting", "Preparando la lectura de la indicación…");
    try {
      if (synth.paused) synth.resume();
      // Keep this synchronous: iPad and Android can require user activation.
      synth.speak(current);
      return true;
    } catch {
      utterance = null;
      notify(
        "error",
        "No se pudo iniciar la voz. Vuelve a tocar el botón de lectura.",
      );
      return false;
    }
  }
  if (supported) {
    refreshVoices();
    synth.addEventListener?.("voiceschanged", refreshVoices);
  } else {
    state = {
      status: "unavailable",
      message:
        "Este navegador no ofrece lectura por voz. Las instrucciones siguen visibles en pantalla.",
    };
  }
  return {
    play,
    stop,
    get state() {
      return state;
    },
  };
})();

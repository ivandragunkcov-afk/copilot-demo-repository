/* Тортик и свечки. Звук анализируется только в браузере. */
(() => {
  let root, candles, mic, status, reset, stream, context, frame, request = 0;
  let listening = false, remaining = 14;
  const positions = [
    [22,40.5],[32,40.5],[42,40.5],[52,40.5],[62,40.5],[72,40.5],[82,40.5],
    [17,52.5],[28,52.5],[39,52.5],[50,52.5],[61,52.5],[72,52.5],[83,52.5]
  ];
  function render(data) {
    return `<div class="cake-sheet-content">
      <div class="sheet-heading"><h2 tabindex="-1">${window.AlbumUI.escape(data.title)}</h2>
      <p class="cake-date">${window.AlbumUI.escape(data.date)}</p></div>
      <div class="cake-stage">
        <img src="assets/decorations/birthday-cake.svg" alt="Торт с кремом">
        ${positions.map(([x,y],i) => `<button type="button" class="candle" data-candle="${i}" aria-label="Погасить свечку ${i+1}" style="--x:${x}%;--y:${y}%;--candle-color:${["#b36d72","#8c9c80","#c79565"][i%3]}">
          <span class="flame"></span><span class="wick"></span><span class="candle-body"></span>
        </button>`).join("")}
      </div>
      <p class="cake-status" aria-live="polite">Подуй на свечки или нажми на них))</p>
      <div class="cake-actions">
        <button type="button" class="cake-mic">Подуть в микрофон</button>
        <button type="button" class="cake-reset" hidden>Зажечь снова</button>
      </div>
    </div>`;
  }
  function stop() {
    request++;
    listening = false;
    if (frame) cancelAnimationFrame(frame);
    frame = null;
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null;
    if (context) context.close().catch(() => {});
    context = null;
    if (mic) { mic.textContent = "Подуть в микрофон"; mic.disabled = false; }
    if (status && remaining > 0) status.textContent = "Подуй на свечки или нажми на них))";
  }
  function extinguish(index) {
    const candle = candles[index];
    if (!candle || candle.classList.contains("is-out")) return;
    candle.classList.add("is-out");
    candle.disabled = true;
    candle.setAttribute("aria-label", "Свечка погасла");
    remaining--;
    if (remaining === 0) {
      stop();
      status.textContent = "С днём рождения, Лизочка ❤️";
      mic.hidden = true;
      reset.hidden = false;
    }
  }
  async function startMic() {
    if (listening || stream) { stop(); status.textContent = "Подуй на свечки или нажми на них))"; return; }
    if (!navigator.mediaDevices?.getUserMedia) {
      status.textContent = "Микрофон здесь недоступен. Можно нажать на свечки ❤️";
      return;
    }
    const token = ++request;
    mic.disabled = true;
    try {
      const input = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
      if (token !== request) { input.getTracks().forEach(t => t.stop()); return; }
      stream = input;
      const Audio = window.AudioContext || window.webkitAudioContext;
      context = new Audio();
      await context.resume();
      if (token !== request || !context) return;
      const analyser = context.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = .2;
      context.createMediaStreamSource(stream).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      listening = true;
      mic.disabled = false;
      mic.textContent = "Выключить микрофон";
      status.textContent = "Микрофон включён. Подожди секундочку))";
      let baseline = 0, frames = 0, loud = 0, lastOut = 0;
      const listen = time => {
        if (!listening) return;
        analyser.getByteTimeDomainData(samples);
        let power = 0;
        for (const value of samples) power += ((value - 128) / 128) ** 2;
        const rms = Math.sqrt(power / samples.length);
        if (frames < 25) {
          baseline += rms / 25; frames++;
          if (frames === 25) { baseline = Math.min(baseline, .02); status.textContent = "Теперь подуй на свечки))"; }
        }
        else {
          loud = rms > Math.max(.035, baseline * 2.8 + .012) ? loud + 1 : 0;
          if (loud >= 3 && time - lastOut > 160) {
            const next = candles.findIndex(c => !c.classList.contains("is-out"));
            if (next >= 0) extinguish(next);
            lastOut = time; loud = 0;
          }
        }
        if (listening) frame = requestAnimationFrame(listen);
      };
      frame = requestAnimationFrame(listen);
    } catch (error) {
      if (token !== request) return;
      stop();
      status.textContent = "Не получилось включить микрофон. Можно нажать на свечки ❤️";
    }
  }
  function init() {
    root = document.querySelector(".cake-sheet-content");
    if (!root) return;
    candles = [...root.querySelectorAll(".candle")];
    mic = root.querySelector(".cake-mic");
    status = root.querySelector(".cake-status");
    reset = root.querySelector(".cake-reset");
    candles.forEach((c, i) => c.addEventListener("click", () => extinguish(i)));
    mic.addEventListener("click", startMic);
    reset.addEventListener("click", () => {
      stop(); remaining = candles.length;
      candles.forEach((c,i) => {
        c.classList.remove("is-out"); c.disabled = false;
        c.setAttribute("aria-label", "Погасить свечку " + (i+1));
      });
      mic.hidden = false; reset.hidden = true;
      status.textContent = "Подуй на свечки или нажми на них))";
    });
    window.addEventListener("pagehide", stop);
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  }
  window.AlbumCake = { render, init, stop };
})();

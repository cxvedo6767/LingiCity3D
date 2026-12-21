(function() {
  var muted = false;
  var audioCtx = null;
  var recognizer = null;
  var mediaRecorder = null;
  var recChunks = [];
  var lastRecordingUrl = null;
  var audioPlayer = null;
  var isListening = false;

  function ensureAudio() {
    if (muted) return null;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(function() {});
    }
    return audioCtx;
  }

  function playTone(freq, dur, type, delay) {
    var ctx = ensureAudio();
    if (!ctx) return;
    var t = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  }

  window.onPickSound = function(ok) {
    if (ok) {
      playTone(523.25, 0.11, "triangle", 0);
      playTone(659.25, 0.11, "triangle", 0.08);
      playTone(783.99, 0.22, "triangle", 0.16);
    } else {
      playTone(233.08, 0.15, "sawtooth", 0);
      playTone(174.61, 0.22, "sawtooth", 0.11);
    }
  };

  window.stopSpeech = function() {
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  };

  window.say = function(text) {
    if (muted || !text) return;
    try {
      window.stopSpeech();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = (typeof D !== "undefined" && typeof lang !== "undefined" && D[lang] && D[lang].v)
        ? D[lang].v
        : "en-US";
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  };

  function refreshSoundButton() {
    var snd = document.getElementById("snd");
    if (!snd) return;
    snd.textContent = muted ? "🔇" : "🔊";
    snd.setAttribute("aria-pressed", muted ? "true" : "false");
  }

  function bindSoundButton() {
    var snd = document.getElementById("snd");
    if (!snd) return;
    snd.addEventListener("click", function() {
      muted = !muted;
      if (muted) window.stopSpeech();
      refreshSoundButton();
      if (typeof window.showToast === "function") {
        window.showToast(muted ? "ხმა გამორთულია" : "ხმა ჩართულია");
      }
    });
  }

  function normalizeText(s) {
    return (s || "")
      .toLowerCase()
      .replace(/[.,!?;:„“"'’`()[\]{}\-–—/\\]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function findBestOptionMatch(spoken) {
    var normSpoken = normalizeText(spoken);
    if (!normSpoken) return null;

    var optButtons = Array.prototype.slice.call(document.querySelectorAll("#opts .opt:not([disabled])"));
    if (!optButtons.length) return null;

    // 1. Direct substring match
    for (var i = 0; i < optButtons.length; i++) {
      var nt = normalizeText(optButtons[i].textContent);
      if (nt && (normSpoken.indexOf(nt) !== -1 || nt.indexOf(normSpoken) !== -1)) {
        return optButtons[i];
      }
    }

    // 2. Keyword match from data.js for current step
    var keywords = [];
    if (
      typeof D !== "undefined" &&
      typeof lang !== "undefined" &&
      typeof mi !== "undefined" &&
      typeof si !== "undefined" &&
      D[lang] && D[lang].m[mi] && D[lang].m[mi][si] && D[lang].m[mi][si][2]
    ) {
      keywords = D[lang].m[mi][si][2].map(normalizeText).filter(Boolean);
    }

    var hitCount = 0;
    for (var k = 0; k < keywords.length; k++) {
      if (normSpoken.indexOf(keywords[k]) !== -1) hitCount++;
    }
    if (hitCount > 0) {
      var correctText = (typeof window.getCurrentCorrectAnswer === "function")
        ? normalizeText(window.getCurrentCorrectAnswer())
        : "";
      for (var j = 0; j < optButtons.length; j++) {
        if (normalizeText(optButtons[j].textContent) === correctText) {
          return optButtons[j];
        }
      }
    }

    // 3. Word overlap score
    var spokenWords = normSpoken.split(" ").filter(function(w) { return w.length > 2; });
    var bestBtn = null;
    var bestScore = 0;
    for (var b = 0; b < optButtons.length; b++) {
      var bWords = normalizeText(optButtons[b].textContent).split(" ");
      var score = 0;
      for (var sw = 0; sw < spokenWords.length; sw++) {
        if (bWords.indexOf(spokenWords[sw]) !== -1) score++;
      }
      if (score > bestScore) {
        bestScore = score;
        bestBtn = optButtons[b];
      }
    }
    return bestScore >= 1 ? bestBtn : null;
  }

  function startAudioRecording(stream) {
    if (!window.MediaRecorder || !stream) return;
    try {
      recChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = function(e) {
        if (e.data && e.data.size > 0) recChunks.push(e.data);
      };
      mediaRecorder.onstop = function() {
        try {
          if (lastRecordingUrl) URL.revokeObjectURL(lastRecordingUrl);
          var blob = new Blob(recChunks, { type: mediaRecorder.mimeType || "audio/webm" });
          lastRecordingUrl = URL.createObjectURL(blob);
          var playBtn = document.getElementById("play-rec");
          if (playBtn && blob.size > 0) playBtn.classList.remove("hide");
        } catch (e) {}
        try {
          stream.getTracks().forEach(function(tr) { tr.stop(); });
        } catch (e) {}
      };
      mediaRecorder.start();
    } catch (e) {}
  }

  function stopAudioRecording() {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      try { mediaRecorder.stop(); } catch (e) {}
    }
  }

  function bindVoiceControls() {
    var micBtn = document.getElementById("mic");
    var playBtn = document.getElementById("play-rec");
    var liveEl = document.getElementById("voice-live");

    if (playBtn) {
      playBtn.addEventListener("click", function() {
        if (!lastRecordingUrl) return;
        try {
          if (!audioPlayer) audioPlayer = new Audio();
          audioPlayer.src = lastRecordingUrl;
          audioPlayer.play().catch(function() {});
        } catch (e) {}
      });
    }

    if (!micBtn) return;

    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;

    micBtn.addEventListener("click", function() {
      if (typeof window.locked !== "undefined" && window.locked) return;

      if (isListening) {
        if (recognizer) {
          try { recognizer.stop(); } catch (e) {}
        }
        stopAudioRecording();
        return;
      }

      window.stopSpeech();

      // Start optional audio recording if getUserMedia is available
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder) {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function(stream) {
          if (isListening) {
            startAudioRecording(stream);
          } else {
            stream.getTracks().forEach(function(tr) { tr.stop(); });
          }
        }).catch(function() {});
      }

      if (!SR) {
        if (liveEl) {
          liveEl.textContent = "SpeechRecognition ამ ბრაუზერში მიუწვდომელია — შეგიძლია ჩაწერო ხმა ან აირჩიო ვარიანტი.";
        }
        isListening = true;
        micBtn.classList.add("recording");
        micBtn.textContent = "⏹ ჩაწერის გაჩერება";
        setTimeout(function() {
          if (isListening) {
            stopAudioRecording();
            isListening = false;
            micBtn.classList.remove("recording");
            micBtn.textContent = "🎤 თქვი და ჩაწერე პასუხი";
          }
        }, 4000);
        return;
      }

      try {
        if (recognizer) {
          try { recognizer.abort(); } catch (e) {}
        }
        recognizer = new SR();
        recognizer.lang = (typeof D !== "undefined" && typeof lang !== "undefined" && D[lang] && D[lang].v)
          ? D[lang].v
          : "en-US";
        recognizer.interimResults = true;
        recognizer.maxAlternatives = 3;

        isListening = true;
        micBtn.classList.add("recording");
        micBtn.textContent = "🎧 ვუსმენ... (დააჭირე გასაჩერებლად)";
        if (liveEl) liveEl.textContent = "ილაპარაკე მკაფიოდ...";

        var finalTranscript = "";

        recognizer.onresult = function(event) {
          var interim = "";
          for (var i = event.resultIndex; i < event.results.length; i++) {
            var res = event.results[i];
            var tr = res[0] && res[0].transcript ? res[0].transcript : "";
            if (res.isFinal) {
              finalTranscript += " " + tr;
            } else {
              interim += " " + tr;
            }
          }
          var displayText = (finalTranscript + " " + interim).trim();
          if (liveEl && displayText) {
            liveEl.textContent = "გავიგონე: „" + displayText + "“";
          }
        };

        recognizer.onerror = function(ev) {
          var errCode = ev && ev.error ? ev.error : "error";
          if (liveEl) {
            if (errCode === "not-allowed" || errCode === "service-not-allowed") {
              liveEl.textContent = "მიკროფონზე წვდომა არ არის დაშვებული — აირჩიე პასუხი ქვემოთ.";
            } else {
              liveEl.textContent = "ხმა ვერ ამოიცნო (" + errCode + ") — სცადე ხელახლა ან აირჩიე ვარიანტი.";
            }
          }
        };

        recognizer.onend = function() {
          stopAudioRecording();
          isListening = false;
          micBtn.classList.remove("recording");
          micBtn.textContent = "🎤 თქვი და ჩაწერე პასუხი";

          var cleaned = finalTranscript.trim();
          if (!cleaned && liveEl && liveEl.textContent.indexOf("„") !== -1) {
            var match = liveEl.textContent.match(/„([^“]+)“/);
            if (match && match[1]) cleaned = match[1];
          }

          if (cleaned) {
            var matchedBtn = findBestOptionMatch(cleaned);
            if (matchedBtn) {
              matchedBtn.click();
            } else {
              var msg = document.getElementById("msg");
              if (msg) {
                msg.textContent = "გავიგონე: „" + cleaned + "“ — სცადე კიდევ ან აირჩიე ვარიანტი.";
                msg.className = "msg bad";
              }
            }
          }
        };

        recognizer.start();
      } catch (e) {
        stopAudioRecording();
        isListening = false;
        micBtn.classList.remove("recording");
        micBtn.textContent = "🎤 თქვი და ჩაწერე პასუხი";
      }
    });
  }

  window.resetVoicePrompt = function() {
    if (recognizer) {
      try { recognizer.abort(); } catch (e) {}
    }
    stopAudioRecording();
    isListening = false;
    var micBtn = document.getElementById("mic");
    var playBtn = document.getElementById("play-rec");
    var liveEl = document.getElementById("voice-live");
    if (micBtn) {
      micBtn.classList.remove("recording");
      micBtn.textContent = "🎤 თქვი და ჩაწერე პასუხი";
    }
    if (playBtn) playBtn.classList.add("hide");
    if (liveEl) liveEl.textContent = "";
  };

  window.onGameStart = function() {
    ensureAudio();
    refreshSoundButton();
    if (typeof window.resetMenuFocus === "function") {
      window.resetMenuFocus();
    }
  };

  bindSoundButton();
  bindVoiceControls();
  refreshSoundButton();
})();
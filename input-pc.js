(function() {
  if (typeof window.keys === "undefined") window.keys = {};
  if (typeof window.camYaw === "undefined") window.camYaw = 0;
  if (typeof window.zoom === "undefined") window.zoom = 1;
  if (typeof window.view === "undefined") window.view = 0;
  if (typeof window.shiftLock === "undefined") window.shiftLock = false;

  var pcDrag = null;

  function isOpen(id) {
    var el = document.getElementById(id);
    return !!(el && !el.classList.contains("hide"));
  }

  function isFreeRoam() {
    return !isOpen("start") && !isOpen("dlg") && !isOpen("end") &&
      (typeof window.talking === "undefined" || !window.talking);
  }

  function clearKeys() {
    Object.keys(window.keys).forEach(function(k) {
      window.keys[k] = 0;
    });
  }

  function syncShiftLockUi() {
    var btn = document.getElementById("shiftlock");
    var ch = document.getElementById("crosshair");
    var active = !!window.shiftLock && isFreeRoam();
    if (btn) {
      btn.classList.toggle("active", !!window.shiftLock);
      btn.setAttribute("aria-pressed", window.shiftLock ? "true" : "false");
      btn.textContent = window.shiftLock ? "🔒 ShiftLock ON" : "🔓 ShiftLock";
    }
    if (ch) {
      ch.classList.toggle("hide", !active);
    }
  }

  function setShiftLockState(nextState) {
    window.shiftLock = !!nextState;
    syncShiftLockUi();

    var domEl = (typeof window.R !== "undefined" && window.R && window.R.domElement)
      ? window.R.domElement
      : null;

    if (window.shiftLock && isFreeRoam() && domEl && domEl.requestPointerLock) {
      try {
        var req = domEl.requestPointerLock();
        if (req && typeof req.catch === "function") req.catch(function() {});
      } catch (e) {}
    } else if (!window.shiftLock && document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (e) {}
    }

    if (typeof window.showToast === "function") {
      window.showToast(window.shiftLock ? "ShiftLock ჩართულია (მაუსით ბრუნვა)" : "ShiftLock გამორთულია");
    }
  }

  window.toggleShiftLock = function() {
    setShiftLockState(!window.shiftLock);
  };

  window.syncShiftLockUi = syncShiftLockUi;

  function quickPick(idx) {
    if (isOpen("start")) {
      var langs = document.querySelectorAll("#start .lang");
      if (langs[idx]) langs[idx].click();
    } else if (isOpen("dlg")) {
      var opts = document.querySelectorAll("#dlg .opt:not([disabled])");
      if (opts[idx]) opts[idx].click();
    }
  }

  window.addEventListener("keydown", function(e) {
    var code = e.code;

    if (
      code === "ArrowUp" || code === "ArrowDown" ||
      code === "ArrowLeft" || code === "ArrowRight" ||
      code === "Space"
    ) {
      if (isFreeRoam()) {
        e.preventDefault();
      }
    }

    if (code === "ShiftLeft" || code === "ShiftRight") window.keys.shift = 1;
    if (code === "KeyW" || code === "ArrowUp") window.keys.w = 1;
    if (code === "KeyS" || code === "ArrowDown") window.keys.s = 1;
    if (code === "KeyA" || code === "ArrowLeft") window.keys.a = 1;
    if (code === "KeyD" || code === "ArrowRight") window.keys.d = 1;

    if (code === "KeyQ") window.keys.q = 1;
    if (code === "KeyR") window.keys.r = 1;

    if (code === "KeyL" && !isOpen("start") && !isOpen("end")) {
      window.toggleShiftLock();
    }

    if ((code === "KeyE" || code === "Space") && isFreeRoam()) {
      var talkBtn = document.getElementById("talk");
      if (talkBtn && !talkBtn.classList.contains("hide") && typeof window.tryTalk === "function") {
        window.tryTalk();
      }
    }

    if (code === "KeyV" && typeof window.cycleView === "function") {
      window.cycleView();
    }

    if (code === "KeyH" && isOpen("dlg")) {
      var hintBtn = document.getElementById("hint-btn");
      if (hintBtn) hintBtn.click();
    }

    if (code === "KeyM") {
      var snd = document.getElementById("snd");
      if (snd && !snd.classList.contains("hide")) snd.click();
    }

    if (code === "Digit1") quickPick(0);
    if (code === "Digit2") quickPick(1);
    if (code === "Digit3") quickPick(2);
    if (code === "Digit4") quickPick(3);
  });

  window.addEventListener("keyup", function(e) {
    var code = e.code;

    if (code === "ShiftLeft" || code === "ShiftRight") window.keys.shift = 0;
    if (code === "KeyW" || code === "ArrowUp") window.keys.w = 0;
    if (code === "KeyS" || code === "ArrowDown") window.keys.s = 0;
    if (code === "KeyA" || code === "ArrowLeft") window.keys.a = 0;
    if (code === "KeyD" || code === "ArrowRight") window.keys.d = 0;

    if (code === "KeyQ") window.keys.q = 0;
    if (code === "KeyR") window.keys.r = 0;
  });

  document.addEventListener("pointerlockchange", function() {
    var domEl = (typeof window.R !== "undefined" && window.R && window.R.domElement)
      ? window.R.domElement
      : null;
    if (window.shiftLock && document.pointerLockElement !== domEl && isFreeRoam()) {
      window.shiftLock = false;
      syncShiftLockUi();
    }
  });

  window.addEventListener("blur", function() {
    clearKeys();
    pcDrag = null;
    syncShiftLockUi();
  });

  function bindCanvasMouse() {
    var lockBtn = document.getElementById("shiftlock");
    if (lockBtn) {
      lockBtn.addEventListener("click", function() {
        window.toggleShiftLock();
      });
    }

    if (typeof window.R === "undefined" || !window.R || !window.R.domElement) return;

    window.R.domElement.addEventListener("pointerdown", function(e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (window.shiftLock && isFreeRoam() && document.pointerLockElement !== window.R.domElement && window.R.domElement.requestPointerLock) {
        try {
          var req = window.R.domElement.requestPointerLock();
          if (req && typeof req.catch === "function") req.catch(function() {});
        } catch (err) {}
      }
      pcDrag = e.clientX;
    });

    window.R.domElement.addEventListener("wheel", function(e) {
      var step = e.deltaY > 0 ? 1.1 : 0.9;
      window.zoom = Math.min(2.2, Math.max(0.5, window.zoom * step));
    }, { passive: true });
  }

  window.addEventListener("pointermove", function(e) {
    if (window.shiftLock && isFreeRoam() && document.pointerLockElement === (window.R && window.R.domElement)) {
      var dx = e.movementX || 0;
      window.camYaw -= dx * 0.0045;
      return;
    }

    if (pcDrag === null) return;
    if (e.pointerType === "mouse" && !e.buttons) {
      pcDrag = null;
      return;
    }
    window.camYaw -= (e.clientX - pcDrag) * 0.008;
    pcDrag = e.clientX;
  });

  window.addEventListener("pointerup", function() { pcDrag = null; });
  window.addEventListener("pointercancel", function() { pcDrag = null; });

  bindCanvasMouse();
  syncShiftLockUi();
})();
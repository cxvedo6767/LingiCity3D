(function() {
  if (typeof window.vrMove === "undefined") window.vrMove = { x: 0, z: 0 };

  var xrSession = null;
  var talkCooldown = 0;

  function dz(v, threshold) {
    if (Math.abs(v) < threshold) return 0;
    return (v - Math.sign(v) * threshold) / (1 - threshold);
  }

  function initVrButton() {
    var vrb = document.getElementById("vrb");
    if (!vrb) return;
    if (!navigator.xr || !navigator.xr.isSessionSupported) {
      vrb.classList.add("hide");
      return;
    }

    navigator.xr.isSessionSupported("immersive-vr").then(function(supported) {
      if (!supported) {
        vrb.classList.add("hide");
        return;
      }
      vrb.classList.remove("hide");

      vrb.addEventListener("click", function() {
        if (xrSession) {
          xrSession.end().catch(function() {});
          return;
        }
        if (typeof window.gpMove !== "undefined") {
          window.gpMove.x = 0;
          window.gpMove.z = 0;
        }
        if (typeof window.gpTurn !== "undefined") {
          window.gpTurn = 0;
        }

        navigator.xr.requestSession("immersive-vr", {
          optionalFeatures: ["local-floor", "bounded-floor", "hand-tracking"]
        }).then(function(session) {
          xrSession = session;
          vrb.textContent = "✕ VR";
          if (typeof window.rig !== "undefined" && typeof window.player !== "undefined") {
            window.rig.position.set(window.player.position.x, 0, window.player.position.z);
          }
          if (typeof window.R !== "undefined" && window.R.xr) {
            window.R.xr.setSession(session).catch(function() {});
          }
          session.addEventListener("end", function() {
            xrSession = null;
            talkCooldown = 0;
            window.vrMove.x = 0;
            window.vrMove.z = 0;
            vrb.textContent = "🥽 VR";
            if (typeof window.rig !== "undefined") {
              window.rig.position.set(0, 0, 0);
            }
          });
        }).catch(function() {});
      });
    }).catch(function() {
      vrb.classList.add("hide");
    });
  }

  window.vrStep = function(dt) {
    if (typeof window.vrMove === "undefined") return;
    if (!xrSession || !xrSession.inputSources) {
      window.vrMove.x = 0;
      window.vrMove.z = 0;
      return;
    }

    if (talkCooldown > 0) {
      talkCooldown = Math.max(0, talkCooldown - (dt || 0.016));
    }

    var x = 0;
    var z = 0;

    for (var i = 0; i < xrSession.inputSources.length; i++) {
      var src = xrSession.inputSources[i];
      if (!src || !src.gamepad || !src.gamepad.axes) continue;
      var axes = src.gamepad.axes;
      var rawX = axes.length >= 4 ? axes[2] : (axes[0] || 0);
      var rawZ = axes.length >= 4 ? axes[3] : (axes[1] || 0);
      var ax = dz(rawX, 0.25);
      var az = dz(rawZ, 0.25);
      if (Math.hypot(ax, az) > Math.hypot(x, z)) {
        x = ax;
        z = az;
      }

      var btns = src.gamepad.buttons || [];
      if (
        btns[0] && btns[0].pressed &&
        talkCooldown <= 0 &&
        (typeof window.talking === "undefined" || !window.talking) &&
        typeof window.tryTalk === "function"
      ) {
        talkCooldown = 0.45;
        window.tryTalk();
      }
    }

    window.vrMove.x = x;
    window.vrMove.z = z;
  };

  window.vrDraw = function() {};

  initVrButton();
})();
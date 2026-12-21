(function() {
  if (typeof window.gpMove === "undefined") window.gpMove = { x: 0, z: 0 };
  if (typeof window.gpTurn === "undefined") window.gpTurn = 0;

  var prevBtns = [];
  var menuItems = [];
  var menuIdx = 0;

  function dz(v, threshold) {
    if (Math.abs(v) < threshold) return 0;
    return (v - Math.sign(v) * threshold) / (1 - threshold);
  }

  function hasActivePcInput() {
    if (typeof window.keys === "undefined" || !window.keys) return false;
    var k = window.keys;
    return !!(
      k.w || k.a || k.s || k.d ||
      k.arrowup || k.arrowdown || k.arrowleft || k.arrowright ||
      k.q || k.r
    );
  }

  function anyOverlayOpen() {
    var ids = ["start", "dlg", "end"];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el && !el.classList.contains("hide")) return true;
    }
    return false;
  }

  function collectFocusables() {
    var start = document.getElementById("start");
    var end = document.getElementById("end");
    var dlg = document.getElementById("dlg");
    var list = [];

    if (start && !start.classList.contains("hide")) {
      list = Array.prototype.slice.call(document.querySelectorAll("#start .lang"));
    } else if (end && !end.classList.contains("hide")) {
      list = Array.prototype.slice.call(document.querySelectorAll("#end button"));
    } else if (dlg && !dlg.classList.contains("hide")) {
      list = Array.prototype.slice.call(document.querySelectorAll("#dlg .opt, #dlg #next, #dlg #mic, #dlg #hint-btn"));
    }

    return list.filter(function(el) {
      return el && !el.disabled && !el.classList.contains("hide");
    });
  }

  function applyFocus() {
    menuItems.forEach(function(el) { el.classList.remove("gp-focus"); });
    if (!menuItems.length) return;
    menuIdx = ((menuIdx % menuItems.length) + menuItems.length) % menuItems.length;
    menuItems[menuIdx].classList.add("gp-focus");
    menuItems[menuIdx].focus({ preventScroll: true });
  }

  window.resetMenuFocus = function() {
    menuItems = collectFocusables();
    menuIdx = 0;
    applyFocus();
  };

  window.pollGamepad = function() {
    if (typeof window.R !== "undefined" && window.R.xr && window.R.xr.isPresenting) {
      window.gpMove.x = 0;
      window.gpMove.z = 0;
      window.gpTurn = 0;
      return;
    }

    var pads = navigator.getGamepads ? navigator.getGamepads() : [];
    var gp = null;
    for (var i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) {
        gp = pads[i];
        break;
      }
    }

    if (!gp) {
      window.gpMove.x = 0;
      window.gpMove.z = 0;
      window.gpTurn = 0;
      return;
    }

    var lx = dz(gp.axes[0] || 0, 0.22);
    var ly = dz(gp.axes[1] || 0, 0.22);
    var rx = dz(gp.axes[2] || 0, 0.24);

    var btnA = !!(gp.buttons[0] && gp.buttons[0].pressed);
    var btnX = !!(gp.buttons[2] && gp.buttons[2].pressed);
    var btnY = !!(gp.buttons[3] && gp.buttons[3].pressed);
    var dUp = !!(gp.buttons[12] && gp.buttons[12].pressed);
    var dDown = !!(gp.buttons[13] && gp.buttons[13].pressed);
    var dLeft = !!(gp.buttons[14] && gp.buttons[14].pressed);
    var dRight = !!(gp.buttons[15] && gp.buttons[15].pressed);

    if (anyOverlayOpen()) {
      window.gpMove.x = 0;
      window.gpMove.z = 0;
      window.gpTurn = 0;
      if (!menuItems.length) menuItems = collectFocusables();
      if (dDown && !prevBtns[13] && menuItems.length) {
        menuIdx++;
        applyFocus();
      }
      if (dUp && !prevBtns[12] && menuItems.length) {
        menuIdx--;
        applyFocus();
      }
      if (btnA && !prevBtns[0] && menuItems[menuIdx]) {
        menuItems[menuIdx].click();
      }
    } else if (hasActivePcInput()) {
      window.gpMove.x = 0;
      window.gpMove.z = 0;
      window.gpTurn = 0;
    } else {
      var mx = lx + (dRight ? 1 : 0) - (dLeft ? 1 : 0);
      var mz = ly + (dDown ? 1 : 0) - (dUp ? 1 : 0);
      var mag = Math.hypot(mx, mz);
      if (mag > 1) {
        mx /= mag;
        mz /= mag;
      }
      window.gpMove.x = mx;
      window.gpMove.z = mz;
      window.gpTurn = rx;

      if (((btnA && !prevBtns[0]) || (btnX && !prevBtns[2])) && typeof window.tryTalk === "function") {
        window.tryTalk();
      }
      if (btnY && !prevBtns[3] && typeof window.cycleView === "function") {
        window.cycleView();
      }
    }

    prevBtns = gp.buttons.map(function(b) { return !!(b && b.pressed); });
  };
})();
// Development only. Vite adds this to the page while `npm run dev` is running (see vite.config.ts);
// it is never part of the built site.
//
// A phone has no console to look at, so when the site fails there it is just a white screen.
// This shows the error on the page instead, and sends it to the dev server, which prints it in
// the terminal and saves it to node_modules/.tmp/client-errors.log.
//
// It is written in old-fashioned JavaScript on purpose: it has to run in a browser too old to run the site.
(function () {
  var seen = {};
  var box = null;

  function show(text) {
    if (seen[text]) return;
    seen[text] = true;

    if (!box) {
      box = document.createElement("pre");
      box.setAttribute("role", "alert");
      box.style.cssText =
        "position:fixed;left:0;right:0;top:0;z-index:2147483647;max-height:70vh;overflow:auto;margin:0;" +
        "padding:12px;background:#7a1020;color:#fff;font:13px/1.4 monospace;white-space:pre-wrap;word-break:break-word";
      box.textContent = "Dev error display (tap to hide)\n" + navigator.userAgent + "\n";
      box.onclick = function () {
        box.style.display = "none";
      };
      (document.body || document.documentElement).appendChild(box);
    }
    box.style.display = "block";
    box.textContent += "\n" + text + "\n";

    try {
      var request = new XMLHttpRequest();
      request.open("POST", "/__client-error");
      request.setRequestHeader("Content-Type", "text/plain");
      request.send(location.href + "\n" + navigator.userAgent + "\n" + text);
    } catch {
      // The page still shows it.
    }
  }

  // When the site's script fails to load, the browser does not say which of the files it imports
  // was the problem. This fetches them all in turn and names the ones that fail: usually files
  // that an ad blocker on the device refuses.
  function findBlocked(start) {
    var done = {};
    var queue = [start];
    var failed = [];
    var active = 0;

    function finish() {
      if (active > 0 || queue.length > 0) return;
      show(
        failed.length
          ? "These files could not be fetched (blocked by an ad blocker?):\n  " + failed.join("\n  ")
          : "Every imported file could be fetched, so one of them failed to run instead.",
      );
    }

    function next() {
      while (active < 8 && queue.length > 0) {
        var url = queue.shift();
        if (done[url]) continue;
        done[url] = true;
        active += 1;
        visit(url);
      }
      finish();
    }

    function visit(url) {
      fetch(url)
        .then(function (response) {
          if (!response.ok) throw new Error(String(response.status));
          return response.text();
        })
        .then(function (text) {
          var pattern = /(?:import|export)\s*(?:[^"'()]*?\sfrom\s*)?["']([./][^"']+)["']/g;
          var match;
          while ((match = pattern.exec(text))) {
            var found = new URL(match[1], url).href;
            // Example paths in the comments of libraries are not real files.
            if (found.indexOf("/node_modules/") === -1 || /\.js(\?|$)/.test(found)) queue.push(found);
          }
        })
        .catch(function () {
          failed.push(url);
        })
        .then(function () {
          active -= 1;
          next();
        });
    }

    next();
  }

  // Errors thrown by scripts, and files that fail to load (those do not bubble, hence the `true`).
  window.addEventListener(
    "error",
    function (event) {
      var target = event.target;
      if (target && target !== window && (target.src || target.href)) {
        show("Failed to load: " + (target.src || target.href));
        if (target.type === "module") findBlocked(target.src);
        return;
      }
      var where = event.filename ? "\n  at " + event.filename + ":" + event.lineno + ":" + event.colno : "";
      var stack = event.error && event.error.stack ? "\n" + event.error.stack : "";
      show((event.message || "Unknown error") + where + stack);
    },
    true,
  );

  window.addEventListener("unhandledrejection", function (event) {
    var reason = event.reason;
    show("Unhandled promise rejection: " + (reason && reason.stack ? reason.stack : reason));
  });

  // No error at all, but nothing on the page either: say so, with what this browser is.
  setTimeout(function () {
    var root = document.getElementById("root");
    if (root && !root.firstChild) {
      show(
        "The site did not start, and the browser reported no error.\n" +
          "Module scripts supported: " +
          ("noModule" in document.createElement("script")),
      );
    }
  }, 6000);
})();

/* Concept sites: the demo forms never send anything. */
(function () {
  "use strict";
  document.querySelectorAll("[data-demo-form]").forEach(function (form) {
    var button = form.querySelector("[data-demo-send]");
    var status = form.querySelector("[data-demo-status]");
    if (!button || !status) return;
    button.addEventListener("click", function () {
      status.textContent = "This is a concept site, so nothing was sent. On a real site, this is where the lead reaches the owner's phone and inbox.";
      status.hidden = false;
    });
  });
})();

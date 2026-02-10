// Contact form handler (Formspree)
(function () {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const statusEl = document.getElementById("form-status");
  const submitBtn = form.querySelector('button[type="submit"]');

  // ✅ Tu endpoint de Formspree
  const FORMSPREE_URL = "https://formspree.io/f/mkgdyapk";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Validación nativa del navegador
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const formData = new FormData(form);

    // Honeypot anti-spam
    if (formData.get("_gotcha")) return;

    // UI: loading
    const originalBtnHTML = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = "Enviando...";

    if (statusEl) {
      statusEl.textContent = "";
      statusEl.classList.remove("success", "error");
    }

    try {
      const res = await fetch(FORMSPREE_URL, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" },
      });

      if (res.ok) {
        if (statusEl) {
          statusEl.textContent = "✅ Mensaje enviado. ¡Gracias! Te respondo a la brevedad.";
          statusEl.classList.add("success");
        }
        form.reset();
      } else {
        const data = await res.json().catch(() => null);
        const msg =
          data?.errors?.[0]?.message ||
          "❌ No se pudo enviar el mensaje. Por favor, intentá nuevamente.";

        if (statusEl) {
          statusEl.textContent = msg;
          statusEl.classList.add("error");
        }
      }
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = "❌ Error de conexión. Intentá nuevamente en unos segundos.";
        statusEl.classList.add("error");
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHTML;
    }
  });
})();

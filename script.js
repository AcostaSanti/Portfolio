document.documentElement.classList.add("js");

/* ---------- Menú móvil ---------- */
(function () {
  const toggle = document.getElementById("nav-toggle");
  const links = document.getElementById("nav-links");
  if (!toggle || !links) return;

  const close = () => {
    links.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  links.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
})();

/* ---------- Imágenes de proyectos ----------
   Cada <img data-img="img/nombre"> prueba varias extensiones.
   Si no existe ninguna, la imagen se quita y queda el fondo de color. */
(function () {
  const exts = ["webp", "jpg", "png", "jpeg"];
  document.querySelectorAll("img[data-img]").forEach((img) => {
    const base = img.dataset.img;
    let i = 0;
    const tryNext = () => {
      if (i >= exts.length) {
        img.remove();
        return;
      }
      img.src = `${base}.${exts[i++]}`;
    };
    img.addEventListener("error", tryNext);
    tryNext();
  });
})();

/* ---------- Filtros de proyectos ---------- */
(function () {
  const buttons = document.querySelectorAll(".filter");
  const cards = document.querySelectorAll(".project-card");
  if (!buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
      cards.forEach((card) => {
        const cats = (card.dataset.cat || "").split(" ");
        card.hidden = !(f === "all" || cats.includes(f));
      });
    });
  });
})();

/* ---------- Aparición al hacer scroll ---------- */
(function () {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((el) => io.observe(el));
})();

/* ---------- Link activo en la navegación ---------- */
(function () {
  const links = [...document.querySelectorAll(".nav-links a[href^='#']")];
  const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  if (!("IntersectionObserver" in window)) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((a) => a.classList.remove("is-active"));
          const a = map.get(e.target.id);
          if (a) a.classList.add("is-active");
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  map.forEach((_, id) => {
    const sec = document.getElementById(id);
    if (sec) io.observe(sec);
  });
})();

/* ---------- Formulario de contacto (Formspree) ---------- */
(function () {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const statusEl = document.getElementById("form-status");
  const submitBtn = form.querySelector('button[type="submit"]');
  const FORMSPREE_URL = "https://formspree.io/f/mkgdyapk";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const formData = new FormData(form);
    if (formData.get("_gotcha")) return; // honeypot anti-spam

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

(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.querySelector(".site-header");

  /* En-tête */
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 20); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var toggle = document.querySelector(".nav-toggle");
  toggle.addEventListener("click", function () {
    var open = header.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", open);
  });

  /* Transition entre les pages */
  document.querySelectorAll("a[href]").forEach(function (a) {
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || /^(https?:|mailto:|tel:)/.test(href) || a.target) return;
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || reduce) return;
      e.preventDefault();
      document.body.classList.add("leaving");
      setTimeout(function () { window.location.href = href; }, 260);
    });
  });
  window.addEventListener("pageshow", function () { document.body.classList.remove("leaving"); });

  /* Apparition au défilement */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  /* Compteurs */
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var target = +el.dataset.count, suffix = el.dataset.suffix || "";
    if (reduce) { el.textContent = target + suffix; return; }
    var started = false;
    new IntersectionObserver(function (entries, obs) {
      if (!entries[0].isIntersecting || started) return;
      started = true; obs.disconnect();
      var t0 = performance.now(), dur = 1600;
      (function tick(t) {
        var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * e) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }, { threshold: 0.5 }).observe(el);
  });

  /* Parallaxe légère du héros */
  var visual = document.querySelector(".hero-visual");
  if (visual && !reduce && window.matchMedia("(pointer: fine)").matches) {
    document.querySelector(".hero").addEventListener("mousemove", function (e) {
      var x = (e.clientX / window.innerWidth - 0.5) * 18, y = (e.clientY / window.innerHeight - 0.5) * 18;
      visual.style.transform = "translate(" + x + "px," + y + "px)";
    });
    visual.style.transition = "transform 0.4s ease-out";
  }

  var cfg = window.EAC || {};
  document.querySelectorAll("[data-mail]").forEach(function (a) {
    a.href = "mailto:" + cfg.email + (a.dataset.subject ? "?subject=" + encodeURIComponent(a.dataset.subject) : ""); a.textContent = a.textContent || cfg.email;
  });

  /* Article : bouton Réduire */
  document.querySelectorAll(".post .less").forEach(function (b) {
    b.addEventListener("click", function () {
      var post = b.closest(".post");
      post.open = false;
      post.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    });
  });

  /* Évènements */
  var list = document.getElementById("events");
  if (list) {
    var data = (window.EVENEMENTS || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var today = new Date().toISOString().slice(0, 10);
    var mois = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
    var mode = "upcoming";
    var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

    var render = function () {
      var shown = data.filter(function (ev) { return mode === "upcoming" ? ev.date >= today : ev.date < today; });
      if (mode === "past") shown.reverse();
      if (!shown.length) {
        list.innerHTML = '<div class="empty reveal in"><h3>' +
          (mode === "upcoming" ? "Aucun évènement programmé pour le moment" : "Aucun évènement passé") +
          '</h3><p>' + (mode === "upcoming" ? "Les prochaines dates seront annoncées ici dès qu\'elles seront fixées. Revenez bientôt, ou écrivez-nous pour être prévenu." : "L\'historique de nos rendez-vous apparaîtra ici.") + '</p></div>';
        return;
      }
      list.innerHTML = shown.map(function (ev, i) {
        var d = new Date(ev.date + "T12:00:00");
        return '<article class="event reveal in" style="animation: rise .7s var(--ease) ' + (i * 0.08) + 's both">' +
          '<div class="event-date"><b>' + d.getDate() + '</b><span>' + mois[d.getMonth()] + " " + d.getFullYear() + '</span></div>' +
          '<div><h3>' + esc(ev.titre) + '</h3>' + (ev.description ? '<p>' + esc(ev.description) + '</p>' : "") +
          '<div class="meta">' + (ev.heure ? '<span>' + esc(ev.heure) + '</span>' : "") + (ev.lieu ? '<span>' + esc(ev.lieu) + '</span>' : "") + '</div></div>' +
          '<span class="badge">' + (mode === "upcoming" ? "À venir" : "Terminé") + '</span></article>';
      }).join("");
      list.firstElementChild && list.querySelectorAll(".event").forEach(function (el) { if (mode === "past") el.classList.add("past"); });
    };

    document.querySelectorAll(".filters button").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll(".filters button").forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active"); mode = b.dataset.mode; render();
      });
    });
    render();
  }

  /* Bandeau de mots : boucle infinie sans coupure */
  var track = document.querySelector(".marquee-track");
  if (track) {
    var base = track.innerHTML;
    var fillMarquee = function () {
      track.innerHTML = base;
      var unit = track.scrollWidth;
      if (!unit) return;
      var copies = Math.ceil(window.innerWidth / unit) + 1;
      for (var i = 0; i < copies; i++) track.insertAdjacentHTML("beforeend", base);
      track.style.setProperty("--shift", "-" + unit + "px");
      track.style.animationDuration = Math.round(unit / 55) + "s";
    };
    fillMarquee();
    window.addEventListener("resize", fillMarquee);
  }

  /* Carte : chargée seulement après accord du visiteur */
  var loadMap = document.getElementById("load-map");
  if (loadMap) {
    loadMap.addEventListener("click", function () {
      var box = loadMap.closest(".map-frame");
      box.innerHTML = '<iframe title="Carte : Salle République, 105/107 rue Gabriel Husson" src="https://www.google.com/maps?q=105+rue+Gabriel+Husson+93230+Romainville&output=embed" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>';
    });
  }

  /* Réseaux sociaux */
  var icons = {
    facebook: '<path d="M14 8.5V6.8c0-.7.4-1 1-1h1.8V2.5H14c-2.6 0-4 1.7-4 4v2H7.5v3.3H10V21.5h4v-9.7h2.5l.5-3.3H14z"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.2" cy="6.8" r="1.1"/>'
  };
  document.querySelectorAll("[data-socials]").forEach(function (box) {
    Object.keys(cfg.reseaux || {}).forEach(function (k) {
      if (!cfg.reseaux[k] || !icons[k]) return;
      var a = document.createElement("a");
      a.href = cfg.reseaux[k]; a.target = "_blank"; a.rel = "noopener";
      a.setAttribute("aria-label", k.charAt(0).toUpperCase() + k.slice(1));
      a.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor">' + icons[k] + '</svg>';
      box.appendChild(a);
    });
  });

  /* Adhésion */
  var plans = document.querySelectorAll(".plan");
  var typeSel = document.getElementById("type");
  if (plans.length) {
    plans.forEach(function (p) {
      var key = p.dataset.plan;
      var price = p.querySelector("[data-price]");
      if (cfg.adhesions && price) {
        if (cfg.adhesions[key] === 0) price.parentNode.textContent = "Volontariat";
        else price.textContent = cfg.adhesions[key];
      }
      p.addEventListener("click", function () {
        plans.forEach(function (x) { x.classList.remove("selected"); });
        p.classList.add("selected"); typeSel.value = key;
        typeSel.dispatchEvent(new Event("change"));
        document.getElementById("formulaire").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
    });
    typeSel.addEventListener("change", function () {
      plans.forEach(function (x) { x.classList.toggle("selected", x.dataset.plan === typeSel.value); });
    });
  }

  var form = document.getElementById("adhesion-form");
  if (form) {
    var list = document.getElementById("enfants"), wrap = document.getElementById("enfants-wrap");
    var refreshRows = function () {
      var rows = list.querySelectorAll(".enfant-row");
      rows.forEach(function (r) { r.querySelector(".rm").hidden = rows.length < 2; });
      var unit = cfg.adhesions && cfg.adhesions.famille;
      document.getElementById("enfants-total").textContent = unit
        ? "Total : " + rows.length + " × " + unit + " € = " + rows.length * unit + " € par an" : "";
    };
    var addRow = function () {
      var r = document.createElement("div"); r.className = "enfant-row";
      r.innerHTML = '<input name="enfant_nom" placeholder="Prénom de l\'enfant" aria-label="Prénom de l\'enfant">' +
        '<input name="enfant_niveau" placeholder="Niveau (ex. CM1, 5e)" aria-label="Niveau scolaire">' +
        '<button type="button" class="rm" aria-label="Retirer cet enfant">&times;</button>';
      r.querySelector(".rm").addEventListener("click", function () { r.remove(); refreshRows(); });
      list.appendChild(r); refreshRows();
    };
    addRow();
    document.getElementById("add-enfant").addEventListener("click", function () {
      addRow(); list.lastChild.firstChild.focus();
    });
    var ageWrap = document.getElementById("age-wrap"), age = document.getElementById("age16");
    var toggleKids = function () {
      wrap.hidden = typeSel.value !== "famille";
      if (ageWrap) ageWrap.hidden = typeSel.value !== "benevole";
      if (age) age.required = typeSel.value === "benevole";
    };
    typeSel.addEventListener("change", toggleKids); toggleKids();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = new FormData(form), g = function (k) { return f.get(k) || ""; };
      var noms = f.getAll("enfant_nom"), niveaux = f.getAll("enfant_niveau"), kids = [];
      if (typeSel.value === "famille") noms.forEach(function (n, i) {
        if (n.trim() || niveaux[i].trim()) kids.push("- " + n.trim() + " (" + (niveaux[i].trim() || "niveau non précisé") + ")");
      });
      var body = "Demande d'adhésion à Entr'Aide et Culture\n\n" +
        "Nom : " + g("nom") + "\nPrénom : " + g("prenom") + "\nEmail : " + g("email") + "\nTéléphone : " + g("tel") +
        "\nType d'adhésion : " + typeSel.options[typeSel.selectedIndex].text +
        (kids.length ? "\nEnfant(s) à inscrire (" + kids.length + ") :\n" + kids.join("\n") + "\nMontant : " + kids.length * cfg.adhesions.famille + " € par an\n" : "") + "\nMessage :\n" + g("message");
      var notice = document.getElementById("form-notice");
      var btn = form.querySelector("button[type=submit]");
      var show = function (msg, err) { notice.textContent = msg; notice.classList.add("show"); notice.classList.toggle("error", !!err); };
      var mailto = function () {
        window.location.href = "mailto:" + cfg.email + "?subject=" + encodeURIComponent("Adhésion EAC - " + g("nom")) + "&body=" + encodeURIComponent(body);
      };
      if (g("bot-field")) return; // robot : on ne fait rien
      var ej = cfg.emailjs || {};
      if (!ej.serviceId || !ej.templateId || !ej.publicKey) {
        show("Merci " + g("prenom") + ". Votre messagerie va s'ouvrir avec votre demande déjà rédigée : il ne reste qu'à l'envoyer.");
        return mailto();
      }
      btn.disabled = true;
      fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: ej.serviceId, template_id: ej.templateId, user_id: ej.publicKey,
          template_params: {
            prenom: g("prenom"), nom: g("nom"), email: g("email"), tel: g("tel"), message: g("message"),
            type: typeSel.options[typeSel.selectedIndex].text, demande: body, reply_to: g("email"),
            subject: "Adhésion EAC - " + g("nom")
          }
        })
      })
        .then(function (r) { if (!r.ok) throw new Error(r.status); })
        .then(function () {
          show("Merci " + g("prenom") + ", votre demande a bien été envoyée. Nous revenons vers vous rapidement.");
          form.reset(); toggleKids();
        })
        .catch(function () {
          show("L'envoi automatique a échoué. Votre messagerie va s'ouvrir avec votre demande déjà rédigée : il ne reste qu'à l'envoyer.", true);
          mailto();
        })
        .then(function () { btn.disabled = false; });
    });
  }

  /* Dons : bouton HelloAsso (affiché seulement si le lien est renseigné dans config.js) */
  var ha = document.getElementById("helloasso-btn"), haCard = document.getElementById("helloasso-card");
  if (ha && haCard && cfg.helloassoActif && /^https:\/\/(www\.)?helloasso\.com\//.test(cfg.helloasso || "")) {
    ha.href = cfg.helloasso; haCard.hidden = false;
    var cons = document.getElementById("don-construction"); if (cons) cons.hidden = true;
  }

  /* Dons : bouton PayPal facultatif */
  var pp = document.getElementById("paypal-btn");
  if (pp && cfg.paypal) {
    pp.href = /^https?:/.test(cfg.paypal) ? cfg.paypal : "https://www.paypal.me/" + cfg.paypal;
    pp.style.display = "";
  }
})();

(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("fx");
  var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var inicio = window.__t0 || Date.now();

  /* ---------- carregamento ---------- */
  var loader = document.getElementById("loader");
  var liberado = false;
  function libera() {
    if (liberado) return;
    liberado = true;
    doc.classList.remove("carregando");
    if (!loader || reduz) {
      if (loader) loader.classList.add("fim");
      doc.classList.add("pronto");
      return;
    }
    loader.classList.add("sai");
    setTimeout(function () { doc.classList.add("pronto"); }, 350);
    setTimeout(function () { loader.classList.add("fim"); }, 1300);
  }
  function aoCarregar() {
    var minimo = reduz ? 0 : 1900; // tempo para o anel e a logo completarem
    var falta = Math.max(0, minimo - (Date.now() - inicio));
    setTimeout(libera, falta);
  }
  if (document.readyState === "complete") aoCarregar();
  else window.addEventListener("load", aoCarregar);
  setTimeout(libera, 4500); // rede lenta: não segurar o visitante

  /* ---------- topo escuro sobre a hero ---------- */
  var topo = document.getElementById("topo");
  var hero = document.getElementById("inicio");
  if (topo && hero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      topo.classList.toggle("is-escuro", e[0].isIntersecting);
    }, { rootMargin: "-70px 0px 0px 0px", threshold: 0 }).observe(hero);
  }

  /* ---------- contagem dos números ---------- */
  function conta(el) {
    var alvo = parseFloat(el.getAttribute("data-conta"));
    var casas = parseInt(el.getAttribute("data-casas"), 10) || 0;
    var fmt = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
    var final = fmt.format(alvo);
    if (reduz) { el.textContent = final; return; }
    var t0 = null, dur = 1800;
    function passo(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - k, 4);
      el.textContent = k < 1 ? fmt.format(alvo * e) : final;
      if (k < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }

  /* ---------- revelação por dobra ---------- */
  var grupos = [
    [".mosaico [data-revela]", 0.12],
    [".visite__info, .visite__mapa", 0.15],
    [".prova__bloco", 0.2],
    [".planner__campos, .planner__convite", 0.18]
  ];
  grupos.forEach(function (g) {
    var els = document.querySelectorAll(g[0]);
    for (var i = 0; i < els.length; i++) {
      if (!els[i].style.getPropertyValue("--d")) els[i].style.setProperty("--d", (i * g[1]).toFixed(2) + "s");
    }
  });

  var alvos = document.querySelectorAll("[data-revela], .pilar");
  if (!("IntersectionObserver" in window) || reduz) {
    for (var j = 0; j < alvos.length; j++) alvos[j].classList.add("visto");
  } else {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("visto");
        var nums = en.target.querySelectorAll("[data-conta]");
        for (var k = 0; k < nums.length; k++) conta(nums[k]);
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.15 });
    var ioPilar = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("visto");
        ioPilar.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -38% 0px", threshold: 0.4 });
    for (var m = 0; m < alvos.length; m++) {
      (alvos[m].classList.contains("pilar") ? ioPilar : io).observe(alvos[m]);
    }
  }

  /* ---------- trilho dos pilares e paralaxe da hero ---------- */
  var pilares = document.querySelector(".pilares");
  var px = document.querySelector(".arco__px");
  var textoHero = document.querySelector(".hero__texto");
  var pedindo = false;
  function quadro() {
    pedindo = false;
    var vh = window.innerHeight;
    if (pilares) {
      var r = pilares.getBoundingClientRect();
      var p = (vh * 0.68 - r.top) / r.height;
      pilares.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3));
    }
    if (!reduz && hero) {
      var y = window.scrollY;
      if (y < hero.offsetHeight + 100) {
        if (px) px.style.transform = "translate3d(0," + (y * 0.12).toFixed(1) + "px,0)";
        if (textoHero && window.innerWidth > 960) {
          textoHero.style.transform = "translate3d(0," + (y * -0.06).toFixed(1) + "px,0)";
          textoHero.style.opacity = Math.max(0.2, 1 - y / (vh * 1.1)).toFixed(3);
        }
      }
    }
  }
  function pede() { if (!pedindo) { pedindo = true; requestAnimationFrame(quadro); } }
  window.addEventListener("scroll", pede, { passive: true });
  window.addEventListener("resize", pede);
  quadro();
})();

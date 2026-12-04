(function () {
  "use strict";
  // WhatsApp do espaço: só dígitos, com 55 + DDD.
  var WHATSAPP = "5534999094408";
  var TZ = "America/Sao_Paulo";

  /* ---------- Aberto agora ---------- */
  var agora = document.getElementById("agora");
  function horaLocal() {
    try {
      var p = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var h = 0, m = 0;
      p.forEach(function (x) { if (x.type === "hour") h = +x.value % 24; if (x.type === "minute") m = +x.value; });
      return h * 60 + m;
    } catch (e) { return null; }
  }
  function atualizaAgora() {
    var min = horaLocal();
    if (min === null || !agora) return;
    var aberto = min >= 9 * 60 && min < 23 * 60 + 30;
    agora.textContent = aberto ? "Aberto agora" : "Fechado agora · abre às 9h";
    agora.classList.toggle("fechado", !aberto);
    agora.hidden = false;
  }
  atualizaAgora();
  setInterval(atualizaAgora, 60000);

  /* ---------- Pedido ---------- */
  var form = document.getElementById("planner");
  if (!form) return;
  var nome = document.getElementById("nome");
  var data = document.getElementById("data");
  var conv = document.getElementById("convidados");
  var convite = document.getElementById("convite");
  var c = {
    tipo: document.getElementById("c-tipo"),
    nome: document.getElementById("c-nome"),
    data: document.getElementById("c-data"),
    conv: document.getElementById("c-conv")
  };

  function hojeISO() {
    var p = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    return p; // AAAA-MM-DD
  }
  data.min = hojeISO();

  function tipoEscolhido() { return form.querySelector('input[name="tipo"]:checked'); }

  function dataExtenso(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T12:00:00");
    if (isNaN(d)) return "";
    return new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d);
  }
  function dataCurta(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T12:00:00");
    return isNaN(d) ? "" : new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(d).replace(/\./g, "");
  }
  function numConv() {
    var n = parseInt(conv.value, 10);
    return n >= 1 ? n : null;
  }
  function fmtNum(n) { return new Intl.NumberFormat("pt-BR").format(n); }

  function setVazio(el, texto, vazio) {
    el.textContent = texto;
    el.classList.toggle("vazio", vazio);
  }

  function render() {
    var t = tipoEscolhido();
    setVazio(c.tipo, t ? t.value : "Seu evento", !t);
    var n = nome.value.trim();
    setVazio(c.nome, n || "Seu nome", !n);
    var dc = data.value && data.value >= data.min ? dataCurta(data.value) : "";
    setVazio(c.data, dc || "a definir", !dc);
    var nc = numConv();
    setVazio(c.conv, nc ? "cerca de " + fmtNum(nc) : "a definir", !nc);
    convite.classList.remove("pulsa"); void convite.offsetWidth; convite.classList.add("pulsa");
  }

  function mensagem() {
    var t = tipoEscolhido();
    var partes = ["Olá, Espaço Santa Felicita! Sou " + nome.value.trim() + " e estou planejando " + t.getAttribute("data-artigo")];
    if (data.value) partes.push(" para " + dataExtenso(data.value));
    else partes.push(" (data ainda a definir)");
    var nc = numConv();
    if (nc) partes.push(", com cerca de " + fmtNum(nc) + " convidados");
    partes.push(". Gostaria de agendar uma visita e receber um orçamento. Obrigado(a)!");
    return partes.join("");
  }

  function mostraErro(id, campo, mostrar) {
    document.getElementById(id).hidden = !mostrar;
    if (campo) campo.setAttribute("aria-invalid", mostrar ? "true" : "false");
  }

  function valida() {
    var primeiro = null;
    var okTipo = !!tipoEscolhido();
    mostraErro("erro-tipo", null, !okTipo);
    if (!okTipo) primeiro = primeiro || form.querySelector('input[name="tipo"]');
    var okNome = nome.value.trim().length > 0;
    mostraErro("erro-nome", nome, !okNome);
    if (!okNome) primeiro = primeiro || nome;
    var okData = !data.value || data.value >= data.min;
    mostraErro("erro-data", data, !okData);
    if (!okData) primeiro = primeiro || data;
    var okConv = !conv.value || numConv() !== null;
    mostraErro("erro-conv", conv, !okConv);
    if (!okConv) primeiro = primeiro || conv;
    if (primeiro) {
      primeiro.focus();
      return false;
    }
    return true;
  }

  function abreWhatsApp() {
    if (!valida()) return;
    var url = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensagem());
    var aba = window.open(url, "_blank");
    if (aba) { try { aba.opener = null; } catch (e) {} }
    else { window.location.href = url; }
  }

  form.addEventListener("input", function (e) {
    var alvo = e.target;
    if (alvo.getAttribute("aria-invalid") === "true") {
      if (alvo === nome && nome.value.trim()) mostraErro("erro-nome", nome, false);
      if (alvo === data && (!data.value || data.value >= data.min)) mostraErro("erro-data", data, false);
      if (alvo === conv && (!conv.value || numConv() !== null)) mostraErro("erro-conv", conv, false);
    }
    if (alvo.name === "tipo") mostraErro("erro-tipo", null, false);
    render();
  });
  form.addEventListener("submit", function (e) { e.preventDefault(); abreWhatsApp(); });
  render();
})();

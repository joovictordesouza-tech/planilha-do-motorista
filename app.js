/* Planilha do Motorista · comportamento da página (sem bibliotecas)
   1. Guarda a origem do visitante (UTM, fbclid, src, sck) por 30 dias e repassa aos links de checkout.
   2. Pixel do Meta: carrega direto (regra do dono: sem aviso de cookies) só se PIXEL_META tiver número.
      PageView no carregamento do pixel, ViewContent quando os planos entram na tela,
      InitiateCheckout no clique de compra.
   3. Botão sem link de checkout ainda: mostra o marcador [INSERIR ...] em vez de levar a lugar nenhum.
   4. Efeitos leves (revelar ao rolar, contagem do lucro), desligados com "reduzir movimento". */
(function () {
  "use strict";
  var C = window.PAGINA_CONFIG || {};
  var CHAVE = "pm_origem";

  function lerStorage() {
    try {
      var bruto = localStorage.getItem(CHAVE);
      if (!bruto) return {};
      var o = JSON.parse(bruto);
      if (!o || !o.t || Date.now() - o.t > (C.DIAS_ORIGEM || 30) * 864e5) return {};
      return o.p || {};
    } catch (e) { return {}; }
  }
  function gravarStorage(p) {
    try { localStorage.setItem(CHAVE, JSON.stringify({ t: Date.now(), p: p })); } catch (e) {}
  }

  // 1. Origem
  var origem = lerStorage();
  var url = new URLSearchParams(location.search);
  var nova = {}, achou = false;
  (C.REPASSAR || []).forEach(function (k) { var v = url.get(k); if (v) { nova[k] = v; achou = true; } });
  if (achou) { origem = nova; gravarStorage(origem); }

  function linkValido(u) { return typeof u === "string" && /^https:\/\//.test(u); }
  function comOrigem(u) {
    try {
      var x = new URL(u);
      Object.keys(origem).forEach(function (k) { if (!x.searchParams.has(k)) x.searchParams.set(k, origem[k]); });
      return x.toString();
    } catch (e) { return u; }
  }

  // 2. Pixel
  var pixelOk = false;
  function fbq() { if (pixelOk && window.fbq) window.fbq.apply(null, arguments); }
  if (C.PIXEL_META && /^\d+$/.test(String(C.PIXEL_META))) {
    /* código padrão do pixel do Meta */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,"script","https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", String(C.PIXEL_META));
    pixelOk = true;
    fbq("track", "PageView");
  }
  function idEvento() { return "pm-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8); }

  // 3. Botões de compra
  var destinos = { basico: C.CHECKOUT_BASICO, completo: C.CHECKOUT_COMPLETO };
  var valores = { basico: 14.90, completo: 29.90 };
  document.querySelectorAll("[data-plano]").forEach(function (a) {
    var plano = a.getAttribute("data-plano");
    var destino = destinos[plano];
    if (linkValido(destino)) {
      a.href = comOrigem(destino);
    }
    a.addEventListener("click", function (ev) {
      var d = destinos[plano];
      if (!linkValido(d)) {
        ev.preventDefault();
        var aviso = a.nextElementSibling;
        if (aviso && aviso.classList.contains("aviso-link")) {
          aviso.textContent = "As vendas abrem em instantes. Volte em alguns minutos.";
          aviso.hidden = false;
        }
        return;
      }
      a.href = comOrigem(d);
      fbq("track", "InitiateCheckout", { content_name: "Planilha do Motorista " + plano, value: valores[plano], currency: "BRL" }, { eventID: idEvento() });
    });
  });

  // Links do rodapé
  document.querySelectorAll("[data-link]").forEach(function (a) {
    var u = C[a.getAttribute("data-link")];
    if (linkValido(u)) { a.href = u; } else { a.removeAttribute("href"); }
  });


  // Depoimentos: a seção só é criada se houver pelo menos 1 depoimento no config.js
  (function montarDepoimentos() {
    var lista = Array.isArray(C.DEPOIMENTOS) ? C.DEPOIMENTOS.filter(function (d) { return d && d.frase; }) : [];
    var depois = document.querySelector('section[aria-labelledby="t-recebe"]');
    if (!lista.length || !depois) return;
    function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
    var sec = el("section", "dobra depoimentos");
    sec.id = "depoimentos";
    sec.setAttribute("aria-labelledby", "t-depoimentos");
    var col = el("div", "coluna");
    var h = el("h2", "", C.DEPOIMENTOS_TITULO || ""); h.id = "t-depoimentos";
    col.appendChild(h);
    var grade = el("div", "lista-depoimentos");
    lista.forEach(function (d) {
      var fig = el("figure", "depoimento");
      if (d.print) {
        var img = el("img", "print-depoimento");
        img.src = d.print; img.alt = "Print enviado por " + (d.nome || "quem testou");
        img.loading = "lazy"; img.decoding = "async";
        fig.appendChild(img);
      }
      var q = el("blockquote", "", "“" + d.frase + "”");
      fig.appendChild(q);
      var cap = el("figcaption");
      cap.appendChild(el("strong", "", d.nome || ""));
      var info = [d.cidade, d.app].filter(Boolean).join(" · ");
      if (info) cap.appendChild(el("span", "info", info));
      cap.appendChild(el("small", "nota-teste", C.DEPOIMENTOS_NOTA || ""));
      fig.appendChild(cap);
      grade.appendChild(fig);
    });
    col.appendChild(grade);
    sec.appendChild(col);
    depois.parentNode.insertBefore(sec, depois);
  })();

  // ViewContent quando os planos entram na tela
  var planos = document.getElementById("planos");
  if (planos && "IntersectionObserver" in window) {
    var vc = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { fbq("track", "ViewContent", { content_name: "Planos", currency: "BRL" }, { eventID: idEvento() }); vc.disconnect(); }
      });
    }, { threshold: 0.35 });
    vc.observe(planos);
  }

  // 4. Efeitos
  var calmo = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calmo || !("IntersectionObserver" in window)) return;

  var alvos = document.querySelectorAll(".passos li, .print, .itens li, .card-bonus, .plano, .lista-check li, .depoimento");
  var rev = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visivel"); rev.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  alvos.forEach(function (el) {
    var r = el.getBoundingClientRect();
    if (r.top < innerHeight) return; // já na tela: fica como está
    el.classList.add("revela"); rev.observe(el);
  });

  // Contagem do lucro no celular do topo (o número final já está no HTML)
  var conta = document.querySelector(".conta");
  if (conta) {
    var fim = parseFloat(conta.getAttribute("data-final"));
    var fmt = function (v) { return "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    var t0 = null, dur = 1200;
    conta.textContent = fmt(0);
    var passo = function (t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      conta.textContent = fmt(fim * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(passo); else conta.textContent = fmt(fim);
    };
    setTimeout(function () { requestAnimationFrame(passo); }, 400);
  }
})();

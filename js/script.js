
(function(){
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Onda de audio (canvas) ---------- */
  var canvas = document.getElementById("wave");
  var ctx = canvas.getContext("2d");
  var toggle = document.getElementById("waveToggle");
  var iconPlay = document.getElementById("waveIconPlay");
  var iconPause = document.getElementById("waveIconPause");
  var playing = false, raf = null, phase = 0;
  var BARS = 56, heights = [];
  for (var i = 0; i < BARS; i++){
    heights.push(0.25 + Math.abs(Math.sin(i * 0.55)) * 0.6 + Math.random() * 0.12);
  }
  function drawWave(){
    var w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    var bw = w / BARS;
    for (var i = 0; i < BARS; i++){
      var amp = playing ? (0.55 + 0.45 * Math.sin(phase + i * 0.45)) : 1;
      var bh = Math.max(3, heights[i] * amp * (h - 6));
      var x = i * bw + bw * 0.22, y = (h - bh) / 2;
      var grad = ctx.createLinearGradient(0, y, 0, y + bh);
      grad.addColorStop(0, "#ffb347"); grad.addColorStop(1, "#ff5c0a");
      ctx.fillStyle = grad;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, bw * 0.56, bh, 3); else ctx.rect(x, y, bw * 0.56, bh);
      ctx.fill();
    }
  }
  function loop(){
    phase += 0.09;
    drawWave();
    raf = requestAnimationFrame(loop);
  }
  drawWave();
  toggle.addEventListener("click", function(){
    playing = !playing;
    toggle.setAttribute("aria-pressed", playing ? "true" : "false");
    toggle.setAttribute("aria-label", playing ? "Pausar visualización de onda de audio" : "Reproducir visualización de onda de audio");
    iconPlay.style.display = playing ? "none" : "";
    iconPause.style.display = playing ? "" : "none";
    if (playing && !reduceMotion){ loop(); }
    else { if (raf) cancelAnimationFrame(raf); drawWave(); }
  });

  /* ---------- Calculadora de tarifas ---------- */
  var SERVICES = {
    grabacion:  { label:"Grabación",            unit:"hora",    price:350,  qtyLabel:"Horas de estudio",  max:12, def:3 },
    mezcla:     { label:"Mezcla",               unit:"canción", price:900,  qtyLabel:"Número de canciones", max:10, def:1 },
    mastering:  { label:"Mastering",            unit:"canción", price:500,  qtyLabel:"Número de canciones", max:10, def:1 },
    produccion: { label:"Producción completa",  unit:"tema",    price:1500, qtyLabel:"Número de temas",  max:6,  def:1 },
    podcast:    { label:"Podcast / locución",    unit:"hora",    price:300,  qtyLabel:"Horas de estudio",  max:12, def:2 }
  };
  var selService = document.getElementById("calcService");
  var rngQty = document.getElementById("calcQty");
  var qtyOut = document.getElementById("qtyOut");
  var qtyLabel = document.getElementById("qtyLabel");
  var selExtra = document.getElementById("calcExtra");
  var totalEl = document.getElementById("calcTotal");
  var detailEl = document.getElementById("calcDetail");
  function money(n){ return "$" + n.toLocaleString("es-MX"); }
  function calc(){
    var s = SERVICES[selService.value];
    var qty = parseInt(rngQty.value, 10);
    var extra = parseInt(selExtra.value, 10);
    var total = s.price * qty + extra;
    qtyOut.textContent = qty;
    qtyLabel.textContent = s.qtyLabel;
    totalEl.textContent = money(total) + " MXN";
    var unitTxt = qty === 1 ? s.unit : (s.unit === "hora" ? "horas" : s.unit === "canción" ? "canciones" : "temas");
    detailEl.textContent = s.label + " · " + qty + " " + unitTxt + " × " + money(s.price) + (extra ? " · extras +" + money(extra) : "");
  }
  selService.addEventListener("change", function(){
    var s = SERVICES[selService.value];
    rngQty.max = s.max; rngQty.value = s.def;
    document.querySelector(".range-marks").innerHTML = "<span>1</span><span>" + Math.round(s.max/2) + "</span><span>" + s.max + "</span>";
    calc();
  });
  rngQty.addEventListener("input", calc);
  selExtra.addEventListener("change", calc);
  calc();

  /* ---------- FAQ (acordeón) ---------- */
  var items = document.querySelectorAll(".faq-item");
  items.forEach(function(item){
    var btn = item.querySelector(".faq-q");
    var panel = item.querySelector(".faq-a");
    btn.addEventListener("click", function(){
      var isOpen = item.classList.contains("open");
      items.forEach(function(o){
        o.classList.remove("open");
        o.querySelector(".faq-q").setAttribute("aria-expanded", "false");
        o.querySelector(".faq-a").style.maxHeight = null;
      });
      if (!isOpen){
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  /* ---------- Formulario de reserva: genera resumen copiable ---------- */
  var form = document.getElementById("bookForm");
  var summary = document.getElementById("bkSummary");
  var copyBtn = document.getElementById("bkCopy");
  var okMsg = document.getElementById("bkOk");
  var lastSummary = "";
  form.addEventListener("submit", function(e){
    e.preventDefault();
    var name = document.getElementById("bkName").value.trim();
    if (!name){ document.getElementById("bkName").focus(); return; }
    var service = document.getElementById("bkService").value;
    var dateVal = document.getElementById("bkDate").value;
    var hours = document.getElementById("bkHours").value;
    var msg = document.getElementById("bkMsg").value.trim();
    var dateTxt = "Por definir";
    if (dateVal){
      var parts = dateVal.split("-");
      var d = new Date(parseInt(parts[0],10), parseInt(parts[1],10)-1, parseInt(parts[2],10));
      dateTxt = d.toLocaleDateString("es-MX", { weekday:"long", day:"numeric", month:"long", year:"numeric" });
    }
    lastSummary =
      "RESERVA — BLACK HOLE RECORDS\n" +
      "Nombre: " + name + "\n" +
      "Sesión: " + service + "\n" +
      "Fecha tentativa: " + dateTxt + "\n" +
      "Duración estimada: " + hours +
      (msg ? "\nProyecto: " + msg : "");
    summary.textContent = lastSummary;
    summary.classList.add("show");
    copyBtn.style.display = "";
    okMsg.textContent = "";
    summary.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
  });
  copyBtn.addEventListener("click", function(){
    function done(){ okMsg.textContent = "✓ Resumen copiado. Pégalo en WhatsApp o en un correo para enviarlo al estudio."; }
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(lastSummary).then(done, function(){
        okMsg.textContent = "Selecciona el texto del resumen y cópialo manualmente.";
      });
    } else {
      var r = document.createRange(); r.selectNodeContents(summary);
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      try { document.execCommand("copy"); done(); }
      catch(err){ okMsg.textContent = "Selecciona el texto del resumen y cópialo manualmente."; }
    }
  });

  /* ---------- Clase 9 dic: video de fondo ---------- */
  var heroVideo = document.getElementById("heroVideo");
  var videoToggle = document.getElementById("videoToggle");
  function syncVideoButton(){
    var paused = heroVideo.paused;
    videoToggle.textContent = paused ? "Reproducir" : "Pausar";
    videoToggle.setAttribute("aria-pressed", paused ? "false" : "true");
  }
  if (heroVideo && videoToggle){
    if (reduceMotion){ heroVideo.pause(); }
    syncVideoButton();
    videoToggle.addEventListener("click", function(){
      if (heroVideo.paused){ heroVideo.play(); }
      else { heroVideo.pause(); }
      window.setTimeout(syncVideoButton, 60);
    });
    heroVideo.addEventListener("play", syncVideoButton);
    heroVideo.addEventListener("pause", syncVideoButton);
  }

  /* ---------- Recorrido: marcar la sección activa del menú ---------- */
  var navLinks = document.querySelectorAll("[data-nav]");
  var navSections = ["inicio", "productos", "servicios", "contactos"]
    .map(function(id){ return document.getElementById(id); })
    .filter(Boolean);
  if ("IntersectionObserver" in window && navLinks.length){
    var navObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (!entry.isIntersecting) return;
        navLinks.forEach(function(link){
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    navSections.forEach(function(section){ navObserver.observe(section); });
  }

  /* ---------- Aparición suave de secciones al hacer scroll ---------- */
  document.documentElement.classList.add("js");
  var revealEls = document.querySelectorAll(
    ".sec-head, .product-card, .svc, .step, .studio-grid, .calc-grid, .faq-item, .book-grid, .code-cell"
  );
  if ("IntersectionObserver" in window && !reduceMotion){
    var revealObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting){
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function(el){
      el.classList.add("reveal");
      revealObserver.observe(el);
    });
  }
})();

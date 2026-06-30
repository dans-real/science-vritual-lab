/* =========================================================
   AMPLILAB — app.js
   Navigasi antar "halaman" (section) + interaksi UI ringan.
   Catatan: ini adalah lapisan UI/UX. Logic kalkulasi sains
   (titrasi, circuit, kuis adaptif, AI chat) belum dihubungkan
   ke data sungguhan — itu disiapkan untuk iterasi berikutnya.
   ========================================================= */
(function(){
  "use strict";

  var TITLES = {
    splash: "AmpliLAB",
    login: "Masuk",
    beranda: "Beranda",
    profil: "Profil",
    "ai-asisten": "AI Lab Asisten",
    praktikum: "Praktikum",
    "detail-praktikum": "Detail Praktikum",
    "sim-titrasi": "Simulasi Titrasi Asam Basa",
    mikroskop: "Mikroskop AR",
    modul: "Modul",
    "modul-detail": "Modul Praktikum",
    "dashboard-guru": "Dashboard Guru",
    "daily-challenge": "Daily Challenge",
    kuis: "Kuis Kimia",
    video: "Video Sains",
    "science-quest": "Science Quest",
    ensiklopedia: "Ensiklopedia",
    jurnal: "Jurnal Praktikum",
    laporan: "Laporan Praktikum",
    "circuit-builder": "Circuit Builder"
  };

  var history = ["beranda"];
  var current = "splash";

  function getScreen(name){
    return document.getElementById("screen-" + name);
  }

  function goTo(name, opts){
    opts = opts || {};
    var target = getScreen(name);
    if(!target) return;

    document.querySelectorAll(".screen.is-active").forEach(function(el){
      el.classList.remove("is-active");
    });
    target.classList.add("is-active");

    if(!opts.fromBack){
      if(current !== name){ history.push(name); }
    }
    current = name;

    // Update sidebar active link
    document.querySelectorAll(".sidebar__link").forEach(function(el){
      el.classList.toggle("is-active", el.dataset.nav === name);
    });

    // Update bottom nav active state per-screen (already in markup per section,
    // but keep in sync if user deep-navigates)
    var bottomMap = {
      beranda:"beranda", praktikum:"praktikum","detail-praktikum":"praktikum",
      "sim-titrasi":"praktikum", mikroskop:"praktikum", modul:"praktikum",
      "modul-detail":"praktikum", "dashboard-guru":"praktikum",
      "daily-challenge":"praktikum", kuis:"praktikum", "circuit-builder":"praktikum",
      jurnal:"jurnal", laporan:"jurnal", profil:"profil",
      ensiklopedia:null, video:null, "science-quest":null, "ai-asisten":null
    };
    var activeKey = bottomMap.hasOwnProperty(name) ? bottomMap[name] : null;
    target.querySelectorAll(".bottomnav__item").forEach(function(btn){
      btn.classList.toggle("is-active", btn.dataset.nav === activeKey);
    });

    // Update topbar title (desktop)
    var topbarTitle = document.getElementById("topbarTitle");
    if(topbarTitle && TITLES[name]){
      topbarTitle.textContent = TITLES[name];
    }

    // Scroll main column to top on navigation
    var mainCol = document.querySelector(".main-col");
    if(mainCol) mainCol.scrollTop = 0;
    window.scrollTo(0,0);
  }

  function goBack(){
    if(history.length > 1){
      history.pop();
      var prev = history[history.length - 1];
      goTo(prev, {fromBack:true});
    } else {
      goTo("beranda", {fromBack:true});
    }
  }

  // Delegate clicks for any element with data-nav or data-nav-back
  document.addEventListener("click", function(e){
    var navEl = e.target.closest("[data-nav]");
    var backEl = e.target.closest("[data-nav-back]");

    if(backEl){
      e.preventDefault();
      goBack();
      return;
    }
    if(navEl){
      e.preventDefault();
      var target = navEl.dataset.nav;
      if(target) goTo(target);
    }
  });

  // Password show/hide toggle
  document.addEventListener("click", function(e){
    var btn = e.target.closest("[data-toggle-pass]");
    if(!btn) return;
    var input = document.getElementById(btn.dataset.togglePass);
    if(!input) return;
    input.type = input.type === "password" ? "text" : "password";
  });

  // Chip filters (visual toggle only — within nearest chip-row)
  document.addEventListener("click", function(e){
    var chip = e.target.closest(".chip");
    if(!chip) return;
    var row = chip.closest(".chip-row");
    if(!row) return;
    row.querySelectorAll(".chip").forEach(function(c){ c.classList.remove("is-active"); });
    chip.classList.add("is-active");
  });

  // Quiz option selection (visual only)
  document.addEventListener("click", function(e){
    var opt = e.target.closest(".quiz-option");
    if(!opt) return;
    var group = opt.closest(".quiz-options");
    if(!group) return;
    group.querySelectorAll(".quiz-option").forEach(function(o){ o.classList.remove("is-selected"); });
    opt.classList.add("is-selected");
  });

  // Splash -> auto advance to login after a short delay (mimics loading screen)
  document.addEventListener("DOMContentLoaded", function(){
    setTimeout(function(){
      if(current === "splash"){
        goTo("login", {fromBack:true});
        history = ["login"];
      }
    }, 1800);

    // initialize topbar title for first screen on desktop
    var topbarTitle = document.getElementById("topbarTitle");
    if(topbarTitle) topbarTitle.textContent = TITLES[current] || "AmpliLAB";
  });

  // Simple chat demo: pressing enter or clicking send appends the message
  document.addEventListener("keydown", function(e){
    if(e.key === "Enter" && e.target.matches(".chat-input-row .input")){
      sendChatMessage(e.target);
    }
  });
  document.addEventListener("click", function(e){
    var sendBtn = e.target.closest(".chat-send");
    if(!sendBtn) return;
    var input = sendBtn.parentElement.querySelector(".input");
    if(input) sendChatMessage(input);
  });
  function sendChatMessage(input){
    var text = input.value.trim();
    if(!text) return;
    var body = document.getElementById("chatBody");
    if(!body) return;
    var msg = document.createElement("div");
    msg.className = "msg from-user";
    msg.innerHTML = '<div class="msg__avatar">🙂</div><div class="msg__bubble"></div>';
    msg.querySelector(".msg__bubble").textContent = text;
    body.appendChild(msg);
    input.value = "";
    body.scrollTop = body.scrollHeight;

    // Placeholder bot reply (UI-only demo)
    setTimeout(function(){
      var reply = document.createElement("div");
      reply.className = "msg from-bot";
      reply.innerHTML = '<div class="msg__avatar">🤖</div><div class="msg__bubble">Terima kasih atas pertanyaannya! Fitur jawaban AI akan segera tersedia di sini.</div>';
      body.appendChild(reply);
      body.scrollTop = body.scrollHeight;
    }, 500);
  }

})();

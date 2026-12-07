/*
  Kenali TBC: Tuberkulosis — Interaktivitas & Animasi Vanilla JavaScript
  File: script.js (Tanpa framework/library eksternal, berjalan penuh secara offline)
*/

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Kamus Istilah Medis Tunggal (dipakai bersama oleh Tooltip & Glosarium) */
  const GLOSSARY_DATA = {
    mycobacterium: {
      title: "Mycobacterium tuberculosis",
      body: "Bakteri berbentuk batang tipis yang tumbuh lambat dan tahan asam (BTA). Merupakan penyebab tunggal penyakit Tuberkulosis."
    },
    ekstraparu: {
      title: "TBC Ekstraparu",
      body: "Infeksi TBC yang terjadi di organ selain paru-paru, seperti kelenjar getah bening, tulang belakang, selaput otak, usus, atau kulit. Umumnya tidak menular lewat udara."
    },
    phthisis: {
      title: "Phthisis",
      body: "Istilah Yunani Kuno yang dipakai Hippocrates untuk menggambarkan kondisi tubuh yang terus menyusut dan melemah akibat penyakit paru kronis (TBC)."
    },
    droplet: {
      title: "Droplet Nuclei",
      body: "Percikan dahak sangat halus berukuran mikroskopis (<5 mikron) yang melayang di udara beberapa jam di ruangan tertutup dan dapat terhirup hingga ke alveoli paru."
    },
    tcm: {
      title: "TCM (Tes Cepat Molekuler / GeneXpert)",
      body: "Alat tes laboratorium modern berbasis DNA untuk memastikan TBC dari sampel dahak dalam ±2 jam sekaligus mendeteksi apakah bakteri kebal terhadap Rifampisin."
    },
    bta: {
      title: "BTA (Bakteri Tahan Asam)",
      body: "Istilah pemeriksaan mikroskopis dahak dengan pewarnaan khusus untuk melihat keberadaan bakteri TBC secara langsung sekaligus memantau hasil pengobatan."
    },
    mantoux: {
      title: "Tes Mantoux / Tuberkulin (TST)",
      body: "Uji kulit dengan menyuntikkan protein tuberkulin di lengan bawah untuk melihat reaksi sistem imun terhadap bakteri TBC (sering dipakai untuk skrining anak dan TBC laten)."
    },
    oat: {
      title: "OAT (Obat Anti Tuberkulosis)",
      body: "Kombinasi antibiotik khusus (Isoniazid, Rifampisin, Pirazinamid, Etambutol) yang harus diminum bersamaan selama 6 bulan agar seluruh bakteri TBC mati tuntas."
    },
    pmo: {
      title: "PMO (Pengawas Menelan Obat)",
      body: "Anggota keluarga, kerabat, atau kader kesehatan yang dipercaya untuk mengingatkan dan mendampingi pasien TBC agar tidak lupa minum obat setiap hari hingga sembuh."
    },
    mdr: {
      title: "MDR-TB (Multi-Drug Resistant TB)",
      body: "Jenis TBC yang bakterinya sudah kebal terhadap dua obat utama paling kuat (Isoniazid dan Rifampisin), biasanya akibat pengobatan sebelumnya tidak tuntas."
    },
    xdr: {
      title: "XDR-TB (Extensively Drug-Resistant TB)",
      body: "Bentuk TBC kebal obat tingkat lanjut yang resistan terhadap OAT lini pertama dan beberapa golongan obat lini kedua, sehingga butuh terapi lebih kompleks."
    },
    tpt: {
      title: "TPT (Terapi Pencegahan Tuberkulosis)",
      body: "Pemberian obat pencegahan jangka pendek (biasanya 3–6 bulan) kepada orang dengan infeksi laten atau kontak serumah agar bakteri tidur tidak berkembang menjadi TBC sakit."
    },
    granuloma: {
      title: "Granuloma",
      body: "Gumpalan sel imun yang membentuk dinding pelindung mengelilingi bakteri TBC di dalam paru sehingga bakteri tetap terkurung (tidur/laten) dan tidak menyebar."
    },
    bcg: {
      title: "Vaksin BCG (Bacille Calmette-Guérin)",
      body: "Imunisasi dari bakteri lemah yang diberikan pada bayi baru lahir untuk mencegah komplikasi TBC berat seperti radang selaput otak (meningitis TB)."
    }
  };

  /* Helper aman untuk scroll ke elemen dengan memperhitungkan tinggi header */
  function smoothScrollToTarget(targetEl) {
    if (!targetEl) return;
    const header = document.getElementById("siteHeader");
    const offset = header ? header.offsetHeight + 12 : 76;
    const topPos = targetEl.getBoundingClientRect().top + window.scrollY - offset;

    window.scrollTo({
      top: Math.max(0, topPos),
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });
  }

  /* Helper salin teks ke clipboard yang kompatibel dengan file:// & HTTPS */
  function copyTextToClipboard(text, onSuccess, onFail) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(onSuccess)
        .catch(fallbackCopy);
      return;
    }
    fallbackCopy();

    function fallbackCopy() {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        const ok = document.execCommand("copy");
        if (ok) {
          onSuccess();
        } else if (onFail) {
          onFail();
        }
      } catch (_err) {
        if (onFail) onFail();
      }
      document.body.removeChild(ta);
    }
  }

  /* ========================================================================
     1. DARK MODE & KONTROL UKURAN TEKS (AKSESIBILITAS)
     ======================================================================== */
  function initThemeToggle() {
    const toggleBtn = document.getElementById("themeToggle");
    const root = document.documentElement;
    let savedTheme = null;
    try {
      savedTheme = localStorage.getItem("kenali-tbc-theme");
    } catch (_e) {
      savedTheme = null;
    }

    if (
      savedTheme === "dark" ||
      (!savedTheme && window.matchMedia("(prefers-color-scheme: dark)").matches)
    ) {
      root.setAttribute("data-theme", "dark");
      if (toggleBtn) toggleBtn.setAttribute("aria-pressed", "true");
    }

    if (!toggleBtn) return;

    toggleBtn.addEventListener("click", function () {
      const isDark = root.getAttribute("data-theme") === "dark";
      const nextTheme = isDark ? "light" : "dark";
      root.setAttribute("data-theme", nextTheme);
      try {
        localStorage.setItem("kenali-tbc-theme", nextTheme);
      } catch (_e) {
        // Abaikan jika localStorage diblokir
      }
      toggleBtn.setAttribute("aria-pressed", String(nextTheme === "dark"));
    });
  }

  function initFontSizeToggle() {
    const fontBtn = document.getElementById("fontSizeToggle");
    const root = document.documentElement;
    let savedSize = "normal";
    try {
      savedSize = localStorage.getItem("kenali-tbc-fontsize") || "normal";
    } catch (_e) {
      savedSize = "normal";
    }

    function applySize(size) {
      const isLarge = size === "large";
      if (isLarge) {
        root.setAttribute("data-font-size", "large");
      } else {
        root.removeAttribute("data-font-size");
      }
      if (fontBtn) {
        fontBtn.setAttribute("aria-pressed", String(isLarge));
        fontBtn.textContent = isLarge ? "A-" : "A+";
        fontBtn.title = isLarge ? "Kembalikan ukuran teks normal" : "Perbesar ukuran teks";
      }
    }

    applySize(savedSize);
    if (!fontBtn) return;

    fontBtn.addEventListener("click", function () {
      const isCurrentlyLarge = root.getAttribute("data-font-size") === "large";
      const nextSize = isCurrentlyLarge ? "normal" : "large";
      applySize(nextSize);
      try {
        localStorage.setItem("kenali-tbc-fontsize", nextSize);
      } catch (_e) {
        // Abaikan jika storage penuh
      }
    });
  }

  /* ========================================================================
     2. NAVBAR DROPDOWN KATEGORI, MOBILE MENU & SMOOTH SCROLL
     ======================================================================== */
  function initNavigation() {
    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");
    const header = document.getElementById("siteHeader");
    const progressDrawer = document.getElementById("progressDrawer");
    const progressDrawerBtn = document.getElementById("progressDrawerBtn");
    const dropdownItems = Array.from(document.querySelectorAll(".nav-item.has-dropdown"));

    function closeAllDropdowns(exceptItem) {
      dropdownItems.forEach(function (item) {
        if (item !== exceptItem) {
          item.classList.remove("is-dropdown-open");
          const btn = item.querySelector(".nav-dropdown-toggle");
          if (btn) btn.setAttribute("aria-expanded", "false");
        }
      });
    }

    function closeMobileMenu() {
      if (!mainNav || !menuToggle) return;
      mainNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      closeAllDropdowns();
    }

    function closeProgressDrawer() {
      if (progressDrawer && !progressDrawer.hidden) {
        progressDrawer.hidden = true;
        if (progressDrawerBtn) progressDrawerBtn.setAttribute("aria-expanded", "false");
      }
    }

    dropdownItems.forEach(function (item) {
      const toggle = item.querySelector(".nav-dropdown-toggle");
      if (!toggle) return;

      toggle.addEventListener("click", function (event) {
        event.stopPropagation();
        closeProgressDrawer();
        const willOpen = !item.classList.contains("is-dropdown-open");
        closeAllDropdowns(willOpen ? item : null);
        item.classList.toggle("is-dropdown-open", willOpen);
        toggle.setAttribute("aria-expanded", String(willOpen));
      });
    });

    if (menuToggle && mainNav) {
      menuToggle.addEventListener("click", function (event) {
        event.stopPropagation();
        closeProgressDrawer();
        const isOpen = mainNav.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        if (!isOpen) closeAllDropdowns();
      });
    }

    document.addEventListener("click", function (event) {
      if (header && !header.contains(event.target)) {
        closeAllDropdowns();
        if (mainNav && mainNav.classList.contains("is-open")) {
          closeMobileMenu();
        }
        closeProgressDrawer();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeAllDropdowns();
        closeMobileMenu();
        closeProgressDrawer();
      }
    });

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener("click", function (event) {
        const targetId = anchor.getAttribute("href");
        if (!targetId || targetId === "#") return;
        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;

        event.preventDefault();
        closeAllDropdowns();
        closeMobileMenu();
        closeProgressDrawer();
        smoothScrollToTarget(targetEl);
      });
    });
  }

  /* ========================================================================
     3. ACTIVE NAV LINK HIGHLIGHT (TERMASUK LINK DI DALAM DROPDOWN)
     ======================================================================== */
  function initActiveNavHighlight() {
    const allAnchorLinks = Array.from(
      document.querySelectorAll(".nav-link[href^='#'], .nav-dropdown-link[href^='#']")
    );
    const sections = allAnchorLinks
      .map(function (link) {
        const id = link.getAttribute("href");
        return id ? document.querySelector(id) : null;
      })
      .filter(Boolean);

    if (!sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const activeHref = "#" + entry.target.id;

          allAnchorLinks.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("href") === activeHref);
          });

          document.querySelectorAll(".nav-item.has-dropdown").forEach(function (item) {
            const hasActiveChild = Boolean(item.querySelector(".nav-dropdown-link.is-active"));
            const parentBtn = item.querySelector(".nav-dropdown-toggle");
            if (parentBtn) {
              parentBtn.classList.toggle("is-active", hasActiveChild);
            }
          });
        });
      },
      {
        rootMargin: "-28% 0px -56% 0px",
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* ========================================================================
     4. SCROLL EFFECTS (PROGRESS BAR, SHRINK NAVBAR, PARALLAX, TIMELINE, BACK-TO-TOP)
     ======================================================================== */
  function initScrollEffects() {
    const progressBar = document.getElementById("scrollProgressBar");
    const header = document.getElementById("siteHeader");
    const heroBg = document.getElementById("heroParallaxBg");
    const timeline = document.getElementById("tbTimeline");
    const timelineProgress = document.getElementById("timelineProgress");
    const backToTopBtn = document.getElementById("backToTopBtn");
    const bttRingProgress = document.getElementById("bttRingProgress");
    const ringCircumference = 2 * Math.PI * 20;

    let ticking = false;

    function updateOnScroll() {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollRatio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

      if (progressBar) {
        progressBar.style.width = (scrollRatio * 100).toFixed(2) + "%";
      }

      if (header) {
        header.classList.toggle("is-scrolled", scrollY > 36);
      }

      if (heroBg && !prefersReducedMotion && scrollY < 900) {
        heroBg.style.transform = "translate3d(0, " + (scrollY * 0.22).toFixed(1) + "px, 0)";
      }

      if (timeline && timelineProgress) {
        const rect = timeline.getBoundingClientRect();
        const triggerPoint = window.innerHeight * 0.65;
        const filled = Math.min(1, Math.max(0, (triggerPoint - rect.top) / rect.height));
        timelineProgress.style.height = (filled * 100).toFixed(1) + "%";
      }

      if (backToTopBtn) {
        backToTopBtn.classList.toggle("is-visible", scrollY > 400);
      }

      if (bttRingProgress) {
        bttRingProgress.style.strokeDashoffset = (ringCircumference * (1 - scrollRatio)).toFixed(2);
      }

      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(updateOnScroll);
          ticking = true;
        }
      },
      { passive: true }
    );

    updateOnScroll();

    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", function () {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? "auto" : "smooth"
        });
      });
    }
  }

  /* ========================================================================
     5. SCROLL REVEAL (INTERSECTION OBSERVER — UNOBSERVE SETELAH MUNCUL)
     ======================================================================== */
  function initScrollReveal() {
    const revealSelectors = [
      ".reveal-heading",
      ".reveal-fade",
      ".reveal-card",
      ".reveal-scale",
      ".reveal-slide-left",
      ".reveal-slide-right"
    ].join(", ");

    const elements = document.querySelectorAll(revealSelectors);
    if (!elements.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ========================================================================
     6. ACCORDION EKSKLUSIF (UNTUK TIMELINE & FAQ)
     ======================================================================== */
  function initExclusiveAccordion(containerSelector, itemSelector, triggerSelector, bodySelector) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    const items = Array.from(container.querySelectorAll(itemSelector));

    function openItem(item) {
      const trigger = item.querySelector(triggerSelector);
      const body = item.querySelector(bodySelector);
      if (!trigger || !body) return;
      item.classList.add("is-active");
      trigger.setAttribute("aria-expanded", "true");
      body.style.maxHeight = body.scrollHeight + "px";
    }

    function closeItem(item) {
      const trigger = item.querySelector(triggerSelector);
      const body = item.querySelector(bodySelector);
      if (!trigger || !body) return;
      item.classList.remove("is-active");
      trigger.setAttribute("aria-expanded", "false");
      body.style.maxHeight = "0px";
    }

    items.forEach(function (item) {
      const trigger = item.querySelector(triggerSelector);
      if (!trigger) return;

      if (trigger.getAttribute("aria-expanded") === "true") {
        openItem(item);
      }

      trigger.addEventListener("click", function () {
        const isAlreadyOpen = item.classList.contains("is-active");

        items.forEach(function (other) {
          if (other !== item) closeItem(other);
        });

        if (isAlreadyOpen) {
          closeItem(item);
        } else {
          openItem(item);
        }
      });
    });

    window.addEventListener("resize", function () {
      items.forEach(function (item) {
        if (item.classList.contains("is-active")) {
          const body = item.querySelector(bodySelector);
          if (body) body.style.maxHeight = body.scrollHeight + "px";
        }
      });
    });
  }

  /* ========================================================================
     7. SIMULASI INTERAKTIF PARU SEHAT VS TBC
     ======================================================================== */
  function initLungSimulation() {
    const sandbox = document.getElementById("lungSimSandbox");
    if (!sandbox) return;

    const tabButtons = Array.from(sandbox.querySelectorAll("[data-sim-stage]"));
    const statusBadge = document.getElementById("simStatusBadge");
    const stageSub = document.getElementById("simStageSub");
    const monthControl = document.getElementById("simMonthControl");
    const monthSlider = document.getElementById("simMonthSlider");
    const monthValue = document.getElementById("simMonthValue");

    const titleEl = document.getElementById("simTitle");
    const descEl = document.getElementById("simDescription");
    const bacteriaEl = document.getElementById("simMetricBacteria");
    const contagionEl = document.getElementById("simMetricContagion");
    const symptomsEl = document.getElementById("simMetricSymptoms");
    const actionEl = document.getElementById("simMetricAction");

    const stageData = {
      healthy: {
        badge: "● NORMAL · TIDAK MENULAR",
        badgeClass: "status-normal",
        sub: "Kapasitas Napas: 100%",
        title: "Paru-Paru Sehat",
        description:
          "Saluran napas dan kantung udara (alveoli) bersih tanpa peradangan maupun bakteri TBC. Oksigen mengalir lancar ke seluruh aliran darah.",
        bacteria: "Tidak Ada (0%)",
        contagion: "Tidak Menular",
        symptoms: "Tidak ada keluhan",
        action: "Jaga ventilasi rumah & gizi seimbang"
      },
      latent: {
        badge: "● LATEN · TIDAK MENULAR",
        badgeClass: "status-latent",
        sub: "Bakteri Terkurung di Granuloma",
        title: "Infeksi TBC Laten (Bakteri Tidur)",
        description:
          "Bakteri masuk ke paru, tetapi sistem imun berhasil mengurungnya dalam dinding pelindung (granuloma). Penderita sehat, tidak bergejala, dan tidak menularkan bakteri.",
        bacteria: "Terkurung / Dorman",
        contagion: "Tidak Menular",
        symptoms: "Tanpa gejala",
        action: "Terapi Pencegahan (TPT) bila berisiko tinggi"
      },
      active: {
        badge: "▲ AKTIF · MENULAR LEWAT UDARA",
        badgeClass: "status-active",
        sub: "Peradangan & Pelepasan Droplet",
        title: "TBC Paru Aktif (Belum Diobati)",
        description:
          "Saat daya tahan tubuh turun, bakteri bangun dan berkembang biak di jaringan paru sehingga timbul peradangan. Batuk atau bersin dapat melepaskan droplet menular ke udara.",
        bacteria: "Tinggi & Membelah Cepat",
        contagion: "Menular via udara (droplet)",
        symptoms: "Batuk >2 mgg, demam, keringat malam, BB turun",
        action: "Segera tes dahak (TCM) & mulai OAT"
      }
    };

    const treatmentMonths = {
      1: {
        sub: "Fase Intensif · Bulan 1",
        label: "Bulan ke-1 (Fase Intensif)",
        description:
          "Kombinasi 4 obat (HRZE) bekerja cepat membunuh mayoritas bakteri aktif. Setelah 2–4 minggu minum obat rutin, gejala batuk mereda dan daya tular turun drastis.",
        bacteria: "Menurun Cepat (~85% berkurang)",
        contagion: "Menurun Drastis (Tetap pakai masker)",
        symptoms: "Batuk & demam mulai mereda",
        action: "Minum OAT tiap hari, jangan putus"
      },
      2: {
        sub: "Akhir Fase Intensif · Bulan 2",
        label: "Bulan ke-2 (Cek Dahak Evaluasi)",
        description:
          "Sebagian besar bakteri aktif telah mati. Dilakukan pemeriksaan dahak kontrol untuk memastikan respon pengobatan sebelum masuk Fase Lanjutan.",
        bacteria: "Sangat Rendah (<5% dorman)",
        contagion: "Umumnya Tidak Menular (BTA negatif)",
        symptoms: "Nafsu makan & BB mulai membaik",
        action: "Cek dahak bulan ke-2 di puskesmas"
      },
      3: {
        sub: "Fase Lanjutan · Bulan 3",
        label: "Bulan ke-3 (Fase Lanjutan HR)",
        description:
          "Terapi beralih ke 2 obat (Isoniazid + Rifampisin) untuk membersihkan sisa bakteri yang bersembunyi di jaringan paru agar tidak kambuh.",
        bacteria: "Sisa Dorman Dieliminasi",
        contagion: "Tidak Menular",
        symptoms: "Keluhan hampir hilang sepenuhnya",
        action: "Tetap patuh minum HR hingga tuntas"
      },
      4: {
        sub: "Fase Lanjutan · Bulan 4",
        label: "Bulan ke-4 (Pemulihan Jaringan)",
        description:
          "Jaringan paru terus memulih dan peradangan berkurang. Meski tubuh terasa sudah sehat sepenuhnya, obat tetap wajib dilanjutkan agar bakteri tidak kebal.",
        bacteria: "Sangat Minimal",
        contagion: "Tidak Menular",
        symptoms: "Tubuh terasa bugar kembali",
        action: "Jangan berhenti minum obat sepihak"
      },
      5: {
        sub: "Fase Lanjutan · Bulan 5",
        label: "Bulan ke-5 (Cek Dahak Lanjutan)",
        description:
          "Dilakukan evaluasi dahak bulan ke-5 untuk memastikan tidak ada bakteri yang tersisa atau berkembang kembali.",
        bacteria: "Negatif pada Pemeriksaan",
        contagion: "Tidak Menular",
        symptoms: "Tidak ada gejala aktif",
        action: "Cek dahak kontrol bulan ke-5"
      },
      6: {
        sub: "Selesai Pengobatan · Bulan 6",
        label: "Bulan ke-6 (Target Sembuh Total)",
        description:
          "Pengobatan OAT tuntas 168 hari! Setelah pemeriksaan akhir dinyatakan negatif, pasien dinyatakan sembuh total dan dapat beraktivitas normal sepenuhnya.",
        bacteria: "Bersih / Tuntas (0%)",
        contagion: "Tidak Menular · Sembuh Total",
        symptoms: "Sehat & Pulih",
        action: "Evaluasi akhir sembuh oleh dokter"
      }
    };

    function renderStage(stage) {
      sandbox.setAttribute("data-stage", stage);

      tabButtons.forEach(function (btn) {
        const active = btn.getAttribute("data-sim-stage") === stage;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });

      if (stage === "treatment") {
        if (monthControl) monthControl.hidden = false;
        const month = monthSlider ? parseInt(monthSlider.value, 10) : 1;
        sandbox.setAttribute("data-month", String(month));
        const mInfo = treatmentMonths[month] || treatmentMonths[1];

        statusBadge.textContent = "● PEMULIHAN OAT · DAYA TULAR TERKENDALI";
        statusBadge.className = "sim-status-badge status-treatment";
        stageSub.textContent = mInfo.sub;
        if (monthValue) monthValue.textContent = mInfo.label;
        titleEl.textContent = "Masa Pengobatan OAT — " + mInfo.label;
        descEl.textContent = mInfo.description;
        bacteriaEl.textContent = mInfo.bacteria;
        contagionEl.textContent = mInfo.contagion;
        symptomsEl.textContent = mInfo.symptoms;
        actionEl.textContent = mInfo.action;
      } else {
        if (monthControl) monthControl.hidden = true;
        sandbox.removeAttribute("data-month");
        const info = stageData[stage] || stageData.healthy;
        statusBadge.textContent = info.badge;
        statusBadge.className = "sim-status-badge " + info.badgeClass;
        stageSub.textContent = info.sub;
        titleEl.textContent = info.title;
        descEl.textContent = info.description;
        bacteriaEl.textContent = info.bacteria;
        contagionEl.textContent = info.contagion;
        symptomsEl.textContent = info.symptoms;
        actionEl.textContent = info.action;
      }
    }

    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        renderStage(btn.getAttribute("data-sim-stage"));
      });
    });

    if (monthSlider) {
      monthSlider.addEventListener("input", function () {
        if (sandbox.getAttribute("data-stage") === "treatment") {
          renderStage("treatment");
        }
      });
    }

    renderStage("healthy");
  }

  /* ========================================================================
     8. KALKULATOR ESTIMASI JADWAL MINUM OBAT 6 BULAN + CETAK KARTU
     ======================================================================== */
  function initOatCalculator() {
    const startDateInput = document.getElementById("oatStartDate");
    const regimenSelect = document.getElementById("oatRegimenSelect");
    const gridEl = document.getElementById("oatMilestonesGrid");
    const barPhase1 = document.getElementById("oatBarPhase1");
    const barPhase2 = document.getElementById("oatBarPhase2");
    const copyBtn = document.getElementById("copyOatScheduleBtn");
    const printBtn = document.getElementById("printOatScheduleBtn");
    const copyFeedback = document.getElementById("oatCopyFeedback");

    if (!startDateInput || !regimenSelect || !gridEl) return;

    function toLocalYMD(date) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return y + "-" + m + "-" + d;
    }

    function parseLocalDate(ymd) {
      const parts = ymd.split("-");
      if (parts.length !== 3) return new Date();
      const parsed = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
    }

    function addDays(baseDate, days) {
      const next = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
      next.setDate(next.getDate() + days);
      return next;
    }

    function formatDateID(date) {
      return date.toLocaleDateString("id-ID", {
        weekday: "short",
        day: "numeric",
        month: "long",
        year: "numeric"
      });
    }

    startDateInput.value = toLocalYMD(new Date());

    let latestSummaryText = "";

    function renderSchedule() {
      const baseDate = parseLocalDate(startDateInput.value || toLocalYMD(new Date()));
      const regimen = regimenSelect.value;

      let milestones = [];
      if (regimen === "tpt3") {
        if (barPhase1 && barPhase2) {
          barPhase1.style.width = "100%";
          barPhase1.textContent = "Terapi Pencegahan TPT (12 Minggu / 3 Bulan)";
          barPhase2.style.width = "0%";
          barPhase2.textContent = "";
        }
        milestones = [
          { day: "Hari ke-1 (Minggu 1)", date: addDays(baseDate, 0), title: "Mulai dosis pertama Terapi Pencegahan (TPT)." },
          { day: "Hari ke-28 (Bulan 1)", date: addDays(baseDate, 28), title: "Kontrol rutin bulan ke-1 & ambil paket obat." },
          { day: "Hari ke-56 (Bulan 2)", date: addDays(baseDate, 56), title: "Evaluasi kepatuhan & pemantauan efek samping." },
          { day: "Hari ke-84 (Bulan 3)", date: addDays(baseDate, 84), title: "Target selesai TPT & perlindungan TBC aktif." }
        ];
      } else {
        const isChild = regimen === "child6";
        if (barPhase1 && barPhase2) {
          barPhase1.style.width = "33.33%";
          barPhase1.textContent = isChild ? "Fase Intensif 2 Bln (HRZ)" : "Fase Intensif 2 Bln (HRZE)";
          barPhase2.style.width = "66.67%";
          barPhase2.textContent = "Fase Lanjutan 4 Bln (HR)";
        }
        milestones = [
          {
            day: "Hari ke-1 (Mulai)",
            date: addDays(baseDate, 0),
            title: isChild ? "Mulai Fase Intensif 2HRZ setiap hari." : "Mulai Fase Intensif 2HRZE setiap hari."
          },
          {
            day: "Hari ke-56 (Akhir Bln 2)",
            date: addDays(baseDate, 56),
            title: isChild ? "Evaluasi klinis & pindah ke Fase Lanjutan (HR)." : "Cek dahak bulan ke-2 & pindah ke Fase Lanjutan (HR)."
          },
          {
            day: "Hari ke-140 (Akhir Bln 5)",
            date: addDays(baseDate, 140),
            title: isChild ? "Evaluasi berat badan & kepatuhan bulan ke-5." : "Cek dahak kontrol bulan ke-5 untuk pastikan bebas bakteri."
          },
          {
            day: "Hari ke-168 (Akhir Bln 6)",
            date: addDays(baseDate, 168),
            title: "Target selesai pengobatan & evaluasi dinyatakan sembuh."
          }
        ];
      }

      gridEl.innerHTML = "";
      milestones.forEach(function (m) {
        const item = document.createElement("div");
        item.className = "oat-milestone-item";

        const daySpan = document.createElement("span");
        daySpan.className = "oat-milestone-day";
        daySpan.textContent = m.day;

        const dateStrong = document.createElement("strong");
        dateStrong.className = "oat-milestone-date";
        dateStrong.textContent = formatDateID(m.date);

        const titleP = document.createElement("p");
        titleP.className = "oat-milestone-title";
        titleP.textContent = m.title;

        item.appendChild(daySpan);
        item.appendChild(dateStrong);
        item.appendChild(titleP);
        gridEl.appendChild(item);
      });

      latestSummaryText =
        "Estimasi Jadwal Pengobatan TBC (" +
        regimenSelect.options[regimenSelect.selectedIndex].text +
        "):\n" +
        milestones
          .map(function (m) {
            return "- " + m.day + ": " + formatDateID(m.date) + " — " + m.title;
          })
          .join("\n");
    }

    startDateInput.addEventListener("change", renderSchedule);
    regimenSelect.addEventListener("change", renderSchedule);

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyTextToClipboard(
          latestSummaryText,
          function () {
            if (!copyFeedback) return;
            copyFeedback.textContent = "✓ Jadwal berhasil disalin";
            window.setTimeout(function () {
              copyFeedback.textContent = "";
            }, 2600);
          },
          function () {
            if (copyFeedback) copyFeedback.textContent = "Salin manual dari layar.";
          }
        );
      });
    }

    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }

    renderSchedule();
  }

  /* ========================================================================
     9. PENCARIAN & FILTER KATEGORI FAQ
     ======================================================================== */
  function initFaqFilterAndSearch() {
    const searchInput = document.getElementById("faqSearchInput");
    const clearBtn = document.getElementById("faqClearSearch");
    const tabButtons = Array.from(document.querySelectorAll("[data-faq-category]"));
    const faqItems = Array.from(document.querySelectorAll("#faqList .faq-item"));
    const countStatus = document.getElementById("faqCountStatus");
    const emptyState = document.getElementById("faqEmptyState");
    const resetFilterBtn = document.getElementById("faqResetFilterBtn");

    if (!faqItems.length) return;

    let activeCategory = "all";
    let searchQuery = "";

    function applyFilter() {
      const normalized = searchQuery.trim().toLowerCase();
      let visibleCount = 0;

      faqItems.forEach(function (item) {
        const category = item.getAttribute("data-category") || "all";
        const textContent = item.textContent.toLowerCase();
        const matchCategory = activeCategory === "all" || category === activeCategory;
        const matchSearch = !normalized || textContent.includes(normalized);
        const shouldShow = matchCategory && matchSearch;

        item.hidden = !shouldShow;
        if (!shouldShow && item.classList.contains("is-active")) {
          item.classList.remove("is-active");
          const trigger = item.querySelector(".faq-trigger");
          const body = item.querySelector(".faq-body");
          if (trigger) trigger.setAttribute("aria-expanded", "false");
          if (body) body.style.maxHeight = "0px";
        }
        if (shouldShow) visibleCount += 1;
      });

      if (countStatus) {
        countStatus.textContent = "Menampilkan " + visibleCount + " dari " + faqItems.length + " pertanyaan";
      }
      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
      if (clearBtn) {
        clearBtn.hidden = searchQuery.length === 0;
      }
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        searchQuery = searchInput.value;
        applyFilter();
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener("click", function () {
        searchInput.value = "";
        searchQuery = "";
        applyFilter();
        searchInput.focus();
      });
    }

    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCategory = btn.getAttribute("data-faq-category") || "all";
        tabButtons.forEach(function (other) {
          const isCurrent = other === btn;
          other.classList.toggle("is-active", isCurrent);
          other.setAttribute("aria-selected", String(isCurrent));
        });
        applyFilter();
      });
    });

    if (resetFilterBtn) {
      resetFilterBtn.addEventListener("click", function () {
        activeCategory = "all";
        searchQuery = "";
        if (searchInput) searchInput.value = "";
        tabButtons.forEach(function (btn) {
          const isAll = btn.getAttribute("data-faq-category") === "all";
          btn.classList.toggle("is-active", isAll);
          btn.setAttribute("aria-selected", String(isAll));
        });
        applyFilter();
      });
    }

    applyFilter();
  }

  /* ========================================================================
     10. PENANDA PROGRES MATERI YANG SUDAH DIBACA (LOCALSTORAGE)
     ======================================================================== */
  function initReadingProgress() {
    const STORAGE_KEY = "kenali-tbc-progress";
    const moduleSections = Array.from(document.querySelectorAll("section[data-module-id]"));
    const headerProgressText = document.getElementById("headerProgressText");
    const drawerBtn = document.getElementById("progressDrawerBtn");
    const drawer = document.getElementById("progressDrawer");
    const closeDrawerBtn = document.getElementById("closeProgressDrawer");
    const summaryLabel = document.getElementById("progressSummaryLabel");
    const drawerFill = document.getElementById("drawerProgressFill");
    const checklistEl = document.getElementById("progressChecklist");
    const resetBtn = document.getElementById("resetProgressBtn");

    if (!moduleSections.length) return;

    const totalModules = moduleSections.length;
    let completedSet = new Set();
    const manuallyUnmarked = new Set();

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) {
        saved.forEach(function (id) {
          if (typeof id === "string") completedSet.add(id);
        });
      }
    } catch (_e) {
      completedSet = new Set();
    }

    function saveProgress() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(completedSet)));
      } catch (_e) {
        // Abaikan jika storage penuh/dibatasi
      }
    }

    function renderProgressUI() {
      const doneCount = moduleSections.filter(function (sec) {
        return completedSet.has(sec.getAttribute("data-module-id"));
      }).length;
      const percent = Math.round((doneCount / totalModules) * 100);

      if (headerProgressText) {
        headerProgressText.textContent = doneCount + "/" + totalModules;
      }
      if (summaryLabel) {
        summaryLabel.textContent =
          doneCount + " dari " + totalModules + " modul selesai dipelajari (" + percent + "%)";
      }
      if (drawerFill) {
        drawerFill.style.width = percent + "%";
      }

      moduleSections.forEach(function (sec) {
        const id = sec.getAttribute("data-module-id");
        const isDone = completedSet.has(id);
        const btn = sec.querySelector("[data-module-toggle]");
        if (btn) {
          btn.classList.toggle("is-completed", isDone);
          btn.setAttribute("aria-pressed", String(isDone));
          btn.textContent = isDone ? "✓ Sudah Dipelajari" : "Tandai Sudah Dipelajari";
        }
      });

      if (checklistEl) {
        checklistEl.innerHTML = "";
        moduleSections.forEach(function (sec) {
          const id = sec.getAttribute("data-module-id");
          const title = sec.getAttribute("data-module-title") || id;
          const isDone = completedSet.has(id);

          const li = document.createElement("li");
          li.className = "progress-check-item" + (isDone ? " is-done" : "");

          const a = document.createElement("a");
          a.href = "#" + id;

          const box = document.createElement("span");
          box.className = "progress-check-box";
          box.setAttribute("aria-hidden", "true");
          box.textContent = "✓";

          const text = document.createElement("span");
          text.textContent = title;

          a.appendChild(box);
          a.appendChild(text);
          li.appendChild(a);
          checklistEl.appendChild(li);

          a.addEventListener("click", function (event) {
            const target = document.getElementById(id);
            if (!target) return;
            event.preventDefault();
            if (drawer) drawer.hidden = true;
            if (drawerBtn) drawerBtn.setAttribute("aria-expanded", "false");
            smoothScrollToTarget(target);
          });
        });
      }
    }

    document.querySelectorAll("[data-module-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-module-toggle");
        if (!id) return;
        if (completedSet.has(id)) {
          completedSet.delete(id);
          manuallyUnmarked.add(id);
        } else {
          completedSet.add(id);
          manuallyUnmarked.delete(id);
        }
        saveProgress();
        renderProgressUI();
      });
    });

    if ("IntersectionObserver" in window) {
      const barObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            const section = entry.target.closest("section[data-module-id]");
            if (!section) return;
            const id = section.getAttribute("data-module-id");
            if (id && !completedSet.has(id) && !manuallyUnmarked.has(id)) {
              completedSet.add(id);
              saveProgress();
              renderProgressUI();
            }
          });
        },
        { threshold: 0.6 }
      );

      document.querySelectorAll(".module-progress-bar").forEach(function (bar) {
        barObserver.observe(bar);
      });
    }

    if (drawerBtn && drawer) {
      drawerBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        const mainNav = document.getElementById("mainNav");
        const menuToggle = document.getElementById("menuToggle");
        if (mainNav && mainNav.classList.contains("is-open")) {
          mainNav.classList.remove("is-open");
          if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
        }
        const willOpen = drawer.hidden;
        drawer.hidden = !willOpen;
        drawerBtn.setAttribute("aria-expanded", String(willOpen));
      });
    }

    if (closeDrawerBtn && drawer) {
      closeDrawerBtn.addEventListener("click", function () {
        drawer.hidden = true;
        if (drawerBtn) drawerBtn.setAttribute("aria-expanded", "false");
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        completedSet.clear();
        moduleSections.forEach(function (sec) {
          const id = sec.getAttribute("data-module-id");
          if (id) manuallyUnmarked.add(id);
        });
        saveProgress();
        renderProgressUI();
      });
    }

    renderProgressUI();
  }

  /* ========================================================================
     11. TOOLTIP ISTILAH MEDIS & GLOSARIUM RINGKAS
     ======================================================================== */
  function initMedicalTooltips() {
    const tooltip = document.getElementById("medTooltip");
    const tooltipTitle = document.getElementById("medTooltipTitle");
    const tooltipBody = document.getElementById("medTooltipBody");
    const closeBtn = document.getElementById("medTooltipClose");
    const terms = Array.from(document.querySelectorAll(".med-term"));

    if (!tooltip || !tooltipTitle || !tooltipBody || !terms.length) return;

    let activeTrigger = null;

    function hideTooltip() {
      tooltip.hidden = true;
      if (activeTrigger) {
        activeTrigger.removeAttribute("aria-describedby");
        activeTrigger = null;
      }
    }

    function positionTooltip(triggerEl) {
      const rect = triggerEl.getBoundingClientRect();
      const margin = 12;
      tooltip.hidden = false;

      const tipWidth = tooltip.offsetWidth;
      const tipHeight = tooltip.offsetHeight;

      let left = rect.left + rect.width / 2 - tipWidth / 2;
      left = Math.max(margin, Math.min(window.innerWidth - tipWidth - margin, left));

      let top = rect.bottom + 10;
      if (top + tipHeight > window.innerHeight - margin) {
        top = Math.max(margin, rect.top - tipHeight - 10);
      }

      tooltip.style.left = left + "px";
      tooltip.style.top = top + "px";
    }

    function showTooltip(triggerEl) {
      const key = triggerEl.getAttribute("data-term");
      const entry = GLOSSARY_DATA[key];
      if (!entry) return;

      if (activeTrigger && activeTrigger !== triggerEl) {
        activeTrigger.removeAttribute("aria-describedby");
      }

      activeTrigger = triggerEl;
      triggerEl.setAttribute("aria-describedby", "medTooltip");
      tooltipTitle.textContent = entry.title;
      tooltipBody.textContent = entry.body;
      positionTooltip(triggerEl);
    }

    terms.forEach(function (termBtn) {
      termBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        if (activeTrigger === termBtn && !tooltip.hidden) {
          hideTooltip();
        } else {
          showTooltip(termBtn);
        }
      });

      termBtn.addEventListener("mouseenter", function () {
        showTooltip(termBtn);
      });

      termBtn.addEventListener("focus", function () {
        showTooltip(termBtn);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", hideTooltip);
    }

    document.addEventListener("click", function (event) {
      if (!tooltip.hidden && !tooltip.contains(event.target) && !event.target.closest(".med-term")) {
        hideTooltip();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") hideTooltip();
    });

    window.addEventListener("scroll", hideTooltip, { passive: true });
    window.addEventListener("resize", hideTooltip);
  }

  function initGlossarySection() {
    const gridEl = document.getElementById("glossaryGrid");
    const searchInput = document.getElementById("glossarySearchInput");
    const countStatus = document.getElementById("glossaryCountStatus");

    if (!gridEl) return;

    const entries = Object.keys(GLOSSARY_DATA).map(function (key) {
      return GLOSSARY_DATA[key];
    });

    function renderGlossary(filterText) {
      const query = (filterText || "").trim().toLowerCase();
      const filtered = entries.filter(function (item) {
        return (
          !query ||
          item.title.toLowerCase().includes(query) ||
          item.body.toLowerCase().includes(query)
        );
      });

      gridEl.innerHTML = "";
      if (!filtered.length) {
        const emptyP = document.createElement("p");
        emptyP.textContent = "Tidak ada istilah medis yang cocok dengan pencarian Anda.";
        gridEl.appendChild(emptyP);
      } else {
        filtered.forEach(function (item) {
          const card = document.createElement("article");
          card.className = "glossary-card";

          const h3 = document.createElement("h3");
          h3.textContent = item.title;

          const p = document.createElement("p");
          p.textContent = item.body;

          card.appendChild(h3);
          card.appendChild(p);
          gridEl.appendChild(card);
        });
      }

      if (countStatus) {
        countStatus.textContent = filtered.length + " dari " + entries.length + " istilah ditampilkan";
      }
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        renderGlossary(searchInput.value);
      });
    }

    renderGlossary("");
  }

  /* ========================================================================
     12. MITOS VS FAKTA — 3D CARD FLIP
     ======================================================================== */
  function initFlipCards() {
    const cards = document.querySelectorAll(".flip-card");
    cards.forEach(function (card) {
      function toggleFlip() {
        const flipped = card.classList.toggle("is-flipped");
        card.setAttribute("aria-pressed", String(flipped));
      }

      card.addEventListener("click", toggleFlip);
      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggleFlip();
        }
      });
    });
  }

  /* ========================================================================
     13. COUNTER STATISTIK (easeOutCubic via requestAnimationFrame) & BAR CHART
     ======================================================================== */
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function formatNumberID(value, decimals) {
    return value.toLocaleString("id-ID", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function animateCounter(el) {
    const target = parseFloat(el.getAttribute("data-target") || "0");
    const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    const suffix = el.getAttribute("data-suffix") || "";

    if (prefersReducedMotion) {
      el.textContent = formatNumberID(target, decimals) + suffix;
      return;
    }

    const duration = 1400;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const current = target * easeOutCubic(progress);
      el.textContent = formatNumberID(current, decimals) + suffix;

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = formatNumberID(target, decimals) + suffix;
      }
    }

    window.requestAnimationFrame(step);
  }

  function initStatsAndCharts() {
    const statsGrid = document.getElementById("statsGrid");
    const chartCard = document.getElementById("burdenChartCard");

    function triggerStats() {
      if (!statsGrid) return;
      statsGrid.querySelectorAll(".counter").forEach(animateCounter);
      statsGrid.querySelectorAll(".stat-bar-fill").forEach(function (bar) {
        bar.style.width = (bar.getAttribute("data-width") || "0") + "%";
      });
    }

    function triggerChart() {
      if (!chartCard) return;
      chartCard.querySelectorAll(".bar-fill").forEach(function (bar) {
        bar.style.width = (bar.getAttribute("data-width") || "0") + "%";
      });
    }

    if (!("IntersectionObserver" in window)) {
      triggerStats();
      triggerChart();
      return;
    }

    if (statsGrid) {
      const statsObserver = new IntersectionObserver(
        function (entries, obs) {
          if (entries[0].isIntersecting) {
            triggerStats();
            obs.unobserve(statsGrid);
          }
        },
        { threshold: 0.2 }
      );
      statsObserver.observe(statsGrid);
    }

    if (chartCard) {
      const chartObserver = new IntersectionObserver(
        function (entries, obs) {
          if (entries[0].isIntersecting) {
            triggerChart();
            obs.unobserve(chartCard);
          }
        },
        { threshold: 0.2 }
      );
      chartObserver.observe(chartCard);
    }
  }

  /* ========================================================================
     14. MODE SWITCHER, KALKULATOR CEK RISIKO & MINI KUIS PEMAHAMAN (5 SOAL)
     ======================================================================== */
  function initQuizModeSwitcher() {
    const modeBtns = Array.from(document.querySelectorAll("[data-quiz-mode]"));
    const riskPanel = document.getElementById("riskQuizPanel");
    const knowledgePanel = document.getElementById("knowledgeQuizPanel");

    if (!modeBtns.length || !riskPanel || !knowledgePanel) return;

    modeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const mode = btn.getAttribute("data-quiz-mode");
        modeBtns.forEach(function (other) {
          const isCurrent = other === btn;
          other.classList.toggle("is-active", isCurrent);
          other.setAttribute("aria-selected", String(isCurrent));
        });

        riskPanel.hidden = mode !== "risk";
        knowledgePanel.hidden = mode !== "knowledge";
      });
    });
  }

  function initRiskQuiz() {
    const stage = document.getElementById("quizStage");
    const prevBtn = document.getElementById("quizPrevBtn");
    const nextBtn = document.getElementById("quizNextBtn");
    const controls = document.getElementById("quizControls");
    const resultBox = document.getElementById("quizResult");
    const stepLabel = document.getElementById("quizStepLabel");
    const percentLabel = document.getElementById("quizPercentLabel");
    const progressFill = document.getElementById("quizProgressFill");
    const progressAria = document.getElementById("quizProgressAria");

    if (!stage || !prevBtn || !nextBtn || !controls || !resultBox) return;

    const questions = [
      {
        text: "Apakah Anda mengalami batuk (berdahak atau tidak) selama lebih dari 2 minggu?",
        hint: "Batuk berkepanjangan > 14 hari adalah gejala utama skrining TBC paru.",
        weight: 3
      },
      {
        text: "Apakah batuk Anda pernah disertai bercak darah atau dahak bercampur darah?",
        hint: "Termasuk darah segar sedikit pada dahak saat batuk pagi hari.",
        weight: 3
      },
      {
        text: "Apakah Anda sering mengalami demam meriang yang hilang-timbul lebih dari 2 minggu?",
        hint: "Biasanya demam tidak terlalu tinggi dan terasa menjelang sore atau malam.",
        weight: 2
      },
      {
        text: "Apakah Anda sering berkeringat banyak di malam hari tanpa melakukan aktivitas fisik?",
        hint: "Keringat hingga membasahi baju atau seprai walau udara ruangan sejuk.",
        weight: 2
      },
      {
        text: "Apakah berat badan Anda turun drastis tanpa diet, disertai nafsu makan menurun?",
        hint: "Penurunan berat badan yang terasa nyata dalam 1–3 bulan terakhir.",
        weight: 2
      },
      {
        text: "Apakah Anda tinggal serumah atau sering berkontak erat dengan penderita TBC?",
        hint: "Kontak lama di ruangan tertutup dengan pasien TBC paru yang belum tuntas berobat.",
        weight: 3
      },
      {
        text: "Apakah Anda memiliki faktor risiko seperti diabetes, HIV, perokok aktif, atau daya tahan tubuh lemah?",
        hint: "Kondisi ini mempermudah infeksi TBC berkembang menjadi TBC aktif.",
        weight: 1
      }
    ];

    const maxScore = questions.reduce(function (sum, q) {
      return sum + q.weight;
    }, 0);

    let currentIndex = 0;
    let answers = new Array(questions.length).fill(null);

    function updateProgress() {
      const percent = Math.round(((currentIndex + 1) / questions.length) * 100);
      stepLabel.textContent = "Pertanyaan " + (currentIndex + 1) + " dari " + questions.length;
      percentLabel.textContent = percent + "%";
      progressFill.style.width = percent + "%";
      progressAria.setAttribute("aria-valuenow", String(percent));
    }

    function renderQuestion() {
      const q = questions[currentIndex];
      const currentAnswer = answers[currentIndex];

      updateProgress();

      stage.innerHTML =
        '<div class="quiz-question-card">' +
          '<h3 class="quiz-question-text">' + (currentIndex + 1) + ". " + q.text + "</h3>" +
          '<p class="quiz-question-hint">' + q.hint + "</p>" +
          '<div class="quiz-options" role="radiogroup" aria-label="Pilihan jawaban">' +
            '<button type="button" class="quiz-option-btn' + (currentAnswer === true ? " is-selected" : "") + '" data-answer="yes" aria-pressed="' + (currentAnswer === true) + '">' +
              "<span>Ya</span>" +
              '<span class="quiz-check" aria-hidden="true">✓</span>' +
            "</button>" +
            '<button type="button" class="quiz-option-btn' + (currentAnswer === false ? " is-selected" : "") + '" data-answer="no" aria-pressed="' + (currentAnswer === false) + '">' +
              "<span>Tidak</span>" +
              '<span class="quiz-check" aria-hidden="true">✓</span>' +
            "</button>" +
          "</div>" +
        "</div>";

      stage.querySelectorAll(".quiz-option-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const isYes = btn.getAttribute("data-answer") === "yes";
          answers[currentIndex] = isYes;

          stage.querySelectorAll(".quiz-option-btn").forEach(function (other) {
            const selected = other === btn;
            other.classList.toggle("is-selected", selected);
            other.setAttribute("aria-pressed", String(selected));
          });

          nextBtn.disabled = false;
        });
      });

      prevBtn.disabled = currentIndex === 0;
      nextBtn.disabled = currentAnswer === null;
      nextBtn.textContent = currentIndex === questions.length - 1 ? "Lihat Hasil →" : "Selanjutnya →";
    }

    function showResult() {
      const score = questions.reduce(function (total, q, idx) {
        return total + (answers[idx] === true ? q.weight : 0);
      }, 0);

      const hasMainSymptom = answers[0] === true || answers[1] === true;
      let levelClass = "result-level-low";
      let levelTitle = "Risiko Rendah";
      let summary =
        "Saat ini Anda tidak menunjukkan kombinasi gejala utama TBC. Tetap jaga daya tahan tubuh, ventilasi rumah, dan pola hidup sehat.";
      let actions = [
        "Pastikan rumah mendapat sinar matahari dan sirkulasi udara yang baik setiap hari.",
        "Terapkan etika batuk dan hindari paparan asap rokok.",
        "Jika di kemudian hari muncul batuk > 2 minggu, segera periksa ke puskesmas."
      ];

      const isHigh = score >= 6 || hasMainSymptom;
      if (isHigh) {
        levelClass = "result-level-high";
        levelTitle = "Perlu Pemeriksaan Segera ke Fasilitas Kesehatan";
        summary =
          "Anda melaporkan gejala penting (seperti batuk > 2 minggu, batuk darah, atau kontak erat dengan gejala) yang perlu segera dipastikan melalui tes dahak (TCM).";
        actions = [
          "Segera kunjungi Puskesmas atau dokter terdekat untuk pemeriksaan dahak GRATIS.",
          "Gunakan masker saat berinteraksi dengan orang lain dan terapkan etika batuk.",
          "Buka jendela kamar agar udara berganti dan sinar matahari masuk.",
          "Ingat: jika ternyata TBC, penyakit ini BISA SEMBUH TOTAL dengan pengobatan gratis 6 bulan."
        ];
      } else if (score >= 3) {
        levelClass = "result-level-mid";
        levelTitle = "Risiko Sedang — Dianjurkan Konsultasi Medis";
        summary =
          "Anda memiliki beberapa keluhan atau faktor risiko yang patut dipantau. Konsultasi ke dokter atau puskesmas akan membantu memastikan kondisi kesehatan paru Anda.";
        actions = [
          "Lakukan pemeriksaan kesehatan di puskesmas atau klinik terdekat, terutama jika keluhan menetap.",
          "Bila Anda kontak serumah dengan pasien TBC, tanyakan mengenai skrining kontak & Terapi Pencegahan (TPT).",
          "Perhatikan asupan gizi dan istirahat yang cukup."
        ];
      }

      stage.hidden = true;
      controls.hidden = true;
      resultBox.hidden = false;

      stepLabel.textContent = "Skrining Selesai";
      percentLabel.textContent = "100%";
      progressFill.style.width = "100%";
      progressAria.setAttribute("aria-valuenow", "100");

      const listHtml = actions
        .map(function (item) {
          return "<li>" + item + "</li>";
        })
        .join("");

      const checklistCtaHtml = isHigh
        ? '<button type="button" class="btn btn-primary ripple-btn" id="jumpToChecklistBtn" style="margin-right: 0.6rem;">📝 Buka Checklist Puskesmas</button>'
        : "";

      resultBox.innerHTML =
        '<div class="quiz-result-inner">' +
          '<div class="result-score-ring">' +
            '<span class="result-score-num" id="quizScoreCounter">0</span>' +
            '<span class="result-score-max">dari ' + maxScore + " poin</span>" +
          "</div>" +
          '<span class="result-level ' + levelClass + '">' + levelTitle + "</span>" +
          "<p>" + summary + "</p>" +
          '<div class="result-advice">' +
            "<strong>Rekomendasi Langkah Selanjutnya:</strong>" +
            "<ul>" + listHtml + "</ul>" +
          "</div>" +
          '<div style="display:flex; flex-wrap:wrap; justify-content:center; gap:0.65rem;">' +
            checklistCtaHtml +
            '<button type="button" class="btn btn-outline ripple-btn" id="quizResetBtn">↻ Ulangi Pemeriksaan</button>' +
          "</div>" +
        "</div>";

      const scoreEl = document.getElementById("quizScoreCounter");
      if (scoreEl) {
        if (prefersReducedMotion || score === 0) {
          scoreEl.textContent = String(score);
        } else {
          const duration = 700;
          const start = performance.now();
          function animateScore(now) {
            const p = Math.min(1, (now - start) / duration);
            scoreEl.textContent = String(Math.round(score * easeOutCubic(p)));
            if (p < 1) window.requestAnimationFrame(animateScore);
          }
          window.requestAnimationFrame(animateScore);
        }
      }

      const jumpBtn = document.getElementById("jumpToChecklistBtn");
      if (jumpBtn) {
        attachRipple(jumpBtn);
        jumpBtn.addEventListener("click", function () {
          smoothScrollToTarget(document.getElementById("checklist-puskesmas"));
        });
      }

      const resetBtn = document.getElementById("quizResetBtn");
      if (resetBtn) {
        attachRipple(resetBtn);
        resetBtn.addEventListener("click", function () {
          currentIndex = 0;
          answers = new Array(questions.length).fill(null);
          resultBox.hidden = true;
          stage.hidden = false;
          controls.hidden = false;
          renderQuestion();
        });
      }
    }

    prevBtn.addEventListener("click", function () {
      if (currentIndex > 0) {
        currentIndex -= 1;
        renderQuestion();
      }
    });

    nextBtn.addEventListener("click", function () {
      if (answers[currentIndex] === null) return;
      if (currentIndex < questions.length - 1) {
        currentIndex += 1;
        renderQuestion();
      } else {
        showResult();
      }
    });

    renderQuestion();
  }

  function initKnowledgeQuiz() {
    const stage = document.getElementById("kqStage");
    const feedbackEl = document.getElementById("kqFeedback");
    const nextBtn = document.getElementById("kqNextBtn");
    const controls = document.getElementById("kqControls");
    const resultBox = document.getElementById("kqResult");
    const stepLabel = document.getElementById("kqStepLabel");
    const scoreLabel = document.getElementById("kqScoreLabel");
    const progressFill = document.getElementById("kqProgressFill");
    const progressAria = document.getElementById("kqProgressAria");

    if (!stage || !feedbackEl || !nextBtn || !controls || !resultBox) return;

    const quizItems = [
      {
        q: "Apa penyebab utama penyakit Tuberkulosis (TBC)?",
        options: [
          "Faktor genetik atau keturunan keluarga",
          "Bakteri Mycobacterium tuberculosis",
          "Virus flu musiman yang tidak diobati",
          "Kebiasaan minum air dingin di malam hari"
        ],
        correct: 1,
        explanation: "TBC disebabkan oleh bakteri Mycobacterium tuberculosis yang menular lewat udara, bukan keturunan."
      },
      {
        q: "Manakah cara penularan TBC paru yang benar menurut medis?",
        options: [
          "Berbagi sendok, piring, atau gelas dengan penderita",
          "Berjabat tangan atau duduk bersebelahan sebentar di taman terbuka",
          "Menghirup percikan dahak (droplet) di ruangan tertutup yang minim ventilasi",
          "Menggunakan toilet umum yang sama"
        ],
        correct: 2,
        explanation: "TBC menular melalui udara (airborne droplet) saat penderita TBC paru aktif batuk/bersin di ruangan tertutup."
      },
      {
        q: "Berapa lama durasi pengobatan standar untuk TBC sensitif obat?",
        options: [
          "1 bulan sampai batuk hilang",
          "3 bulan cukup dengan 1 jenis antibiotik",
          "6 bulan (2 bulan fase intensif + 4 bulan fase lanjutan)",
          "Seumur hidup tanpa henti"
        ],
        correct: 2,
        explanation: "Pengobatan standar berlangsung 6 bulan penuh (2HRZE + 4HR). Putus obat memicu TBC kebal obat (MDR-TB)."
      },
      {
        q: "Apa tujuan pemberian imunisasi BCG pada bayi baru lahir?",
        options: [
          "Melindungi bayi dari TBC berat seperti meningitis TB dan TBC milier",
          "Mengobati batuk berdahak pada orang dewasa",
          "Menggantikan kebutuhan ventilasi rumah",
          "Menyembuhkan TBC kebal obat secara instan"
        ],
        correct: 0,
        explanation: "Vaksin BCG sangat efektif melindungi bayi dan anak kecil dari komplikasi TBC berat yang mengancam nyawa."
      },
      {
        q: "Di mana masyarakat Indonesia bisa mendapatkan pemeriksaan TCM dan obat OAT secara gratis?",
        options: [
          "Hanya di rumah sakit luar negeri",
          "Di Puskesmas dan fasilitas kesehatan pemerintah yang bermitra",
          "Harus membeli antibiotik bebas di apotek tanpa resep",
          "Tidak ada program pengobatan gratis di Indonesia"
        ],
        correct: 1,
        explanation: "Pemeriksaan dahak (TCM/mikroskopis) dan OAT program TOSS TBC tersedia gratis di Puskesmas dan RS Pemerintah."
      }
    ];

    let idx = 0;
    let score = 0;
    let answered = false;

    function updateHeader() {
      const pct = Math.round(((idx + 1) / quizItems.length) * 100);
      stepLabel.textContent = "Soal " + (idx + 1) + " dari " + quizItems.length;
      scoreLabel.textContent = "Skor: " + score + "/" + quizItems.length;
      progressFill.style.width = pct + "%";
      progressAria.setAttribute("aria-valuenow", String(pct));
    }

    function renderCurrent() {
      const item = quizItems[idx];
      answered = false;
      feedbackEl.hidden = true;
      nextBtn.disabled = true;
      nextBtn.textContent = idx === quizItems.length - 1 ? "Lihat Nilai Akhir →" : "Soal Berikutnya →";
      updateHeader();

      stage.innerHTML = "";
      const card = document.createElement("div");
      card.className = "quiz-question-card";

      const heading = document.createElement("h3");
      heading.className = "quiz-question-text";
      heading.textContent = (idx + 1) + ". " + item.q;
      card.appendChild(heading);

      const list = document.createElement("div");
      list.className = "kq-options";

      item.options.forEach(function (optText, optIdx) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "kq-option-btn";

        const labelSpan = document.createElement("span");
        labelSpan.textContent = optText;

        const iconSpan = document.createElement("span");
        iconSpan.setAttribute("aria-hidden", "true");
        iconSpan.textContent = "";

        btn.appendChild(labelSpan);
        btn.appendChild(iconSpan);

        btn.addEventListener("click", function () {
          if (answered) return;
          answered = true;

          const isCorrect = optIdx === item.correct;
          if (isCorrect) score += 1;

          Array.from(list.children).forEach(function (otherBtn, bIdx) {
            otherBtn.disabled = true;
            if (bIdx === item.correct) {
              otherBtn.classList.add("is-correct");
              otherBtn.lastChild.textContent = "✓";
            } else if (bIdx === optIdx && !isCorrect) {
              otherBtn.classList.add("is-wrong");
              otherBtn.lastChild.textContent = "✕";
            }
          });

          feedbackEl.className = "kq-feedback " + (isCorrect ? "is-correct" : "is-wrong");
          feedbackEl.innerHTML = "";
          const strong = document.createElement("strong");
          strong.textContent = isCorrect ? "✓ Jawaban Tepat!" : "✕ Kurang Tepat";
          const exp = document.createElement("span");
          exp.textContent = item.explanation;
          feedbackEl.appendChild(strong);
          feedbackEl.appendChild(exp);
          feedbackEl.hidden = false;

          scoreLabel.textContent = "Skor: " + score + "/" + quizItems.length;
          nextBtn.disabled = false;
        });

        list.appendChild(btn);
      });

      card.appendChild(list);
      stage.appendChild(card);
    }

    function showKnowledgeResult() {
      stage.hidden = true;
      feedbackEl.hidden = true;
      controls.hidden = true;
      resultBox.hidden = false;

      stepLabel.textContent = "Uji Pemahaman Selesai";
      progressFill.style.width = "100%";
      progressAria.setAttribute("aria-valuenow", "100");

      const pct = Math.round((score / quizItems.length) * 100);
      let badge = "Terus Belajar!";
      let levelCls = "result-level-mid";
      if (score >= 4) {
        badge = "Pemahaman Sangat Baik!";
        levelCls = "result-level-low";
      } else if (score <= 2) {
        badge = "Yuk Baca Ulang Modul Materi";
        levelCls = "result-level-high";
      }

      resultBox.innerHTML =
        '<div class="quiz-result-inner">' +
          '<div class="result-score-ring">' +
            '<span class="result-score-num">' + score + "/" + quizItems.length + "</span>" +
            '<span class="result-score-max">Nilai ' + pct + "%</span>" +
          "</div>" +
          '<span class="result-level ' + levelCls + '">' + badge + "</span>" +
          "<p>Bagikan informasi yang benar kepada keluarga dan lingkungan sekitar untuk menghapus stigma TBC.</p>" +
          '<button type="button" class="btn btn-outline ripple-btn" id="kqResetBtn">↻ Coba Lagi</button>' +
        "</div>";

      const resetBtn = document.getElementById("kqResetBtn");
      if (resetBtn) {
        attachRipple(resetBtn);
        resetBtn.addEventListener("click", function () {
          idx = 0;
          score = 0;
          resultBox.hidden = true;
          stage.hidden = false;
          controls.hidden = false;
          renderCurrent();
        });
      }
    }

    nextBtn.addEventListener("click", function () {
      if (!answered) return;
      if (idx < quizItems.length - 1) {
        idx += 1;
        renderCurrent();
      } else {
        showKnowledgeResult();
      }
    });

    renderCurrent();
  }

  /* ========================================================================
     15. CHECKLIST PERSIAPAN PERIKSA KE PUSKESMAS (LOCALSTORAGE)
     ======================================================================== */
  function initPuskesmasChecklist() {
    const STORAGE_KEY = "kenali-tbc-prep-checklist";
    const listEl = document.getElementById("prepChecklist");
    const statusText = document.getElementById("prepStatusText");
    const progressFill = document.getElementById("prepProgressFill");
    const resetBtn = document.getElementById("resetPrepBtn");

    if (!listEl) return;

    const prepItems = [
      { id: "ktp", text: "Siapkan KTP / kartu identitas diri dan kartu BPJS Kesehatan (jika memiliki)." },
      { id: "gejala", text: "Catat sejak kapan batuk atau keluhan lain muncul (demam, keringat malam, berat badan turun)." },
      { id: "kontak", text: "Catat nama anggota keluarga atau rekan serumah yang sering berkontak erat." },
      { id: "masker", text: "Gunakan masker medis sebelum berangkat dan selama berada di ruang tunggu fasilitas kesehatan." },
      { id: "dahak", text: "Datang pada pagi hari dan bawa air minum untuk membantu pengambilan sampel dahak yang baik." },
      { id: "pmo", text: "Ajak satu anggota keluarga pendamping jika perlu (dapat sekaligus menjadi calon PMO)." }
    ];

    let checkedSet = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) {
        saved.forEach(function (id) {
          if (typeof id === "string") checkedSet.add(id);
        });
      }
    } catch (_e) {
      checkedSet = new Set();
    }

    function save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(checkedSet)));
      } catch (_e) {
        // Abaikan jika localStorage tidak tersedia
      }
    }

    function updateSummary() {
      const done = prepItems.filter(function (item) {
        return checkedSet.has(item.id);
      }).length;
      const pct = Math.round((done / prepItems.length) * 100);
      if (statusText) statusText.textContent = done + "/" + prepItems.length + " siap";
      if (progressFill) progressFill.style.width = pct + "%";
    }

    function renderList() {
      listEl.innerHTML = "";
      prepItems.forEach(function (item) {
        const isChecked = checkedSet.has(item.id);

        const li = document.createElement("li");
        li.className = "prep-item" + (isChecked ? " is-checked" : "");

        const label = document.createElement("label");
        label.className = "prep-checkbox-label";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = isChecked;

        const span = document.createElement("span");
        span.className = "prep-item-text";
        span.textContent = item.text;

        checkbox.addEventListener("change", function () {
          if (checkbox.checked) {
            checkedSet.add(item.id);
          } else {
            checkedSet.delete(item.id);
          }
          li.classList.toggle("is-checked", checkbox.checked);
          save();
          updateSummary();
        });

        label.appendChild(checkbox);
        label.appendChild(span);
        li.appendChild(label);
        listEl.appendChild(li);
      });

      updateSummary();
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        checkedSet.clear();
        save();
        renderList();
      });
    }

    renderList();
  }

  /* ========================================================================
     16. TOMBOL BAGIKAN HALAMAN (WEB SHARE API + FALLBACK SALIN TAUTAN)
     ======================================================================== */
  function initShareButton() {
    const shareBtn = document.getElementById("shareSiteBtn");
    const feedback = document.getElementById("shareFeedback");
    if (!shareBtn) return;

    function showStatus(msg) {
      if (!feedback) return;
      feedback.textContent = msg;
      window.setTimeout(function () {
        feedback.textContent = "";
      }, 2800);
    }

    shareBtn.addEventListener("click", function () {
      const shareData = {
        title: document.title,
        text: "Panduan edukasi lengkap tentang TBC (Tuberkulosis) — gejala, simulasi paru, kalkulator jadwal obat 6 bulan, dan layanan gratis.",
        url: window.location.href
      };

      if (navigator.share) {
        navigator
          .share(shareData)
          .then(function () {
            showStatus("✓ Terima kasih telah berbagi!");
          })
          .catch(function (err) {
            if (err && err.name !== "AbortError") {
              copyTextToClipboard(
                window.location.href,
                function () {
                  showStatus("✓ Tautan disalin ke clipboard");
                },
                function () {
                  showStatus("Salin tautan dari bilah alamat browser.");
                }
              );
            }
          });
      } else {
        copyTextToClipboard(
          window.location.href,
          function () {
            showStatus("✓ Tautan disalin ke clipboard");
          },
          function () {
            showStatus("Salin tautan dari bilah alamat browser.");
          }
        );
      }
    });
  }

  /* ========================================================================
     17. EFEK RIPPLE PADA TOMBOL CTA
     ======================================================================== */
  function attachRipple(button) {
    button.addEventListener("click", function (event) {
      if (prefersReducedMotion) return;
      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const circle = document.createElement("span");
      circle.className = "ripple-circle";
      circle.style.width = size + "px";
      circle.style.height = size + "px";
      circle.style.left = event.clientX - rect.left - size / 2 + "px";
      circle.style.top = event.clientY - rect.top - size / 2 + "px";

      button.appendChild(circle);
      circle.addEventListener("animationend", function () {
        circle.remove();
      });
    });
  }

  function initRippleButtons() {
    document.querySelectorAll(".ripple-btn").forEach(attachRipple);
  }

  /* ========================================================================
     INISIALISASI SEMUA MODUL SAAT DOM SIAP
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", function () {
    initThemeToggle();
    initFontSizeToggle();
    initNavigation();
    initActiveNavHighlight();
    initScrollEffects();
    initScrollReveal();
    initExclusiveAccordion("#tbTimeline", ".timeline-item", ".timeline-trigger", ".timeline-body");
    initExclusiveAccordion("#faqList", ".faq-item", ".faq-trigger", ".faq-body");
    initLungSimulation();
    initOatCalculator();
    initFaqFilterAndSearch();
    initReadingProgress();
    initMedicalTooltips();
    initGlossarySection();
    initFlipCards();
    initStatsAndCharts();
    initQuizModeSwitcher();
    initRiskQuiz();
    initKnowledgeQuiz();
    initPuskesmasChecklist();
    initShareButton();
    initRippleButtons();
  });
})();

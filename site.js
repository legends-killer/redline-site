(function () {
  /* ---------- 0. PostHog Analytics (Same-Origin Reverse Proxy) ---------- */
  const SITE_VERSION = "1.5.0";
  const PH_KEY = "phc_nTQzbwu4xotWCHdeeTT34JaCNVzV9CHNfbXssMVf6Fsx";
  const PH_PROXY_HOST = "https://redlineflash.com/rl-e";
  const PH_UI_HOST = "https://us.posthog.com";

  const locHost = window.location.hostname || "";
  const urlParams = new URLSearchParams(window.location.search || "");
  const isProdHost =
    locHost === "redlineflash.com" || locHost.endsWith(".redlineflash.com");
  const isDebug = urlParams.get("ph_debug") === "1";
  const analyticsEnabled = isProdHost || isDebug;

  if (analyticsEnabled) {
    !(function (t, e) {
      var o, n, p, r;
      e.__SV ||
        ((window.posthog = e),
        (e._i = []),
        (e.init = function (i, s, a) {
          function g(t, e) {
            var o = e.split(".");
            2 == o.length && ((t = t[o[0]]), (e = o[1])),
              (t[e] = function () {
                t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
              });
          }
          ((p = t.createElement("script")).type = "text/javascript"),
            (p.crossOrigin = "anonymous"),
            (p.async = !0),
            (p.src = s.api_host + "/static/array.js"),
            (r = t.getElementsByTagName("script")[0]).parentNode.insertBefore(
              p,
              r
            );
          var u = e;
          for (
            void 0 !== a ? (u = e[a] = []) : (a = "posthog"),
              u.people = u.people || [],
              u.toString = function (t) {
                var e = "posthog";
                return (
                  "posthog" !== a && (e += "." + a),
                  t || (e += " (stub)"),
                  e
                );
              },
              u.people.toString = function () {
                return u.toString(1) + ".people (stub)";
              },
              o =
                "init capture register register_once unregister opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing reset isFeatureEnabled onFeatureFlags getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group identify setPersonProperties".split(
                  " "
                ),
              n = 0;
            n < o.length;
            n++
          )
            g(u, o[n]);
          e._i.push([i, s, a]);
        }),
        (e.__SV = 1));
    })(document, window.posthog || []);

    window.posthog.init(PH_KEY, {
      api_host: PH_PROXY_HOST,
      ui_host: PH_UI_HOST,
      person_profiles: "identified_only",
      capture_pageview: true,
      capture_pageleave: true,
      autocapture: true,
      disable_session_recording: true,
      persistence: "localStorage+cookie",
      debug: isDebug,
    });
    window.posthog.register({
      site_version: SITE_VERSION,
      site_domain: locHost || "local",
    });
  }

  function currentLang() {
    return document.documentElement.lang === "en" ? "en" : "zh";
  }

  function track(eventName, props, opts) {
    if (!analyticsEnabled || !window.posthog) return;
    try {
      const payload = Object.assign({ lang: currentLang() }, props || {});
      if (opts) window.posthog.capture(eventName, payload, opts);
      else window.posthog.capture(eventName, payload);
    } catch (_) {}
  }

  /* ---------- 1. Bilingual Toggle (CN / EN) + SEO Meta Sync ---------- */
  const html = document.documentElement;
  const langBtn = document.getElementById("langBtn");
  const metaDesc = document.querySelector('meta[name="description"]');
  const SEO_COPY = {
    zh: {
      title: "Redline — BMW 原厂屏 F1 赛车仪表、漂移分析与加速计时",
      desc: "Redline 为 BMW 原厂车机带来 F1 换挡灯赛车仪表、专业漂移分析、0-100 加速计时与 20+ 项实时动力数据。零拆机、零外挂、原厂旋钮直控，支持 ENET 远程无损开通与手套箱 U 盘自助升级。",
    },
    en: {
      title: "Redline — OEM F1 Shift-Light Dash, Drift & 0–100 Telemetry for BMW",
      desc: "No aftermarket screen, no teardown, no dongle. Bring F1 shift-light telemetry, live power/torque dials, GPS-free drift analytics, and 0–100 timing straight into your OEM BMW display.",
    },
  };

  function setLang(lang, method) {
    const prev = currentLang();
    const isEn = lang === "en";
    const next = isEn ? "en" : "zh";
    html.lang = isEn ? "en" : "zh-CN";
    document.querySelectorAll("[data-zh][data-en]").forEach((el) => {
      const val = isEn ? el.getAttribute("data-en") : el.getAttribute("data-zh");
      if (el.hasAttribute("data-html")) el.innerHTML = val;
      else el.textContent = val;
    });
    if (langBtn) langBtn.textContent = isEn ? "中文" : "EN";
    document.title = SEO_COPY[next].title;
    if (metaDesc) metaDesc.setAttribute("content", SEO_COPY[next].desc);
    try {
      localStorage.setItem("redline_lang", next);
    } catch (_) {}
    if (analyticsEnabled && window.posthog) {
      try {
        window.posthog.register({ site_lang: next });
      } catch (_) {}
    }
    if (method === "manual" && prev !== next) {
      track("language_switched", { from: prev, to: next, method: "manual" });
    }
  }

  if (langBtn) {
    langBtn.addEventListener("click", () => {
      setLang(html.lang === "en" ? "zh" : "en", "manual");
    });
  }

  (function initLang() {
    const qLang = (urlParams.get("lang") || "").toLowerCase();
    if (qLang === "en" || qLang === "zh") {
      setLang(qLang, "query");
      return;
    }
    try {
      const saved = localStorage.getItem("redline_lang");
      if (saved === "en" || saved === "zh") {
        setLang(saved, "saved");
        return;
      }
    } catch (_) {}
    const browserLang = (navigator.language || "").toLowerCase();
    if (browserLang && !browserLang.startsWith("zh")) {
      setLang("en", "auto");
    } else if (analyticsEnabled && window.posthog) {
      try {
        window.posthog.register({ site_lang: "zh" });
      } catch (_) {}
    }
  })();

  /* ---------- 1.5 Navigation & CTA Click Tracking ---------- */
  document.querySelectorAll(".nav-a").forEach((link) => {
    link.addEventListener("click", () => {
      track("nav_clicked", {
        target: link.getAttribute("href") || "",
        label: (link.textContent || "").trim(),
      });
    });
  });

  document.querySelectorAll("[data-track]").forEach((el) => {
    el.addEventListener("click", () => {
      const loc = el.getAttribute("data-track") || "";
      const href = el.getAttribute("href") || "";
      const isExternal = /^https?:\/\//i.test(href);
      const eventName =
        loc === "hero_demo_btn" ? "hero_demo_clicked" : "order_cta_clicked";
      track(
        eventName,
        { location: loc, href: href, is_external: isExternal },
        isExternal ? { transport: "sendBeacon" } : undefined
      );
    });
  });

  /* ---------- 2. Playground Mode Switch (Interactive Dash vs Real Gallery) ---------- */
  const tabLive = document.getElementById("tabLive");
  const tabGal = document.getElementById("tabGallery");
  const paneLive = document.getElementById("paneLive");
  const paneGal = document.getElementById("paneGallery");

  function showPane(mode) {
    const live = mode === "live";
    tabLive.classList.toggle("active", live);
    tabGal.classList.toggle("active", !live);
    paneLive.classList.toggle("hidden", !live);
    paneGal.classList.toggle("hidden", live);
    track("playground_tab_switched", { mode: mode });
  }
  if (tabLive && tabGal) {
    tabLive.addEventListener("click", () => showPane("live"));
    tabGal.addEventListener("click", () => showPane("gallery"));
  }

  /* ---------- 3. Interactive Live Race Display Simulator ---------- */
  const revStrip = document.getElementById("revStrip");
  const rpmSlider = document.getElementById("rpmSlider");
  const thrSlider = document.getElementById("thrSlider");
  const liveDash = document.getElementById("liveDash");
  const dGearBox = document.getElementById("dGearBox");
  const dGear = document.getElementById("dGear");
  const dRpm = document.getElementById("dRpm");
  const dSpeed = document.getElementById("dSpeed");
  const dThrTile = document.getElementById("dThrTile");
  const dThrBar = document.getElementById("dThrBar");
  const dThrPct = document.getElementById("dThrPct");
  const dThrLbl = document.getElementById("dThrLbl");
  const dZero100 = document.getElementById("dZero100");
  const dZeroState = document.getElementById("dZeroState");
  const rpmValOut = document.getElementById("rpmValOut");
  const thrValOut = document.getElementById("thrValOut");

  const segs = [];
  if (revStrip) {
    for (let i = 0; i < 40; i++) {
      const s = document.createElement("span");
      s.className = "rev-seg";
      revStrip.appendChild(s);
      segs.push(s);
    }
  }

  let rpm = 4800;
  let thr = 76;
  let strobeTick = 0;
  let rpmTrackTimer = null;
  let thrTrackTimer = null;

  function renderDash() {
    if (!revStrip) return;
    strobeTick++;
    const onFast = (strobeTick & 1) === 0;
    const onSlow = ((strobeTick >> 1) & 1) === 0;
    const maxRpm = 6500;
    const frac = Math.min(1, Math.max(0, rpm / maxRpm));
    const warn = rpm >= 5200 && rpm < 6100;
    const shift = rpm >= 6100 && rpm < 6800;
    const limit = rpm >= 6800;
    const kd = thr >= 95;

    for (let i = 0; i < 40; i++) {
      const seg = segs[i];
      const lit = frac * 40 > i + 0.3;
      let bg = "#1a1b1f";
      let sh = "none";
      if (limit) {
        bg = onFast ? "#ff141e" : "#2a080a";
        if (onFast) sh = "0 0 10px #ff141e";
      } else if (shift) {
        bg = onFast ? "#a54bff" : "#2b1246";
        if (onFast) sh = "0 0 10px #a54bff";
      } else if (lit) {
        if (i < 22) bg = "#00d65b";
        else if (i < 32) bg = "#ff141e";
        else {
          bg = warn && !onSlow ? "#4c1d7c" : "#a54bff";
          if (!warn || onSlow) sh = "0 0 8px rgba(165,75,255,0.8)";
        }
      }
      seg.style.background = bg;
      seg.style.boxShadow = sh;
    }

    liveDash.classList.toggle("glow-purple", (warn && onSlow) || (shift && onFast));
    liveDash.classList.toggle("glow-red", limit && onFast);

    dGearBox.classList.toggle("purple", (warn && onSlow) || shift);
    dGearBox.classList.toggle("red", limit);

    const gear = rpm < 1200 ? "N" : rpm < 2800 ? "1" : rpm < 4600 ? "2" : rpm < 6000 ? "3" : "4";
    const spd = rpm < 1000 ? 0 : Math.round((rpm / 6800) * 142);
    dGear.textContent = gear;
    dRpm.textContent = String(rpm);
    dRpm.style.color = limit ? "#ff141e" : (warn || shift) ? "#c88aff" : "#f4f5f7";
    dSpeed.innerHTML = `<small>KM/H</small>${spd}`;

    dThrTile.classList.toggle("kick", kd && onFast);
    dThrBar.style.width = `${thr}%`;
    dThrBar.style.background = kd ? (onFast ? "#ff0018" : "#240407") : "#00d65b";
    dThrPct.textContent = `${thr}%`;
    dThrPct.style.color = kd ? (onFast ? "#ffffff" : "#ff0018") : "#f4f5f7";
    dThrLbl.style.color = kd ? (onFast ? "#ff0018" : "#ffffff") : "#8f96a3";

    if (spd === 0) {
      dZeroState.textContent = "READY";
      dZeroState.style.color = "#00d65b";
      dZero100.innerHTML = `<small>S</small>5.84`;
      dZero100.style.color = "#f4f5f7";
    } else if (spd < 100) {
      dZeroState.textContent = "RUNNING";
      dZeroState.style.color = "#ffd21f";
      dZero100.innerHTML = `<small>S</small>${((spd / 100) * 5.84).toFixed(2)}`;
      dZero100.style.color = "#ffd21f";
    } else {
      dZeroState.textContent = "PERSONAL BEST";
      dZeroState.style.color = "#a54bff";
      dZero100.innerHTML = `<small>S</small>5.84`;
      dZero100.style.color = "#a54bff";
    }

    if (rpmValOut) rpmValOut.textContent = `${rpm} rpm`;
    if (thrValOut) thrValOut.textContent = `${thr}%${kd ? " (KICKDOWN)" : ""}`;
  }

  if (rpmSlider) {
    rpmSlider.addEventListener("input", () => {
      rpm = Number(rpmSlider.value);
      clearPresetActive();
      renderDash();
      clearTimeout(rpmTrackTimer);
      rpmTrackTimer = setTimeout(() => {
        track("playground_slider_used", { control: "rpm", value: rpm });
      }, 600);
    });
  }
  if (thrSlider) {
    thrSlider.addEventListener("input", () => {
      thr = Number(thrSlider.value);
      clearPresetActive();
      renderDash();
      clearTimeout(thrTrackTimer);
      thrTrackTimer = setTimeout(() => {
        track("playground_slider_used", { control: "throttle", value: thr });
      }, 600);
    });
  }

  const presetBtns = document.querySelectorAll(".p-btn[data-rpm]");
  function clearPresetActive() {
    presetBtns.forEach((b) => b.classList.remove("active"));
  }
  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      clearPresetActive();
      btn.classList.add("active");
      rpm = Number(btn.getAttribute("data-rpm"));
      thr = Number(btn.getAttribute("data-thr"));
      if (rpmSlider) rpmSlider.value = String(rpm);
      if (thrSlider) thrSlider.value = String(thr);
      renderDash();
      track("playground_preset_clicked", {
        preset_rpm: rpm,
        preset_thr: thr,
        label: (btn.getAttribute("data-en") || btn.textContent || "").trim(),
      });
    });
  });

  if (revStrip) {
    renderDash();
    setInterval(renderDash, 110);
  }

  /* ---------- 4. Real Screenshot Gallery Switcher ---------- */
  const galImg = document.getElementById("galImg");
  const galTitle = document.getElementById("galTitle");
  document.querySelectorAll(".g-pill[data-src]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".g-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const src = btn.getAttribute("data-src") || "";
      if (galImg) galImg.src = src;
      if (galTitle) galTitle.textContent = btn.getAttribute("data-meta") || "";
      track("gallery_screen_viewed", {
        screen: src.replace(/^media\//, ""),
        label: (btn.getAttribute("data-en") || btn.textContent || "").trim(),
      });
    });
  });

  /* ---------- 4.5 Multi-Platform Compatibility Tabs ---------- */
  const platTabs = document.querySelectorAll(".plat-tab[data-plat]");
  const platPanes = document.querySelectorAll(".plat-pane[data-plat]");
  platTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-plat");
      platTabs.forEach((b) => b.classList.toggle("active", b === tab));
      platPanes.forEach((p) => p.classList.toggle("hidden", p.getAttribute("data-plat") !== target));
      track("platform_tab_switched", { platform: target });
    });
  });

  /* ---------- 5. FAQ Accordion ---------- */
  document.querySelectorAll(".faq-q").forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const opened = item.classList.toggle("open");
      const qSpan = btn.querySelector("span[data-en]") || btn.querySelector("span");
      track("faq_toggled", {
        index: idx + 1,
        question: (qSpan ? qSpan.getAttribute("data-en") || qSpan.textContent : "").trim(),
        opened: opened,
      });
    });
  });

  /* ---------- 6. Copy Xianyu Order URL ---------- */
  const copyBtn = document.getElementById("copyOrderUrl");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const url = copyBtn.getAttribute("data-url") || "";
      if (!url) return;
      track("order_url_copied", { location: "order_card", url: url });
      const done = () => {
        const isEn = html.lang === "en";
        copyBtn.textContent = isEn ? "Copied" : "已复制";
        setTimeout(() => {
          copyBtn.textContent = isEn ? "Copy" : "复制";
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done).catch(done);
      } else {
        done();
      }
    });
  }

  /* ---------- 7. Section Visibility Funnel Tracking ---------- */
  if ("IntersectionObserver" in window && analyticsEnabled) {
    const seenSections = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          if (!id || seenSections.has(id)) return;
          seenSections.add(id);
          track("section_viewed", { section: id });
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.25 }
    );
    ["modules", "playground", "compat", "faq", "changelog", "remote", "order"].forEach(
      (id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      }
    );
  }
})();

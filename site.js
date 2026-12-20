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
    ["modules", "playground", "compat", "faq", "changelog", "check", "remote", "order"].forEach(
      (id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      }
    );
  }

  /* ---------- 8. VIN License Lookup, Redemption & Exclusive Package Download ---------- */
  const API_BASE = (() => {
    const isLocal = locHost === "localhost" || locHost === "127.0.0.1";
    const override = isLocal ? (urlParams.get("api") || "").trim() : "";
    return (override || "https://api.redlineflash.com").replace(/\/+$/, "");
  })();

  const vinForm = document.getElementById("vinCheckForm");
  const vinInput = document.getElementById("vinInput");
  const vinBtn = document.getElementById("vinCheckBtn");
  const vinStatus = document.getElementById("vinCheckStatus");
  const vinResult = document.getElementById("vinCheckResult");
  const goActivateLink = document.getElementById("goActivateLink");

  function syncCheckPlaceholders() {
    if (!vinInput) return;
    const isEn = html.lang === "en";
    vinInput.placeholder = vinInput.getAttribute(isEn ? "data-ph-en" : "data-ph-zh") || "";
  }
  syncCheckPlaceholders();
  if (langBtn) {
    langBtn.addEventListener("click", () => setTimeout(syncCheckPlaceholders, 0));
  }

  function normVIN(raw) {
    const cleaned = (raw || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
    if (cleaned.length === 17) return cleaned.slice(10);
    if (cleaned.length === 7) return cleaned;
    return "";
  }

  function setStatus(el, kind, text) {
    if (!el) return;
    if (!text) {
      el.className = "check-status hidden";
      el.textContent = "";
      return;
    }
    el.className = "check-status " + (kind === "ok" ? "is-ok" : kind === "err" ? "is-err" : "is-info");
    el.textContent = text;
  }

  function pkgDisplayName(pkg, tier, isEn) {
    const p = pkg === "carplay" ? (isEn ? "Redline Wireless CarPlay" : "Redline 无线 CarPlay 融合套装") : (isEn ? "Redline Motorsport Suite" : "Redline 原厂赛车仪表套装");
    const t = (tier || "").toUpperCase();
    return `${p} · ${t}`;
  }

  function platDisplayName(plat, isEn) {
    if (plat === "nbtevo") return isEn ? "BMW F/G-Series NBT EVO" : "BMW F/G 系 NBT EVO";
    if (plat === "nbt") return isEn ? "BMW F-Series NBT" : "BMW F 系 NBT";
    return isEn ? "BMW E-Series CIC" : "BMW E 系 CIC";
  }

  async function triggerExclusiveDownload(vin7, pkgCode, platform, btn) {
    const isEn = html.lang === "en";
    const orig = btn.textContent;
    btn.disabled = true;
    btn.textContent = isEn ? "Preparing package…" : "正在生成本车专属包…";
    try {
      const resp = await fetch(`${API_BASE}/v1/vehicles/${encodeURIComponent(vin7)}/artifacts/prepare`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Redline-Client": "web-portal/1.0.0",
        },
        body: JSON.stringify({
          package_code: pkgCode,
          target_platform: platform,
          target_version: "latest",
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        throw new Error(data.message || data.error || "prepare_failed");
      }
      if (!data.eligible) {
        setStatus(vinStatus, "info", isEn ? (data.message_en || "Please use ENET remote support for this vehicle.") : (data.message_zh || "当前车辆需使用 ENET 远程协助完成开通或升级。"));
        return;
      }
      const f = (data.files || [])[0];
      if (!f || !f.download_url) {
        throw new Error("missing_download_url");
      }
      track("vin_artifact_downloaded", { pkg: pkgCode, version: data.version || "" });
      setStatus(
        vinStatus,
        "ok",
        isEn
          ? `Exclusive ${data.version} package for ${vin7} is ready. Starting download…`
          : `已为车架号 ${vin7} 签发专属 ${data.version} 升级文件，正在开始下载…`
      );
      window.location.href = f.download_url;
    } catch (err) {
      setStatus(
        vinStatus,
        "err",
        isEn
          ? `Could not prepare download (${err.message}). Please retry or contact support.`
          : `生成专属升级包失败（${err.message}），请稍后重试或联系客服。`
      );
    } finally {
      btn.disabled = false;
      btn.textContent = orig;
    }
  }

  function renderEntitlementResult(data) {
    if (!vinResult) return;
    const isEn = html.lang === "en";
    vinResult.innerHTML = "";
    if (!data.found || !Array.isArray(data.entitlements) || data.entitlements.length === 0) {
      vinResult.classList.add("hidden");
      setStatus(
        vinStatus,
        "info",
        isEn
          ? `No active Redline license found for VIN ${data.vehicle?.vin7 || ""}. If you have an activation code, click "Open Activation Portal" below to bind your VIN.`
          : `暂未查到车架号 ${data.vehicle?.vin7 || ""} 的已绑定权益。如已购买激活码，请点击下方「前往激活 / 车主登录」完成邮箱验证与车架号绑定。`
      );
      if (goActivateLink && data.vehicle?.vin7) {
        goActivateLink.href = `activate.html?vin=${encodeURIComponent(data.vehicle.vin7)}`;
      }
      return;
    }

    const veh = data.vehicle || {};
    setStatus(
      vinStatus,
      "ok",
      isEn
        ? `Verified active license(s) for VIN ${veh.vin7} (${platDisplayName(veh.target_platform, true)}).`
        : `查询成功：车架号 ${veh.vin7}（${platDisplayName(veh.target_platform, false)}）已拥有正版授权。`
    );

    data.entitlements.forEach((ent) => {
      const card = document.createElement("div");
      card.className = "ent-card";

      const top = document.createElement("div");
      top.className = "ent-top";
      const h3 = document.createElement("h3");
      h3.className = "ent-title";
      h3.textContent = pkgDisplayName(ent.package_code, ent.tier_code, isEn);

      const badges = document.createElement("div");
      badges.className = "ent-badges";
      const b1 = document.createElement("span");
      b1.className = "ent-pill is-green";
      b1.textContent = isEn ? "LIFETIME ACTIVE" : "永久有效";
      badges.appendChild(b1);

      if (ent.is_founder) {
        const b2 = document.createElement("span");
        b2.className = "ent-pill is-amber";
        b2.textContent = isEn ? "FREE UPDATES" : "终身免费升级";
        badges.appendChild(b2);
      }
      top.appendChild(h3);
      top.appendChild(badges);
      card.appendChild(top);

      const meta = document.createElement("div");
      meta.className = "ent-meta";
      const parts = [
        `VIN: ${veh.vin7}`,
        `${isEn ? "ID" : "编号"}: ${ent.public_code}`,
      ];
      if (veh.installed_version) {
        parts.push(`${isEn ? "Installed" : "已装版本"}: v${veh.installed_version.replace(/^v/i, "")}`);
      }
      if (ent.latest_release && ent.latest_release.version) {
        parts.push(`${isEn ? "Latest" : "最新版本"}: ${ent.latest_release.version}`);
      }
      meta.textContent = parts.join("  ·  ");
      card.appendChild(meta);

      const notes = ent.latest_release ? (isEn ? ent.latest_release.notes_en : ent.latest_release.notes_zh) : "";
      if (notes) {
        const p = document.createElement("p");
        p.className = "ent-notes";
        p.textContent = notes;
        card.appendChild(p);
      }

      const actions = document.createElement("div");
      actions.className = "ent-actions";

      if (ent.delivery && ent.delivery.usb_eligible && ent.latest_release) {
        const dlBtn = document.createElement("button");
        dlBtn.type = "button";
        dlBtn.className = "btn btn-signal";
        dlBtn.textContent = isEn
          ? `Download Exclusive ${ent.latest_release.version} Package`
          : `下载本车专属 ${ent.latest_release.version} 升级包`;
        dlBtn.addEventListener("click", () => {
          triggerExclusiveDownload(veh.vin7, ent.package_code, veh.target_platform || "cic", dlBtn);
        });
        actions.appendChild(dlBtn);
      } else {
        const remLink = document.createElement("a");
        remLink.href = "#remote";
        remLink.className = "btn btn-ink";
        remLink.textContent = isEn ? "Use ENET Remote Setup" : "使用 ENET 远程协助开通/升级";
        actions.appendChild(remLink);
      }

      const toolBtn = document.createElement("button");
      toolBtn.type = "button";
      toolBtn.className = "btn btn-outline-ink";
      toolBtn.textContent = isEn ? "Download Windows Toolkit" : "下载 Windows U 盘 / 远程工具";
      toolBtn.addEventListener("click", async () => {
        const orig = toolBtn.textContent;
        toolBtn.disabled = true;
        toolBtn.textContent = isEn ? "Authorizing download…" : "正在校验授权并生成下载链接…";
        try {
          const resp = await fetch(`${API_BASE}/v1/client/download/prepare`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-Redline-Client": "web-portal/1.0.0" },
            body: JSON.stringify({ platform: "windows-x86", vin: veh.vin7 }),
          });
          const d = await resp.json().catch(() => ({}));
          if (!resp.ok || !d.ok || !d.download_url) throw new Error(d.message || d.error || "unauthorized");
          track("toolkit_download_authorized", { platform: "windows-x86" });
          setStatus(vinStatus, "ok", isEn ? "Authorized! Starting Windows Toolkit download…" : "授权校验通过，正在下载 Windows 工具包…");
          window.location.href = d.download_url;
        } catch (err) {
          setStatus(vinStatus, "err", isEn ? `Download failed (${err.message}).` : `工具包授权下载失败（${err.message}），请稍后重试。`);
        } finally {
          toolBtn.disabled = false;
          toolBtn.textContent = orig;
        }
      });
      actions.appendChild(toolBtn);

      card.appendChild(actions);
      vinResult.appendChild(card);
    });

    vinResult.classList.remove("hidden");
  }

  async function queryVIN(raw) {
    const isEn = html.lang === "en";
    const v7 = normVIN(raw);
    if (!v7) {
      setStatus(
        vinStatus,
        "err",
        isEn
          ? "Please enter a valid 7-character or full 17-character BMW VIN."
          : "请输入正确的 7 位或完整 17 位宝马车架号（行驶证或前挡风玻璃左下角）。"
      );
      if (vinResult) vinResult.classList.add("hidden");
      return;
    }
    if (vinBtn) vinBtn.disabled = true;
    setStatus(vinStatus, "info", isEn ? `Looking up VIN ${v7}…` : `正在查询车架号 ${v7} 的权益信息…`);
    try {
      const resp = await fetch(`${API_BASE}/v1/vehicles/${encodeURIComponent(v7)}/entitlements`, {
        method: "GET",
        headers: { "X-Redline-Client": "web-portal/1.0.0" },
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        throw new Error(data.message || data.error || `HTTP ${resp.status}`);
      }
      track("vin_entitlement_checked", { found: Boolean(data.found) });
      renderEntitlementResult(data);
    } catch (err) {
      if (vinResult) vinResult.classList.add("hidden");
      setStatus(
        vinStatus,
        "err",
        isEn
          ? `Query failed (${err.message}). Please try again later.`
          : `查询失败（${err.message}），请检查网络或稍后再试。`
      );
    } finally {
      if (vinBtn) vinBtn.disabled = false;
    }
  }

  if (vinForm && vinInput) {
    vinForm.addEventListener("submit", (e) => {
      e.preventDefault();
      queryVIN(vinInput.value);
    });
    const initVin = urlParams.get("vin");
    if (initVin && normVIN(initVin)) {
      vinInput.value = initVin.trim().toUpperCase();
      queryVIN(initVin);
    }
  }
})();

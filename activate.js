(function () {
  const html = document.documentElement;
  const langBtn = document.getElementById("langBtn");
  const locHost = window.location.hostname || "";
  const urlParams = new URLSearchParams(window.location.search || "");
  const SESSION_KEY = "rl_session_token_v1";

  const API_BASE = (() => {
    const isLocal = locHost === "localhost" || locHost === "127.0.0.1";
    const override = isLocal ? (urlParams.get("api") || "").trim() : "";
    return (override || "https://api.redlineflash.com").replace(/\/+$/, "");
  })();

  function isEn() {
    return html.lang === "en";
  }

  function setLang(lang) {
    const en = lang === "en";
    html.lang = en ? "en" : "zh-CN";
    document.querySelectorAll("[data-zh][data-en]").forEach((el) => {
      const v = en ? el.getAttribute("data-en") : el.getAttribute("data-zh");
      if (el.hasAttribute("data-html")) el.innerHTML = v;
      else el.textContent = v;
    });
    if (langBtn) langBtn.textContent = en ? "中文" : "EN";
    try { localStorage.setItem("rl_lang", en ? "en" : "zh"); } catch (_) {}
  }

  if (langBtn) {
    langBtn.addEventListener("click", () => setLang(isEn() ? "zh" : "en"));
  }
  try {
    const saved = localStorage.getItem("rl_lang");
    if (saved === "en") setLang("en");
  } catch (_) {}

  function setStatus(el, kind, msg) {
    if (!el) return;
    if (!msg) {
      el.className = "check-status hidden";
      el.textContent = "";
      return;
    }
    el.className = "check-status " + (kind === "ok" ? "is-ok" : kind === "err" ? "is-err" : "is-info");
    el.textContent = msg;
  }

  function errText(code, fallback) {
    if (isEn()) return fallback || code;
    const map = {
      activation_code_required: "暂不开放无码直接注册，请先输入您购买的正版激活码。",
      invalid_activation_code: "激活码格式不正确，请核对后重试。",
      code_not_found: "未找到该激活码，请检查是否输入有误。",
      code_already_redeemed: "该激活码已被使用，如您是已激活车主请切换至「已激活老车主登录」。",
      code_expired: "该激活码已过期，请联系客服处理。",
      code_unavailable: "该激活码当前不可用，请联系客服。",
      invalid_or_used_activation_code: "激活码无效或已被使用，无法发送验证码。",
      otp_cooldown: "发送过于频繁，请 60 秒后再试。",
      email_otp_daily_limit: "该邮箱今日验证码发送次数已达上限，请明天再试。",
      code_otp_daily_limit: "该激活码今日发送验证码次数已达上限，请明天再试。",
      invalid_otp_code: "6 位验证码不正确，请重新核对邮件。",
      otp_expired: "验证码已过期，请重新发送。",
      otp_max_attempts: "验证码输错次数过多，请重新发送新验证码。",
      invalid_vin: "请输入正确的 7 位或完整 17 位宝马车架号。",
      vehicle_already_has_same_or_higher_tier: "该车架号已拥有同档或更高档位权益，本次未消耗激活码。",
      vehicle_owned_by_another_account: "该车架号已绑定在另一个车主邮箱下，如需过户请联系客服。",
      rate_limited: "请求过于频繁，请稍等 1 分钟再试。",
      email_send_failed: "邮件发送暂遇异常，请稍后重试或联系客服。",
    };
    return map[code] || fallback || code;
  }

  function startCooldown(btn, seconds) {
    if (!btn) return;
    const orig = btn.getAttribute(isEn() ? "data-en" : "data-zh") || btn.textContent;
    let left = seconds;
    btn.disabled = true;
    const tick = () => {
      if (left <= 0) {
        btn.disabled = false;
        btn.textContent = orig;
        return;
      }
      btn.textContent = isEn() ? `Wait ${left}s` : `${left}s 后重发`;
      left -= 1;
      setTimeout(tick, 1000);
    };
    tick();
  }

  function getToken() {
    try { return localStorage.getItem(SESSION_KEY) || ""; } catch (_) { return ""; }
  }
  function saveToken(tok) {
    try {
      if (tok) localStorage.setItem(SESSION_KEY, tok);
      else localStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  }

  // Elements
  const guestView = document.getElementById("guestView");
  const garageView = document.getElementById("garageView");
  const tabActivate = document.getElementById("tabActivate");
  const tabLogin = document.getElementById("tabLogin");
  const paneActivate = document.getElementById("paneActivate");
  const paneLogin = document.getElementById("paneLogin");

  const preflightForm = document.getElementById("preflightForm");
  const actCodeInput = document.getElementById("actCodeInput");
  const preflightBtn = document.getElementById("preflightBtn");
  const codeBadge = document.getElementById("codeBadge");
  const preflightStatus = document.getElementById("preflightStatus");
  const step1Num = document.getElementById("step1Num");
  const stepVerifyBox = document.getElementById("stepVerifyBox");

  const actEmailInput = document.getElementById("actEmailInput");
  const actSendOtpBtn = document.getElementById("actSendOtpBtn");
  const completeActivateForm = document.getElementById("completeActivateForm");
  const actOtpInput = document.getElementById("actOtpInput");
  const actPlatformInput = document.getElementById("actPlatformInput");
  const actVinInput = document.getElementById("actVinInput");
  const completeActivateBtn = document.getElementById("completeActivateBtn");
  const activateStatus = document.getElementById("activateStatus");

  const loginEmailInput = document.getElementById("loginEmailInput");
  const loginSendOtpBtn = document.getElementById("loginSendOtpBtn");
  const loginVerifyForm = document.getElementById("loginVerifyForm");
  const loginOtpInput = document.getElementById("loginOtpInput");
  const loginVerifyBtn = document.getElementById("loginVerifyBtn");
  const loginStatus = document.getElementById("loginStatus");

  const meEmail = document.getElementById("meEmail");
  const logoutBtn = document.getElementById("logoutBtn");
  const garageStatus = document.getElementById("garageStatus");
  const garageList = document.getElementById("garageList");
  const moreRedeemToggle = document.getElementById("moreRedeemToggle");
  const moreRedeemForm = document.getElementById("moreRedeemForm");
  const moreCodeInput = document.getElementById("moreCodeInput");
  const moreVinInput = document.getElementById("moreVinInput");
  const morePlatInput = document.getElementById("morePlatInput");
  const moreRedeemBtn = document.getElementById("moreRedeemBtn");
  const moreRedeemStatus = document.getElementById("moreRedeemStatus");

  let verifiedCode = "";

  // Tabs
  function switchTab(mode) {
    const isAct = mode === "activate";
    tabActivate.classList.toggle("active", isAct);
    tabLogin.classList.toggle("active", !isAct);
    paneActivate.classList.toggle("hidden", !isAct);
    paneLogin.classList.toggle("hidden", isAct);
  }
  tabActivate.addEventListener("click", () => switchTab("activate"));
  tabLogin.addEventListener("click", () => switchTab("login"));

  // Step 1: Preflight activation code
  async function runPreflight(rawCode) {
    const code = (rawCode || "").trim();
    if (!code) return;
    preflightBtn.disabled = true;
    setStatus(preflightStatus, "info", isEn() ? "Checking activation code…" : "正在校验激活码…");
    codeBadge.classList.add("hidden");
    try {
      const resp = await fetch(`${API_BASE}/v1/auth/code/preflight`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Redline-Client": "web-portal/1.0.0" },
        body: JSON.stringify({ code }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        verifiedCode = "";
        stepVerifyBox.classList.add("is-locked");
        step1Num.classList.remove("is-done");
        throw new Error(errText(data.error, data.message));
      }
      verifiedCode = code;
      setStatus(preflightStatus, "", "");
      const pkgLabel = data.package_code === "carplay" ? "Redline CarPlay" : "Redline";
      const tierLabel = (data.tier_code || "").toUpperCase();
      codeBadge.textContent = isEn()
        ? `Valid code: ${pkgLabel} ${tierLabel} (Lifetime${data.is_founder ? " · Free Updates" : ""}) — proceed to Step 2.`
        : `激活码有效：${pkgLabel} ${tierLabel}（永久买断${data.is_founder ? " · 终身免费升级" : ""}）— 请继续第 2 步验证邮箱并绑车。`;
      codeBadge.classList.remove("hidden");
      step1Num.classList.add("is-done");
      stepVerifyBox.classList.remove("is-locked");
    } catch (err) {
      setStatus(preflightStatus, "err", err.message);
    } finally {
      preflightBtn.disabled = false;
    }
  }

  preflightForm.addEventListener("submit", (e) => {
    e.preventDefault();
    runPreflight(actCodeInput.value);
  });

  // Step 2a: Send OTP (gated by verified activation code)
  actSendOtpBtn.addEventListener("click", async () => {
    const email = (actEmailInput.value || "").trim();
    if (!verifiedCode) {
      setStatus(activateStatus, "err", isEn() ? "Please verify your activation code first." : "请先完成第 1 步激活码校验。");
      return;
    }
    if (!email) {
      setStatus(activateStatus, "err", isEn() ? "Please enter your email address." : "请先输入您的邮箱地址。");
      return;
    }
    actSendOtpBtn.disabled = true;
    setStatus(activateStatus, "info", isEn() ? "Sending 6-digit verification code…" : "正在发送 6 位邮箱验证码…");
    try {
      const resp = await fetch(`${API_BASE}/v1/auth/otp/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Redline-Client": "web-portal/1.0.0" },
        body: JSON.stringify({
          email,
          activation_code: verifiedCode,
          locale: isEn() ? "en-US" : "zh-CN",
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        actSendOtpBtn.disabled = false;
        throw new Error(errText(data.error, data.message));
      }
      setStatus(activateStatus, "ok", isEn() ? "Verification code sent! Check your inbox." : "验证码已发送至您的邮箱，请查收并填写 6 位数字。");
      startCooldown(actSendOtpBtn, data.cooldown_seconds || 60);
    } catch (err) {
      setStatus(activateStatus, "err", err.message);
    }
  });

  // Step 2b: Verify OTP + Redeem Activation Code to VIN in one smooth submit
  completeActivateForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = (actEmailInput.value || "").trim();
    const otp = (actOtpInput.value || "").trim();
    const vin = (actVinInput.value || "").trim();
    const plat = actPlatformInput.value || "cic";
    if (!verifiedCode || !email || otp.length !== 6 || !vin) {
      setStatus(activateStatus, "err", isEn() ? "Please complete all fields." : "请完整填写邮箱、6 位验证码与车架号。");
      return;
    }
    completeActivateBtn.disabled = true;
    setStatus(activateStatus, "info", isEn() ? "Verifying email and activating your VIN…" : "正在验证邮箱并绑定车架号…");
    try {
      // 1. Verify OTP -> get session token
      const vResp = await fetch(`${API_BASE}/v1/auth/otp/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Redline-Client": "web-portal/1.0.0" },
        body: JSON.stringify({ email, code: otp, locale: isEn() ? "en-US" : "zh-CN" }),
      });
      const vData = await vResp.json().catch(() => ({}));
      if (!vResp.ok || !vData.ok || !vData.access_token) {
        throw new Error(errText(vData.error, vData.message));
      }
      saveToken(vData.access_token);

      // 2. Redeem code & bind VIN to this authenticated owner
      const rResp = await fetch(`${API_BASE}/v1/redeem`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${vData.access_token}`,
          "X-Redline-Client": "web-portal/1.0.0",
        },
        body: JSON.stringify({ code: verifiedCode, vin, target_platform: plat }),
      });
      const rData = await rResp.json().catch(() => ({}));
      if (!rResp.ok || !rData.ok) {
        throw new Error(errText(rData.error, rData.message));
      }

      await loadGarage(isEn()
        ? `Activated! VIN ${rData.vin7} is now bound to ${email}.`
        : `激活成功！车架号 ${rData.vin7} 已绑定到您的账号 ${email}。`);
    } catch (err) {
      setStatus(activateStatus, "err", err.message);
    } finally {
      completeActivateBtn.disabled = false;
    }
  });

  // Tab 2: Existing owner login
  loginSendOtpBtn.addEventListener("click", async () => {
    const email = (loginEmailInput.value || "").trim();
    if (!email) {
      setStatus(loginStatus, "err", isEn() ? "Please enter your email." : "请先输入已激活绑定的邮箱。");
      return;
    }
    loginSendOtpBtn.disabled = true;
    setStatus(loginStatus, "info", isEn() ? "Sending login code…" : "正在发送登录验证码…");
    try {
      const resp = await fetch(`${API_BASE}/v1/auth/otp/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Redline-Client": "web-portal/1.0.0" },
        body: JSON.stringify({ email, locale: isEn() ? "en-US" : "zh-CN" }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        loginSendOtpBtn.disabled = false;
        throw new Error(errText(data.error, data.message));
      }
      setStatus(loginStatus, "ok", isEn() ? "Login code sent! Check your inbox." : "登录验证码已发送，请查收邮件。");
      startCooldown(loginSendOtpBtn, data.cooldown_seconds || 60);
    } catch (err) {
      setStatus(loginStatus, "err", err.message);
    }
  });

  loginVerifyForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = (loginEmailInput.value || "").trim();
    const code = (loginOtpInput.value || "").trim();
    if (!email || code.length !== 6) return;
    loginVerifyBtn.disabled = true;
    setStatus(loginStatus, "info", isEn() ? "Signing in…" : "正在登录…");
    try {
      const resp = await fetch(`${API_BASE}/v1/auth/otp/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Redline-Client": "web-portal/1.0.0" },
        body: JSON.stringify({ email, code, locale: isEn() ? "en-US" : "zh-CN" }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok || !data.access_token) {
        throw new Error(errText(data.error, data.message));
      }
      saveToken(data.access_token);
      await loadGarage();
    } catch (err) {
      setStatus(loginStatus, "err", err.message);
    } finally {
      loginVerifyBtn.disabled = false;
    }
  });

  // Download exclusive package
  async function downloadExclusive(vin7, pkgCode, platform, btn) {
    const orig = btn.textContent;
    btn.disabled = true;
    btn.textContent = isEn() ? "Preparing package…" : "正在生成专属升级包…";
    try {
      const resp = await fetch(`${API_BASE}/v1/vehicles/${encodeURIComponent(vin7)}/artifacts/prepare`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Redline-Client": "web-portal/1.0.0" },
        body: JSON.stringify({ package_code: pkgCode, target_platform: platform, target_version: "latest" }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) throw new Error(errText(data.error, data.message));
      if (!data.eligible) {
        setStatus(garageStatus, "info", isEn() ? data.message_en : data.message_zh);
        return;
      }
      const f = (data.files || [])[0];
      if (!f || !f.download_url) throw new Error("missing_download_url");
      setStatus(garageStatus, "ok", isEn()
        ? `Ready! Downloading exclusive ${data.version} package for ${vin7}…`
        : `已签发车架号 ${vin7} 专属 ${data.version} 升级包，正在开始下载…`);
      window.location.href = f.download_url;
    } catch (err) {
      setStatus(garageStatus, "err", err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = orig;
    }
  }

  // Authenticated Garage view
  async function loadGarage(bannerMsg) {
    const tok = getToken();
    if (!tok) {
      guestView.classList.remove("hidden");
      garageView.classList.add("hidden");
      return;
    }
    try {
      const resp = await fetch(`${API_BASE}/v1/me`, {
        headers: { "Authorization": `Bearer ${tok}`, "X-Redline-Client": "web-portal/1.0.0" },
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        saveToken("");
        guestView.classList.remove("hidden");
        garageView.classList.add("hidden");
        return;
      }
      guestView.classList.add("hidden");
      garageView.classList.remove("hidden");
      meEmail.textContent = data.user?.email || "";
      if (bannerMsg) setStatus(garageStatus, "ok", bannerMsg);
      else setStatus(garageStatus, "", "");

      garageList.innerHTML = "";
      const vehicles = data.vehicles || [];
      if (vehicles.length === 0) {
        setStatus(garageStatus, "info", isEn()
          ? "No vehicles bound yet. Redeem an activation code below to bind your BMW."
          : "当前账号下尚未绑定车辆，请在下方输入激活码与车架号完成绑定。");
        moreRedeemForm.classList.remove("hidden");
        return;
      }

      vehicles.forEach((veh) => {
        (veh.entitlements || []).forEach((ent) => {
          const card = document.createElement("div");
          card.className = "ent-card";

          const top = document.createElement("div");
          top.className = "ent-top";
          const h3 = document.createElement("h3");
          h3.className = "ent-title";
          const pkgTitle = ent.package_code === "carplay"
            ? (isEn() ? "Redline Wireless CarPlay" : "Redline 无线 CarPlay")
            : (isEn() ? "Redline Motorsport Suite" : "Redline 赛车仪表套装");
          h3.textContent = `${pkgTitle} · ${(ent.tier_code || "").toUpperCase()}`;

          const badges = document.createElement("div");
          badges.className = "ent-badges";
          const b1 = document.createElement("span");
          b1.className = "ent-pill is-green";
          b1.textContent = isEn() ? "LIFETIME" : "永久有效";
          badges.appendChild(b1);
          if (ent.is_founder) {
            const b2 = document.createElement("span");
            b2.className = "ent-pill is-amber";
            b2.textContent = isEn() ? "FREE UPDATES" : "终身免费升级";
            badges.appendChild(b2);
          }
          top.appendChild(h3);
          top.appendChild(badges);
          card.appendChild(top);

          const meta = document.createElement("div");
          meta.className = "ent-meta";
          const parts = [`VIN: ${veh.vin7}`, `${isEn() ? "ID" : "编号"}: ${ent.public_code}`];
          if (veh.installed_version) parts.push(`${isEn() ? "Installed" : "已装"}: v${veh.installed_version.replace(/^v/i, "")}`);
          if (ent.latest_release?.version) parts.push(`${isEn() ? "Latest" : "最新"}: ${ent.latest_release.version}`);
          meta.textContent = parts.join("  ·  ");
          card.appendChild(meta);

          const notes = ent.latest_release ? (isEn() ? ent.latest_release.notes_en : ent.latest_release.notes_zh) : "";
          if (notes) {
            const p = document.createElement("p");
            p.className = "ent-notes";
            p.textContent = notes;
            card.appendChild(p);
          }

          const actions = document.createElement("div");
          actions.className = "ent-actions";
          if (ent.delivery?.usb_eligible && ent.latest_release) {
            const dlBtn = document.createElement("button");
            dlBtn.type = "button";
            dlBtn.className = "btn btn-signal";
            dlBtn.textContent = isEn()
              ? `Download Exclusive ${ent.latest_release.version} Package`
              : `下载本车专属 ${ent.latest_release.version} 升级包`;
            dlBtn.addEventListener("click", () => downloadExclusive(veh.vin7, ent.package_code, veh.target_platform || "cic", dlBtn));
            actions.appendChild(dlBtn);
          } else {
            const rem = document.createElement("a");
            rem.href = "/#remote";
            rem.className = "btn btn-ink";
            rem.textContent = isEn() ? "Use ENET Remote Support" : "使用 ENET 远程协助";
            actions.appendChild(rem);
          }
          const toolBtn = document.createElement("button");
          toolBtn.type = "button";
          toolBtn.className = "btn btn-outline-ink";
          toolBtn.textContent = isEn() ? "Download Windows Toolkit" : "下载 Windows U 盘 / 远程工具";
          toolBtn.addEventListener("click", async () => {
            const orig = toolBtn.textContent;
            toolBtn.disabled = true;
            toolBtn.textContent = isEn() ? "Authorizing download…" : "正在校验授权并生成下载链接…";
            try {
              const resp = await fetch(`${API_BASE}/v1/client/download/prepare`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${getToken()}`,
                  "X-Redline-Client": "web-portal/1.0.0",
                },
                body: JSON.stringify({ platform: "windows-x86", vin: veh.vin7 }),
              });
              const d = await resp.json().catch(() => ({}));
              if (!resp.ok || !d.ok || !d.download_url) throw new Error(errText(d.error, d.message));
              setStatus(garageStatus, "ok", isEn() ? "Authorized! Starting Windows Toolkit download…" : "授权校验通过，正在下载 Windows 工具包…");
              window.location.href = d.download_url;
            } catch (err) {
              setStatus(garageStatus, "err", err.message);
            } finally {
              toolBtn.disabled = false;
              toolBtn.textContent = orig;
            }
          });
          actions.appendChild(toolBtn);
          card.appendChild(actions);

          garageList.appendChild(card);
        });
      });
    } catch (_) {
      guestView.classList.remove("hidden");
      garageView.classList.add("hidden");
    }
  }

  logoutBtn.addEventListener("click", () => {
    saveToken("");
    guestView.classList.remove("hidden");
    garageView.classList.add("hidden");
  });

  moreRedeemToggle.addEventListener("click", () => {
    const hidden = moreRedeemForm.classList.toggle("hidden");
    moreRedeemToggle.setAttribute("aria-expanded", String(!hidden));
  });

  moreRedeemForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const tok = getToken();
    const code = (moreCodeInput.value || "").trim();
    const vin = (moreVinInput.value || "").trim();
    const plat = morePlatInput.value || "cic";
    if (!tok || !code || !vin) return;
    moreRedeemBtn.disabled = true;
    setStatus(moreRedeemStatus, "info", isEn() ? "Redeeming…" : "正在绑定激活码…");
    try {
      const resp = await fetch(`${API_BASE}/v1/redeem`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tok}`,
          "X-Redline-Client": "web-portal/1.0.0",
        },
        body: JSON.stringify({ code, vin, target_platform: plat }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) throw new Error(errText(data.error, data.message));
      moreCodeInput.value = "";
      moreVinInput.value = "";
      setStatus(moreRedeemStatus, "", "");
      await loadGarage(isEn() ? `Bound VIN ${data.vin7} successfully!` : `绑定成功！车架号 ${data.vin7} 已加入您的爱车列表。`);
    } catch (err) {
      setStatus(moreRedeemStatus, "err", err.message);
    } finally {
      moreRedeemBtn.disabled = false;
    }
  });

  // Boot: handle ?code= / ?vin= prefill or existing session
  const qCode = (urlParams.get("code") || "").trim();
  const qVin = (urlParams.get("vin") || "").trim();
  if (qVin) actVinInput.value = qVin.toUpperCase();
  if (getToken()) {
    loadGarage();
  } else if (qCode) {
    actCodeInput.value = qCode.toUpperCase();
    runPreflight(qCode);
  }
})();

// ResumeHub - shared helpers for user-dashboard.html and templates.html
const HUB_URL = window.RH_CONFIG.SUPABASE_URL;
const HUB_KEY = window.RH_CONFIG.SUPABASE_ANON_KEY;

const hub = supabase.createClient(HUB_URL, HUB_KEY);

const TEXT = {
  en: {
    hello: "Hello", logout: "Log out", login: "Log in", back: "Dashboard",
    newr: "Create new resume", newr_d: "Pick a template and fill in your details.",
    tpl: "Browse templates", tpl_d: "See all resume designs.",
    mine: "Your resumes", empty: "No resumes yet. Create your first one.",
    soon: "Resume builder is coming in the next update.",
    t_title: "Resume templates", t_sub: "Pick a design. You can change it later.",
    use: "Use this template"
  },
  hi: {
    hello: "नमस्ते", logout: "लॉग आउट", login: "लॉग इन", back: "डैशबोर्ड",
    newr: "नया रिज़्यूमे बनाएं", newr_d: "एक टेम्पलेट चुनें और अपनी जानकारी भरें।",
    tpl: "टेम्पलेट देखें", tpl_d: "सभी रिज़्यूमे डिज़ाइन देखें।",
    mine: "आपके रिज़्यूमे", empty: "अभी कोई रिज़्यूमे नहीं है। अपना पहला रिज़्यूमे बनाएं।",
    soon: "रिज़्यूमे बिल्डर अगले अपडेट में आ रहा है।",
    t_title: "रिज़्यूमे टेम्पलेट", t_sub: "एक डिज़ाइन चुनें। बाद में बदल सकते हैं।",
    use: "यह टेम्पलेट चुनें"
  }
};

let lang = "en";
try { lang = localStorage.getItem("lang") || "en"; } catch (e) {}
const T = (k) => TEXT[lang][k];

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = T(el.dataset.t); });
  const b = document.getElementById("langBtn");
  if (b) b.textContent = lang === "en" ? "हिन्दी" : "English";
}

function toggleLang() {
  lang = lang === "en" ? "hi" : "en";
  try { localStorage.setItem("lang", lang); } catch (e) {}
  applyLang();
}

async function getUser() {
  const { data } = await hub.auth.getSession();
  return data.session ? data.session.user : null;
}

async function requireLogin() {
  const u = await getUser();
  if (!u) { location.href = "login.html"; return null; }
  return u;
}

async function logout() {
  await hub.auth.signOut();
  location.href = "index.html";
}

function showToast(msg) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
  t.textContent = msg;
  t.className = "show";
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => { t.className = ""; }, 2600);
}

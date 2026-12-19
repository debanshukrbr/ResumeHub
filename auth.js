/* Login/Signup/Forgot pages ka shared code: Supabase connection, EN/Hindi text, messages */
(function () {
  var T = {
    en: {
      email:'Email', password:'Password', name:'Full name', confirm:'Confirm password', newpw:'New password', home:'Home',
      login_t:'Welcome back', login_s:'Log in to your ResumeHub account', login_b:'Login', google:'Continue with Google',
      forgot:'Forgot password?', new_here:'New here?', signup_l:'Create an account',
      signup_t:'Create your account', signup_s:'Free to use. No card needed.', signup_b:'Sign up', have:'Already have an account?', login_l:'Login',
      f_t:'Reset your password', f_s:'Enter your email and we will send you a reset link.', f_b:'Send reset link', back:'Back to login',
      n_t:'Set a new password', n_s:'Choose a new password for your account.', n_b:'Save new password',
      e_fill:'Please fill in all fields.', e_pw:'Password must be at least 8 characters.', e_match:'Passwords do not match.',
      e_creds:'Wrong email or password.', e_unv:'Please verify your email first. Check your inbox.',
      e_exists:'This email is already registered. Please log in.', e_blocked:'Your account is blocked. Contact the website owner.',
      e_cfg:'Supabase is not connected yet. Open config.js and add your project URL and anon key.', e_gen:'Something went wrong. Please try again.',
      o_mail:'Account created. Open the verification link we emailed you, then log in.', o_reset:'Reset link sent. Check your email.',
      o_saved:'Password updated. You can log in now.', wait:'Please wait…'
    },
    hi: {
      email:'ईमेल', password:'पासवर्ड', name:'पूरा नाम', confirm:'पासवर्ड दोबारा लिखें', newpw:'नया पासवर्ड', home:'होम',
      login_t:'वापसी पर स्वागत है', login_s:'अपने ResumeHub अकाउंट में लॉगिन करें', login_b:'लॉगिन', google:'Google से जारी रखें',
      forgot:'पासवर्ड भूल गए?', new_here:'नए हैं?', signup_l:'अकाउंट बनाएँ',
      signup_t:'अपना अकाउंट बनाएँ', signup_s:'इस्तेमाल मुफ़्त है। कार्ड की ज़रूरत नहीं।', signup_b:'साइन अप', have:'पहले से अकाउंट है?', login_l:'लॉगिन',
      f_t:'पासवर्ड रीसेट करें', f_s:'अपना ईमेल लिखें, हम रीसेट लिंक भेज देंगे।', f_b:'रीसेट लिंक भेजें', back:'लॉगिन पर वापस जाएँ',
      n_t:'नया पासवर्ड सेट करें', n_s:'अपने अकाउंट के लिए नया पासवर्ड चुनें।', n_b:'नया पासवर्ड सेव करें',
      e_fill:'कृपया सभी जानकारी भरें।', e_pw:'पासवर्ड कम से कम 8 अक्षर का होना चाहिए।', e_match:'दोनों पासवर्ड एक जैसे नहीं हैं।',
      e_creds:'ईमेल या पासवर्ड ग़लत है।', e_unv:'पहले अपना ईमेल वेरिफ़ाई करें। इनबॉक्स देखें।',
      e_exists:'यह ईमेल पहले से रजिस्टर्ड है। कृपया लॉगिन करें।', e_blocked:'आपका अकाउंट ब्लॉक है। वेबसाइट के मालिक से संपर्क करें।',
      e_cfg:'Supabase अभी जुड़ा नहीं है। config.js खोलकर अपना प्रोजेक्ट URL और anon key डालें।', e_gen:'कुछ गड़बड़ हो गई। कृपया दोबारा कोशिश करें।',
      o_mail:'अकाउंट बन गया। ईमेल में आया वेरिफ़िकेशन लिंक खोलें, फिर लॉगिन करें।', o_reset:'रीसेट लिंक भेज दिया गया है। अपना ईमेल देखें।',
      o_saved:'पासवर्ड बदल गया। अब लॉगिन करें।', wait:'कृपया रुकें…'
    }
  };
  var lang = 'en';
  try { lang = localStorage.getItem('rh_lang') || 'en'; } catch (e) {}
  var C = window.RH_CONFIG || {};
  var ok = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY && !/YOUR-/.test(C.SUPABASE_URL + C.SUPABASE_ANON_KEY));
  var sb = ok && window.supabase ? window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY) : null;

  function t(k) { return (T[lang] && T[lang][k]) || T.en[k] || k; }
  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (e) { e.textContent = t(e.getAttribute('data-i18n')); });
    var s = document.getElementById('lang'); if (s) s.value = lang;
  }
  function show(msg, type) {
    var m = document.getElementById('msg');
    m.textContent = msg; m.className = 'msg ' + (type || 'err'); m.setAttribute('role', 'alert');
  }
  function busy(btn, on) {
    if (on) { btn.dataset.o = btn.textContent; btn.textContent = t('wait'); } else if (btn.dataset.o) { btn.textContent = btn.dataset.o; }
    btn.disabled = on;
  }
  function url(p) { return new URL(p, location.href).href; }
  function err(e) {
    var m = (e && e.message) || '';
    if (/invalid login/i.test(m)) return t('e_creds');
    if (/not confirmed/i.test(m)) return t('e_unv');
    if (/already registered/i.test(m)) return t('e_exists');
    return t('e_gen') + (m ? ' (' + m + ')' : '');
  }
  var sel = document.getElementById('lang');
  if (sel) sel.addEventListener('change', function () {
    lang = sel.value; try { localStorage.setItem('rh_lang', lang); } catch (e) {} apply();
  });
  apply();
  window.RH = { sb: sb, t: t, show: show, busy: busy, url: url, err: err, ok: ok };
})();

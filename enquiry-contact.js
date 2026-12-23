/* The planner keeps email as the no-script fallback; a visitor can opt for WhatsApp. */
(function () {
  'use strict';
  function init() {
    const form = document.getElementById('planForm');
    if (!form) return;
    const method = document.getElementById('preferredReply');
    const email = document.getElementById('email');
    const phone = document.getElementById('phone');
    const emailMark = document.getElementById('emailRequired');
    const phoneMark = document.getElementById('phoneRequired');
    const lang = document.getElementById('enquiryLanguage');
    function update() {
      const whatsapp = method.value === 'WhatsApp';
      email.required = !whatsapp;
      phone.required = whatsapp;
      emailMark.hidden = whatsapp;
      phoneMark.hidden = !whatsapp;
    }
    function updateLanguage() {
      const current = document.documentElement.lang;
      lang.value = ['en', 'ja', 'de', 'hi', 'es'].includes(current) ? current : 'en';
    }
    method.disabled = false;
    method.addEventListener('change', update);
    window.addEventListener('pageshow', update);
    document.addEventListener('rigan:languagechange', updateLanguage);
    update();
    updateLanguage();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

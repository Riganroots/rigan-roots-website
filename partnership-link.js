/* Existing-site link follows the user's chosen edition. */
(function(){
 const labels={en:'Travel trade partnerships',de:'Partnerschaften für Reiseveranstalter',ja:'旅行会社向けパートナーシップ'};
 function update(){const lang=document.documentElement.lang.split('-')[0];for(const a of document.querySelectorAll('[data-partnership-link]')){a.setAttribute('data-no-translate','true');a.textContent=labels[lang]||labels.en;a.href='/partners/'+(lang==='de'||lang==='ja'?lang+'/':'');}}
 document.addEventListener('DOMContentLoaded',update);document.addEventListener('rigan:languagechange',update);
})();

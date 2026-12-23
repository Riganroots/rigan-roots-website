/* Route visitors to the matching static journal edition. */
(function(){
  const copy={en:'Travel journal',de:'Reisejournal',ja:'ネパール旅行ジャーナル'};
  function update(){
    const lang=document.documentElement.lang.split('-')[0];
    for(const link of document.querySelectorAll('[data-journal-link]')){
      link.setAttribute('data-no-translate','true');
      link.textContent=copy[lang]||copy.en;
      link.href='/journal/'+(lang==='de'||lang==='ja'?lang+'/':'');
    }
  }
  document.addEventListener('DOMContentLoaded',update);
  document.addEventListener('rigan:languagechange',update);
})();

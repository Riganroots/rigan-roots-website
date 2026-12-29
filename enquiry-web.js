import { DIRECT_ENQUIRY_ENABLED, ENQUIRY_ENDPOINT, TURNSTILE_SITE_KEY } from './enquiry-web-config.js?v=1';
const configured=()=>DIRECT_ENQUIRY_ENABLED===true&&/^https:\/\/rigan-enquiry-intake\.[a-z0-9-]+\.workers\.dev\/enquiry$/.test(ENQUIRY_ENDPOINT)&&/^[a-zA-Z0-9_-]{10,100}$/.test(TURNSTILE_SITE_KEY);
const formText=(form,key)=>String(new FormData(form).get(key)||'').trim();
const selected=(form,key)=>{
  const control=form.elements.namedItem(key);
  return control?.tagName==='SELECT'&&control.value?control.selectedOptions[0]?.textContent.trim()||control.value:formText(form,key);
};
const LANGS=['en','de','ja','hi','es'];
function language(form){const raw=document.documentElement.lang||formText(form,'language');return LANGS.includes(raw)?raw:'en';}
const messages={
 en:['Complete the security check and then submit again.','Sending your enquiry securely…','Thank you. Your enquiry was received. Reference: ','Please check your details, shorten lengthy notes and try again.','Delivery could not be confirmed. Please contact Rigan and mention this request ID before sending again: ','Security verification could not load. Please contact Rigan directly.'],
 de:['Schließen Sie die Sicherheitsprüfung ab und senden Sie das Formular erneut.','Ihre Anfrage wird sicher gesendet…','Vielen Dank. Ihre Anfrage ist eingegangen. Referenz: ','Bitte prüfen Sie Ihre Angaben, kürzen Sie längere Texte und versuchen Sie es erneut.','Die Zustellung konnte nicht bestätigt werden. Kontaktieren Sie Rigan vor einer erneuten Anfrage mit dieser ID: ','Die Sicherheitsprüfung konnte nicht geladen werden. Kontaktieren Sie Rigan direkt.'],
 ja:['セキュリティ確認を完了してから、もう一度送信してください。','お問い合わせを安全に送信しています…','お問い合わせを受け付けました。受付番号：','入力内容をご確認いただき、長い文章を短くしてから再度お試しください。','送信結果を確認できませんでした。再送信の前に、次のIDを添えてRiganへご連絡ください：','セキュリティ確認を読み込めませんでした。Riganへ直接ご連絡ください。'],
 hi:['सुरक्षा जाँच पूरी करके फिर भेजें।','आपकी जानकारी सुरक्षित रूप से भेजी जा रही है…','धन्यवाद। आपका अनुरोध मिल गया है। संदर्भ: ','जानकारी जाँचें, लंबे विवरण छोटे करें और फिर प्रयास करें।','डिलीवरी की पुष्टि नहीं हुई। दोबारा भेजने से पहले इस आईडी के साथ Rigan से संपर्क करें: ','सुरक्षा जाँच लोड नहीं हुई। सीधे Rigan से संपर्क करें।'],
 es:['Completa la comprobación de seguridad y vuelve a enviar.','Enviando tu consulta de forma segura…','Gracias. Hemos recibido tu consulta. Referencia: ','Revisa los datos, acorta los textos largos y vuelve a intentarlo.','No se pudo confirmar la entrega. Contacta con Rigan con este ID antes de enviar de nuevo: ','No se pudo cargar la comprobación de seguridad. Contacta con Rigan directamente.']
};
const integer=value=>/^\d+$/.test(value)&&Number(value)<=100?Number(value):0;
function notes(lines,message){return [message,...lines.filter(([,v])=>v).map(([k,v])=>k+': '+v)].filter(Boolean).join('\n');}
export function buildPayload(form,kind,requestId,turnstileToken){
  const value=k=>formText(form,k),choice=k=>selected(form,k);
  const base={kind,requestId,turnstileToken,language:language(form),consent:true};
  if(kind==='partner'){
    if(value('consent')!=='Yes')throw Error('invalid');
    return {...base,company:value('company'),market:value('market'),contactName:value('contact_name'),email:value('email'),website:value('website'),interest:value('interest'),message:value('message')};
  }
  const common={...base,fullName:value('name'),email:value('email'),phone:value('phone'),nationality:value('country')};
  if(kind==='contact')return {...common,preferredContact:'Email',experienceName:choice('trip_type')||'Nepal custom journey',travelDate:value('arrival_date'),travellers:integer(value('number_of_travellers')),specialRequests:notes([['Destination',choice('destination')],['Trip length (days)',value('trip_duration_days')],['Budget per person',choice('budget_per_person')]],value('message'))};
  if(kind==='plan')return {...common,preferredContact:value('preferred_contact')||'Email',experienceName:choice('experience')||'Nepal custom journey',travelDate:'',travellers:integer(value('group_size')),specialRequests:notes([['Travel month',value('travel_date')],['Date flexibility',choice('date_flexibility')],['Group size',choice('group_size')],['Preferred region',choice('preferred_region')],['Trip length',choice('duration')],['Fitness',choice('fitness_level')],['Accommodation',choice('accommodation_preference')],['Travel style',choice('travel_style')],['Budget',choice('budget')],['Interests',choice('main_interests')]],value('message'))};
  throw Error('invalid');
}
function loadTurnstile(){
  return new Promise((resolve,reject)=>{
    if(window.turnstile){resolve(window.turnstile);return;}
    const script=document.createElement('script');
    script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async=true;script.defer=true;
    script.onload=()=>{if(window.turnstile)resolve(window.turnstile);else reject(Error('challenge'));};
    script.onerror=reject;document.head.append(script);
  });
}
function wire(form,kind){
  const button=form.querySelector('button[type="submit"]');
  if(!button)return;
  const challenge=document.createElement('div');challenge.style.marginBlock='12px';challenge.style.maxWidth='100%';challenge.style.overflow='hidden';
  const status=document.createElement('p');status.setAttribute('role','status');status.tabIndex=-1;status.style.marginBlock='12px';
  button.before(challenge);button.after(status);
  let token='',widget=null,api=null,busy=false,finished=false,requestId='';
  const say=(index,suffix='')=>{status.textContent=messages[language(form)][index]+suffix;};
  const resetChallenge=()=>{token='';if(api&&widget!==null)api.reset(widget);};
  form.addEventListener('submit',async event=>{
    event.preventDefault();event.stopImmediatePropagation();
    if(busy||finished)return;
    if(!token){say(0);return;}
    let payload;
    try{requestId ||= crypto.randomUUID();payload=buildPayload(form,kind,requestId,token);if((payload.specialRequests||'').length>3000)throw Error('invalid');}
    catch{say(3);return;}
    busy=true;button.disabled=true;say(1);
    try{
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
      let result;
      try{result=await fetch(ENQUIRY_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});}
      finally{clearTimeout(timer);}
      const data=await result.json();
      if(result.status===201&&data.ok===true&&typeof data.reference==='string'){
        finished=true;say(2,data.reference);status.focus();return;
      }
      // Only a definite validation or challenge rejection may safely be retried.
      if((result.status===400&&data.code==='invalid')||(result.status===403&&data.code==='challenge')){
        say(result.status===403?0:3);resetChallenge();return;
      }
      throw Error('unconfirmed');
    }catch{finished=true;say(4,requestId);status.focus();}
    finally{busy=false;button.disabled=finished;}
  },true);
  loadTurnstile().then(turnstile=>{
    api=turnstile;widget=api.render(challenge,{sitekey:TURNSTILE_SITE_KEY,action:'rigan-enquiry',size:'flexible',callback:value=>{token=value;},'expired-callback':()=>{token='';},'error-callback':()=>{token='';say(5);}});
  }).catch(()=>say(5));
}
if(configured()&&typeof document!=='undefined'){
  document.querySelectorAll('form[data-enquiry-kind]').forEach(form=>wire(form,form.dataset.enquiryKind));
}

/* Campaign builder only. No GA requests, personal data or writes from the admin. */
const config=window.RiganMarketingConfig;
const $=id=>document.getElementById(id);
if(config&&$('marketingLanding')){
  const landing=$('marketingLanding'),source=$('marketingSource'),medium=$('marketingMedium'),campaign=$('marketingCampaign'),output=$('marketingUrl'),status=$('marketingCopyStatus');
  for(const [value,label] of Object.entries(config.landingPages))landing.append(new Option(label,value));
  for(const key of Object.keys(config.sourceMedia))source.append(new Option(key[0].toUpperCase()+key.slice(1),key));
  for(const [value,label] of Object.entries(config.campaigns))campaign.append(new Option(label,value));
  function updateMedia(){
    medium.replaceChildren(...config.sourceMedia[source.value].map(value=>new Option(value.replaceAll('_',' '),value)));
  }
  function render(){
    if(!Object.hasOwn(config.landingPages,landing.value)||!Object.hasOwn(config.sourceMedia,source.value)||!config.sourceMedia[source.value].includes(medium.value)||!Object.hasOwn(config.campaigns,campaign.value)){output.value='';return;}
    const url=new URL(landing.value,'https://riganrootsroutes.com');
    url.searchParams.set('utm_source',source.value);url.searchParams.set('utm_medium',medium.value);url.searchParams.set('utm_campaign',campaign.value);
    output.value=url.href;status.textContent='';
  }
  source.addEventListener('change',()=>{updateMedia();render();});
  for(const control of [landing,medium,campaign])control.addEventListener('change',render);
  $('marketingCopy').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(output.value);status.textContent='Campaign link copied.';}
    catch{output.focus();output.select();status.textContent='Select and copy the link manually.';}
  });
  $('marketingStatus').textContent=config.ready?'Tracking enabled for visitors who consent.':'Tracking temporarily paused until Google tag privacy settings are verified. Campaign links can already be prepared.';
  updateMedia();render();
}

/* Never retain enquiry URL query strings or fragments (which may contain tokens). */
export function minimalPageUrl(value, originOnly=false) {
  if(!value)return '';
  try {
    const url=new URL(value);
    if(!['https:','http:'].includes(url.protocol)||url.username||url.password)return '';
    return originOnly?url.origin:url.origin+url.pathname;
  } catch { return ''; }
}
/* Only open source links on our own site from the privileged dashboard. */
export function safeAdminSource(value) {
  const url=minimalPageUrl(value);
  if(!url)return '';
  const parsed=new URL(url);
  return parsed.protocol==='https:' && ['riganrootsroutes.com','www.riganrootsroutes.com'].includes(parsed.hostname) && !parsed.port ? url : '';
}

import "../app/catalog-preview.css";
import Header from "./Header";
import {Footer,WhatsAppLink} from "./HomeSections";
import {LocaleProvider,LanguageSwitcher,T} from "./Locale";
export default function CatalogShell({children,initialLang}){
  return <LocaleProvider initialLang={initialLang}><a className="skip-link" href="#main-content"><T>Skip to main content</T></a><Header/><main className="preview-catalog" id="main-content">{children}</main><Footer/><WhatsAppLink/><LanguageSwitcher/></LocaleProvider>;
}

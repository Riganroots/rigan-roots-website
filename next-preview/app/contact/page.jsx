import CatalogShell from "../../components/CatalogShell";
import {Contact} from "../../components/EnquiryPages";
import config from "../../lib/generated-contact.json";
export const metadata={title:"Contact | Rigan Roots & Routes — Preview",robots:{index:false,follow:false}};
export default function Page(){return <CatalogShell><Contact config={config}/></CatalogShell>}

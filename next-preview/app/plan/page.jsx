import CatalogShell from "../../components/CatalogShell";
import {Plan} from "../../components/EnquiryPages";
import catalog from "../../lib/generated-catalog.json";
import config from "../../lib/generated-contact.json";
export const metadata={title:"Plan your private journey | Rigan Roots & Routes — Preview",robots:{index:false,follow:false}};
export default function Page(){return <CatalogShell><Plan base={catalog} config={config}/></CatalogShell>}

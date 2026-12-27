import CatalogShell from "../../components/CatalogShell";
import {Experiences} from "../../components/CatalogPages";
import catalog from "../../lib/generated-catalog.json";
export const metadata={title:"Nepal Experiences & Trekking | Rigan Roots & Routes — Preview",robots:{index:false,follow:false}};
export default function Page(){return <CatalogShell><Experiences base={catalog.experiences}/></CatalogShell>}

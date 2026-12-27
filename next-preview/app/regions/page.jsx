import CatalogShell from "../../components/CatalogShell";
import {Regions} from "../../components/CatalogPages";
import catalog from "../../lib/generated-catalog.json";
export const metadata={title:"Explore Nepal Regions | Rigan Roots & Routes — Preview",robots:{index:false,follow:false}};
export default function Page(){return <CatalogShell><Regions base={catalog.regions} aliases={catalog.aliases} experienceIndex={catalog.experiences}/></CatalogShell>}

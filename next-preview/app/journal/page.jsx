import CatalogShell from "../../components/CatalogShell";
import {JournalHub} from "../../components/JournalPages";
import guides from "../../lib/generated-journal.json";
export const metadata={title:"Travel journal | Rigan Roots & Routes — Preview",robots:{index:false,follow:false}};
export default function Page(){return <CatalogShell><JournalHub guides={guides}/></CatalogShell>}

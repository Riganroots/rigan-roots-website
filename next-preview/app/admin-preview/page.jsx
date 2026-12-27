import "../admin-preview.css";
import Workspace from "../../components/AdminWorkspace";
import fixtures from "../../lib/generated-admin-preview.json";
export const metadata={title:"Rigan admin rehearsal | Development preview",robots:{index:false,follow:false,noarchive:true},referrer:"no-referrer"};
export default function Page(){return <Workspace fixtures={fixtures}/>}

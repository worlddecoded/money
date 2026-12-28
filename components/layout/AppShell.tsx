import LogoutButton from "@/components/auth/LogoutButton";
import type { ReactNode } from "react";
import BottomNav from "./BottomNav";
import SyncRuntime from "./SyncRuntime";
type Props={children:ReactNode;userId:string};
export default function AppShell({children,userId}:Props){return <div className="nocfi-app-shell"><SyncRuntime userId={userId}/><main className="nocfi-app-content">{children}</main><BottomNav/></div>}

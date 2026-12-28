import { nocfiDB } from "./database";
export async function getSyncStatus(userId: string) { const pending=await nocfiDB.syncQueue.where("user_id").equals(userId).count(); return { pending, online: typeof navigator!=="undefined"?navigator.onLine:false, synced:pending===0 }; }

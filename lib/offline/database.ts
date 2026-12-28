import Dexie, { type Table } from "dexie";
import type { OfflineTransaction, FinanceAccount, FinanceCategory, FinanceBudget, FinanceGoal } from "@/types/finance";
export type EntityName = "transaction"|"account"|"category"|"budget"|"goal";
export type OfflineQueueItem = { id:string; user_id:string; entity:EntityName; operation:"upsert"|"delete"; created_at:number };
class NocfiDatabase extends Dexie {
 transactions!:Table<OfflineTransaction,string>; accounts!:Table<FinanceAccount,string>; categories!:Table<FinanceCategory,string>; budgets!:Table<FinanceBudget,string>; goals!:Table<FinanceGoal,string>; syncQueue!:Table<OfflineQueueItem,string>;
 constructor(){ super("nocfi_database");
  this.version(1).stores({transactions:"id,user_id,transaction_date,type,category_id,account_id,sync_status,updated_at",accounts:"id,user_id,updated_at",categories:"id,user_id,type",syncQueue:"id,user_id,entity,operation,created_at"});
  this.version(2).stores({transactions:"id,user_id,transaction_date,type,category_id,account_id,sync_status,updated_at,deleted_at",accounts:"id,user_id,updated_at,deleted_at",categories:"id,user_id,type,updated_at,deleted_at",budgets:"id,user_id,updated_at,deleted_at",goals:"id,user_id,updated_at,deleted_at",syncQueue:"id,user_id,entity,operation,created_at"}).upgrade(async tx=>{ const q=tx.table("syncQueue"); const old=await q.toArray(); await q.clear(); for(const item of old) await q.put({...item,entity:item.entity||"transaction"}); });
 }
}
export const nocfiDB=new NocfiDatabase();

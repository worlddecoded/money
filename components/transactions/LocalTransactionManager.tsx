"use client";
import { useMemo } from "react";
import { useOfflineTransactions } from "@/hooks/useOfflineTransactions";
import TransactionManager from "./TransactionManager";
import type { TransactionRecord } from "./types";
export default function LocalTransactionManager({userId,accounts,categories}:{userId:string;accounts:{id:string;name:string}[];categories:{id:string;name:string}[]}){const {transactions,loading,remove}=useOfflineTransactions(userId);const rows=useMemo<TransactionRecord[]>(()=>transactions.filter(t=>!t.deleted_at).map(t=>({id:t.id,title:t.title,amount:t.amount,type:t.type,category_id:t.category_id,category_name:categories.find(c=>c.id===t.category_id)?.name??"Uncategorised",account_id:t.account_id,account_name:accounts.find(a=>a.id===t.account_id)?.name??"Account",date:t.transaction_date,note:t.note??undefined})),[transactions,accounts,categories]);if(loading)return <p>Loading locally stored transactions…</p>;return <TransactionManager transactions={rows} onDelete={(id)=>{if(confirm("Delete this transaction? It will also be marked for removal in your Google backup."))void remove(id);}}/>}

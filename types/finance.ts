export type TransactionType = "income" | "expense";
export type FinanceAccount = { id:string; user_id:string; name:string; type:"cash"|"bank"|"savings"|"wallet"|"other"; opening_balance:number; currency:string; created_at:string; updated_at:string; deleted_at?:string|null };
export type FinanceCategory = { id:string; user_id:string; name:string; type:TransactionType; icon:string|null; color:string|null; is_default:boolean; created_at:string; updated_at:string; deleted_at?:string|null };
export type FinanceTransaction = { id:string; user_id:string; account_id:string; category_id:string; title:string; amount:number; type:TransactionType; transaction_date:string; note:string|null; device_id:string|null; created_at:string; updated_at:string; deleted_at:string|null };
export type TransactionRecord = FinanceTransaction & { categories?:Pick<FinanceCategory,"name"|"icon"|"color">|null; accounts?:Pick<FinanceAccount,"name"|"type">|null };
export type OfflineTransaction = FinanceTransaction & { sync_status:"pending"|"synced"|"failed"; local_updated_at:number };
export type FinanceBudget = { id:string; user_id:string; category_id:string|null; name:string; amount:number; period:"weekly"|"monthly"|"yearly"; start_date:string; end_date:string|null; created_at:string; updated_at:string; deleted_at?:string|null };
export type FinanceGoal = { id:string; user_id:string; name:string; target_amount:number; saved_amount:number; target_date:string|null; created_at:string; updated_at:string; deleted_at?:string|null };

# Migration history reconciliation — 2026-12-04

The Supabase Preview check failed because 13 repository filenames used timestamps different from the versions actually applied to production. The repository also lacked the applied `traffic_metrics` and `motel_isolated_intake_and_metrics` migrations.

The renamed SQL was compared with the original statements exported from the production migration ledger; the statements matched. The two missing files were recovered from that ledger. The existing `free_first_month_listings` source was retained because its production ledger entry has no stored SQL.

Seven early migrations were already represented in the database but absent from its ledger. Before recording them as applied, a disposable database was rebuilt from all 30 migrations and compared with production: all 110 public/private tables, functions and RLS policies matched. Function SQL was compared as tokens; PostgreSQL-version-specific NOT NULL constraint catalog entries were ignored only after column nullability matched. Only the seven missing history rows were then inserted. No application table, account, project, enquiry or listing was altered by this reconciliation.

`supabase/migration-history.json` records the verified version inventory. `npm run test:database` checks that inventory and replays the migrations in a disposable PGlite database. Preserve existing migration versions; introduce future schema changes as new migrations.

## Français

Treize noms de fichiers utilisaient des horodatages différents des migrations appliquées. Deux migrations manquantes ont été récupérées depuis le registre de production. Après comparaison des 110 objets du schéma avec une reconstruction locale, sept étapes anciennes déjà présentes ont été enregistrées comme appliquées. Cette correction porte sur l’historique, sans modification des données de l’application.

## 中文

本次对齐了 13 个迁移文件的时间戳，并从线上已执行记录恢复两个缺失文件。完整重建后核对了 110 个数据库对象，再为七个已存在但未登记的早期步骤补齐历史。修复仅涉及历史记录；后续数据库变更继续使用新的迁移文件。

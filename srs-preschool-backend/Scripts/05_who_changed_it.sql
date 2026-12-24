/*
  SRS Preschool: who made each change
  Adds to every table: CreatedBy, UpdatedBy, DeletedBy (names of the people) and DeletedAt.
  Older rows stay empty, because nobody's name was saved at that time.
  Safe to run again: columns that exist are left as they are.
*/
USE [srs_DB];
GO
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
SET XACT_ABORT ON;
GO
DECLARE @sql nvarchar(max) = N'';
SELECT @sql += N'ALTER TABLE ' + QUOTENAME(t.name) + N' ADD ' + c.definition + N';' + CHAR(10)
FROM sys.tables t
CROSS JOIN (VALUES (N'CreatedBy', N'[CreatedBy] nvarchar(120) NULL'), (N'UpdatedBy', N'[UpdatedBy] nvarchar(120) NULL'), (N'DeletedBy', N'[DeletedBy] nvarchar(120) NULL'), (N'DeletedAt', N'[DeletedAt] datetime2(3) NULL')) c(name, definition)
WHERE COL_LENGTH(QUOTENAME(t.name), N'isActiveStatus') IS NOT NULL AND COL_LENGTH(QUOTENAME(t.name), c.name) IS NULL;
BEGIN TRANSACTION;
EXEC sp_executesql @sql;
COMMIT TRANSACTION;
GO

/*
  SRS Preschool: more than one teacher per class
  Adds the table ClassTeachers, moves the teacher of every class into it, and removes the old column Classes.TeacherId.
  Safe to run again: it does nothing when the table already exists.
*/
USE [srs_DB];
GO
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
SET XACT_ABORT ON;
GO
IF OBJECT_ID(N'[ClassTeachers]') IS NULL
BEGIN
    BEGIN TRANSACTION;

    CREATE TABLE [ClassTeachers] (
        [Id] int NOT NULL IDENTITY,
        [ClassId] int NOT NULL,
        [StaffId] int NOT NULL,
        [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
        [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
        [UpdatedAt] datetime2(3) NULL,
        CONSTRAINT [PK_ClassTeachers] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_ClassTeachers_Classes_ClassId] FOREIGN KEY ([ClassId]) REFERENCES [Classes] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_ClassTeachers_Staff_StaffId] FOREIGN KEY ([StaffId]) REFERENCES [Staff] ([Id]) ON DELETE NO ACTION
    );
    CREATE UNIQUE INDEX [IX_ClassTeachers_ClassId_StaffId] ON [ClassTeachers] ([ClassId], [StaffId]) WHERE [isActiveStatus] = 1;
    CREATE INDEX [IX_ClassTeachers_StaffId] ON [ClassTeachers] ([StaffId]);

    EXEC (N'INSERT INTO [ClassTeachers] ([ClassId], [StaffId], [isActiveStatus]) SELECT [Id], [TeacherId], [isActiveStatus] FROM [Classes] ORDER BY [Id]');

    ALTER TABLE [Classes] DROP CONSTRAINT [FK_Classes_Staff_TeacherId];
    DROP INDEX [IX_Classes_TeacherId] ON [Classes];
    ALTER TABLE [Classes] DROP COLUMN [TeacherId];

    COMMIT TRANSACTION;
    PRINT 'Classes can now have several teachers.';
END
GO

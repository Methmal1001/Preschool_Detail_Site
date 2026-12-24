/*
  SRS Preschool: tables, relations and indexes
  Every table has the column isActiveStatus. Records are never deleted: the API sets isActiveStatus to 0.
  Unique values, such as an email, only have to be unique among the records that are active.
  This script stops when the tables already exist.
*/
USE [srs_DB];
GO
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
IF OBJECT_ID(N'[Accounts]') IS NOT NULL THROW 50000, 'The tables already exist. Nothing was changed.', 1;
GO
SET XACT_ABORT ON;
BEGIN TRANSACTION;
GO
CREATE TABLE [Activities] (
    [Id] int NOT NULL IDENTITY,
    [Title] nvarchar(120) NOT NULL,
    [Category] nvarchar(40) NOT NULL,
    [AgeGroup] nvarchar(60) NOT NULL,
    [Frequency] nvarchar(60) NOT NULL,
    [Color] nvarchar(20) NOT NULL,
    [Summary] nvarchar(400) NOT NULL,
    [Description] nvarchar(4000) NOT NULL,
    [Image] nvarchar(400) NOT NULL,
    [Published] bit NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Activities] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [Announcements] (
    [Id] int NOT NULL IDENTITY,
    [Title] nvarchar(200) NOT NULL,
    [Category] nvarchar(20) NOT NULL,
    [Date] date NOT NULL,
    [Body] nvarchar(4000) NOT NULL,
    [Pinned] bit NOT NULL,
    [Published] bit NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Announcements] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [Events] (
    [Id] int NOT NULL IDENTITY,
    [Slug] nvarchar(160) NOT NULL,
    [Title] nvarchar(160) NOT NULL,
    [Date] date NOT NULL,
    [Category] nvarchar(40) NOT NULL,
    [StartTime] nvarchar(5) NOT NULL,
    [EndTime] nvarchar(5) NOT NULL,
    [Location] nvarchar(160) NOT NULL,
    [Description] nvarchar(4000) NOT NULL,
    [Image] nvarchar(400) NOT NULL,
    [Published] bit NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Events] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [GalleryCategories] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(80) NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_GalleryCategories] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [Parents] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(120) NOT NULL,
    [Email] nvarchar(160) NOT NULL,
    [Phone] nvarchar(30) NOT NULL,
    [Address] nvarchar(400) NOT NULL,
    [Relationship] nvarchar(30) NOT NULL,
    [PhotoConsent] bit NOT NULL,
    [Status] nvarchar(20) NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Parents] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [Programs] (
    [Id] int NOT NULL IDENTITY,
    [Slug] nvarchar(160) NOT NULL,
    [Title] nvarchar(120) NOT NULL,
    [AgeGroup] nvarchar(60) NOT NULL,
    [Admission] nvarchar(20) NOT NULL,
    [Color] nvarchar(20) NOT NULL,
    [Order] int NOT NULL,
    [ClassInfo] nvarchar(400) NOT NULL,
    [Description] nvarchar(4000) NOT NULL,
    [Objectives] nvarchar(max) NOT NULL,
    [Activities] nvarchar(max) NOT NULL,
    [Facilities] nvarchar(max) NOT NULL,
    [Image] nvarchar(400) NOT NULL,
    [Published] bit NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Programs] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [SiteValues] (
    [Id] int NOT NULL IDENTITY,
    [GroupName] nvarchar(20) NOT NULL,
    [Name] nvarchar(60) NOT NULL,
    [Value] nvarchar(max) NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_SiteValues] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [Staff] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(120) NOT NULL,
    [Designation] nvarchar(120) NOT NULL,
    [Qualification] nvarchar(200) NOT NULL,
    [Experience] int NOT NULL,
    [Department] nvarchar(20) NOT NULL,
    [Bio] nvarchar(2000) NOT NULL,
    [Photo] nvarchar(400) NOT NULL,
    [Avatar] nvarchar(200) NULL,
    [Published] bit NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Staff] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [Testimonials] (
    [Id] int NOT NULL IDENTITY,
    [ParentName] nvarchar(120) NOT NULL,
    [ChildClass] nvarchar(80) NOT NULL,
    [ClassConsent] bit NOT NULL,
    [Rating] int NOT NULL,
    [Review] nvarchar(2000) NOT NULL,
    [Photo] nvarchar(400) NOT NULL,
    [Status] nvarchar(20) NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Testimonials] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [GalleryItems] (
    [Id] int NOT NULL IDENTITY,
    [Title] nvarchar(160) NOT NULL,
    [CategoryId] int NOT NULL,
    [Type] nvarchar(10) NOT NULL,
    [VideoUrl] nvarchar(500) NOT NULL,
    [Image] nvarchar(400) NOT NULL,
    [ConsentConfirmed] bit NOT NULL,
    [Published] bit NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_GalleryItems] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_GalleryItems_GalleryCategories_CategoryId] FOREIGN KEY ([CategoryId]) REFERENCES [GalleryCategories] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [Accounts] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(120) NOT NULL,
    [Email] nvarchar(160) NOT NULL,
    [Role] nvarchar(30) NOT NULL,
    [Status] nvarchar(20) NOT NULL,
    [ParentId] int NULL,
    [PasswordHash] nvarchar(200) NOT NULL,
    [SecurityStamp] nvarchar(40) NOT NULL,
    [FailedLogins] int NOT NULL,
    [LockedUntil] datetime2(3) NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Accounts] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Accounts_Parents_ParentId] FOREIGN KEY ([ParentId]) REFERENCES [Parents] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [Messages] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(120) NOT NULL,
    [Email] nvarchar(160) NOT NULL,
    [Phone] nvarchar(30) NOT NULL,
    [Subject] nvarchar(200) NOT NULL,
    [Message] nvarchar(4000) NOT NULL,
    [Status] nvarchar(20) NOT NULL,
    [Reply] nvarchar(4000) NOT NULL,
    [ParentId] int NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Messages] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Messages_Parents_ParentId] FOREIGN KEY ([ParentId]) REFERENCES [Parents] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [Notifications] (
    [Id] int NOT NULL IDENTITY,
    [Title] nvarchar(200) NOT NULL,
    [Body] nvarchar(2000) NOT NULL,
    [Type] nvarchar(20) NOT NULL,
    [ParentId] int NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Notifications] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Notifications_Parents_ParentId] FOREIGN KEY ([ParentId]) REFERENCES [Parents] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [Classes] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(120) NOT NULL,
    [ProgramId] int NOT NULL,
    [TeacherId] int NOT NULL,
    [Capacity] int NOT NULL,
    [Room] nvarchar(80) NOT NULL,
    [Schedule] nvarchar(80) NOT NULL,
    [Published] bit NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Classes] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Classes_Programs_ProgramId] FOREIGN KEY ([ProgramId]) REFERENCES [Programs] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_Classes_Staff_TeacherId] FOREIGN KEY ([TeacherId]) REFERENCES [Staff] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [NotificationReads] (
    [Id] int NOT NULL IDENTITY,
    [NotificationId] int NOT NULL,
    [ParentId] int NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_NotificationReads] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_NotificationReads_Notifications_NotificationId] FOREIGN KEY ([NotificationId]) REFERENCES [Notifications] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_NotificationReads_Parents_ParentId] FOREIGN KEY ([ParentId]) REFERENCES [Parents] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [CalendarEntries] (
    [Id] int NOT NULL IDENTITY,
    [Title] nvarchar(200) NOT NULL,
    [Date] date NOT NULL,
    [Type] nvarchar(30) NOT NULL,
    [ClassId] int NULL,
    [Note] nvarchar(2000) NOT NULL,
    [Published] bit NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_CalendarEntries] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_CalendarEntries_Classes_ClassId] FOREIGN KEY ([ClassId]) REFERENCES [Classes] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [DailyTasks] (
    [Id] int NOT NULL IDENTITY,
    [Title] nvarchar(200) NOT NULL,
    [TitleSi] nvarchar(200) NOT NULL,
    [Date] date NOT NULL,
    [ClassId] int NULL,
    [Link] nvarchar(30) NOT NULL,
    [Published] bit NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_DailyTasks] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_DailyTasks_Classes_ClassId] FOREIGN KEY ([ClassId]) REFERENCES [Classes] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [DailyUpdates] (
    [Id] int NOT NULL IDENTITY,
    [Title] nvarchar(200) NOT NULL,
    [Date] date NOT NULL,
    [ClassId] int NULL,
    [Body] nvarchar(4000) NOT NULL,
    [Image] nvarchar(400) NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_DailyUpdates] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_DailyUpdates_Classes_ClassId] FOREIGN KEY ([ClassId]) REFERENCES [Classes] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [PlayActivities] (
    [Id] int NOT NULL IDENTITY,
    [Title] nvarchar(120) NOT NULL,
    [TitleSi] nvarchar(120) NOT NULL,
    [Type] nvarchar(20) NOT NULL,
    [ClassId] int NULL,
    [Color] nvarchar(20) NOT NULL,
    [Order] int NOT NULL,
    [Items] nvarchar(max) NOT NULL,
    [Image] nvarchar(400) NOT NULL,
    [VideoUrl] nvarchar(500) NOT NULL,
    [Published] bit NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_PlayActivities] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_PlayActivities_Classes_ClassId] FOREIGN KEY ([ClassId]) REFERENCES [Classes] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [Sections] (
    [Id] int NOT NULL IDENTITY,
    [Builtin] nvarchar(20) NOT NULL,
    [Title] nvarchar(160) NOT NULL,
    [Kind] nvarchar(30) NOT NULL,
    [ShowOn] nvarchar(30) NOT NULL,
    [ClassId] int NULL,
    [Text] nvarchar(4000) NOT NULL,
    [Items] nvarchar(max) NOT NULL,
    [Image] nvarchar(400) NOT NULL,
    [CategoryId] int NULL,
    [PlayType] nvarchar(30) NOT NULL,
    [VideoUrl] nvarchar(500) NOT NULL,
    [Color] nvarchar(20) NOT NULL,
    [ButtonPage] nvarchar(60) NOT NULL,
    [ButtonLabel] nvarchar(80) NOT NULL,
    [ButtonUrl] nvarchar(500) NOT NULL,
    [Order] int NOT NULL,
    [Published] bit NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Sections] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Sections_Classes_ClassId] FOREIGN KEY ([ClassId]) REFERENCES [Classes] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_Sections_GalleryCategories_CategoryId] FOREIGN KEY ([CategoryId]) REFERENCES [GalleryCategories] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [Students] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(120) NOT NULL,
    [DateOfBirth] date NOT NULL,
    [Gender] nvarchar(30) NOT NULL,
    [ClassId] int NOT NULL,
    [ParentId] int NOT NULL,
    [EnrolledOn] date NOT NULL,
    [EmergencyContact] nvarchar(30) NOT NULL,
    [Status] nvarchar(20) NOT NULL,
    [MedicalNotes] nvarchar(2000) NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Students] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Students_Classes_ClassId] FOREIGN KEY ([ClassId]) REFERENCES [Classes] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_Students_Parents_ParentId] FOREIGN KEY ([ParentId]) REFERENCES [Parents] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [WordSets] (
    [Id] int NOT NULL IDENTITY,
    [Title] nvarchar(120) NOT NULL,
    [TitleSi] nvarchar(120) NOT NULL,
    [ClassId] int NULL,
    [Color] nvarchar(20) NOT NULL,
    [Words] nvarchar(max) NOT NULL,
    [Order] int NOT NULL,
    [Published] bit NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_WordSets] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_WordSets_Classes_ClassId] FOREIGN KEY ([ClassId]) REFERENCES [Classes] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [Admissions] (
    [Id] int NOT NULL IDENTITY,
    [Reference] nvarchar(20) NOT NULL,
    [ChildName] nvarchar(120) NOT NULL,
    [DateOfBirth] date NOT NULL,
    [Gender] nvarchar(30) NOT NULL,
    [ProgramId] int NOT NULL,
    [StartDate] date NOT NULL,
    [PreviousSchool] nvarchar(200) NOT NULL,
    [GuardianName] nvarchar(120) NOT NULL,
    [Relationship] nvarchar(30) NOT NULL,
    [Email] nvarchar(160) NOT NULL,
    [Phone] nvarchar(30) NOT NULL,
    [Address] nvarchar(400) NOT NULL,
    [EmergencyName] nvarchar(120) NOT NULL,
    [EmergencyPhone] nvarchar(30) NOT NULL,
    [EmergencyRelationship] nvarchar(80) NOT NULL,
    [Allergies] nvarchar(1000) NOT NULL,
    [MedicalNotes] nvarchar(2000) NOT NULL,
    [PhotoConsent] bit NOT NULL,
    [Status] nvarchar(20) NOT NULL,
    [ParentId] int NULL,
    [StudentId] int NULL,
    [ToldAt] datetime2(3) NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Admissions] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Admissions_Parents_ParentId] FOREIGN KEY ([ParentId]) REFERENCES [Parents] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_Admissions_Programs_ProgramId] FOREIGN KEY ([ProgramId]) REFERENCES [Programs] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_Admissions_Students_StudentId] FOREIGN KEY ([StudentId]) REFERENCES [Students] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [Attendance] (
    [Id] int NOT NULL IDENTITY,
    [Date] date NOT NULL,
    [ClassId] int NOT NULL,
    [StudentId] int NOT NULL,
    [Status] nvarchar(20) NOT NULL,
    [Note] nvarchar(120) NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Attendance] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Attendance_Classes_ClassId] FOREIGN KEY ([ClassId]) REFERENCES [Classes] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_Attendance_Students_StudentId] FOREIGN KEY ([StudentId]) REFERENCES [Students] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [Investments] (
    [Id] int NOT NULL IDENTITY,
    [Week] date NOT NULL,
    [ClassId] int NOT NULL,
    [StudentId] int NOT NULL,
    [Amount] decimal(10,2) NOT NULL,
    [Note] nvarchar(120) NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_Investments] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Investments_Classes_ClassId] FOREIGN KEY ([ClassId]) REFERENCES [Classes] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_Investments_Students_StudentId] FOREIGN KEY ([StudentId]) REFERENCES [Students] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [TaskProgress] (
    [Id] int NOT NULL IDENTITY,
    [TaskId] int NOT NULL,
    [StudentId] int NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_TaskProgress] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_TaskProgress_DailyTasks_TaskId] FOREIGN KEY ([TaskId]) REFERENCES [DailyTasks] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_TaskProgress_Students_StudentId] FOREIGN KEY ([StudentId]) REFERENCES [Students] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [AdmissionDocuments] (
    [Id] int NOT NULL IDENTITY,
    [AdmissionId] int NOT NULL,
    [Name] nvarchar(200) NOT NULL,
    [Size] bigint NOT NULL,
    [ContentType] nvarchar(60) NOT NULL,
    [StoredName] nvarchar(80) NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_AdmissionDocuments] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_AdmissionDocuments_Admissions_AdmissionId] FOREIGN KEY ([AdmissionId]) REFERENCES [Admissions] ([Id]) ON DELETE NO ACTION
);
GO

CREATE TABLE [AdmissionSteps] (
    [Id] int NOT NULL IDENTITY,
    [AdmissionId] int NOT NULL,
    [Status] nvarchar(20) NOT NULL,
    [Note] nvarchar(1000) NOT NULL,
    [At] datetime2(3) NOT NULL,
    [isActiveStatus] bit NOT NULL DEFAULT CAST(1 AS bit),
    [CreatedAt] datetime2(3) NOT NULL DEFAULT (SYSUTCDATETIME()),
    [UpdatedAt] datetime2(3) NULL,
    CONSTRAINT [PK_AdmissionSteps] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_AdmissionSteps_Admissions_AdmissionId] FOREIGN KEY ([AdmissionId]) REFERENCES [Admissions] ([Id]) ON DELETE NO ACTION
);
GO

CREATE UNIQUE INDEX [IX_Accounts_Email] ON [Accounts] ([Email]) WHERE [isActiveStatus] = 1;
GO

CREATE INDEX [IX_Accounts_ParentId] ON [Accounts] ([ParentId]);
GO

CREATE INDEX [IX_AdmissionDocuments_AdmissionId] ON [AdmissionDocuments] ([AdmissionId]);
GO

CREATE INDEX [IX_Admissions_ParentId] ON [Admissions] ([ParentId]);
GO

CREATE INDEX [IX_Admissions_ProgramId] ON [Admissions] ([ProgramId]);
GO

CREATE UNIQUE INDEX [IX_Admissions_Reference] ON [Admissions] ([Reference]);
GO

CREATE INDEX [IX_Admissions_Status] ON [Admissions] ([Status]);
GO

CREATE INDEX [IX_Admissions_StudentId] ON [Admissions] ([StudentId]);
GO

CREATE INDEX [IX_AdmissionSteps_AdmissionId] ON [AdmissionSteps] ([AdmissionId]);
GO

CREATE INDEX [IX_Announcements_Date] ON [Announcements] ([Date]);
GO

CREATE INDEX [IX_Attendance_ClassId] ON [Attendance] ([ClassId]);
GO

CREATE UNIQUE INDEX [IX_Attendance_Date_StudentId] ON [Attendance] ([Date], [StudentId]) WHERE [isActiveStatus] = 1;
GO

CREATE INDEX [IX_Attendance_StudentId] ON [Attendance] ([StudentId]);
GO

CREATE INDEX [IX_CalendarEntries_ClassId] ON [CalendarEntries] ([ClassId]);
GO

CREATE INDEX [IX_CalendarEntries_Date] ON [CalendarEntries] ([Date]);
GO

CREATE INDEX [IX_Classes_ProgramId] ON [Classes] ([ProgramId]);
GO

CREATE INDEX [IX_Classes_TeacherId] ON [Classes] ([TeacherId]);
GO

CREATE INDEX [IX_DailyTasks_ClassId] ON [DailyTasks] ([ClassId]);
GO

CREATE INDEX [IX_DailyTasks_Date] ON [DailyTasks] ([Date]);
GO

CREATE INDEX [IX_DailyUpdates_ClassId] ON [DailyUpdates] ([ClassId]);
GO

CREATE INDEX [IX_DailyUpdates_Date] ON [DailyUpdates] ([Date]);
GO

CREATE INDEX [IX_Events_Date] ON [Events] ([Date]);
GO

CREATE UNIQUE INDEX [IX_Events_Slug] ON [Events] ([Slug]) WHERE [isActiveStatus] = 1;
GO

CREATE INDEX [IX_GalleryItems_CategoryId] ON [GalleryItems] ([CategoryId]);
GO

CREATE INDEX [IX_Investments_ClassId] ON [Investments] ([ClassId]);
GO

CREATE INDEX [IX_Investments_StudentId] ON [Investments] ([StudentId]);
GO

CREATE UNIQUE INDEX [IX_Investments_Week_StudentId] ON [Investments] ([Week], [StudentId]) WHERE [isActiveStatus] = 1;
GO

CREATE INDEX [IX_Messages_ParentId] ON [Messages] ([ParentId]);
GO

CREATE UNIQUE INDEX [IX_NotificationReads_NotificationId_ParentId] ON [NotificationReads] ([NotificationId], [ParentId]) WHERE [isActiveStatus] = 1;
GO

CREATE INDEX [IX_NotificationReads_ParentId] ON [NotificationReads] ([ParentId]);
GO

CREATE INDEX [IX_Notifications_ParentId] ON [Notifications] ([ParentId]);
GO

CREATE UNIQUE INDEX [IX_Parents_Email] ON [Parents] ([Email]) WHERE [isActiveStatus] = 1;
GO

CREATE INDEX [IX_PlayActivities_ClassId] ON [PlayActivities] ([ClassId]);
GO

CREATE UNIQUE INDEX [IX_Programs_Slug] ON [Programs] ([Slug]) WHERE [isActiveStatus] = 1;
GO

CREATE INDEX [IX_Sections_CategoryId] ON [Sections] ([CategoryId]);
GO

CREATE INDEX [IX_Sections_ClassId] ON [Sections] ([ClassId]);
GO

CREATE UNIQUE INDEX [IX_SiteValues_GroupName_Name] ON [SiteValues] ([GroupName], [Name]) WHERE [isActiveStatus] = 1;
GO

CREATE INDEX [IX_Students_ClassId] ON [Students] ([ClassId]);
GO

CREATE INDEX [IX_Students_ParentId] ON [Students] ([ParentId]);
GO

CREATE INDEX [IX_TaskProgress_StudentId] ON [TaskProgress] ([StudentId]);
GO

CREATE UNIQUE INDEX [IX_TaskProgress_TaskId_StudentId] ON [TaskProgress] ([TaskId], [StudentId]) WHERE [isActiveStatus] = 1;
GO

CREATE INDEX [IX_WordSets_ClassId] ON [WordSets] ([ClassId]);
GO

COMMIT TRANSACTION;
GO

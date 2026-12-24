/*
  SRS Preschool: settings for the bar at the top of the website
  barShow: shown or not. barText: the message. barPage: the page its link opens ("none" for no link). barLabel: words of the link.
  Safe to run again: settings that exist keep their value.
*/
USE [srs_DB];
GO
SET QUOTED_IDENTIFIER ON;
SET XACT_ABORT ON;
GO
DECLARE @intake nvarchar(max) = (SELECT SUBSTRING([Value], 2, LEN([Value]) - 2) FROM [SiteValues] WHERE [GroupName] = N'settings' AND [Name] = N'intake' AND [isActiveStatus] = 1);
INSERT INTO [SiteValues] ([GroupName], [Name], [Value])
SELECT N'settings', v.name, v.value
FROM (VALUES
    (1, N'barShow', N'true'),
    (2, N'barText', N'"Admissions are open' + ISNULL(N' for ' + @intake, N'') + N'."'),
    (3, N'barPage', N'"/admissions/apply"'),
    (4, N'barLabel', N'"Apply now"')
) v(position, name, value)
WHERE NOT EXISTS (SELECT 1 FROM [SiteValues] s WHERE s.[GroupName] = N'settings' AND s.[Name] = v.name AND s.[isActiveStatus] = 1)
ORDER BY v.position;
GO

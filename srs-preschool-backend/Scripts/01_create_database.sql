/*
  SRS Preschool: the database
  The collation sorts and compares Sinhala text correctly. Older collations treat all Sinhala letters as equal.
  An existing database is left as it is.
*/
IF DB_ID(N'srs_DB') IS NULL
BEGIN
    CREATE DATABASE [srs_DB] COLLATE Latin1_General_100_CI_AS_SC;
    -- Readers do not wait for writers.
    EXEC (N'ALTER DATABASE [srs_DB] SET READ_COMMITTED_SNAPSHOT ON');
END
GO

/*
  SRS Preschool: sample data
  Every name, number, address and quote here is invented and can be changed on the website.
  Dates are counted from the day the script runs, so the sample calendar is always current.
  Run 01 and 02 first. This script stops when the database already has data.

  Sample logins (change these passwords before real families use the website):
    admin@srs.example / Admin@123          teacher@srs.example / Teacher@123
    admissions@srs.example / Admin@123     editor@srs.example / Admin@123
    parent@srs.example / Parent@123        newparent@srs.example / Parent@123
*/
USE [srs_DB];
GO
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF EXISTS (SELECT 1 FROM [Accounts]) THROW 50000, 'This database already has data. The sample data was not added.', 1;

DECLARE @today date = CAST(DATEADD(minute, 330, SYSUTCDATETIME()) AS date); -- the day in Sri Lanka
DECLARE @year nvarchar(4) = CAST(YEAR(@today) AS nvarchar(4)), @nextYear nvarchar(4) = CAST(YEAR(@today) + 1 AS nvarchar(4));

-- Days around today. SchoolDay moves a Saturday or Sunday to the next Monday.
SELECT Offset, Day, DATEADD(day, CASE DATEDIFF(day, '19000101', Day) % 7 WHEN 5 THEN 2 WHEN 6 THEN 1 ELSE 0 END, Day) AS SchoolDay, DATEDIFF(day, '19000101', Day) % 7 AS Weekday
INTO #days
FROM (SELECT n.Offset, DATEADD(day, n.Offset, @today) AS Day FROM (SELECT TOP (201) CAST(ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) AS int) - 101 AS Offset FROM sys.all_objects) n) d;

BEGIN TRANSACTION;

SET IDENTITY_INSERT [SiteValues] ON;
INSERT INTO [SiteValues] ([Id], [GroupName], [Name], [Value]) VALUES
(1, N'settings', N'schoolName', N'"SRS Preschool"'),
(2, N'settings', N'tagline', N'"Where little dreams grow into big futures"'),
(3, N'settings', N'phone', N'"+94 11 000 0000"'),
(4, N'settings', N'phoneAlt', N'"+94 77 000 0000"'),
(5, N'settings', N'email', N'"hello@srspreschool.example"'),
(6, N'settings', N'address', N'"123 Sample Road, Colombo, Sri Lanka"'),
(7, N'settings', N'mapQuery', N'"Viharamahadevi Park, Colombo"'),
(8, N'settings', N'hoursWeekday', N'"Monday to Friday, 8.30 am – 11.30 am"'),
(9, N'settings', N'schoolStart', N'"08:30"'),
(10, N'settings', N'schoolEnd', N'"11:30"'),
(11, N'settings', N'medium', N'"Sinhala medium"'),
(12, N'settings', N'hoursWeekend', N'"Closed on Saturday and Sunday."'),
(13, N'settings', N'facebook', N'"https://www.facebook.com/"'),
(14, N'settings', N'instagram', N'"https://www.instagram.com/"'),
(15, N'settings', N'youtube', N'"https://www.youtube.com/"'),
(16, N'settings', N'admissionsOpen', N'true'),
(17, N'settings', N'intake', N'"January ' + @nextYear + N'"'),
(18, N'settings', N'showSampleLabels', N'true'),
(19, N'settings', N'retentionMonths', N'12'),
(20, N'content', N'heroTitle', N'"Where Little Dreams Grow Into Big Futures!"'),
(21, N'content', N'heroText', N'"Discover a joyful learning environment where every child is encouraged to explore, create, learn, and grow."'),
(22, N'content', N'introTitle', N'"A second home for your child’s first big adventures"'),
(23, N'content', N'introText', N'"SRS Preschool is a warm, well-organised place for young children, taught in the Sinhala medium. Two small groups, four familiar teachers and plenty of play help each child settle in, make friends and get curious about the world."'),
(24, N'content', N'story', N'"SRS Preschool began with a simple idea: young children learn best when they feel at home. What started as a single bright room with a sandpit has become a preschool with two happy classes and four teachers who know every child by name."'),
(25, N'content', N'vision', N'"A community where every child starts school confident, kind and in love with learning."'),
(26, N'content', N'mission', N'"To give each child a safe, joyful and stretching early education, in close partnership with their family."'),
(27, N'content', N'philosophy', N'"Play is how young children think. We plan each week around children’s questions, then add the language, number and motor skills they are ready for. Teachers observe first, then teach."'),
(28, N'content', N'environment', N'"Our rooms are calm, light and arranged at child height, so children can choose, use and tidy away materials by themselves. There is space to play outside every day."'),
(29, N'content', N'development', N'"We follow five areas of growth: language, thinking, movement, creativity, and social and emotional skills. Children learn in Sinhala and practise English every day on the workbench."'),
(30, N'content', N'principalName', N'"Mrs. Dilani Fernando"'),
(31, N'content', N'principalMessage', N'"Choosing a preschool is an act of trust. When you visit, look at the children: are they busy, are they listened to, are they happy to be here? That is the standard we hold ourselves to every day. My door is open each morning, and I would love to meet your family."'),
(32, N'content', N'stats', N'["4 | caring teachers","2 | groups, Baby Class and Upper Class","3 | hours of learning every morning","1 | workbench for every child"]'),
(33, N'content', N'reasons', N'["Four teachers who know your child | Small groups with the same faces each day, so nothing gets missed.","Learning in Sinhala | Children feel at home in their own language, and practise English through play.","A workbench for every day | Daily tasks, words, stories and drawing, made by our own teachers.","You stay in the picture | See attendance, daily updates and the calendar in your parent portal."]'),
(34, N'content', N'growth', N'["Feel at home | A familiar teacher, a gentle settling-in plan and a calm routine come first.","Get curious | Children choose, touch, ask and test. We follow the question.","Practise together | Small groups build language, number sense and friendship through play.","Shine on their own | Children share their work, help others and walk into school with confidence."]'),
(35, N'content', N'safety', N'["Secure entry | A closed gate, a visitor log and named pick-up cards.","First aid | A teacher with first-aid training is present every morning.","Allergy plans | Each child’s plan is known by all four teachers.","Familiar faces | The same teachers are with your child every day.","Clean spaces | Toys and surfaces are cleaned daily.","Photo consent | We only publish photos of children when a parent has agreed."]'),
(36, N'content', N'steps', N'["Apply online | Fill in one form. It takes about ten minutes and needs no login.","Visit us | See the classrooms and meet the teacher.","Hear from us | We tell you our answer. You can also check it online at any time.","Get your login | When your child has a place, the teacher adds your child and gives you a login."]'),
(37, N'content', N'requirements', N'["Child is between 2 and 6 years old on the start date","Copy of the birth certificate","Immunisation record","Contact details for a parent or guardian","One emergency contact who is not a parent","Details of allergies or medical needs, if any"]'),
(38, N'content', N'faqs', N'["How do I get a login? | The teacher or the school office creates it and gives it to you. When you sign in, you see your own child or children.","How do we pay? | All payments are made in person at the preschool. This website never asks for money or card details.","Which language do you teach in? | Sinhala. Children also practise English every day.","What are the hours? | 8.30 am to 11.30 am, Monday to Friday.","Can we start in the middle of a term? | Yes, if there is a place in the right class.","What does Waitlisted mean? | The class is full right now. We will contact you in order as soon as a place opens.","How do you protect our information? | Only school staff can open your application. The online tracker never shows medical or contact details."]'),
(39, N'content', N'values', N'["Kindness | We speak gently and help first.","Curiosity | Every question deserves time.","Courage | Trying counts more than getting it right.","Respect | For people, for nature and for turns.","Joy | If nobody has laughed yet, we are not done."]'),
(40, N'content', N'day', N'["8.30 | Good morning circle | Shoes off, hugs done, hello song. Children choose how they want to be greeted: a wave, a high five or a dance.","9.00 | Choose and explore | Blocks, letters and puzzles. Teachers join in, ask questions and note what each child is working on.","9.40 | English through play | Picture cards, songs and small games on the workbench turn new English words into old friends.","10.10 | Snack and stories | A healthy snack, water and a story on the mat.","10.40 | Outside to play | Running, jumping, digging and watering the plants.","11.10 | Make something, then home | Paint, clay or paper. At 11.30 we share one good moment from the day with you at the gate."]');
SET IDENTITY_INSERT [SiteValues] OFF;

SET IDENTITY_INSERT [Programs] ON;
INSERT INTO [Programs] ([Id], [Slug], [Title], [AgeGroup], [Admission], [Color], [ClassInfo], [Description], [Image], [Order], [Objectives], [Activities], [Facilities], [Published], [CreatedAt]) VALUES
(1, N'baby-class', N'Baby Class', N'3 – 4 years', N'Open', N'blush', N'Monday to Friday, 8.30 – 11.30 am, in the Sinhala medium.', N'A gentle first step away from home, built on routine, songs and play.', N'/images/toddler-toys', 1, N'["Settle happily into a group","Share needs in words, in Sinhala","Say first English words","Build hand strength and balance"]', N'["Water and sand play","Songs and rhymes","Colouring","First English words"]', N'["Play area","Reading corner","Art table","Garden beds","Child-height washrooms"]', 1, DATEADD(minute, 555, CAST(DATEADD(day, -200, @today) AS datetime2(3)))),
(2, N'upper-class', N'Upper Class', N'4 – 5 years', N'Limited', N'sky', N'Monday to Friday, 8.30 – 11.30 am, in the Sinhala medium.', N'The year before school: first letters, numbers and the confidence to try hard things.', N'/images/drawing-class', 2, N'["Recognise Sinhala letters and write their name","Count and use numbers to 20","Use everyday English words","Work on a small project as a team"]', N'["Letter tracing","Counting games","English practice","Stories and show-and-tell"]', N'["Play area","Reading corner","Art table","Garden beds","Child-height washrooms"]', 1, DATEADD(minute, 555, CAST(DATEADD(day, -199, @today) AS datetime2(3))));
SET IDENTITY_INSERT [Programs] OFF;

SET IDENTITY_INSERT [Staff] ON;
INSERT INTO [Staff] ([Id], [Name], [Designation], [Qualification], [Department], [Bio], [Photo], [Experience], [Avatar], [Published], [CreatedAt]) VALUES
(1, N'Mrs. Dilani Fernando', N'Head Teacher, Baby Class', N'Diploma in Early Childhood Education', N'Teaching', N'Calm, patient and the keeper of the best lullabies in the building.', N'', 14, N'{"skin":2,"hair":0,"style":"bun","bg":"blush"}', 1, DATEADD(minute, 555, CAST(DATEADD(day, -300, @today) AS datetime2(3)))),
(2, N'Ms. Nadeesha Kumari', N'Teacher, Baby Class', N'Certificate in Preschool Education', N'Teaching', N'Turns cardboard boxes into castles before snack time.', N'', 6, N'{"skin":1,"hair":1,"style":"long","bg":"mint"}', 1, DATEADD(minute, 555, CAST(DATEADD(day, -299, @today) AS datetime2(3)))),
(3, N'Mrs. Priyanka Silva', N'Teacher, Upper Class', N'Diploma in Preschool Education', N'Teaching', N'Helps children go from first letters to first stories.', N'', 9, N'{"skin":3,"hair":0,"style":"long","bg":"sun"}', 1, DATEADD(minute, 555, CAST(DATEADD(day, -298, @today) AS datetime2(3)))),
(4, N'Ms. Sanduni Perera', N'English and Activities Teacher', N'Diploma in English', N'Teaching', N'Has a song for tidying up, washing hands and lost shoes.', N'', 5, N'{"skin":2,"hair":0,"style":"curly","bg":"sky"}', 1, DATEADD(minute, 555, CAST(DATEADD(day, -297, @today) AS datetime2(3))));
SET IDENTITY_INSERT [Staff] OFF;

SET IDENTITY_INSERT [Classes] ON;
INSERT INTO [Classes] ([Id], [Name], [Room], [Schedule], [ProgramId], [TeacherId], [Capacity], [Published], [CreatedAt]) VALUES
(1, N'Baby Class', N'Room 1', N'8.30 – 11.30 am', 1, 1, 20, 1, DATEADD(minute, 555, CAST(DATEADD(day, -180, @today) AS datetime2(3)))),
(2, N'Upper Class', N'Room 2', N'8.30 – 11.30 am', 2, 3, 24, 1, DATEADD(minute, 555, CAST(DATEADD(day, -180, @today) AS datetime2(3))));
SET IDENTITY_INSERT [Classes] OFF;

SET IDENTITY_INSERT [Activities] ON;
INSERT INTO [Activities] ([Id], [Title], [Category], [AgeGroup], [Frequency], [Color], [Summary], [Description], [Image], [Published], [CreatedAt]) VALUES
(1, N'Drawing and painting', N'Creative', N'All ages', N'3 times a week', N'lav', N'Big paper, real brushes and permission to make a mess.', N'Children move from finger paint to brushes, rollers and printing, and choose which pieces go on the gallery wall.', N'/images/paint-brushes', 1, DATEADD(minute, 555, CAST(DATEADD(day, -150, @today) AS datetime2(3)))),
(2, N'Music and dancing', N'Creative', N'All ages', N'Twice a week', N'blush', N'Songs, simple instruments and lots of room to spin.', N'We learn rhythm by clapping, shaking and stamping, and end each week with a short dance circle.', N'/images/piano', 1, DATEADD(minute, 555, CAST(DATEADD(day, -149, @today) AS datetime2(3)))),
(3, N'Storytelling', N'Language', N'All ages', N'Every day', N'sky', N'Stories told aloud, acted out and retold by the children.', N'Picture books, puppets and the story basket help children listen, predict and invent their own endings.', N'/images/reading-boy', 1, DATEADD(minute, 555, CAST(DATEADD(day, -148, @today) AS datetime2(3)))),
(4, N'Outdoor games', N'Physical', N'All ages', N'Every day', N'mint', N'Running, jumping and chasing in the fresh air.', N'Ball games, balance trails and free play build strong bodies and even stronger friendships.', N'/images/hero-jump', 1, DATEADD(minute, 555, CAST(DATEADD(day, -147, @today) AS datetime2(3)))),
(5, N'Gardening', N'Nature', N'3 – 6 years', N'Weekly', N'mint', N'Plant it, water it, wait for it, eat it.', N'Each class looks after its own bed in the kitchen garden, from seed to snack plate.', N'/images/seedlings', 1, DATEADD(minute, 555, CAST(DATEADD(day, -146, @today) AS datetime2(3)))),
(6, N'Educational games', N'Thinking', N'3 – 6 years', N'Every day', N'sun', N'Puzzles, letters and numbers you can hold in your hand.', N'Hands-on games introduce sounds, shapes, counting and sorting without worksheets.', N'/images/letters-table', 1, DATEADD(minute, 555, CAST(DATEADD(day, -145, @today) AS datetime2(3)))),
(7, N'Craft activities', N'Creative', N'3 – 6 years', N'Twice a week', N'sun', N'Snip, stick, fold and build.', N'Recycled boxes, leaves, fabric and paper become puppets, masks and whole cardboard towns.', N'/images/craft-table', 1, DATEADD(minute, 555, CAST(DATEADD(day, -144, @today) AS datetime2(3)))),
(8, N'Group activities', N'Social', N'3 – 6 years', N'Every day', N'sky', N'Small teams, shared plans, one tall tower.', N'Working together on a shared goal teaches turn-taking, patience and how to cheer for a friend.', N'/images/stacking', 1, DATEADD(minute, 555, CAST(DATEADD(day, -143, @today) AS datetime2(3)))),
(9, N'Celebrations', N'Social', N'All ages', N'Through the year', N'blush', N'Birthdays, festivals and the last day of term.', N'We mark festivals from many cultures with food, music and family visitors.', N'/images/balloons', 1, DATEADD(minute, 555, CAST(DATEADD(day, -142, @today) AS datetime2(3))));
SET IDENTITY_INSERT [Activities] OFF;

SET IDENTITY_INSERT [Events] ON;
INSERT INTO [Events] ([Id], [Slug], [Title], [Category], [StartTime], [EndTime], [Location], [Description], [Image], [Date], [Published], [CreatedAt]) VALUES
(1, N'open-morning-for-new-families', N'Open Morning for New Families', N'School visit', N'09:00', N'11:30', N'All classrooms', N'Meet the teachers, see the classrooms and let your child play while you ask us anything.', N'/images/apple-desk', (SELECT SchoolDay FROM #days WHERE Offset = 9), 1, DATEADD(minute, 555, CAST(DATEADD(day, -31, @today) AS datetime2(3)))),
(2, N'little-artists-exhibition', N'Little Artists Exhibition', N'Exhibition', N'10:00', N'12:00', N'Art studio', N'Paintings, prints and clay from every class. Each child will guide their family around their own work.', N'/images/watercolour', (SELECT SchoolDay FROM #days WHERE Offset = 18), 1, DATEADD(minute, 555, CAST(DATEADD(day, -22, @today) AS datetime2(3)))),
(3, N'annual-sports-day', N'Annual Sports Day', N'Sports', N'08:30', N'12:30', N'School playground', N'Bean-bag relays, the parents’ race and a medal for every child. Hats and water bottles, please.', N'/images/sprinkler', (SELECT SchoolDay FROM #days WHERE Offset = 31), 1, DATEADD(minute, 555, CAST(DATEADD(day, -9, @today) AS datetime2(3)))),
(4, N'storybook-dress-up-day', N'Storybook Dress-Up Day', N'Special activity', N'08:30', N'11:30', N'All classrooms', N'Come as a favourite character. Homemade costumes are the best kind.', N'/images/dress-up', (SELECT SchoolDay FROM #days WHERE Offset = 44), 1, DATEADD(minute, 555, CAST(DATEADD(day, 4, @today) AS datetime2(3)))),
(5, N'parent-workshop-talking-through-tantrums', N'Parent Workshop: Talking Through Tantrums', N'Workshop', N'16:00', N'17:15', N'Main hall', N'A relaxed session on helping small children with big feelings. Children are welcome to play next door.', N'/images/friends-letters', (SELECT SchoolDay FROM #days WHERE Offset = 52), 1, DATEADD(minute, 555, CAST(DATEADD(day, 12, @today) AS datetime2(3)))),
(6, N'garden-harvest-picnic', N'Garden Harvest Picnic', N'Celebration', N'09:30', N'11:30', N'Kitchen garden', N'We picked, washed and shared the vegetables the children planted at the start of term.', N'/images/sprout-pots', (SELECT SchoolDay FROM #days WHERE Offset = -16), 1, DATEADD(minute, 555, CAST(DATEADD(day, -56, @today) AS datetime2(3)))),
(7, N'autumn-nature-walk', N'Autumn Nature Walk', N'Outing', N'09:00', N'11:00', N'Neighbourhood park', N'Leaf collecting, bark rubbing and a very long conversation about one snail.', N'/images/leaves', (SELECT SchoolDay FROM #days WHERE Offset = -34), 1, DATEADD(minute, 555, CAST(DATEADD(day, -74, @today) AS datetime2(3)))),
(8, N'balloon-day-concert', N'Balloon Day Concert', N'Concert', N'10:00', N'11:30', N'Main hall', N'Six songs, three dances and a standing ovation from the grandparents.', N'/images/balloons', (SELECT SchoolDay FROM #days WHERE Offset = -58), 1, DATEADD(minute, 555, CAST(DATEADD(day, -98, @today) AS datetime2(3)))),
(9, N'first-day-welcome-party', N'First Day Welcome Party', N'Celebration', N'08:30', N'10:30', N'School playground', N'New and returning children met their teachers and planted a friendship tree.', N'/images/friends', (SELECT SchoolDay FROM #days WHERE Offset = -95), 1, DATEADD(minute, 555, CAST(DATEADD(day, -135, @today) AS datetime2(3))));
SET IDENTITY_INSERT [Events] OFF;

SET IDENTITY_INSERT [Announcements] ON;
INSERT INTO [Announcements] ([Id], [Title], [Category], [Body], [Date], [Pinned], [Published], [CreatedAt]) VALUES
(1, N'Applications open for January ' + @nextYear + N'', N'Important', N'Applications for the next intake are now open. Call or visit us to join. Families with a child already at SRS have priority until the end of the month.', DATEADD(day, -2, @today), 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -2, @today) AS datetime2(3)))),
(2, N'Holiday notice: school closed', N'Holiday', N'The preschool will be closed for the public holiday. Classes return to normal the next working day.', DATEADD(day, 4, @today), 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, 0, @today) AS datetime2(3)))),
(3, N'New pick-up gate', N'General', N'Pick-up at 11.30 now uses the garden gate. Please bring your collection card.', DATEADD(day, -6, @today), 0, 1, DATEADD(minute, 555, CAST(DATEADD(day, -6, @today) AS datetime2(3)))),
(4, N'Sun hats, please', N'General', N'It is getting warm outside. Send a named sun hat and a water bottle every day.', DATEADD(day, -12, @today), 0, 1, DATEADD(minute, 555, CAST(DATEADD(day, -12, @today) AS datetime2(3)))),
(5, N'Class photo permissions', N'Important', N'Please confirm your photo consent choice in the parent portal. We only publish photos where a parent has agreed.', DATEADD(day, -20, @today), 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -20, @today) AS datetime2(3))));
SET IDENTITY_INSERT [Announcements] OFF;

SET IDENTITY_INSERT [GalleryCategories] ON;
INSERT INTO [GalleryCategories] ([Id], [Name]) VALUES
(1, N'Classroom Activities'),
(2, N'Outdoor Activities'),
(3, N'Sports Day'),
(4, N'Concerts'),
(5, N'Celebrations'),
(6, N'Educational Activities'),
(7, N'Art and Craft'),
(8, N'Special Events');
SET IDENTITY_INSERT [GalleryCategories] OFF;

SET IDENTITY_INSERT [GalleryItems] ON;
INSERT INTO [GalleryItems] ([Id], [Title], [Type], [VideoUrl], [Image], [CategoryId], [ConsentConfirmed], [Published], [CreatedAt]) VALUES
(1, N'Colour everywhere', N'image', N'', N'/images/paint-girl', 7, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -1, @today) AS datetime2(3)))),
(2, N'Up the big slide', N'image', N'', N'/images/playground', 2, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -4, @today) AS datetime2(3)))),
(3, N'Reading by the window', N'image', N'', N'/images/reading-girl', 1, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -7, @today) AS datetime2(3)))),
(4, N'Catch!', N'image', N'', N'/images/hero-jump', 3, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -10, @today) AS datetime2(3)))),
(5, N'A table full of ideas', N'image', N'', N'/images/craft-table', 7, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -13, @today) AS datetime2(3)))),
(6, N'Boots on, rain or shine', N'image', N'', N'/images/rain-boots', 2, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -16, @today) AS datetime2(3)))),
(7, N'Festival costumes', N'image', N'', N'/images/class-group', 4, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -19, @today) AS datetime2(3)))),
(8, N'Letters you can hold', N'image', N'', N'/images/letters-table', 6, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -22, @today) AS datetime2(3)))),
(9, N'Balloon ceiling', N'image', N'', N'/images/balloons', 5, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -25, @today) AS datetime2(3)))),
(10, N'Best friends', N'image', N'', N'/images/friends', 8, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -28, @today) AS datetime2(3)))),
(11, N'First seedlings', N'image', N'', N'/images/seedlings', 6, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -31, @today) AS datetime2(3)))),
(12, N'Sprinkler dash', N'image', N'', N'/images/sprinkler', 3, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -34, @today) AS datetime2(3)))),
(13, N'Everyone draws', N'image', N'', N'/images/drawing-class', 1, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -37, @today) AS datetime2(3)))),
(14, N'Bricks, bricks, bricks', N'image', N'', N'/images/bricks', 1, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -40, @today) AS datetime2(3)))),
(15, N'Off on an outing', N'image', N'', N'/images/backpacks', 8, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -43, @today) AS datetime2(3)))),
(16, N'Snap!', N'image', N'', N'/images/camera-play', 1, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -46, @today) AS datetime2(3)))),
(17, N'Paint day', N'image', N'', N'/images/finger-paint', 7, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -49, @today) AS datetime2(3)))),
(18, N'Hero day', N'image', N'', N'/images/dress-up', 5, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -52, @today) AS datetime2(3)))),
(19, N'Word blocks', N'image', N'', N'/images/wood-blocks', 6, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -55, @today) AS datetime2(3)))),
(20, N'Leaf collection', N'image', N'', N'/images/leaves', 2, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -58, @today) AS datetime2(3)))),
(21, N'Music corner', N'image', N'', N'/images/piano', 4, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -61, @today) AS datetime2(3)))),
(22, N'One more on top', N'image', N'', N'/images/stacking', 6, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -64, @today) AS datetime2(3)))),
(23, N'Hide and seek', N'image', N'', N'/images/hide-seek', 2, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -67, @today) AS datetime2(3)))),
(24, N'Super strong', N'image', N'', N'/images/strong-boy', 3, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -70, @today) AS datetime2(3)))),
(25, N'A week in the art studio', N'video', N'/videos/art-week.mp4', N'/images/finger-paint', 7, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -5, @today) AS datetime2(3)))),
(26, N'Outside all day', N'video', N'/videos/outdoor-day.mp4', N'/images/hero-jump', 2, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -6, @today) AS datetime2(3)))),
(27, N'Learning through play', N'video', N'/videos/learning-play.mp4', N'/images/letters-table', 6, 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -7, @today) AS datetime2(3))));
SET IDENTITY_INSERT [GalleryItems] OFF;

SET IDENTITY_INSERT [Testimonials] ON;
INSERT INTO [Testimonials] ([Id], [ParentName], [ChildClass], [Review], [Photo], [Status], [Rating], [ClassConsent], [CreatedAt]) VALUES
(1, N'Ishara M.', N'Baby Class', N'Our son used to hold on to my leg at every drop-off. By week three he was waving me away from the gate.', N'', N'Approved', 5, 1, DATEADD(minute, 555, CAST(DATEADD(day, -3, @today) AS datetime2(3)))),
(2, N'Rashid A.', N'Upper Class', N'The teachers notice everything. They spotted that our daughter loves patterns and built a whole week around it.', N'', N'Approved', 5, 1, DATEADD(minute, 555, CAST(DATEADD(day, -15, @today) AS datetime2(3)))),
(3, N'Nimali S.', N'Baby Class', N'I get honest answers, not just nice ones. That matters when you leave a two-year-old with someone.', N'', N'Approved', 5, 1, DATEADD(minute, 555, CAST(DATEADD(day, -27, @today) AS datetime2(3)))),
(4, N'Daniel P.', N'Upper Class', N'She started school already able to write her name, but what I value more is that she asks for help kindly.', N'', N'Approved', 4, 1, DATEADD(minute, 555, CAST(DATEADD(day, -39, @today) AS datetime2(3)))),
(5, N'Shalini K.', N'Baby Class', N'The garden is magic. He now eats spinach, provided he grew it.', N'', N'Approved', 5, 1, DATEADD(minute, 555, CAST(DATEADD(day, -51, @today) AS datetime2(3)))),
(6, N'Amaya R.', N'', N'Lovely open morning. We felt welcome from the first minute.', N'', N'Pending', 4, 0, DATEADD(minute, 555, CAST(DATEADD(day, -63, @today) AS datetime2(3)))),
(7, N'Test entry', N'', N'asdf asdf', N'', N'Rejected', 1, 0, DATEADD(minute, 555, CAST(DATEADD(day, -75, @today) AS datetime2(3))));
SET IDENTITY_INSERT [Testimonials] OFF;

SET IDENTITY_INSERT [Sections] ON;
INSERT INTO [Sections] ([Id], [Builtin], [Title], [Kind], [ShowOn], [Text], [Image], [PlayType], [VideoUrl], [Color], [ButtonPage], [ButtonLabel], [ButtonUrl], [ClassId], [CategoryId], [Items], [Order], [Published], [CreatedAt]) VALUES
(1, N'classes', N'Two happy classes', N'Ready-made', N'Main home page', N'8.30 to 11.30 every weekday morning, in Sinhala, with English practice every day.', N'', N'All types', N'', N'sky', N'none', N'', N'', NULL, NULL, N'[]', 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -20, @today) AS datetime2(3)))),
(2, N'calendar', N'School calendar', N'Ready-made', N'Main home page', N'Holidays, special events and news from the teachers.', N'', N'All types', N'', N'sky', N'none', N'', N'', NULL, NULL, N'[]', 2, 1, DATEADD(minute, 555, CAST(DATEADD(day, -19, @today) AS datetime2(3)))),
(3, N'workbench', N'A workbench for little hands', N'Ready-made', N'Main home page', N'Our teachers put new things on the bench every day. Children learn, practise English and play, at preschool or at home.', N'', N'All types', N'', N'sky', N'none', N'', N'', NULL, NULL, N'[]', 3, 1, DATEADD(minute, 555, CAST(DATEADD(day, -18, @today) AS datetime2(3)))),
(4, N'day', N'A day at SRS', N'Ready-made', N'Main home page', N'Pick a time to see what your child might be doing.', N'', N'All types', N'', N'sky', N'none', N'', N'', NULL, NULL, N'[]', 4, 1, DATEADD(minute, 555, CAST(DATEADD(day, -17, @today) AS datetime2(3)))),
(5, N'gallery', N'Little moments, big smiles', N'Ready-made', N'Main home page', N'', N'', N'All types', N'', N'sky', N'none', N'', N'', NULL, NULL, N'[]', 5, 1, DATEADD(minute, 555, CAST(DATEADD(day, -16, @today) AS datetime2(3)))),
(6, N'teachers', N'Meet the people your child will love', N'Ready-made', N'Main home page', N'Qualified, patient and very good at finding lost shoes.', N'', N'All types', N'', N'sky', N'none', N'', N'', NULL, NULL, N'[]', 6, 1, DATEADD(minute, 555, CAST(DATEADD(day, -15, @today) AS datetime2(3)))),
(7, N'apply', N'Come and see a morning at SRS', N'Ready-made', N'Main home page', N'', N'', N'All types', N'', N'sky', N'none', N'', N'', NULL, NULL, N'[]', 7, 1, DATEADD(minute, 555, CAST(DATEADD(day, -14, @today) AS datetime2(3)))),
(8, N'find', N'Find us', N'Ready-made', N'Main home page', N'', N'', N'All types', N'', N'sky', N'none', N'', N'', NULL, NULL, N'[]', 8, 1, DATEADD(minute, 555, CAST(DATEADD(day, -13, @today) AS datetime2(3)))),
(9, N'', N'Try this at home', N'Cards', N'Parents’ home', N'Three small ideas for this week.', N'', N'All types', N'', N'mint', N'none', N'', N'', NULL, NULL, N'["Count the spoons | Set the table together and count aloud | 🥄","Name five colours | Look out of the window and say them in English | 🌈","Read one story | Let your child turn the pages | 📖"]', 9, 1, DATEADD(minute, 555, CAST(DATEADD(day, -12, @today) AS datetime2(3)))),
(10, N'', N'Our little garden', N'Picture and text', N'Both', N'The children planted beans and water them every morning. Come and see how tall they are.', N'/images/sprout-pots', N'All types', N'', N'sun', N'none', N'', N'', NULL, NULL, N'[]', 10, 0, DATEADD(minute, 555, CAST(DATEADD(day, -11, @today) AS datetime2(3))));
SET IDENTITY_INSERT [Sections] OFF;

SET IDENTITY_INSERT [Parents] ON;
INSERT INTO [Parents] ([Id], [Name], [Email], [Phone], [Address], [Relationship], [Status], [PhotoConsent], [CreatedAt]) VALUES
(1, N'Ruwani Perera', N'parent@srs.example', N'+94 77 000 1000', N'10 Sample Lane, Colombo', N'Mother', N'Active', 1, DATEADD(minute, 555, CAST(DATEADD(day, -4, @today) AS datetime2(3)))),
(2, N'Mark Fernando', N'mark.fernando1@mail.example', N'+94 77 000 1037', N'11 Sample Lane, Colombo', N'Father', N'Active', 1, DATEADD(minute, 555, CAST(DATEADD(day, -12, @today) AS datetime2(3)))),
(3, N'Nadia Nizam', N'nadia.nizam2@mail.example', N'+94 77 000 1074', N'12 Sample Lane, Colombo', N'Mother', N'Active', 1, DATEADD(minute, 555, CAST(DATEADD(day, -20, @today) AS datetime2(3)))),
(4, N'Chamara Silva', N'chamara.silva3@mail.example', N'+94 77 000 1111', N'13 Sample Lane, Colombo', N'Mother', N'Active', 0, DATEADD(minute, 555, CAST(DATEADD(day, -28, @today) AS datetime2(3)))),
(5, N'Sanduni Raman', N'sanduni.raman4@mail.example', N'+94 77 000 1148', N'14 Sample Lane, Colombo', N'Father', N'Active', 1, DATEADD(minute, 555, CAST(DATEADD(day, -36, @today) AS datetime2(3)))),
(6, N'Suresh Joseph', N'suresh.joseph5@mail.example', N'+94 77 000 1185', N'15 Sample Lane, Colombo', N'Mother', N'Active', 1, DATEADD(minute, 555, CAST(DATEADD(day, -44, @today) AS datetime2(3)))),
(7, N'Lakshmi Kumar', N'lakshmi.kumar6@mail.example', N'+94 77 000 1222', N'16 Sample Lane, Colombo', N'Mother', N'Active', 1, DATEADD(minute, 555, CAST(DATEADD(day, -52, @today) AS datetime2(3)))),
(8, N'Amal Hassan', N'amal.hassan7@mail.example', N'+94 77 000 1259', N'17 Sample Lane, Colombo', N'Father', N'Active', 0, DATEADD(minute, 555, CAST(DATEADD(day, -60, @today) AS datetime2(3)))),
(9, N'Meena Bandara', N'meena.bandara8@mail.example', N'+94 77 000 1296', N'18 Sample Lane, Colombo', N'Mother', N'Inactive', 1, DATEADD(minute, 555, CAST(DATEADD(day, -68, @today) AS datetime2(3)))),
(10, N'Peter Dias', N'peter.dias9@mail.example', N'+94 77 000 1333', N'19 Sample Lane, Colombo', N'Mother', N'Active', 1, DATEADD(minute, 555, CAST(DATEADD(day, -76, @today) AS datetime2(3)))),
(11, N'Farah Cooray', N'farah.cooray10@mail.example', N'+94 77 000 1370', N'20 Sample Lane, Colombo', N'Father', N'Active', 1, DATEADD(minute, 555, CAST(DATEADD(day, -84, @today) AS datetime2(3)))),
(12, N'Omar Rizwan', N'omar.rizwan11@mail.example', N'+94 77 000 1407', N'21 Sample Lane, Colombo', N'Mother', N'Active', 0, DATEADD(minute, 555, CAST(DATEADD(day, -92, @today) AS datetime2(3)))),
(13, N'Ruwani Perera', N'ruwani.perera12@mail.example', N'+94 77 000 1444', N'22 Sample Lane, Colombo', N'Mother', N'Active', 1, DATEADD(minute, 555, CAST(DATEADD(day, -100, @today) AS datetime2(3)))),
(14, N'Mark Fernando', N'mark.fernando13@mail.example', N'+94 77 000 1481', N'23 Sample Lane, Colombo', N'Father', N'Active', 1, DATEADD(minute, 555, CAST(DATEADD(day, -108, @today) AS datetime2(3)))),
(15, N'Nadia Nizam', N'nadia.nizam14@mail.example', N'+94 77 000 1518', N'24 Sample Lane, Colombo', N'Mother', N'Active', 1, DATEADD(minute, 555, CAST(DATEADD(day, -116, @today) AS datetime2(3)))),
(16, N'Chamara Silva', N'chamara.silva15@mail.example', N'+94 77 000 1555', N'25 Sample Lane, Colombo', N'Mother', N'Active', 0, DATEADD(minute, 555, CAST(DATEADD(day, -124, @today) AS datetime2(3)))),
(17, N'Sanduni Raman', N'sanduni.raman16@mail.example', N'+94 77 000 1592', N'26 Sample Lane, Colombo', N'Father', N'Active', 1, DATEADD(minute, 555, CAST(DATEADD(day, -132, @today) AS datetime2(3)))),
(18, N'Suresh Joseph', N'suresh.joseph17@mail.example', N'+94 77 000 1629', N'27 Sample Lane, Colombo', N'Mother', N'Inactive', 1, DATEADD(minute, 555, CAST(DATEADD(day, -140, @today) AS datetime2(3)))),
(19, N'Kasun Jayasuriya', N'newparent@srs.example', N'+94 77 000 9000', N'', N'Father', N'Active', 0, DATEADD(minute, 135, CAST(DATEADD(day, 0, @today) AS datetime2(3))));
SET IDENTITY_INSERT [Parents] OFF;

SET IDENTITY_INSERT [Accounts] ON;
INSERT INTO [Accounts] ([Id], [Name], [Email], [Role], [Status], [ParentId], [PasswordHash], [SecurityStamp], [FailedLogins], [CreatedAt]) VALUES
(1, N'Ruwani Perera', N'parent@srs.example', N'Parent', N'Active', 1, N'AQAAAAIAAYagAAAAEOKzLx+a094hsOAWUl6CW/KJfJvnKooQoL2pW2+vzth0eObO9ynYuvCe+9ul1Tv3Wg==', REPLACE(CONVERT(nvarchar(36), NEWID()), '-', ''), 0, DATEADD(minute, 555, CAST(DATEADD(day, -320, @today) AS datetime2(3)))),
(2, N'Kasun Jayasuriya', N'newparent@srs.example', N'Parent', N'Active', 19, N'AQAAAAIAAYagAAAAEGzlYUjHKh/PWpvT42avfgGEmHjuhtOpOZDWWslgvSiR9myheDuzokrxdpCJelBA1g==', REPLACE(CONVERT(nvarchar(36), NEWID()), '-', ''), 0, DATEADD(minute, 555, CAST(DATEADD(day, -319, @today) AS datetime2(3)))),
(3, N'School Admin', N'admin@srs.example', N'Super Admin', N'Active', NULL, N'AQAAAAIAAYagAAAAEJSKsdu90pTBM3WMtl1x6mErlF6r4kR9p1XU1yFnoheixq9Sx4bAhqA408pykeuTXA==', REPLACE(CONVERT(nvarchar(36), NEWID()), '-', ''), 0, DATEADD(minute, 555, CAST(DATEADD(day, -318, @today) AS datetime2(3)))),
(4, N'Dilani Fernando', N'teacher@srs.example', N'Teacher', N'Active', NULL, N'AQAAAAIAAYagAAAAED+s1SbWpWYjafHVVz++28kEcCnNVtetG3QdUNlvbKeOmQySWVo9+/fXF3odnptM+g==', REPLACE(CONVERT(nvarchar(36), NEWID()), '-', ''), 0, DATEADD(minute, 555, CAST(DATEADD(day, -317, @today) AS datetime2(3)))),
(5, N'Office Admissions', N'admissions@srs.example', N'Admissions Officer', N'Active', NULL, N'AQAAAAIAAYagAAAAEGxL5R1vermPUjrtA+a8ENDmEFuKUQoJuKYKNkPUI+cTlDpAguBlE3gp69hVulyn7Q==', REPLACE(CONVERT(nvarchar(36), NEWID()), '-', ''), 0, DATEADD(minute, 555, CAST(DATEADD(day, -316, @today) AS datetime2(3)))),
(6, N'Website Editor', N'editor@srs.example', N'Content Editor', N'Active', NULL, N'AQAAAAIAAYagAAAAEEAiFslmfJ4qcqBFAHCLLcIJTIxzzexv91/hWKKn36ofm6ixihmsgO2HAFIg2II/Dg==', REPLACE(CONVERT(nvarchar(36), NEWID()), '-', ''), 0, DATEADD(minute, 555, CAST(DATEADD(day, -315, @today) AS datetime2(3))));
SET IDENTITY_INSERT [Accounts] OFF;

SET IDENTITY_INSERT [Students] ON;
INSERT INTO [Students] ([Id], [Name], [Gender], [EmergencyContact], [Status], [MedicalNotes], [DateOfBirth], [EnrolledOn], [ClassId], [ParentId], [CreatedAt]) VALUES
(1, N'Maya Perera', N'Girl', N'+94 77 000 2000', N'Active', N'Mild peanut allergy', DATEADD(day, -1150, @today), DATEADD(day, -300, @today), 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -300, @today) AS datetime2(3)))),
(2, N'Nethmi Fernando', N'Boy', N'+94 77 000 2011', N'Active', N'', DATEADD(day, -1247, @today), DATEADD(day, -291, @today), 2, 2, DATEADD(minute, 555, CAST(DATEADD(day, -291, @today) AS datetime2(3)))),
(3, N'Vihan Nizam', N'Girl', N'+94 77 000 2022', N'Active', N'', DATEADD(day, -1344, @today), DATEADD(day, -282, @today), 1, 3, DATEADD(minute, 555, CAST(DATEADD(day, -282, @today) AS datetime2(3)))),
(4, N'Senuri Silva', N'Boy', N'+94 77 000 2033', N'Active', N'', DATEADD(day, -1441, @today), DATEADD(day, -273, @today), 2, 4, DATEADD(minute, 555, CAST(DATEADD(day, -273, @today) AS datetime2(3)))),
(5, N'Rayan Raman', N'Girl', N'+94 77 000 2044', N'Active', N'', DATEADD(day, -1538, @today), DATEADD(day, -264, @today), 1, 5, DATEADD(minute, 555, CAST(DATEADD(day, -264, @today) AS datetime2(3)))),
(6, N'Ela Joseph', N'Boy', N'+94 77 000 2055', N'Active', N'', DATEADD(day, -1635, @today), DATEADD(day, -255, @today), 2, 6, DATEADD(minute, 555, CAST(DATEADD(day, -255, @today) AS datetime2(3)))),
(7, N'Dinuk Kumar', N'Girl', N'+94 77 000 2066', N'Active', N'Mild peanut allergy', DATEADD(day, -1732, @today), DATEADD(day, -246, @today), 1, 7, DATEADD(minute, 555, CAST(DATEADD(day, -246, @today) AS datetime2(3)))),
(8, N'Hiruni Hassan', N'Boy', N'+94 77 000 2077', N'Active', N'', DATEADD(day, -1179, @today), DATEADD(day, -237, @today), 2, 8, DATEADD(minute, 555, CAST(DATEADD(day, -237, @today) AS datetime2(3)))),
(9, N'Imran Bandara', N'Girl', N'+94 77 000 2088', N'Active', N'', DATEADD(day, -1276, @today), DATEADD(day, -228, @today), 1, 9, DATEADD(minute, 555, CAST(DATEADD(day, -228, @today) AS datetime2(3)))),
(10, N'Zara Dias', N'Boy', N'+94 77 000 2099', N'Active', N'', DATEADD(day, -1373, @today), DATEADD(day, -219, @today), 2, 10, DATEADD(minute, 555, CAST(DATEADD(day, -219, @today) AS datetime2(3)))),
(11, N'Leo Cooray', N'Girl', N'+94 77 000 2110', N'Withdrawn', N'', DATEADD(day, -1470, @today), DATEADD(day, -210, @today), 1, 11, DATEADD(minute, 555, CAST(DATEADD(day, -210, @today) AS datetime2(3)))),
(12, N'Sanuli Rizwan', N'Boy', N'+94 77 000 2121', N'Active', N'', DATEADD(day, -1567, @today), DATEADD(day, -201, @today), 2, 12, DATEADD(minute, 555, CAST(DATEADD(day, -201, @today) AS datetime2(3)))),
(13, N'Kavya Perera', N'Girl', N'+94 77 000 2132', N'Active', N'Mild peanut allergy', DATEADD(day, -1664, @today), DATEADD(day, -192, @today), 1, 13, DATEADD(minute, 555, CAST(DATEADD(day, -192, @today) AS datetime2(3)))),
(14, N'Ayesha Fernando', N'Boy', N'+94 77 000 2143', N'Active', N'', DATEADD(day, -1761, @today), DATEADD(day, -183, @today), 2, 14, DATEADD(minute, 555, CAST(DATEADD(day, -183, @today) AS datetime2(3)))),
(15, N'Noah Nizam', N'Girl', N'+94 77 000 2154', N'Active', N'', DATEADD(day, -1208, @today), DATEADD(day, -174, @today), 1, 15, DATEADD(minute, 555, CAST(DATEADD(day, -174, @today) AS datetime2(3)))),
(16, N'Yusuf Silva', N'Boy', N'+94 77 000 2165', N'Active', N'', DATEADD(day, -1305, @today), DATEADD(day, -165, @today), 2, 16, DATEADD(minute, 555, CAST(DATEADD(day, -165, @today) AS datetime2(3)))),
(17, N'Sahan Raman', N'Girl', N'+94 77 000 2176', N'Active', N'', DATEADD(day, -1402, @today), DATEADD(day, -156, @today), 1, 17, DATEADD(minute, 555, CAST(DATEADD(day, -156, @today) AS datetime2(3)))),
(18, N'Aarav Joseph', N'Boy', N'+94 77 000 2187', N'Active', N'', DATEADD(day, -1499, @today), DATEADD(day, -147, @today), 2, 18, DATEADD(minute, 555, CAST(DATEADD(day, -147, @today) AS datetime2(3)))),
(19, N'Amelia Perera', N'Girl', N'+94 77 000 2198', N'Active', N'Mild peanut allergy', DATEADD(day, -1596, @today), DATEADD(day, -138, @today), 2, 1, DATEADD(minute, 555, CAST(DATEADD(day, -138, @today) AS datetime2(3)))),
(20, N'Tara Fernando', N'Boy', N'+94 77 000 2209', N'Active', N'', DATEADD(day, -1693, @today), DATEADD(day, -129, @today), 1, 2, DATEADD(minute, 555, CAST(DATEADD(day, -129, @today) AS datetime2(3)))),
(21, N'Maya Nizam', N'Girl', N'+94 77 000 2220', N'Active', N'', DATEADD(day, -1790, @today), DATEADD(day, -120, @today), 2, 3, DATEADD(minute, 555, CAST(DATEADD(day, -120, @today) AS datetime2(3)))),
(22, N'Nethmi Silva', N'Boy', N'+94 77 000 2231', N'Withdrawn', N'', DATEADD(day, -1237, @today), DATEADD(day, -111, @today), 1, 4, DATEADD(minute, 555, CAST(DATEADD(day, -111, @today) AS datetime2(3)))),
(23, N'Vihan Raman', N'Girl', N'+94 77 000 2242', N'Active', N'', DATEADD(day, -1334, @today), DATEADD(day, -102, @today), 2, 5, DATEADD(minute, 555, CAST(DATEADD(day, -102, @today) AS datetime2(3)))),
(24, N'Senuri Joseph', N'Boy', N'+94 77 000 2253', N'Active', N'', DATEADD(day, -1431, @today), DATEADD(day, -93, @today), 1, 6, DATEADD(minute, 555, CAST(DATEADD(day, -93, @today) AS datetime2(3))));
SET IDENTITY_INSERT [Students] OFF;

SET IDENTITY_INSERT [Admissions] ON;
INSERT INTO [Admissions] ([Id], [Reference], [ChildName], [Gender], [PreviousSchool], [GuardianName], [Relationship], [Email], [Phone], [Address], [EmergencyName], [EmergencyPhone], [EmergencyRelationship], [Allergies], [MedicalNotes], [Status], [DateOfBirth], [StartDate], [ProgramId], [ParentId], [PhotoConsent], [CreatedAt]) VALUES
(1, N'SRS-' + @year + N'-58213', N'Aarav Perera', N'Girl', N'Sample Playgroup', N'Ruwani Perera', N'Mother', N'parent@srs.example', N'+94 77 000 3000', N'20 Sample Avenue, Colombo', N'Chamara Perera', N'+94 77 000 5000', N'Aunt', N'Peanuts', N'Carries an inhaler', N'Under Review', DATEADD(day, -1150, @today), CAST(@nextYear + N'-01-06' AS date), 1, 1, 0, DATEADD(minute, 555, CAST(DATEADD(day, -1, @today) AS datetime2(3)))),
(2, N'SRS-' + @year + N'-66132', N'Dinuk Joseph', N'Boy', N'', N'Omar Joseph', N'Father', N'omar.joseph1@mail.example', N'+94 77 000 3013', N'21 Sample Avenue, Colombo', N'Meena Joseph', N'+94 77 000 5017', N'Aunt', N'', N'', N'Pending', DATEADD(day, -1221, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -2, @today) AS datetime2(3)))),
(3, N'SRS-' + @year + N'-74051', N'Yusuf Cooray', N'Girl', N'', N'Farah Cooray', N'Mother', N'farah.cooray2@mail.example', N'+94 77 000 3026', N'22 Sample Avenue, Colombo', N'Mark Cooray', N'+94 77 000 5034', N'Aunt', N'', N'', N'Pending', DATEADD(day, -1292, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -13, @today) AS datetime2(3)))),
(4, N'SRS-' + @year + N'-81970', N'Rayan Silva', N'Boy', N'', N'Peter Silva', N'Mother', N'peter.silva3@mail.example', N'+94 77 000 3039', N'23 Sample Avenue, Colombo', N'Lakshmi Silva', N'+94 77 000 5051', N'Aunt', N'', N'', N'Approved', DATEADD(day, -1363, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 0, DATEADD(minute, 555, CAST(DATEADD(day, -19, @today) AS datetime2(3)))),
(5, N'SRS-' + @year + N'-89889', N'Ayesha Bandara', N'Girl', N'', N'Meena Bandara', N'Father', N'meena.bandara4@mail.example', N'+94 77 000 3052', N'24 Sample Avenue, Colombo', N'Omar Bandara', N'+94 77 000 5068', N'Aunt', N'', N'', N'Rejected', DATEADD(day, -1434, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -17, @today) AS datetime2(3)))),
(6, N'SRS-' + @year + N'-97808', N'Vihan Fernando', N'Boy', N'Sample Playgroup', N'Amal Fernando', N'Mother', N'amal.fernando5@mail.example', N'+94 77 000 3065', N'25 Sample Avenue, Colombo', N'Sanduni Fernando', N'+94 77 000 5085', N'Aunt', N'', N'', N'Under Review', DATEADD(day, -1505, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -23, @today) AS datetime2(3)))),
(7, N'SRS-' + @year + N'-15727', N'Sanuli Kumar', N'Girl', N'', N'Lakshmi Kumar', N'Mother', N'lakshmi.kumar6@mail.example', N'+94 77 000 3078', N'26 Sample Avenue, Colombo', N'Peter Kumar', N'+94 77 000 5102', N'Aunt', N'Peanuts', N'', N'Waitlisted', DATEADD(day, -1576, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 0, DATEADD(minute, 555, CAST(DATEADD(day, -28, @today) AS datetime2(3)))),
(8, N'SRS-' + @year + N'-23646', N'Maya Rizwan', N'Boy', N'', N'Suresh Rizwan', N'Father', N'suresh.rizwan7@mail.example', N'+94 77 000 3091', N'27 Sample Avenue, Colombo', N'Nadia Rizwan', N'+94 77 000 5119', N'Aunt', N'', N'', N'Pending', DATEADD(day, -1647, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -34, @today) AS datetime2(3)))),
(9, N'SRS-' + @year + N'-31565', N'Zara Raman', N'Girl', N'', N'Sanduni Raman', N'Mother', N'sanduni.raman8@mail.example', N'+94 77 000 3104', N'28 Sample Avenue, Colombo', N'Amal Raman', N'+94 77 000 5136', N'Aunt', N'', N'Carries an inhaler', N'Approved', DATEADD(day, -1718, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -32, @today) AS datetime2(3)))),
(10, N'SRS-' + @year + N'-39484', N'Amelia Dias', N'Boy', N'', N'Chamara Dias', N'Mother', N'chamara.dias9@mail.example', N'+94 77 000 3117', N'29 Sample Avenue, Colombo', N'Ruwani Dias', N'+94 77 000 5153', N'Aunt', N'', N'', N'Pending', DATEADD(day, -1789, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 0, DATEADD(minute, 555, CAST(DATEADD(day, -38, @today) AS datetime2(3)))),
(11, N'SRS-' + @year + N'-47403', N'Hiruni Nizam', N'Girl', N'Sample Playgroup', N'Nadia Nizam', N'Father', N'nadia.nizam10@mail.example', N'+94 77 000 3130', N'30 Sample Avenue, Colombo', N'Suresh Nizam', N'+94 77 000 5170', N'Aunt', N'', N'', N'Approved', DATEADD(day, -1210, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -44, @today) AS datetime2(3)))),
(12, N'SRS-' + @year + N'-55322', N'Sahan Hassan', N'Boy', N'', N'Mark Hassan', N'Mother', N'mark.hassan11@mail.example', N'+94 77 000 3143', N'31 Sample Avenue, Colombo', N'Farah Hassan', N'+94 77 000 5187', N'Aunt', N'', N'', N'Rejected', DATEADD(day, -1281, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -50, @today) AS datetime2(3)))),
(13, N'SRS-' + @year + N'-63241', N'Ela Perera', N'Girl', N'', N'Ruwani Perera', N'Mother', N'ruwani.perera12@mail.example', N'+94 77 000 3156', N'32 Sample Avenue, Colombo', N'Chamara Perera', N'+94 77 000 5204', N'Aunt', N'Peanuts', N'', N'Under Review', DATEADD(day, -1352, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 0, DATEADD(minute, 555, CAST(DATEADD(day, -48, @today) AS datetime2(3)))),
(14, N'SRS-' + @year + N'-71160', N'Noah Joseph', N'Boy', N'', N'Omar Joseph', N'Father', N'omar.joseph13@mail.example', N'+94 77 000 3169', N'33 Sample Avenue, Colombo', N'Meena Joseph', N'+94 77 000 5221', N'Aunt', N'', N'', N'Waitlisted', DATEADD(day, -1423, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -54, @today) AS datetime2(3)))),
(15, N'SRS-' + @year + N'-79079', N'Senuri Cooray', N'Girl', N'', N'Farah Cooray', N'Mother', N'farah.cooray14@mail.example', N'+94 77 000 3182', N'34 Sample Avenue, Colombo', N'Mark Cooray', N'+94 77 000 5238', N'Aunt', N'', N'', N'Pending', DATEADD(day, -1494, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -60, @today) AS datetime2(3)))),
(16, N'SRS-' + @year + N'-86998', N'Kavya Silva', N'Boy', N'Sample Playgroup', N'Peter Silva', N'Mother', N'peter.silva15@mail.example', N'+94 77 000 3195', N'35 Sample Avenue, Colombo', N'Lakshmi Silva', N'+94 77 000 5255', N'Aunt', N'', N'', N'Approved', DATEADD(day, -1565, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 0, DATEADD(minute, 555, CAST(DATEADD(day, -66, @today) AS datetime2(3)))),
(17, N'SRS-' + @year + N'-94917', N'Nethmi Bandara', N'Girl', N'', N'Meena Bandara', N'Father', N'meena.bandara16@mail.example', N'+94 77 000 3208', N'36 Sample Avenue, Colombo', N'Omar Bandara', N'+94 77 000 5272', N'Aunt', N'', N'Carries an inhaler', N'Pending', DATEADD(day, -1636, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -63, @today) AS datetime2(3)))),
(18, N'SRS-' + @year + N'-12836', N'Leo Fernando', N'Boy', N'', N'Amal Fernando', N'Mother', N'amal.fernando17@mail.example', N'+94 77 000 3221', N'37 Sample Avenue, Colombo', N'Sanduni Fernando', N'+94 77 000 5289', N'Aunt', N'', N'', N'Approved', DATEADD(day, -1707, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -69, @today) AS datetime2(3)))),
(19, N'SRS-' + @year + N'-20755', N'Tara Kumar', N'Girl', N'', N'Lakshmi Kumar', N'Mother', N'lakshmi.kumar18@mail.example', N'+94 77 000 3234', N'38 Sample Avenue, Colombo', N'Peter Kumar', N'+94 77 000 5306', N'Aunt', N'Peanuts', N'', N'Rejected', DATEADD(day, -1778, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 0, DATEADD(minute, 555, CAST(DATEADD(day, -75, @today) AS datetime2(3)))),
(20, N'SRS-' + @year + N'-28674', N'Imran Rizwan', N'Boy', N'', N'Suresh Rizwan', N'Father', N'suresh.rizwan19@mail.example', N'+94 77 000 3247', N'39 Sample Avenue, Colombo', N'Nadia Rizwan', N'+94 77 000 5323', N'Aunt', N'', N'', N'Under Review', DATEADD(day, -1199, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -81, @today) AS datetime2(3)))),
(21, N'SRS-' + @year + N'-36593', N'Aarav Raman', N'Girl', N'Sample Playgroup', N'Sanduni Raman', N'Mother', N'sanduni.raman20@mail.example', N'+94 77 000 3260', N'40 Sample Avenue, Colombo', N'Amal Raman', N'+94 77 000 5340', N'Aunt', N'', N'', N'Waitlisted', DATEADD(day, -1270, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -79, @today) AS datetime2(3)))),
(22, N'SRS-' + @year + N'-44512', N'Dinuk Dias', N'Boy', N'', N'Chamara Dias', N'Mother', N'chamara.dias21@mail.example', N'+94 77 000 3273', N'41 Sample Avenue, Colombo', N'Ruwani Dias', N'+94 77 000 5357', N'Aunt', N'', N'', N'Pending', DATEADD(day, -1341, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 0, DATEADD(minute, 555, CAST(DATEADD(day, -85, @today) AS datetime2(3)))),
(23, N'SRS-' + @year + N'-52431', N'Yusuf Nizam', N'Girl', N'', N'Nadia Nizam', N'Father', N'nadia.nizam22@mail.example', N'+94 77 000 3286', N'42 Sample Avenue, Colombo', N'Suresh Nizam', N'+94 77 000 5374', N'Aunt', N'', N'', N'Approved', DATEADD(day, -1412, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -91, @today) AS datetime2(3)))),
(24, N'SRS-' + @year + N'-60350', N'Rayan Hassan', N'Boy', N'', N'Mark Hassan', N'Mother', N'mark.hassan23@mail.example', N'+94 77 000 3299', N'43 Sample Avenue, Colombo', N'Farah Hassan', N'+94 77 000 5391', N'Aunt', N'', N'', N'Pending', DATEADD(day, -1483, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -97, @today) AS datetime2(3)))),
(25, N'SRS-' + @year + N'-68269', N'Ayesha Perera', N'Girl', N'', N'Ruwani Perera', N'Mother', N'ruwani.perera24@mail.example', N'+94 77 000 3312', N'44 Sample Avenue, Colombo', N'Chamara Perera', N'+94 77 000 5408', N'Aunt', N'Peanuts', N'Carries an inhaler', N'Approved', DATEADD(day, -1554, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 0, DATEADD(minute, 555, CAST(DATEADD(day, -95, @today) AS datetime2(3)))),
(26, N'SRS-' + @year + N'-76188', N'Vihan Joseph', N'Boy', N'Sample Playgroup', N'Omar Joseph', N'Father', N'omar.joseph25@mail.example', N'+94 77 000 3325', N'45 Sample Avenue, Colombo', N'Meena Joseph', N'+94 77 000 5425', N'Aunt', N'', N'', N'Rejected', DATEADD(day, -1625, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -101, @today) AS datetime2(3)))),
(27, N'SRS-' + @year + N'-84107', N'Sanuli Cooray', N'Girl', N'', N'Farah Cooray', N'Mother', N'farah.cooray26@mail.example', N'+94 77 000 3338', N'46 Sample Avenue, Colombo', N'Mark Cooray', N'+94 77 000 5442', N'Aunt', N'', N'', N'Under Review', DATEADD(day, -1696, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -106, @today) AS datetime2(3)))),
(28, N'SRS-' + @year + N'-92026', N'Maya Silva', N'Boy', N'', N'Peter Silva', N'Mother', N'peter.silva27@mail.example', N'+94 77 000 3351', N'47 Sample Avenue, Colombo', N'Lakshmi Silva', N'+94 77 000 5459', N'Aunt', N'', N'', N'Waitlisted', DATEADD(day, -1767, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 0, DATEADD(minute, 555, CAST(DATEADD(day, -112, @today) AS datetime2(3)))),
(29, N'SRS-' + @year + N'-99945', N'Zara Bandara', N'Girl', N'', N'Meena Bandara', N'Father', N'meena.bandara28@mail.example', N'+94 77 000 3364', N'48 Sample Avenue, Colombo', N'Omar Bandara', N'+94 77 000 5476', N'Aunt', N'', N'', N'Pending', DATEADD(day, -1188, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -110, @today) AS datetime2(3)))),
(30, N'SRS-' + @year + N'-17864', N'Amelia Fernando', N'Boy', N'', N'Amal Fernando', N'Mother', N'amal.fernando29@mail.example', N'+94 77 000 3377', N'49 Sample Avenue, Colombo', N'Sanduni Fernando', N'+94 77 000 5493', N'Aunt', N'', N'', N'Approved', DATEADD(day, -1259, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -116, @today) AS datetime2(3)))),
(31, N'SRS-' + @year + N'-25783', N'Hiruni Kumar', N'Girl', N'Sample Playgroup', N'Lakshmi Kumar', N'Mother', N'lakshmi.kumar30@mail.example', N'+94 77 000 3390', N'50 Sample Avenue, Colombo', N'Peter Kumar', N'+94 77 000 5510', N'Aunt', N'Peanuts', N'', N'Pending', DATEADD(day, -1330, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 0, DATEADD(minute, 555, CAST(DATEADD(day, -122, @today) AS datetime2(3)))),
(32, N'SRS-' + @year + N'-33702', N'Sahan Rizwan', N'Boy', N'', N'Suresh Rizwan', N'Father', N'suresh.rizwan31@mail.example', N'+94 77 000 3403', N'51 Sample Avenue, Colombo', N'Nadia Rizwan', N'+94 77 000 5527', N'Aunt', N'', N'', N'Approved', DATEADD(day, -1401, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -128, @today) AS datetime2(3)))),
(33, N'SRS-' + @year + N'-41621', N'Ela Raman', N'Girl', N'', N'Sanduni Raman', N'Mother', N'sanduni.raman32@mail.example', N'+94 77 000 3416', N'52 Sample Avenue, Colombo', N'Amal Raman', N'+94 77 000 5544', N'Aunt', N'', N'Carries an inhaler', N'Rejected', DATEADD(day, -1472, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -126, @today) AS datetime2(3)))),
(34, N'SRS-' + @year + N'-49540', N'Noah Dias', N'Boy', N'', N'Chamara Dias', N'Mother', N'chamara.dias33@mail.example', N'+94 77 000 3429', N'53 Sample Avenue, Colombo', N'Ruwani Dias', N'+94 77 000 5561', N'Aunt', N'', N'', N'Under Review', DATEADD(day, -1543, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 0, DATEADD(minute, 555, CAST(DATEADD(day, -132, @today) AS datetime2(3)))),
(35, N'SRS-' + @year + N'-57459', N'Senuri Nizam', N'Girl', N'', N'Nadia Nizam', N'Father', N'nadia.nizam34@mail.example', N'+94 77 000 3442', N'54 Sample Avenue, Colombo', N'Suresh Nizam', N'+94 77 000 5578', N'Aunt', N'', N'', N'Waitlisted', DATEADD(day, -1614, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -138, @today) AS datetime2(3)))),
(36, N'SRS-' + @year + N'-65378', N'Kavya Hassan', N'Boy', N'Sample Playgroup', N'Mark Hassan', N'Mother', N'mark.hassan35@mail.example', N'+94 77 000 3455', N'55 Sample Avenue, Colombo', N'Farah Hassan', N'+94 77 000 5595', N'Aunt', N'', N'', N'Pending', DATEADD(day, -1685, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -144, @today) AS datetime2(3)))),
(37, N'SRS-' + @year + N'-73297', N'Nethmi Perera', N'Girl', N'', N'Ruwani Perera', N'Mother', N'ruwani.perera36@mail.example', N'+94 77 000 3468', N'56 Sample Avenue, Colombo', N'Chamara Perera', N'+94 77 000 5612', N'Aunt', N'Peanuts', N'', N'Approved', DATEADD(day, -1756, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 0, DATEADD(minute, 555, CAST(DATEADD(day, -141, @today) AS datetime2(3)))),
(38, N'SRS-' + @year + N'-81216', N'Leo Joseph', N'Boy', N'', N'Omar Joseph', N'Father', N'omar.joseph37@mail.example', N'+94 77 000 3481', N'57 Sample Avenue, Colombo', N'Meena Joseph', N'+94 77 000 5629', N'Aunt', N'', N'', N'Pending', DATEADD(day, -1177, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -147, @today) AS datetime2(3)))),
(39, N'SRS-' + @year + N'-89135', N'Tara Cooray', N'Girl', N'', N'Farah Cooray', N'Mother', N'farah.cooray38@mail.example', N'+94 77 000 3494', N'58 Sample Avenue, Colombo', N'Mark Cooray', N'+94 77 000 5646', N'Aunt', N'', N'', N'Approved', DATEADD(day, -1248, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -153, @today) AS datetime2(3)))),
(40, N'SRS-' + @year + N'-97054', N'Imran Silva', N'Boy', N'', N'Peter Silva', N'Mother', N'peter.silva39@mail.example', N'+94 77 000 3507', N'59 Sample Avenue, Colombo', N'Lakshmi Silva', N'+94 77 000 5663', N'Aunt', N'', N'', N'Rejected', DATEADD(day, -1319, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 0, DATEADD(minute, 555, CAST(DATEADD(day, -159, @today) AS datetime2(3)))),
(41, N'SRS-' + @year + N'-14973', N'Aarav Bandara', N'Girl', N'Sample Playgroup', N'Meena Bandara', N'Father', N'meena.bandara40@mail.example', N'+94 77 000 3520', N'60 Sample Avenue, Colombo', N'Omar Bandara', N'+94 77 000 5680', N'Aunt', N'', N'Carries an inhaler', N'Under Review', DATEADD(day, -1390, @today), CAST(@nextYear + N'-01-06' AS date), 1, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -157, @today) AS datetime2(3)))),
(42, N'SRS-' + @year + N'-22892', N'Dinuk Fernando', N'Boy', N'', N'Amal Fernando', N'Mother', N'amal.fernando41@mail.example', N'+94 77 000 3533', N'61 Sample Avenue, Colombo', N'Sanduni Fernando', N'+94 77 000 5697', N'Aunt', N'', N'', N'Waitlisted', DATEADD(day, -1461, @today), CAST(@nextYear + N'-01-06' AS date), 2, NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -163, @today) AS datetime2(3))));
SET IDENTITY_INSERT [Admissions] OFF;

SET IDENTITY_INSERT [AdmissionSteps] ON;
INSERT INTO [AdmissionSteps] ([Id], [AdmissionId], [Status], [Note], [At], [CreatedAt]) VALUES
(1, 1, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -1, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -1, @today) AS datetime2(3)))),
(2, 1, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, 0, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, 0, @today) AS datetime2(3)))),
(3, 2, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -2, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -2, @today) AS datetime2(3)))),
(4, 3, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -13, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -13, @today) AS datetime2(3)))),
(5, 4, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -19, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -19, @today) AS datetime2(3)))),
(6, 4, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -18, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -18, @today) AS datetime2(3)))),
(7, 4, N'Approved', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -15, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -15, @today) AS datetime2(3)))),
(8, 5, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -17, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -17, @today) AS datetime2(3)))),
(9, 5, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -16, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -16, @today) AS datetime2(3)))),
(10, 5, N'Rejected', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -13, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -13, @today) AS datetime2(3)))),
(11, 6, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -23, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -23, @today) AS datetime2(3)))),
(12, 6, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -22, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -22, @today) AS datetime2(3)))),
(13, 7, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -28, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -28, @today) AS datetime2(3)))),
(14, 7, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -27, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -27, @today) AS datetime2(3)))),
(15, 7, N'Waitlisted', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -24, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -24, @today) AS datetime2(3)))),
(16, 8, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -34, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -34, @today) AS datetime2(3)))),
(17, 9, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -32, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -32, @today) AS datetime2(3)))),
(18, 9, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -31, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -31, @today) AS datetime2(3)))),
(19, 9, N'Approved', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -28, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -28, @today) AS datetime2(3)))),
(20, 10, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -38, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -38, @today) AS datetime2(3)))),
(21, 11, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -44, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -44, @today) AS datetime2(3)))),
(22, 11, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -43, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -43, @today) AS datetime2(3)))),
(23, 11, N'Approved', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -40, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -40, @today) AS datetime2(3)))),
(24, 12, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -50, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -50, @today) AS datetime2(3)))),
(25, 12, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -49, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -49, @today) AS datetime2(3)))),
(26, 12, N'Rejected', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -46, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -46, @today) AS datetime2(3)))),
(27, 13, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -48, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -48, @today) AS datetime2(3)))),
(28, 13, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -47, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -47, @today) AS datetime2(3)))),
(29, 14, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -54, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -54, @today) AS datetime2(3)))),
(30, 14, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -53, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -53, @today) AS datetime2(3)))),
(31, 14, N'Waitlisted', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -50, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -50, @today) AS datetime2(3)))),
(32, 15, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -60, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -60, @today) AS datetime2(3)))),
(33, 16, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -66, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -66, @today) AS datetime2(3)))),
(34, 16, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -65, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -65, @today) AS datetime2(3)))),
(35, 16, N'Approved', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -62, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -62, @today) AS datetime2(3)))),
(36, 17, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -63, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -63, @today) AS datetime2(3)))),
(37, 18, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -69, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -69, @today) AS datetime2(3)))),
(38, 18, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -68, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -68, @today) AS datetime2(3)))),
(39, 18, N'Approved', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -65, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -65, @today) AS datetime2(3)))),
(40, 19, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -75, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -75, @today) AS datetime2(3)))),
(41, 19, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -74, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -74, @today) AS datetime2(3)))),
(42, 19, N'Rejected', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -71, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -71, @today) AS datetime2(3)))),
(43, 20, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -81, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -81, @today) AS datetime2(3)))),
(44, 20, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -80, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -80, @today) AS datetime2(3)))),
(45, 21, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -79, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -79, @today) AS datetime2(3)))),
(46, 21, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -78, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -78, @today) AS datetime2(3)))),
(47, 21, N'Waitlisted', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -75, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -75, @today) AS datetime2(3)))),
(48, 22, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -85, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -85, @today) AS datetime2(3)))),
(49, 23, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -91, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -91, @today) AS datetime2(3)))),
(50, 23, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -90, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -90, @today) AS datetime2(3)))),
(51, 23, N'Approved', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -87, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -87, @today) AS datetime2(3)))),
(52, 24, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -97, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -97, @today) AS datetime2(3)))),
(53, 25, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -95, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -95, @today) AS datetime2(3)))),
(54, 25, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -94, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -94, @today) AS datetime2(3)))),
(55, 25, N'Approved', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -91, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -91, @today) AS datetime2(3)))),
(56, 26, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -101, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -101, @today) AS datetime2(3)))),
(57, 26, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -100, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -100, @today) AS datetime2(3)))),
(58, 26, N'Rejected', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -97, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -97, @today) AS datetime2(3)))),
(59, 27, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -106, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -106, @today) AS datetime2(3)))),
(60, 27, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -105, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -105, @today) AS datetime2(3)))),
(61, 28, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -112, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -112, @today) AS datetime2(3)))),
(62, 28, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -111, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -111, @today) AS datetime2(3)))),
(63, 28, N'Waitlisted', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -108, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -108, @today) AS datetime2(3)))),
(64, 29, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -110, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -110, @today) AS datetime2(3)))),
(65, 30, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -116, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -116, @today) AS datetime2(3)))),
(66, 30, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -115, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -115, @today) AS datetime2(3)))),
(67, 30, N'Approved', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -112, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -112, @today) AS datetime2(3)))),
(68, 31, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -122, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -122, @today) AS datetime2(3)))),
(69, 32, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -128, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -128, @today) AS datetime2(3)))),
(70, 32, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -127, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -127, @today) AS datetime2(3)))),
(71, 32, N'Approved', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -124, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -124, @today) AS datetime2(3)))),
(72, 33, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -126, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -126, @today) AS datetime2(3)))),
(73, 33, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -125, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -125, @today) AS datetime2(3)))),
(74, 33, N'Rejected', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -122, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -122, @today) AS datetime2(3)))),
(75, 34, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -132, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -132, @today) AS datetime2(3)))),
(76, 34, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -131, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -131, @today) AS datetime2(3)))),
(77, 35, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -138, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -138, @today) AS datetime2(3)))),
(78, 35, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -137, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -137, @today) AS datetime2(3)))),
(79, 35, N'Waitlisted', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -134, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -134, @today) AS datetime2(3)))),
(80, 36, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -144, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -144, @today) AS datetime2(3)))),
(81, 37, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -141, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -141, @today) AS datetime2(3)))),
(82, 37, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -140, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -140, @today) AS datetime2(3)))),
(83, 37, N'Approved', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -137, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -137, @today) AS datetime2(3)))),
(84, 38, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -147, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -147, @today) AS datetime2(3)))),
(85, 39, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -153, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -153, @today) AS datetime2(3)))),
(86, 39, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -152, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -152, @today) AS datetime2(3)))),
(87, 39, N'Approved', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -149, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -149, @today) AS datetime2(3)))),
(88, 40, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -159, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -159, @today) AS datetime2(3)))),
(89, 40, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -158, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -158, @today) AS datetime2(3)))),
(90, 40, N'Rejected', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -155, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -155, @today) AS datetime2(3)))),
(91, 41, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -157, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -157, @today) AS datetime2(3)))),
(92, 41, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -156, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -156, @today) AS datetime2(3)))),
(93, 42, N'Pending', N'Application received', DATEADD(minute, 555, CAST(DATEADD(day, -163, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -163, @today) AS datetime2(3)))),
(94, 42, N'Under Review', N'Documents are being checked', DATEADD(minute, 555, CAST(DATEADD(day, -162, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -162, @today) AS datetime2(3)))),
(95, 42, N'Waitlisted', N'Decision recorded', DATEADD(minute, 555, CAST(DATEADD(day, -159, @today) AS datetime2(3))), DATEADD(minute, 555, CAST(DATEADD(day, -159, @today) AS datetime2(3))));
SET IDENTITY_INSERT [AdmissionSteps] OFF;

SET IDENTITY_INSERT [AdmissionDocuments] ON;
INSERT INTO [AdmissionDocuments] ([Id], [AdmissionId], [Size], [Name], [ContentType], [StoredName], [CreatedAt]) VALUES
(1, 1, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -1, @today) AS datetime2(3)))),
(2, 1, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -1, @today) AS datetime2(3)))),
(3, 2, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -2, @today) AS datetime2(3)))),
(4, 2, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -2, @today) AS datetime2(3)))),
(5, 3, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -13, @today) AS datetime2(3)))),
(6, 3, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -13, @today) AS datetime2(3)))),
(7, 4, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -19, @today) AS datetime2(3)))),
(8, 4, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -19, @today) AS datetime2(3)))),
(9, 5, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -17, @today) AS datetime2(3)))),
(10, 5, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -17, @today) AS datetime2(3)))),
(11, 6, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -23, @today) AS datetime2(3)))),
(12, 6, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -23, @today) AS datetime2(3)))),
(13, 7, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -28, @today) AS datetime2(3)))),
(14, 7, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -28, @today) AS datetime2(3)))),
(15, 8, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -34, @today) AS datetime2(3)))),
(16, 8, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -34, @today) AS datetime2(3)))),
(17, 9, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -32, @today) AS datetime2(3)))),
(18, 9, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -32, @today) AS datetime2(3)))),
(19, 10, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -38, @today) AS datetime2(3)))),
(20, 10, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -38, @today) AS datetime2(3)))),
(21, 11, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -44, @today) AS datetime2(3)))),
(22, 11, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -44, @today) AS datetime2(3)))),
(23, 12, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -50, @today) AS datetime2(3)))),
(24, 12, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -50, @today) AS datetime2(3)))),
(25, 13, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -48, @today) AS datetime2(3)))),
(26, 13, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -48, @today) AS datetime2(3)))),
(27, 14, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -54, @today) AS datetime2(3)))),
(28, 14, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -54, @today) AS datetime2(3)))),
(29, 15, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -60, @today) AS datetime2(3)))),
(30, 15, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -60, @today) AS datetime2(3)))),
(31, 16, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -66, @today) AS datetime2(3)))),
(32, 16, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -66, @today) AS datetime2(3)))),
(33, 17, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -63, @today) AS datetime2(3)))),
(34, 17, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -63, @today) AS datetime2(3)))),
(35, 18, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -69, @today) AS datetime2(3)))),
(36, 18, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -69, @today) AS datetime2(3)))),
(37, 19, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -75, @today) AS datetime2(3)))),
(38, 19, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -75, @today) AS datetime2(3)))),
(39, 20, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -81, @today) AS datetime2(3)))),
(40, 20, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -81, @today) AS datetime2(3)))),
(41, 21, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -79, @today) AS datetime2(3)))),
(42, 21, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -79, @today) AS datetime2(3)))),
(43, 22, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -85, @today) AS datetime2(3)))),
(44, 22, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -85, @today) AS datetime2(3)))),
(45, 23, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -91, @today) AS datetime2(3)))),
(46, 23, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -91, @today) AS datetime2(3)))),
(47, 24, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -97, @today) AS datetime2(3)))),
(48, 24, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -97, @today) AS datetime2(3)))),
(49, 25, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -95, @today) AS datetime2(3)))),
(50, 25, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -95, @today) AS datetime2(3)))),
(51, 26, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -101, @today) AS datetime2(3)))),
(52, 26, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -101, @today) AS datetime2(3)))),
(53, 27, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -106, @today) AS datetime2(3)))),
(54, 27, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -106, @today) AS datetime2(3)))),
(55, 28, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -112, @today) AS datetime2(3)))),
(56, 28, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -112, @today) AS datetime2(3)))),
(57, 29, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -110, @today) AS datetime2(3)))),
(58, 29, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -110, @today) AS datetime2(3)))),
(59, 30, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -116, @today) AS datetime2(3)))),
(60, 30, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -116, @today) AS datetime2(3)))),
(61, 31, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -122, @today) AS datetime2(3)))),
(62, 31, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -122, @today) AS datetime2(3)))),
(63, 32, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -128, @today) AS datetime2(3)))),
(64, 32, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -128, @today) AS datetime2(3)))),
(65, 33, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -126, @today) AS datetime2(3)))),
(66, 33, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -126, @today) AS datetime2(3)))),
(67, 34, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -132, @today) AS datetime2(3)))),
(68, 34, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -132, @today) AS datetime2(3)))),
(69, 35, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -138, @today) AS datetime2(3)))),
(70, 35, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -138, @today) AS datetime2(3)))),
(71, 36, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -144, @today) AS datetime2(3)))),
(72, 36, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -144, @today) AS datetime2(3)))),
(73, 37, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -141, @today) AS datetime2(3)))),
(74, 37, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -141, @today) AS datetime2(3)))),
(75, 38, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -147, @today) AS datetime2(3)))),
(76, 38, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -147, @today) AS datetime2(3)))),
(77, 39, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -153, @today) AS datetime2(3)))),
(78, 39, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -153, @today) AS datetime2(3)))),
(79, 40, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -159, @today) AS datetime2(3)))),
(80, 40, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -159, @today) AS datetime2(3)))),
(81, 41, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -157, @today) AS datetime2(3)))),
(82, 41, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -157, @today) AS datetime2(3)))),
(83, 42, 214000, N'birth-certificate.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -163, @today) AS datetime2(3)))),
(84, 42, 180000, N'immunisation-card.pdf', N'', N'', DATEADD(minute, 555, CAST(DATEADD(day, -163, @today) AS datetime2(3))));
SET IDENTITY_INSERT [AdmissionDocuments] OFF;

SET IDENTITY_INSERT [Messages] ON;
INSERT INTO [Messages] ([Id], [Name], [Email], [Phone], [Subject], [Message], [Status], [Reply], [ParentId], [CreatedAt]) VALUES
(1, N'Harini Cooray', N'harini.cooray@mail.example', N'+94 77 000 7000', N'Visiting next week', N'Could we visit on a weekday morning with our three-year-old?', N'New', N'', NULL, DATEADD(minute, 495, CAST(DATEADD(day, 0, @today) AS datetime2(3)))),
(2, N'Imthiaz Hassan', N'imthiaz.hassan@mail.example', N'+94 77 000 7001', N'Nut allergy', N'How do you manage snacks for children with a nut allergy?', N'New', N'', NULL, DATEADD(minute, 495, CAST(DATEADD(day, -1, @today) AS datetime2(3)))),
(3, N'Peter Dias', N'peter.dias@mail.example', N'+94 77 000 7002', N'School transport', N'Is there a van service from our area?', N'Read', N'', NULL, DATEADD(minute, 495, CAST(DATEADD(day, -3, @today) AS datetime2(3)))),
(4, N'Malini Bandara', N'malini.bandara@mail.example', N'+94 77 000 7003', N'Home time', N'What time do children go home?', N'Replied', N'Thank you for writing to us. We have sent the details to your email.', NULL, DATEADD(minute, 495, CAST(DATEADD(day, -6, @today) AS datetime2(3)))),
(5, N'Farah Nizam', N'farah.nizam@mail.example', N'+94 77 000 7004', N'Joining mid-term', N'We are moving in March. Can our daughter join mid-term?', N'Read', N'', NULL, DATEADD(minute, 495, CAST(DATEADD(day, -9, @today) AS datetime2(3)))),
(6, N'Amal Joseph', N'amal.joseph@mail.example', N'+94 77 000 7005', N'Teaching role', N'Are you hiring assistant teachers this year?', N'Replied', N'Thank you for writing to us. We have sent the details to your email.', NULL, DATEADD(minute, 495, CAST(DATEADD(day, -15, @today) AS datetime2(3))));
SET IDENTITY_INSERT [Messages] OFF;

SET IDENTITY_INSERT [Notifications] ON;
INSERT INTO [Notifications] ([Id], [Title], [Body], [Type], [ParentId], [CreatedAt]) VALUES
(1, N'Application under review', N'We have received your documents and will reply within five working days.', N'Admission', 1, DATEADD(minute, 435, CAST(DATEADD(day, 0, @today) AS datetime2(3)))),
(2, N'Sports Day is coming up', N'Please send a hat and a water bottle on the day.', N'Event', NULL, DATEADD(minute, 435, CAST(DATEADD(day, -1, @today) AS datetime2(3)))),
(3, N'Photo consent reminder', N'Check your photo permission in My account.', N'General', NULL, DATEADD(minute, 435, CAST(DATEADD(day, -4, @today) AS datetime2(3)))),
(4, N'New photos in the gallery', N'Paint day photos are now online.', N'Gallery', NULL, DATEADD(minute, 435, CAST(DATEADD(day, -7, @today) AS datetime2(3))));
SET IDENTITY_INSERT [Notifications] OFF;

SET IDENTITY_INSERT [NotificationReads] ON;
INSERT INTO [NotificationReads] ([Id], [NotificationId], [ParentId]) VALUES
(1, 4, 1);
SET IDENTITY_INSERT [NotificationReads] OFF;

SET IDENTITY_INSERT [DailyUpdates] ON;
INSERT INTO [DailyUpdates] ([Id], [Title], [Body], [Image], [Date], [ClassId], [CreatedAt]) VALUES
(1, N'We planted beans today', N'The class measured the soil with their hands and named every pot.', N'/images/sprout-pots', DATEADD(day, 0, @today), NULL, DATEADD(minute, 735, CAST(DATEADD(day, 0, @today) AS datetime2(3)))),
(2, N'Tower challenge', N'Teams of three built towers and counted the blocks together.', N'/images/stacking', DATEADD(day, -1, @today), 2, DATEADD(minute, 735, CAST(DATEADD(day, -1, @today) AS datetime2(3)))),
(3, N'Letter sounds: S, A, T', N'We found things around the room that start with each sound.', N'/images/letters-table', DATEADD(day, -3, @today), 2, DATEADD(minute, 735, CAST(DATEADD(day, -3, @today) AS datetime2(3)))),
(4, N'Free painting', N'Lots of purple this week. Aprons are in the wash.', N'/images/finger-paint', DATEADD(day, -6, @today), 1, DATEADD(minute, 735, CAST(DATEADD(day, -6, @today) AS datetime2(3))));
SET IDENTITY_INSERT [DailyUpdates] OFF;

SET IDENTITY_INSERT [WordSets] ON;
INSERT INTO [WordSets] ([Id], [Title], [TitleSi], [Color], [ClassId], [Words], [Order], [Published], [CreatedAt]) VALUES
(1, N'Animals', N'සතුන්', N'mint', NULL, N'["cat | පූසා | 🐱","dog | බල්ලා | 🐶","elephant | අලියා | 🐘","fish | මාළුවා | 🐟","bird | කුරුල්ලා | 🐦","rabbit | හාවා | 🐰","cow | එළදෙන | 🐮","butterfly | සමනලයා | 🦋"]', 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -30, @today) AS datetime2(3)))),
(2, N'Fruit', N'පලතුරු', N'sun', NULL, N'["apple | ඇපල් | 🍎","banana | කෙසෙල් | 🍌","mango | අඹ | 🥭","orange | දොඩම් | 🍊","grapes | මිදි | 🍇","pineapple | අන්නාසි | 🍍"]', 2, 1, DATEADD(minute, 555, CAST(DATEADD(day, -29, @today) AS datetime2(3)))),
(3, N'Colours', N'පාට', N'blush', NULL, N'["red | රතු | 🔴","blue | නිල් | 🔵","yellow | කහ | 🟡","green | කොළ | 🟢","black | කළු | ⚫","white | සුදු | ⚪"]', 3, 1, DATEADD(minute, 555, CAST(DATEADD(day, -28, @today) AS datetime2(3)))),
(4, N'My family', N'මගේ පවුල', N'lav', NULL, N'["mother | අම්මා | 👩","father | තාත්තා | 👨","baby | බබා | 👶","grandmother | ආච්චි | 👵","grandfather | සීයා | 👴"]', 4, 1, DATEADD(minute, 555, CAST(DATEADD(day, -27, @today) AS datetime2(3)))),
(5, N'At preschool', N'පෙර පාසලේදී', N'sky', 2, N'["book | පොත | 📘","pencil | පැන්සල | ✏️","bag | බෑගය | 🎒","chair | පුටුව | 🪑","ball | බෝලය | ⚽","clock | ඔරලෝසුව | ⏰"]', 5, 1, DATEADD(minute, 555, CAST(DATEADD(day, -26, @today) AS datetime2(3)))),
(6, N'Numbers', N'ඉලක්කම්', N'mint', 2, N'["one | එක | 1️⃣","two | දෙක | 2️⃣","three | තුන | 3️⃣","four | හතර | 4️⃣","five | පහ | 5️⃣","six | හය | 6️⃣"]', 6, 1, DATEADD(minute, 555, CAST(DATEADD(day, -25, @today) AS datetime2(3))));
SET IDENTITY_INSERT [WordSets] OFF;

SET IDENTITY_INSERT [PlayActivities] ON;
INSERT INTO [PlayActivities] ([Id], [Title], [TitleSi], [Type], [Color], [Image], [VideoUrl], [ClassId], [Items], [Order], [Published], [CreatedAt]) VALUES
(1, N'Colour the butterfly', N'සමනලයා පාට කරමු', N'Colouring', N'lav', N'/colouring/butterfly.svg', N'', NULL, N'[]', 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -30, @today) AS datetime2(3)))),
(2, N'Colour the fish', N'මාළුවා පාට කරමු', N'Colouring', N'sky', N'/colouring/fish.svg', N'', NULL, N'[]', 2, 1, DATEADD(minute, 555, CAST(DATEADD(day, -29, @today) AS datetime2(3)))),
(3, N'Free drawing', N'කැමති දෙයක් අඳිමු', N'Drawing', N'blush', N'', N'', NULL, N'[]', 3, 1, DATEADD(minute, 555, CAST(DATEADD(day, -28, @today) AS datetime2(3)))),
(4, N'Trace Sinhala letters', N'අකුරු ලියමු', N'Tracing', N'mint', N'', N'', 2, N'["අ","ආ","ඉ","උ","ක","ග","ට","ප"]', 4, 1, DATEADD(minute, 555, CAST(DATEADD(day, -27, @today) AS datetime2(3)))),
(5, N'Trace ABC', N'ඉංග්‍රීසි අකුරු ලියමු', N'Tracing', N'sun', N'', N'', NULL, N'["A","B","C","D","E","F"]', 5, 1, DATEADD(minute, 555, CAST(DATEADD(day, -26, @today) AS datetime2(3)))),
(6, N'Count with me', N'ගණන් කරමු', N'Counting', N'sun', N'', N'', NULL, N'["🍎","🐟","⭐","🌸","🚗"]', 6, 1, DATEADD(minute, 555, CAST(DATEADD(day, -25, @today) AS datetime2(3)))),
(7, N'The little seed', N'පුංචි බීජය', N'Story', N'mint', N'', N'', NULL, N'["A little seed slept in the soil. | පුංචි බීජයක් පස යට නිදාගෙන හිටියා. | 🌰","The rain said, wake up! | වැස්ස කිව්වා, නැගිටින්න! | 🌧️","The sun gave a warm hug. | හිරු උණුසුම දුන්නා. | ☀️","A small green leaf looked out. | පුංචි කොළ පාට කොළයක් මතු වුණා. | 🌱","Now it is a happy flower. | දැන් ඒක සතුටු මලක්. | 🌻"]', 7, 1, DATEADD(minute, 555, CAST(DATEADD(day, -24, @today) AS datetime2(3)))),
(8, N'A day outside', N'එළිමහනේ දවසක්', N'Video', N'sky', N'/images/hero-jump', N'/videos/outdoor-day.mp4', NULL, N'[]', 8, 1, DATEADD(minute, 555, CAST(DATEADD(day, -23, @today) AS datetime2(3))));
SET IDENTITY_INSERT [PlayActivities] OFF;

SET IDENTITY_INSERT [DailyTasks] ON;
INSERT INTO [DailyTasks] ([Id], [Title], [TitleSi], [Link], [Date], [ClassId], [Published], [CreatedAt]) VALUES
(1, N'Learn 3 animal words', N'සතුන්ගේ නම් 3ක් ඉගෙන ගමු', N'word-1', DATEADD(day, 0, @today), NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -1, @today) AS datetime2(3)))),
(2, N'Colour the butterfly', N'සමනලයා පාට කරමු', N'play-1', DATEADD(day, 0, @today), NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -1, @today) AS datetime2(3)))),
(3, N'Say good morning to a friend', N'යාළුවෙකුට සුබ උදෑසනක් කියමු', N'', DATEADD(day, 0, @today), 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -1, @today) AS datetime2(3)))),
(4, N'Trace four Sinhala letters', N'අකුරු හතරක් ලියමු', N'play-4', DATEADD(day, 0, @today), 2, 1, DATEADD(minute, 555, CAST(DATEADD(day, -1, @today) AS datetime2(3)))),
(5, N'Water a plant', N'පැළයකට වතුර දමමු', N'', DATEADD(day, 0, @today), NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -1, @today) AS datetime2(3)))),
(6, N'Count to five', N'පහට ගණන් කරමු', N'play-6', DATEADD(day, 1, @today), NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, 0, @today) AS datetime2(3)))),
(7, N'Read The little seed', N'පුංචි බීජය කියවමු', N'play-7', DATEADD(day, 1, @today), NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, 0, @today) AS datetime2(3)))),
(8, N'Learn the fruit names', N'පලතුරු නම් ඉගෙන ගමු', N'word-2', DATEADD(day, -1, @today), NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -2, @today) AS datetime2(3)))),
(9, N'Draw your family', N'පවුලේ අය අඳිමු', N'play-3', DATEADD(day, -1, @today), NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -2, @today) AS datetime2(3))));
SET IDENTITY_INSERT [DailyTasks] OFF;

SET IDENTITY_INSERT [CalendarEntries] ON;
INSERT INTO [CalendarEntries] ([Id], [Title], [Type], [Note], [Date], [ClassId], [Published], [CreatedAt]) VALUES
(1, N'Public holiday, no school', N'Holiday', N'', (SELECT SchoolDay FROM #days WHERE Offset = 4), NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -10, @today) AS datetime2(3)))),
(2, N'Bring one fallen leaf', N'Reminder', N'', (SELECT SchoolDay FROM #days WHERE Offset = 2), 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -10, @today) AS datetime2(3)))),
(3, N'English song practice', N'Class activity', N'', (SELECT SchoolDay FROM #days WHERE Offset = 7), NULL, 1, DATEADD(minute, 555, CAST(DATEADD(day, -10, @today) AS datetime2(3)))),
(4, N'Parent meeting, 11.30 am', N'Meeting', N'', (SELECT SchoolDay FROM #days WHERE Offset = 12), 2, 1, DATEADD(minute, 555, CAST(DATEADD(day, -10, @today) AS datetime2(3)))),
(5, N'Clay day', N'Class activity', N'', (SELECT SchoolDay FROM #days WHERE Offset = -3), 1, 1, DATEADD(minute, 555, CAST(DATEADD(day, -10, @today) AS datetime2(3)))),
(6, N'Drawing day', N'Class activity', N'', (SELECT SchoolDay FROM #days WHERE Offset = 16), 2, 1, DATEADD(minute, 555, CAST(DATEADD(day, -10, @today) AS datetime2(3))));
SET IDENTITY_INSERT [CalendarEntries] OFF;

SET IDENTITY_INSERT [TaskProgress] ON;
INSERT INTO [TaskProgress] ([Id], [TaskId], [StudentId], [CreatedAt]) VALUES
(1, 5, 2, DATEADD(minute, 195, CAST(DATEADD(day, 0, @today) AS datetime2(3)))),
(2, 1, 3, DATEADD(minute, 195, CAST(DATEADD(day, 0, @today) AS datetime2(3)))),
(3, 5, 4, DATEADD(minute, 195, CAST(DATEADD(day, 0, @today) AS datetime2(3)))),
(4, 1, 5, DATEADD(minute, 195, CAST(DATEADD(day, 0, @today) AS datetime2(3)))),
(5, 5, 6, DATEADD(minute, 195, CAST(DATEADD(day, 0, @today) AS datetime2(3)))),
(6, 1, 7, DATEADD(minute, 195, CAST(DATEADD(day, 0, @today) AS datetime2(3)))),
(7, 5, 8, DATEADD(minute, 195, CAST(DATEADD(day, 0, @today) AS datetime2(3)))),
(8, 1, 9, DATEADD(minute, 195, CAST(DATEADD(day, 0, @today) AS datetime2(3))));
SET IDENTITY_INSERT [TaskProgress] OFF;

-- Four weeks of attendance for every active child
INSERT INTO [Attendance] ([Date], [ClassId], [StudentId], [Status], [Note], [CreatedAt])
SELECT d.Day, s.ClassId, s.Id, CASE WHEN r.n IN (3, 11) THEN N'Absent' WHEN r.n = 7 THEN N'Late' ELSE N'Present' END, N'', DATEADD(hour, 3, CAST(d.Day AS datetime2(3)))
FROM #days d CROSS JOIN [Students] s CROSS APPLY (SELECT CAST(FLOOR(ABS(SIN(s.Id * 12.9 + d.Offset * 78.2)) * 23) AS int) AS n) r
WHERE d.Offset BETWEEN -28 AND -1 AND d.Weekday < 5 AND s.[Status] = N'Active'
ORDER BY d.Day, s.Id;

-- Six weeks of investment. Week is the Monday.
INSERT INTO [Investments] ([Week], [ClassId], [StudentId], [Amount], [Note], [CreatedAt])
SELECT m.Monday, s.ClassId, s.Id, 50 + r.n * 25, N'', DATEADD(hour, 3, CAST(m.Monday AS datetime2(3)))
FROM (VALUES (1), (2), (3), (4), (5), (6)) w(ago) CROSS JOIN [Students] s
CROSS APPLY (SELECT DATEADD(day, -7 * w.ago - DATEDIFF(day, '19000101', @today) % 7, @today) AS Monday) m
CROSS APPLY (SELECT (s.Id + w.ago * 3) % 7 AS n) r
WHERE s.[Status] = N'Active' AND r.n > 0
ORDER BY m.Monday, s.Id;

-- Nothing in the sample was made in the future.
UPDATE [Parents] SET [CreatedAt] = SYSUTCDATETIME() WHERE [CreatedAt] > SYSUTCDATETIME();
UPDATE [Messages] SET [CreatedAt] = SYSUTCDATETIME() WHERE [CreatedAt] > SYSUTCDATETIME();
UPDATE [Notifications] SET [CreatedAt] = SYSUTCDATETIME() WHERE [CreatedAt] > SYSUTCDATETIME();
UPDATE [DailyUpdates] SET [CreatedAt] = SYSUTCDATETIME() WHERE [CreatedAt] > SYSUTCDATETIME();
UPDATE [AdmissionSteps] SET [At] = SYSUTCDATETIME(), [CreatedAt] = SYSUTCDATETIME() WHERE [At] > SYSUTCDATETIME();
UPDATE [TaskProgress] SET [CreatedAt] = SYSUTCDATETIME() WHERE [CreatedAt] > SYSUTCDATETIME();

COMMIT TRANSACTION;
DROP TABLE #days;
PRINT 'Sample data added.';

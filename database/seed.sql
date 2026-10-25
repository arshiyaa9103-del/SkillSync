-- ========================================================
-- SKILLSYNC SEED DATA (MySQL 8.0+)
-- Realistic Initial Records for Development & Demo
-- ========================================================

USE skillsync_db;

-- --------------------------------------------------------
-- 1. SEED ADMIN / FACULTY
-- --------------------------------------------------------
INSERT INTO ADMIN_FACULTY (Admin_ID, Admin_Name, Email, Password) VALUES
('admin-01', 'Prof. Ramesh Sharma', 'sharma.faculty@nit.edu', '$2a$10$wN9a3xKqO6q7R3KjL6H2qO9V4K6V6vUe1T8C9E7V9G3F1E7V9G3F1'),
('admin-02', 'Dr. Priya Varma', 'priya.varma@nit.edu', '$2a$10$wN9a3xKqO6q7R3KjL6H2qO9V4K6V6vUe1T8C9E7V9G3F1E7V9G3F1')
ON DUPLICATE KEY UPDATE Admin_Name = VALUES(Admin_Name);

-- --------------------------------------------------------
-- 2. SEED HACKATHONS
-- --------------------------------------------------------
INSERT INTO HACKATHON (
  Hack_ID, Hack_Name, Start_Date, End_Date, Min_Team_Size, Max_Team_Size,
  Status, Admin_ID, Tagline, Prize_Pool, Mode, Location, Registration_Deadline, Domains, Overview
) VALUES
(
  'technova-2026',
  'TechNova Challenge 2026',
  '2026-11-18',
  '2026-11-21',
  3,
  6,
  'Open',
  'admin-01',
  'Build technology solutions that improve everyday digital experiences.',
  '₹2,50,000',
  'Hybrid',
  'Bengaluru Innovation Hub & Virtual',
  '2026-11-12',
  'Web, AI/ML, Cloud, Cybersecurity, Product Design',
  'TechNova Challenge 2026 invites student teams to build next-generation consumer, enterprise, and educational products.'
),
(
  'bharat-digital-futures',
  'Bharat Digital Futures',
  '2026-12-05',
  '2026-12-08',
  2,
  5,
  'Open',
  'admin-01',
  'Empowering the next generation of scalable public digital infrastructure.',
  '₹3,00,000',
  'Hybrid',
  'New Delhi & Virtual',
  '2026-11-28',
  'FinTech, Public Digital Goods, AI/ML, Open Data',
  'Focusing on national open-source digital infrastructure, payment rails, and open telemetry.'
),
(
  'greencode-sprint',
  'GreenCode Innovation Sprint',
  '2026-11-28',
  '2026-11-30',
  3,
  4,
  'Open',
  'admin-02',
  'Design low-carbon code architectures and IoT environmental systems.',
  '₹1,50,000',
  'Online',
  'Virtual (Global)',
  '2026-11-22',
  'CleanTech, IoT, Climate Tech, Energy Optimization',
  'Sustainability meets systems programming. Teams develop algorithms that reduce server compute carbon footprint.'
),
(
  'campus-product-jam',
  'Campus Product Jam',
  '2027-01-10',
  '2027-01-12',
  2,
  4,
  'Upcoming',
  'admin-02',
  'Rapid 48-hour student sprint building student-first digital utility tools.',
  '₹1,00,000',
  'In-Person',
  'Campus Innovation Center, Pune',
  '2027-01-02',
  'Mobile, Web, UX/UI, Education Tech',
  'Focusing strictly on product-market fit, delight, and usable prototypes that solve daily university life friction.'
),
(
  'healthtech-buildathon',
  'HealthTech Buildathon',
  '2027-01-22',
  '2027-01-25',
  3,
  5,
  'Upcoming',
  'admin-01',
  'Creating resilient, accessible digital healthcare diagnostics.',
  '₹2,00,000',
  'Hybrid',
  'Hyderabad Medical Tech Park & Virtual',
  '2027-01-15',
  'Healthcare, AI, BioInformatics, Telemedicine',
  'Bridging the gap between clinicians and patient data through privacy-preserving health portals.'
),
(
  'fintech-forge',
  'FinTech Forge',
  '2026-09-15',
  '2026-09-18',
  2,
  4,
  'Completed',
  'admin-01',
  'Next-gen algorithmic compliance and seamless payment protocols.',
  '₹2,00,000',
  'Online',
  'Virtual',
  '2026-09-08',
  'Web3, DeFi, Open Banking, Fraud Detection',
  'Concluded hackathon exploring programmable money, micro-hedging, and automated AML.'
),
(
  'algonation-2026',
  'AlgoNation 2026',
  '2026-12-14',
  '2026-12-17',
  3,
  6,
  'Open',
  'admin-02',
  'High-performance systems, distributed algorithms, and national cloud innovation.',
  '₹3,50,000',
  'Hybrid',
  'Bengaluru Tech Hub & Virtual',
  '2026-12-05',
  'Algorithms, Cloud Systems, AI/ML, Distributed Computing',
  'Tackle complex algorithmic optimizations, fault-tolerant infrastructure, and scalable telemetry.'
)
ON DUPLICATE KEY UPDATE Hack_Name = VALUES(Hack_Name);

-- --------------------------------------------------------
-- 3. SEED MASTER SKILLS_DICTIONARY
-- --------------------------------------------------------
INSERT INTO SKILLS_DICTIONARY (Skill_ID, Skill_Name, Skill_Category, Skill_Description) VALUES
('sk-react', 'React.js', 'Frontend', 'Declarative UI library for building responsive web interfaces'),
('sk-js', 'JavaScript', 'Language', 'Core programming language for modern web browsers and servers'),
('sk-python', 'Python', 'Language', 'High-level programming language used in machine learning and data pipelines'),
('sk-node', 'Node.js', 'Backend', 'Asynchronous event-driven JavaScript runtime for scalable network applications'),
('sk-mongo', 'MongoDB', 'Database', 'Document-oriented NoSQL database system'),
('sk-tailwind', 'Tailwind CSS', 'Frontend', 'Utility-first CSS framework for rapid modern UI development'),
('sk-git', 'Git', 'DevOps', 'Distributed version control system'),
('sk-pandas', 'Pandas', 'Data Science', 'Data analysis and manipulation library for Python'),
('sk-sql', 'SQL', 'Database', 'Structured Query Language for relational database management'),
('sk-ml', 'Machine Learning', 'Data Science', 'Predictive modeling, classification, and statistical regression'),
('sk-dataviz', 'Data Visualization', 'Data Science', 'Creating interactive charts and dashboards from complex data'),
('sk-figma', 'Figma', 'UI/UX', 'Collaborative interface design and interactive prototyping tooling'),
('sk-uiux', 'UI/UX', 'UI/UX', 'User research, wireframing, usability heuristics, and visual hierarchy'),
('sk-designsys', 'Design Systems', 'UI/UX', 'Standardized reusable components and tokenized styling guides'),
('sk-proto', 'Prototyping', 'UI/UX', 'Interactive user flow animations and user test walkthroughs'),
('sk-tableau', 'Tableau', 'Data Science', 'Business intelligence reporting and dashboard creation'),
('sk-stats', 'Statistics', 'Data Science', 'Inferential statistics, hypothesis testing, and probabilistic modeling'),
('sk-netsec', 'Network Security', 'Cybersecurity', 'Firewalls, intrusion detection, packet analysis, and zero trust'),
('sk-linux', 'Linux', 'DevOps', 'POSIX shell scripting, permissions, and server administration'),
('sk-crypto', 'Cryptography', 'Cybersecurity', 'Hashing algorithms, public-key encryption, and secure key exchange'),
('sk-owasp', 'OWASP', 'Cybersecurity', 'Secure coding standards and mitigation against top web vulnerabilities'),
('sk-aws', 'AWS', 'Cloud', 'Amazon Web Services cloud computing infrastructure and services'),
('sk-docker', 'Docker', 'Cloud', 'Containerization of applications for reproducible deployments'),
('sk-k8s', 'Kubernetes', 'Cloud', 'Automated container orchestration and cluster scaling'),
('sk-terraform', 'Terraform', 'Cloud', 'Declarative Infrastructure as Code for multi-cloud setups'),
('sk-flutter', 'Flutter', 'Mobile', 'Google UI toolkit for multi-platform native mobile applications'),
('sk-reactnative', 'React Native', 'Mobile', 'Cross-platform mobile application development framework'),
('sk-firebase', 'Firebase', 'Backend', 'Cloud Firestore, real-time database, and serverless authentication'),
('sk-go', 'Go', 'Backend', 'High-concurrency compiled systems programming language'),
('sk-postgres', 'PostgreSQL', 'Database', 'Advanced open-source relational database system with ACID guarantees'),
('sk-redis', 'Redis', 'Database', 'In-memory data structure store used as distributed cache and message broker'),
('sk-grpc', 'gRPC', 'Backend', 'High-performance universal remote procedure call framework'),
('sk-cpp', 'C++', 'Systems', 'High-performance systems programming and embedded telemetry')
ON DUPLICATE KEY UPDATE Skill_Name = VALUES(Skill_Name);

-- --------------------------------------------------------
-- 4. SEED STUDENTS
-- Passwords: sync@1234 (hashed with bcrypt: $2b$10$wE99J7e8B1.8L9Qy6zKqje2k1X2h3M4O5P6Q7R8S9T0U1V2W3X4Y5)
-- --------------------------------------------------------
INSERT INTO STUDENT (
  Stu_ID, Stu_Name, Email, Password_Hash, Department, Year, Availability_Status,
  University, Primary_Role, Bio, Avatar, Github, Linkedin, Portfolio
) VALUES
(
  'aarav-demo',
  'Aarav Mehta',
  'AARAVMEHTA@GMAIL.COM',
  '$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G',
  'Computer Science & Engineering',
  'Year 3',
  'Available',
  'National Institute of Technology',
  'Full-Stack Developer',
  'Full-stack developer interested in building scalable web apps and high-impact innovation challenges.',
  'AM',
  'github.com/aaravmehta',
  'linkedin.com/in/aaravmehta-dev',
  'aaravmehta.dev'
),
(
  'cand-neha',
  'Neha Kapoor',
  'neha.kapoor@iiit.ac.in',
  '$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G',
  'Computer Science',
  'Year 2',
  'Available',
  'Indian Institute of Information Technology',
  'Data Scientist',
  'Data science student interested in ML, analytics and solving real-world problems. Experienced in data cleaning and lightweight predictive models.',
  'NK',
  'github.com/nehakapoor',
  'linkedin.com/in/nehakapoor-ds',
  NULL
),
(
  'cand-rohan',
  'Rohan Mehta',
  'rohan.mehta@nid.edu',
  '$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G',
  'Design & Human-Computer Interaction',
  'Year 3',
  'Available',
  'National Institute of Design',
  'UI/UX Designer',
  'Product designer focused on intuitive design systems, high-fidelity Figma prototypes, and accessible user flows.',
  'RM',
  'github.com/rohanmehta-design',
  'linkedin.com/in/rohanmehta-ux',
  NULL
),
(
  'cand-ananya',
  'Ananya Shah',
  'ananya.shah@dtu.ac.in',
  '$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G',
  'Information Technology',
  'Year 2',
  'Available',
  'Delhi Technological University',
  'Data Analyst',
  'Data enthusiast with strong statistical analysis and dashboard storytelling skills.',
  'AS',
  'github.com/ananyashah',
  'linkedin.com/in/ananyashah-data',
  NULL
),
(
  'cand-vihaan',
  'Vihaan Patel',
  'vihaan.patel@vit.ac.in',
  '$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G',
  'Computer Science & Engineering',
  'Year 3',
  'Available',
  'Vellore Institute of Technology',
  'Cybersecurity Specialist',
  'Security researcher interested in application hardening, API security, and network defenses.',
  'VP',
  'github.com/vihaanpatel',
  'linkedin.com/in/vihaanpatel-sec',
  NULL
),
(
  'cand-tara',
  'Tara Malhotra',
  'tara.malhotra@bits.ac.in',
  '$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G',
  'Computer Science',
  'Year 4',
  'Busy',
  'Birla Institute of Technology and Science',
  'Cloud Engineer',
  'Infrastructure architect and cloud enthusiast. Passionate about serverless architectures and Docker containerization.',
  'TM',
  'github.com/taramalhotra',
  'linkedin.com/in/tara-malhotra',
  NULL
),
(
  'member-riya',
  'Riya Shah',
  'riya.shah@nit.edu',
  '$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G',
  'Information Tech',
  'Year 3',
  'Available',
  'National Institute of Technology',
  'Backend Developer',
  'API routes, database schema, and server endpoints specialist.',
  'RS',
  'github.com/riyashah',
  'linkedin.com/in/riya-shah-dev',
  NULL
),
(
  'member-kabir',
  'Kabir Joshi',
  'kabir.joshi@nit.edu',
  '$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G',
  'Data Analytics',
  'Year 2',
  'Available',
  'National Institute of Technology',
  'Research & Strategy',
  'User research, competitor analysis, and pitch slides specialist.',
  'KJ',
  'github.com/kabirjoshi',
  'linkedin.com/in/kabir-joshi-strat',
  NULL
),
(
  'member-mehul',
  'Mehul Jain',
  'mehul.jain@nit.edu',
  '$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G',
  'Computer Engineering',
  'Year 3',
  'Available',
  'National Institute of Technology',
  'Product Manager',
  'Feature scoping, user stories, and acceptance criteria specialist.',
  'MJ',
  'github.com/mehuljain',
  'linkedin.com/in/mehul-jain-prod',
  NULL
)
ON DUPLICATE KEY UPDATE Stu_Name = VALUES(Stu_Name);

-- --------------------------------------------------------
-- 5. SEED STUDENT_SKILLS
-- --------------------------------------------------------
INSERT INTO STUDENT_SKILLS (Stu_ID, Skill_ID, Proficiency_Level) VALUES
('aarav-demo', 'sk-react', 'Advanced'),
('aarav-demo', 'sk-js', 'Advanced'),
('aarav-demo', 'sk-python', 'Intermediate'),
('aarav-demo', 'sk-node', 'Advanced'),
('aarav-demo', 'sk-mongo', 'Intermediate'),
('aarav-demo', 'sk-tailwind', 'Advanced'),
('aarav-demo', 'sk-git', 'Advanced'),

('cand-neha', 'sk-python', 'Advanced'),
('cand-neha', 'sk-pandas', 'Advanced'),
('cand-neha', 'sk-sql', 'Advanced'),
('cand-neha', 'sk-ml', 'Advanced'),
('cand-neha', 'sk-dataviz', 'Intermediate'),

('cand-rohan', 'sk-figma', 'Advanced'),
('cand-rohan', 'sk-uiux', 'Advanced'),
('cand-rohan', 'sk-designsys', 'Advanced'),
('cand-rohan', 'sk-proto', 'Advanced'),

('cand-ananya', 'sk-python', 'Intermediate'),
('cand-ananya', 'sk-sql', 'Advanced'),
('cand-ananya', 'sk-dataviz', 'Advanced'),
('cand-ananya', 'sk-tableau', 'Advanced'),

('cand-vihaan', 'sk-netsec', 'Advanced'),
('cand-vihaan', 'sk-linux', 'Advanced'),
('cand-vihaan', 'sk-python', 'Intermediate'),
('cand-vihaan', 'sk-crypto', 'Advanced'),
('cand-vihaan', 'sk-owasp', 'Advanced'),

('cand-tara', 'sk-aws', 'Advanced'),
('cand-tara', 'sk-docker', 'Advanced'),
('cand-tara', 'sk-k8s', 'Advanced'),
('cand-tara', 'sk-node', 'Advanced'),

('member-riya', 'sk-node', 'Advanced'),
('member-riya', 'sk-sql', 'Advanced'),
('member-riya', 'sk-postgres', 'Advanced'),

('member-kabir', 'sk-dataviz', 'Intermediate'),
('member-kabir', 'sk-stats', 'Intermediate'),

('member-mehul', 'sk-designsys', 'Intermediate')
ON DUPLICATE KEY UPDATE Proficiency_Level = VALUES(Proficiency_Level);

-- --------------------------------------------------------
-- 6. SEED TEAM (Team Nova)
-- --------------------------------------------------------
INSERT INTO TEAM (
  Team_ID, Team_Name, Description, Status, Hack_ID, Created_By, Min_Team_Size, Max_Team_Size, University_Preference
) VALUES
(
  'team-nova',
  'Team Nova',
  'Building an intuitive, accessible student collaboration and research workspace for TechNova Challenge.',
  'Building',
  'technova-2026',
  'aarav-demo',
  3,
  6,
  'Open to all colleges'
)
ON DUPLICATE KEY UPDATE Team_Name = VALUES(Team_Name);

-- --------------------------------------------------------
-- 7. SEED TEAM_MEMBERS
-- Team Nova initial roster (4 members)
-- --------------------------------------------------------
INSERT INTO TEAM_MEMBERS (Team_ID, Stu_ID, Role, Membership_Status) VALUES
('team-nova', 'aarav-demo', 'Team Lead / Frontend Developer', 'Active'),
('team-nova', 'member-riya', 'Backend Developer', 'Active'),
('team-nova', 'member-kabir', 'Research & Strategy', 'Active'),
('team-nova', 'member-mehul', 'Product Manager', 'Active')
ON DUPLICATE KEY UPDATE Role = VALUES(Role);

-- --------------------------------------------------------
-- 8. SEED TEAM_REQUIREMENTS
-- Team Nova critical skill requirements
-- --------------------------------------------------------
INSERT INTO TEAM_REQUIREMENTS (Team_ID, Skill_ID, Required_Level, Priority) VALUES
('team-nova', 'sk-ml', 'Advanced', 'Critical Gap'),
('team-nova', 'sk-figma', 'Advanced', 'Critical Gap'),
('team-nova', 'sk-python', 'Intermediate', 'High'),
('team-nova', 'sk-uiux', 'Advanced', 'Critical Gap')
ON DUPLICATE KEY UPDATE Priority = VALUES(Priority);

-- --------------------------------------------------------
-- 9. SEED SAVED_HACKATHONS
-- --------------------------------------------------------
INSERT INTO SAVED_HACKATHONS (Stu_ID, Hack_ID) VALUES
('aarav-demo', 'technova-2026'),
('aarav-demo', 'bharat-digital-futures')
ON DUPLICATE KEY UPDATE Saved_At = CURRENT_TIMESTAMP;

-- --------------------------------------------------------
-- 10. SEED TEAM_MESSAGES
-- --------------------------------------------------------
INSERT INTO TEAM_MESSAGES (Message_ID, Team_ID, Stu_ID, Message_Text) VALUES
('msg-1', 'team-nova', 'aarav-demo', 'Welcome to Team Nova everyone! We are focusing on digital accessibility and student utilities for TechNova Challenge.'),
('msg-2', 'team-nova', 'member-riya', 'Working on our core architecture doc right now. Thinking of Node.js + Express with MySQL connection pooling.'),
('msg-3', 'team-nova', 'member-kabir', 'I just finished reviewing the judge rubrics. We need strong UI/UX accessibility and verifiable live metrics.')
ON DUPLICATE KEY UPDATE Message_Text = VALUES(Message_Text);

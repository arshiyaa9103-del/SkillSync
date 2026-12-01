-- MySQL dump 10.13  Distrib 8.4.0, for macos13.2 (arm64)
--
-- Host: localhost    Database: skillsync_db
-- ------------------------------------------------------
-- Server version	26.10.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ '7f93232a-cf73-11f1-9a6c-d53279c87e1f:1-95';

--
-- Table structure for table `ADMIN_FACULTY`
--

DROP TABLE IF EXISTS `ADMIN_FACULTY`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ADMIN_FACULTY` (
  `Admin_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Admin_Name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Email` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Created_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Admin_ID`),
  UNIQUE KEY `Email` (`Email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ADMIN_FACULTY`
--

LOCK TABLES `ADMIN_FACULTY` WRITE;
/*!40000 ALTER TABLE `ADMIN_FACULTY` DISABLE KEYS */;
INSERT INTO `ADMIN_FACULTY` VALUES ('admin-01','Prof. Ramesh Sharma','sharma.faculty@nit.edu','$2a$10$wN9a3xKqO6q7R3KjL6H2qO9V4K6V6vUe1T8C9E7V9G3F1E7V9G3F1','2026-10-25 04:30:43'),('admin-02','Dr. Priya Varma','priya.varma@nit.edu','$2a$10$wN9a3xKqO6q7R3KjL6H2qO9V4K6V6vUe1T8C9E7V9G3F1E7V9G3F1','2026-10-25 04:30:43');
/*!40000 ALTER TABLE `ADMIN_FACULTY` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `HACKATHON`
--

DROP TABLE IF EXISTS `HACKATHON`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `HACKATHON` (
  `Hack_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Hack_Name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Start_Date` date NOT NULL,
  `End_Date` date NOT NULL,
  `Min_Team_Size` int NOT NULL DEFAULT '3',
  `Max_Team_Size` int NOT NULL DEFAULT '6',
  `Status` enum('Open','Upcoming','Completed') COLLATE utf8mb4_unicode_ci DEFAULT 'Open',
  `Admin_ID` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Tagline` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Prize_Pool` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Mode` enum('Hybrid','Online','In-Person') COLLATE utf8mb4_unicode_ci DEFAULT 'Hybrid',
  `Location` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Registration_Deadline` date DEFAULT NULL,
  `Domains` text COLLATE utf8mb4_unicode_ci,
  `Overview` text COLLATE utf8mb4_unicode_ci,
  `Created_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Hack_ID`),
  KEY `Admin_ID` (`Admin_ID`),
  CONSTRAINT `hackathon_ibfk_1` FOREIGN KEY (`Admin_ID`) REFERENCES `ADMIN_FACULTY` (`Admin_ID`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `HACKATHON`
--

LOCK TABLES `HACKATHON` WRITE;
/*!40000 ALTER TABLE `HACKATHON` DISABLE KEYS */;
INSERT INTO `HACKATHON` VALUES ('algonation-2026','AlgoNation 2026','2026-12-14','2026-12-17',3,6,'Open','admin-02','High-performance systems, distributed algorithms, and national cloud innovation.','₹3,50,000','Hybrid','Bengaluru Tech Hub & Virtual','2026-12-05','Algorithms, Cloud Systems, AI/ML, Distributed Computing','Tackle complex algorithmic optimizations, fault-tolerant infrastructure, and scalable telemetry.','2026-10-25 04:30:43'),('bharat-digital-futures','Bharat Digital Futures','2026-12-05','2026-12-08',2,5,'Open','admin-01','Empowering the next generation of scalable public digital infrastructure.','₹3,00,000','Hybrid','New Delhi & Virtual','2026-11-28','FinTech, Public Digital Goods, AI/ML, Open Data','Focusing on national open-source digital infrastructure, payment rails, and open telemetry.','2026-10-25 04:30:43'),('campus-product-jam','Campus Product Jam','2027-01-10','2027-01-12',2,4,'Upcoming','admin-02','Rapid 48-hour student sprint building student-first digital utility tools.','₹1,00,000','In-Person','Campus Innovation Center, Pune','2027-01-02','Mobile, Web, UX/UI, Education Tech','Focusing strictly on product-market fit, delight, and usable prototypes that solve daily university life friction.','2026-10-25 04:30:43'),('fintech-forge','FinTech Forge','2026-09-15','2026-09-18',2,4,'Completed','admin-01','Next-gen algorithmic compliance and seamless payment protocols.','₹2,00,000','Online','Virtual','2026-09-08','Web3, DeFi, Open Banking, Fraud Detection','Concluded hackathon exploring programmable money, micro-hedging, and automated AML.','2026-10-25 04:30:43'),('greencode-sprint','GreenCode Innovation Sprint','2026-11-28','2026-11-30',3,4,'Open','admin-02','Design low-carbon code architectures and IoT environmental systems.','₹1,50,000','Online','Virtual (Global)','2026-11-22','CleanTech, IoT, Climate Tech, Energy Optimization','Sustainability meets systems programming. Teams develop algorithms that reduce server compute carbon footprint.','2026-10-25 04:30:43'),('healthtech-buildathon','HealthTech Buildathon','2027-01-22','2027-01-25',3,5,'Upcoming','admin-01','Creating resilient, accessible digital healthcare diagnostics.','₹2,00,000','Hybrid','Hyderabad Medical Tech Park & Virtual','2027-01-15','Healthcare, AI, BioInformatics, Telemedicine','Bridging the gap between clinicians and patient data through privacy-preserving health portals.','2026-10-25 04:30:43'),('technova-2026','TechNova Challenge 2026','2026-11-18','2026-11-21',3,6,'Open','admin-01','Build technology solutions that improve everyday digital experiences.','₹2,50,000','Hybrid','Bengaluru Innovation Hub & Virtual','2026-11-12','Web, AI/ML, Cloud, Cybersecurity, Product Design','TechNova Challenge 2026 invites student teams to build next-generation consumer, enterprise, and educational products.','2026-10-25 04:30:43');
/*!40000 ALTER TABLE `HACKATHON` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `SAVED_HACKATHONS`
--

DROP TABLE IF EXISTS `SAVED_HACKATHONS`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `SAVED_HACKATHONS` (
  `Stu_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Hack_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Saved_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Stu_ID`,`Hack_ID`),
  KEY `Hack_ID` (`Hack_ID`),
  CONSTRAINT `saved_hackathons_ibfk_1` FOREIGN KEY (`Stu_ID`) REFERENCES `STUDENT` (`Stu_ID`) ON DELETE CASCADE,
  CONSTRAINT `saved_hackathons_ibfk_2` FOREIGN KEY (`Hack_ID`) REFERENCES `HACKATHON` (`Hack_ID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `SAVED_HACKATHONS`
--

LOCK TABLES `SAVED_HACKATHONS` WRITE;
/*!40000 ALTER TABLE `SAVED_HACKATHONS` DISABLE KEYS */;
INSERT INTO `SAVED_HACKATHONS` VALUES ('aarav-demo','bharat-digital-futures','2026-10-25 05:17:37'),('aarav-demo','technova-2026','2026-10-25 05:17:37');
/*!40000 ALTER TABLE `SAVED_HACKATHONS` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `SKILLS_DICTIONARY`
--

DROP TABLE IF EXISTS `SKILLS_DICTIONARY`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `SKILLS_DICTIONARY` (
  `Skill_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Skill_Name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Skill_Category` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Skill_Description` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`Skill_ID`),
  UNIQUE KEY `Skill_Name` (`Skill_Name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `SKILLS_DICTIONARY`
--

LOCK TABLES `SKILLS_DICTIONARY` WRITE;
/*!40000 ALTER TABLE `SKILLS_DICTIONARY` DISABLE KEYS */;
INSERT INTO `SKILLS_DICTIONARY` VALUES ('sk-aws','AWS','Cloud','Amazon Web Services cloud computing infrastructure and services'),('sk-cpp','C++','Systems','High-performance systems programming and embedded telemetry'),('sk-crypto','Cryptography','Cybersecurity','Hashing algorithms, public-key encryption, and secure key exchange'),('sk-dataviz','Data Visualization','Data Science','Creating interactive charts and dashboards from complex data'),('sk-designsys','Design Systems','UI/UX','Standardized reusable components and tokenized styling guides'),('sk-docker','Docker','Cloud','Containerization of applications for reproducible deployments'),('sk-figma','Figma','UI/UX','Collaborative interface design and interactive prototyping tooling'),('sk-firebase','Firebase','Backend','Cloud Firestore, real-time database, and serverless authentication'),('sk-flutter','Flutter','Mobile','Google UI toolkit for multi-platform native mobile applications'),('sk-git','Git','DevOps','Distributed version control system'),('sk-go','Go','Backend','High-concurrency compiled systems programming language'),('sk-grpc','gRPC','Backend','High-performance universal remote procedure call framework'),('sk-js','JavaScript','Language','Core programming language for modern web browsers and servers'),('sk-k8s','Kubernetes','Cloud','Automated container orchestration and cluster scaling'),('sk-linux','Linux','DevOps','POSIX shell scripting, permissions, and server administration'),('sk-ml','Machine Learning','Data Science','Predictive modeling, classification, and statistical regression'),('sk-mongo','MongoDB','Database','Document-oriented NoSQL database system'),('sk-mvneamlj-7xt','React','General',NULL),('sk-mx1z8i8h-79t','TypeScript','General',NULL),('sk-mx1z8idg-34h','UI/UX Designer','General',NULL),('sk-mx28imet-can','Frontend Developer','General',NULL),('sk-mx28imeu-tn6','Backend Developer','General',NULL),('sk-mx28imev-rxo','Full Stack Developer','General',NULL),('sk-mx28imev-t83','Cybersecurity Specialist','General',NULL),('sk-netsec','Network Security','Cybersecurity','Firewalls, intrusion detection, packet analysis, and zero trust'),('sk-node','Node.js','Backend','Asynchronous event-driven JavaScript runtime for scalable network applications'),('sk-owasp','OWASP','Cybersecurity','Secure coding standards and mitigation against top web vulnerabilities'),('sk-pandas','Pandas','Data Science','Data analysis and manipulation library for Python'),('sk-postgres','PostgreSQL','Database','Advanced open-source relational database system with ACID guarantees'),('sk-proto','Prototyping','UI/UX','Interactive user flow animations and user test walkthroughs'),('sk-python','Python','Language','High-level programming language used in machine learning and data pipelines'),('sk-react','React.js','Frontend','Declarative UI library for building responsive web interfaces'),('sk-reactnative','React Native','Mobile','Cross-platform mobile application development framework'),('sk-redis','Redis','Database','In-memory data structure store used as distributed cache and message broker'),('sk-sql','SQL','Database','Structured Query Language for relational database management'),('sk-stats','Statistics','Data Science','Inferential statistics, hypothesis testing, and probabilistic modeling'),('sk-tableau','Tableau','Data Science','Business intelligence reporting and dashboard creation'),('sk-tailwind','Tailwind CSS','Frontend','Utility-first CSS framework for rapid modern UI development'),('sk-terraform','Terraform','Cloud','Declarative Infrastructure as Code for multi-cloud setups'),('sk-uiux','UI/UX','UI/UX','User research, wireframing, usability heuristics, and visual hierarchy');
/*!40000 ALTER TABLE `SKILLS_DICTIONARY` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `STUDENT`
--

DROP TABLE IF EXISTS `STUDENT`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `STUDENT` (
  `Stu_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Stu_Name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Email` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Password_Hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Department` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Year` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Course` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Branch` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Availability_Status` enum('Available','Busy') COLLATE utf8mb4_unicode_ci DEFAULT 'Available',
  `University` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT 'National Institute of Technology',
  `Primary_Role` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT 'Full-Stack Developer',
  `Bio` text COLLATE utf8mb4_unicode_ci,
  `Avatar` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT 'ST',
  `Github` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Linkedin` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Portfolio` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Created_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Stu_ID`),
  UNIQUE KEY `Email` (`Email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `STUDENT`
--

LOCK TABLES `STUDENT` WRITE;
/*!40000 ALTER TABLE `STUDENT` DISABLE KEYS */;
INSERT INTO `STUDENT` VALUES ('aarav-demo','Aarav Mehta','AARAVMEHTA@GMAIL.COM','$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G','Computer Science & Engineering','Year 3','B.Tech','Computer Science & Engineering','Available','National Institute of Technology','Full-Stack Developer','Full-stack developer interested in building scalable web apps and high-impact innovation challenges.','AM','github.com/aaravmehta','linkedin.com/in/aaravmehta-dev','aaravmehta.dev','2026-10-25 04:30:43'),('cand-ananya','Ananya Shah','ananya.shah@dtu.ac.in','$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G','Information Technology','Year 2','B.Tech','Information Technology','Available','Delhi Technological University','Data Analyst','Data enthusiast with strong statistical analysis and dashboard storytelling skills.','AS','github.com/ananyashah','linkedin.com/in/ananyashah-data',NULL,'2026-10-25 04:30:43'),('cand-neha','Neha Kapoor','neha.kapoor@iiit.ac.in','$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G','Computer Science','Year 2','B.Tech','Computer Science & Engineering','Available','Indian Institute of Information Technology','Data Scientist','Data science student interested in ML, analytics and solving real-world problems. Experienced in data cleaning and lightweight predictive models.','NK','github.com/nehakapoor','linkedin.com/in/nehakapoor-ds',NULL,'2026-10-25 04:30:43'),('cand-rohan','Rohan Mehta','rohan.mehta@nid.edu','$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G','Design & Human-Computer Interaction','Year 3','B.Tech','Design & HCI','Available','National Institute of Design','UI/UX Designer','Product designer focused on intuitive design systems, high-fidelity Figma prototypes, and accessible user flows.','RM','github.com/rohanmehta-design','linkedin.com/in/rohanmehta-ux',NULL,'2026-10-25 04:30:43'),('cand-tara','Tara Malhotra','tara.malhotra@bits.ac.in','$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G','Computer Science','Year 4','B.Tech','Computer Science & Engineering','Busy','Birla Institute of Technology and Science','Cloud Engineer','Infrastructure architect and cloud enthusiast. Passionate about serverless architectures and Docker containerization.','TM','github.com/taramalhotra','linkedin.com/in/tara-malhotra',NULL,'2026-10-25 04:30:43'),('cand-vihaan','Vihaan Patel','vihaan.patel@vit.ac.in','$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G','Computer Science & Engineering','Year 3','B.Tech','Computer Science & Engineering','Available','Vellore Institute of Technology','Cybersecurity Specialist','Security researcher interested in application hardening, API security, and network defenses.','VP','github.com/vihaanpatel','linkedin.com/in/vihaanpatel-sec',NULL,'2026-10-25 04:30:43'),('member-kabir','Kabir Joshi','kabir.joshi@nit.edu','$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G','Data Analytics','Year 2','B.Tech','Data Analytics','Available','National Institute of Technology','Research & Strategy','User research, competitor analysis, and pitch slides specialist.','KJ','github.com/kabirjoshi','linkedin.com/in/kabir-joshi-strat',NULL,'2026-10-25 04:30:43'),('member-mehul','Mehul Jain','mehul.jain@nit.edu','$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G','Computer Engineering','Year 3','B.Tech','Computer Engineering','Available','National Institute of Technology','Product Manager','Feature scoping, user stories, and acceptance criteria specialist.','MJ','github.com/mehuljain','linkedin.com/in/mehul-jain-prod',NULL,'2026-10-25 04:30:43'),('member-riya','Riya Shah','riya.shah@nit.edu','$2a$10$k1a8VpC2O6wZ7eFjI9qDzeH4E7P0O1V2W3X4Y5Z6A7B8C9D0E1F2G','Information Tech','Year 3','B.Tech','Information Tech','Available','National Institute of Technology','Backend Developer','API routes, database schema, and server endpoints specialist.','RS','github.com/riyashah','linkedin.com/in/riya-shah-dev',NULL,'2026-10-25 04:30:43'),('stu-mvneamlh','Srijan Sharma','arshiyaa9103@gmail.com','$2a$10$Wh70CxdlC6FA7KO1cFFmE.aFAcBzNJa4wC7ttZ2iO3rSH843if9Ta','CSE (B.tech)','Year 2','B.Tech','CSE (B.tech)','Available','JK Lakshmipat University','Frontend Developer',NULL,'SS',NULL,NULL,NULL,'2026-10-25 05:36:35'),('stu-mx28ldys','Kshitij Singh','starrynightslol@gmail.com','$2a$10$kbUCj7ou8xvAoQdNmeNVPOB7xR4jaD4mX09MyAnVkgbI0veOs286m','Computer Science & Engineering (CSE) (B.Tech (Bachelor of Technology))','Year 2','B.Tech (Bachelor of Technology)','Computer Science & Engineering (CSE)','Available','NIT, trichy','Frontend Developer',NULL,'KS',NULL,NULL,NULL,'2026-11-29 19:33:14');
/*!40000 ALTER TABLE `STUDENT` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `STUDENT_SKILLS`
--

DROP TABLE IF EXISTS `STUDENT_SKILLS`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `STUDENT_SKILLS` (
  `Stu_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Skill_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Proficiency_Level` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT 'Advanced',
  PRIMARY KEY (`Stu_ID`,`Skill_ID`),
  KEY `Skill_ID` (`Skill_ID`),
  CONSTRAINT `student_skills_ibfk_1` FOREIGN KEY (`Stu_ID`) REFERENCES `STUDENT` (`Stu_ID`) ON DELETE CASCADE,
  CONSTRAINT `student_skills_ibfk_2` FOREIGN KEY (`Skill_ID`) REFERENCES `SKILLS_DICTIONARY` (`Skill_ID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `STUDENT_SKILLS`
--

LOCK TABLES `STUDENT_SKILLS` WRITE;
/*!40000 ALTER TABLE `STUDENT_SKILLS` DISABLE KEYS */;
INSERT INTO `STUDENT_SKILLS` VALUES ('aarav-demo','sk-git','Advanced'),('aarav-demo','sk-js','Advanced'),('aarav-demo','sk-mongo','Intermediate'),('aarav-demo','sk-node','Advanced'),('aarav-demo','sk-python','Intermediate'),('aarav-demo','sk-react','Advanced'),('aarav-demo','sk-tailwind','Advanced'),('cand-ananya','sk-dataviz','Advanced'),('cand-ananya','sk-python','Intermediate'),('cand-ananya','sk-sql','Advanced'),('cand-ananya','sk-tableau','Advanced'),('cand-neha','sk-dataviz','Intermediate'),('cand-neha','sk-ml','Advanced'),('cand-neha','sk-pandas','Advanced'),('cand-neha','sk-python','Advanced'),('cand-neha','sk-sql','Advanced'),('cand-rohan','sk-designsys','Advanced'),('cand-rohan','sk-figma','Advanced'),('cand-rohan','sk-proto','Advanced'),('cand-rohan','sk-uiux','Advanced'),('cand-tara','sk-aws','Advanced'),('cand-tara','sk-docker','Advanced'),('cand-tara','sk-k8s','Advanced'),('cand-tara','sk-node','Advanced'),('cand-vihaan','sk-crypto','Advanced'),('cand-vihaan','sk-linux','Advanced'),('cand-vihaan','sk-netsec','Advanced'),('cand-vihaan','sk-owasp','Advanced'),('cand-vihaan','sk-python','Intermediate'),('member-kabir','sk-dataviz','Intermediate'),('member-kabir','sk-stats','Intermediate'),('member-mehul','sk-designsys','Intermediate'),('member-riya','sk-node','Advanced'),('member-riya','sk-postgres','Advanced'),('member-riya','sk-sql','Advanced'),('stu-mvneamlh','sk-mvneamlj-7xt','Intermediate'),('stu-mx28ldys','sk-docker','Intermediate'),('stu-mx28ldys','sk-git','Intermediate'),('stu-mx28ldys','sk-node','Intermediate'),('stu-mx28ldys','sk-react','Intermediate');
/*!40000 ALTER TABLE `STUDENT_SKILLS` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `TEAM`
--

DROP TABLE IF EXISTS `TEAM`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `TEAM` (
  `Team_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Team_Name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Description` text COLLATE utf8mb4_unicode_ci,
  `Status` enum('Building','Ready','Full') COLLATE utf8mb4_unicode_ci DEFAULT 'Building',
  `Hack_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Created_By` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Min_Team_Size` int NOT NULL DEFAULT '3',
  `Max_Team_Size` int NOT NULL DEFAULT '6',
  `University_Preference` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT 'Open to all colleges',
  `Created_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Team_ID`),
  KEY `Hack_ID` (`Hack_ID`),
  KEY `Created_By` (`Created_By`),
  CONSTRAINT `team_ibfk_1` FOREIGN KEY (`Hack_ID`) REFERENCES `HACKATHON` (`Hack_ID`) ON DELETE CASCADE,
  CONSTRAINT `team_ibfk_2` FOREIGN KEY (`Created_By`) REFERENCES `STUDENT` (`Stu_ID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `TEAM`
--

LOCK TABLES `TEAM` WRITE;
/*!40000 ALTER TABLE `TEAM` DISABLE KEYS */;
INSERT INTO `TEAM` VALUES ('team-mx28imd3-gh7','hogwarts sqaud','we make stuff','Building','greencode-sprint','aarav-demo',3,3,'Open to all colleges','2026-11-29 19:31:05'),('team-nova','Team Nova','Building an intuitive, accessible student collaboration and research workspace for TechNova Challenge.','Building','technova-2026','aarav-demo',3,6,'Open to all colleges','2026-10-25 04:30:43');
/*!40000 ALTER TABLE `TEAM` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `TEAM_MEMBERS`
--

DROP TABLE IF EXISTS `TEAM_MEMBERS`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `TEAM_MEMBERS` (
  `Team_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Stu_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Role` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Membership_Status` enum('Active','Invited','Pending') COLLATE utf8mb4_unicode_ci DEFAULT 'Active',
  `Invitation_Note` text COLLATE utf8mb4_unicode_ci,
  `Joined_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Team_ID`,`Stu_ID`),
  KEY `Stu_ID` (`Stu_ID`),
  CONSTRAINT `team_members_ibfk_1` FOREIGN KEY (`Team_ID`) REFERENCES `TEAM` (`Team_ID`) ON DELETE CASCADE,
  CONSTRAINT `team_members_ibfk_2` FOREIGN KEY (`Stu_ID`) REFERENCES `STUDENT` (`Stu_ID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `TEAM_MEMBERS`
--

LOCK TABLES `TEAM_MEMBERS` WRITE;
/*!40000 ALTER TABLE `TEAM_MEMBERS` DISABLE KEYS */;
INSERT INTO `TEAM_MEMBERS` VALUES ('team-mx28imd3-gh7','aarav-demo','Team Lead','Active',NULL,'2026-11-29 19:31:05'),('team-nova','aarav-demo','Team Lead / Frontend Developer','Active',NULL,'2026-10-25 04:30:43'),('team-nova','cand-ananya','Data Analyst','Invited','','2026-11-29 19:31:10'),('team-nova','cand-neha','Data Scientist','Active','Join Team Nova!','2026-10-25 05:36:53'),('team-nova','cand-rohan','UI/UX Designer','Active','','2026-11-08 00:02:56'),('team-nova','member-kabir','Research & Strategy','Active',NULL,'2026-10-25 04:30:43'),('team-nova','member-mehul','Product Manager','Active',NULL,'2026-10-25 04:30:43'),('team-nova','member-riya','Backend Developer','Active',NULL,'2026-10-25 04:30:43'),('team-nova','stu-mvneamlh','Frontend Developer','Invited','','2026-11-29 15:43:57');
/*!40000 ALTER TABLE `TEAM_MEMBERS` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `TEAM_MESSAGES`
--

DROP TABLE IF EXISTS `TEAM_MESSAGES`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `TEAM_MESSAGES` (
  `Message_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Team_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Stu_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Message_Text` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `Created_At` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Message_ID`),
  KEY `Team_ID` (`Team_ID`),
  KEY `Stu_ID` (`Stu_ID`),
  CONSTRAINT `team_messages_ibfk_1` FOREIGN KEY (`Team_ID`) REFERENCES `TEAM` (`Team_ID`) ON DELETE CASCADE,
  CONSTRAINT `team_messages_ibfk_2` FOREIGN KEY (`Stu_ID`) REFERENCES `STUDENT` (`Stu_ID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `TEAM_MESSAGES`
--

LOCK TABLES `TEAM_MESSAGES` WRITE;
/*!40000 ALTER TABLE `TEAM_MESSAGES` DISABLE KEYS */;
INSERT INTO `TEAM_MESSAGES` VALUES ('msg-1','team-nova','aarav-demo','Welcome to Team Nova everyone! We are focusing on digital accessibility and student utilities for TechNova Challenge.','2026-10-25 04:30:43'),('msg-2','team-nova','member-riya','Working on our core architecture doc right now. Thinking of Node.js + Express with MySQL connection pooling.','2026-10-25 04:30:43'),('msg-3','team-nova','member-kabir','I just finished reviewing the judge rubrics. We need strong UI/UX accessibility and verifiable live metrics.','2026-10-25 04:30:43');
/*!40000 ALTER TABLE `TEAM_MESSAGES` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `TEAM_REQUIREMENTS`
--

DROP TABLE IF EXISTS `TEAM_REQUIREMENTS`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `TEAM_REQUIREMENTS` (
  `Team_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Skill_ID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Required_Level` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT 'Intermediate',
  `Priority` enum('Critical Gap','High','Medium','Low') COLLATE utf8mb4_unicode_ci DEFAULT 'Critical Gap',
  PRIMARY KEY (`Team_ID`,`Skill_ID`),
  KEY `Skill_ID` (`Skill_ID`),
  CONSTRAINT `team_requirements_ibfk_1` FOREIGN KEY (`Team_ID`) REFERENCES `TEAM` (`Team_ID`) ON DELETE CASCADE,
  CONSTRAINT `team_requirements_ibfk_2` FOREIGN KEY (`Skill_ID`) REFERENCES `SKILLS_DICTIONARY` (`Skill_ID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `TEAM_REQUIREMENTS`
--

LOCK TABLES `TEAM_REQUIREMENTS` WRITE;
/*!40000 ALTER TABLE `TEAM_REQUIREMENTS` DISABLE KEYS */;
INSERT INTO `TEAM_REQUIREMENTS` VALUES ('team-mx28imd3-gh7','sk-flutter','Intermediate','Critical Gap'),('team-mx28imd3-gh7','sk-mongo','Intermediate','Critical Gap'),('team-mx28imd3-gh7','sk-mx28imet-can','Intermediate','Critical Gap'),('team-mx28imd3-gh7','sk-mx28imeu-tn6','Intermediate','Critical Gap'),('team-mx28imd3-gh7','sk-mx28imev-rxo','Intermediate','Critical Gap'),('team-mx28imd3-gh7','sk-mx28imev-t83','Intermediate','Critical Gap'),('team-mx28imd3-gh7','sk-node','Intermediate','Critical Gap'),('team-mx28imd3-gh7','sk-python','Intermediate','Critical Gap'),('team-mx28imd3-gh7','sk-react','Intermediate','Critical Gap'),('team-mx28imd3-gh7','sk-sql','Intermediate','Critical Gap'),('team-mx28imd3-gh7','sk-uiux','Intermediate','Critical Gap'),('team-nova','sk-figma','Advanced','Critical Gap'),('team-nova','sk-ml','Advanced','Critical Gap'),('team-nova','sk-python','Intermediate','High'),('team-nova','sk-uiux','Advanced','Critical Gap');
/*!40000 ALTER TABLE `TEAM_REQUIREMENTS` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'skillsync_db'
--

--
-- Dumping routines for database 'skillsync_db'
--
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-30  5:17:25

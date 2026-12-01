/* =========================================================
   data.js – SAMPLE DATA for the frontend prototype
   ---------------------------------------------------------
   Every collection below mirrors a MongoDB model from the
   project spec (User, Skill, StudentSkill, Book, BorrowRecord,
   LearningGoal, Recommendation) plus a small Resource model
   for "learning resources" managed by the admin.

   This file is ONLY used during Stage 1. Once the Express
   backend is connected, the same data will live in MongoDB
   and be loaded by a seed script instead.
   ========================================================= */

// Helper: returns an ISO date string `days` from today (negative = past)
function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

const SEED_DATA = {
  // NOTE: passwords are plain text ONLY in this browser prototype.
  // The real backend will hash them with bcrypt and never store plain text.
  users: [
    { _id: "u1", name: "Aarav Sharma", email: "student@skillnest.com", password: "student123",
      department: "Computer Engineering", semester: 4, role: "student", createdAt: daysFromNow(-120) },
    { _id: "u2", name: "Priya Nair", email: "priya@skillnest.com", password: "priya123",
      department: "Information Technology", semester: 4, role: "student", createdAt: daysFromNow(-90) },
    { _id: "u3", name: "Rohan Mehta", email: "rohan@skillnest.com", password: "rohan123",
      department: "Electronics & Telecom", semester: 3, role: "student", createdAt: daysFromNow(-60) },
    { _id: "u4", name: "Dr. Kavita Rao", email: "admin@skillnest.com", password: "admin123",
      department: "Central Library", semester: null, role: "admin", createdAt: daysFromNow(-365) }
  ],

  // Master list of skills (the Skill model)
  skills: [
    { _id: "s1", name: "HTML", category: "Web Development", description: "Structure of web pages." },
    { _id: "s2", name: "CSS", category: "Web Development", description: "Styling and layout of web pages." },
    { _id: "s3", name: "JavaScript", category: "Programming", description: "The language of the web." },
    { _id: "s4", name: "Git", category: "Tools", description: "Version control for your code." },
    { _id: "s5", name: "Node.js", category: "Backend", description: "Run JavaScript on the server." },
    { _id: "s6", name: "Express.js", category: "Backend", description: "Minimal web framework for Node.js." },
    { _id: "s7", name: "MongoDB", category: "Database", description: "NoSQL document database." },
    { _id: "s8", name: "SQL", category: "Database", description: "Query relational databases." },
    { _id: "s9", name: "Python", category: "Programming", description: "General-purpose, beginner-friendly language." },
    { _id: "s10", name: "Data Structures", category: "Computer Science", description: "Arrays, lists, trees, graphs and more." },
    { _id: "s11", name: "Statistics", category: "Mathematics", description: "Foundations for data analysis." },
    { _id: "s12", name: "Pandas", category: "Data Science", description: "Data analysis library for Python." },
    { _id: "s13", name: "Machine Learning", category: "Data Science", description: "Algorithms that learn from data." },
    { _id: "s14", name: "React", category: "Web Development", description: "Component-based UI library." },
    { _id: "s15", name: "Java", category: "Programming", description: "Object-oriented, widely used language." },
    { _id: "s16", name: "Linux", category: "Tools", description: "Command line and operating system basics." },
    { _id: "s17", name: "Docker", category: "DevOps", description: "Package apps into containers." },
    { _id: "s18", name: "Cloud Computing", category: "DevOps", description: "Deploy apps on AWS/Azure/GCP." }
  ],

  // Which skills each student has (the StudentSkill model)
  studentSkills: [
    { _id: "ss1", studentId: "u1", skillId: "s1", proficiency: "Advanced", progress: 90 },
    { _id: "ss2", studentId: "u1", skillId: "s2", proficiency: "Advanced", progress: 85 },
    { _id: "ss3", studentId: "u1", skillId: "s3", proficiency: "Intermediate", progress: 70 },
    { _id: "ss4", studentId: "u1", skillId: "s9", proficiency: "Intermediate", progress: 50 },
    { _id: "ss5", studentId: "u1", skillId: "s8", proficiency: "Beginner", progress: 40 },
    { _id: "ss6", studentId: "u2", skillId: "s9", proficiency: "Advanced", progress: 80 },
    { _id: "ss7", studentId: "u2", skillId: "s11", proficiency: "Intermediate", progress: 60 },
    { _id: "ss8", studentId: "u2", skillId: "s12", proficiency: "Beginner", progress: 30 },
    { _id: "ss9", studentId: "u3", skillId: "s15", proficiency: "Intermediate", progress: 55 },
    { _id: "ss10", studentId: "u3", skillId: "s10", proficiency: "Beginner", progress: 35 }
  ],

  // Library catalogue (the Book model). `image` is optional – if empty,
  // the UI draws a colored cover with the title instead.
  books: [
    { _id: "b1", title: "JavaScript Fundamentals", author: "Anita Desai", category: "Programming",
      description: "A gentle introduction to JavaScript: variables, functions, arrays, objects, DOM manipulation and events. Perfect for students moving beyond HTML and CSS.",
      isbn: "978-1-4028-9462-6", image: "", totalCopies: 5, availableCopies: 3,
      readTitle: "Eloquent JavaScript – Marijn Haverbeke", readUrl: "https://eloquentjavascript.net/" },
    { _id: "b2", title: "Node.js for Beginners", author: "Vikram Joshi", category: "Web Development",
      description: "Learn Node.js from scratch: modules, npm, the file system, and building your first server. Ends with an introduction to Express.js.",
      isbn: "978-0-306-40615-7", image: "", totalCopies: 4, availableCopies: 4,
      readTitle: "Introduction to Node.js – official Node.js Learn guide", readUrl: "https://nodejs.org/en/learn/getting-started/introduction-to-nodejs" },
    { _id: "b3", title: "MongoDB Essentials", author: "Sara Thomas", category: "Database",
      description: "Understand documents, collections, CRUD queries, indexes and schema design with MongoDB and Mongoose.",
      isbn: "978-3-16-148410-0", image: "", totalCopies: 3, availableCopies: 2,
      readTitle: "MongoDB Manual – Introduction (MongoDB, Inc.)", readUrl: "https://www.mongodb.com/docs/manual/introduction/" },
    { _id: "b4", title: "Express.js in Practice", author: "Rahul Verma", category: "Web Development",
      description: "Build REST APIs with Express.js: routing, middleware, error handling, authentication with JWT and connecting to a database.",
      isbn: "978-1-86197-876-9", image: "", totalCopies: 3, availableCopies: 3,
      readTitle: "Express.js Guide – Routing (expressjs.com)", readUrl: "https://expressjs.com/en/guide/routing.html" },
    { _id: "b5", title: "Pro Git, Simplified", author: "Meera Iyer", category: "Tools",
      description: "Version control made easy. Covers Git commits, branches, merging, GitHub workflows and resolving conflicts.",
      isbn: "978-0-262-13472-9", image: "", totalCopies: 4, availableCopies: 4,
      readTitle: "Pro Git, 2nd Edition – Scott Chacon & Ben Straub", readUrl: "https://git-scm.com/book/en/v2" },
    { _id: "b6", title: "Python Crash Course for Engineers", author: "Arjun Kapoor", category: "Programming",
      description: "Hands-on Python programming: syntax, data types, functions, file handling and small projects for engineering students.",
      isbn: "978-0-13-110362-7", image: "", totalCopies: 6, availableCopies: 5,
      readTitle: "Think Python, 2nd Edition – Allen B. Downey", readUrl: "https://greenteapress.com/thinkpython2/html/index.html" },
    { _id: "b7", title: "SQL Made Simple", author: "Neha Gupta", category: "Database",
      description: "Learn SQL queries step by step: SELECT, JOIN, GROUP BY, subqueries and relational database design.",
      isbn: "978-1-56619-909-4", image: "", totalCopies: 4, availableCopies: 4,
      readTitle: "Select Star SQL – Zi Chong Kao", readUrl: "https://selectstarsql.com/" },
    { _id: "b8", title: "Data Structures & Algorithms", author: "Prof. S. Kulkarni", category: "Computer Science",
      description: "Classic data structures – arrays, linked lists, stacks, queues, trees and graphs – with algorithm analysis in Java and Python.",
      isbn: "978-0-201-63361-0", image: "", totalCopies: 5, availableCopies: 1,
      readTitle: "Open Data Structures (Python) – Pat Morin", readUrl: "https://opendatastructures.org/ods-python/" },
    { _id: "b9", title: "Practical Statistics for Data Science", author: "Lata Menon", category: "Data Science",
      description: "Statistics concepts every data scientist needs, with Python and Pandas examples.",
      isbn: "978-1-49-207294-2", image: "", totalCopies: 3, availableCopies: 3,
      readTitle: "Think Stats, 2nd Edition – Allen B. Downey", readUrl: "https://greenteapress.com/thinkstats2/html/index.html" },
    { _id: "b10", title: "Machine Learning Basics", author: "Dev Patel", category: "Data Science",
      description: "An approachable introduction to Machine Learning: regression, classification, clustering and model evaluation using Python.",
      isbn: "978-1-61729-443-3", image: "", totalCopies: 3, availableCopies: 0,
      readTitle: "Dive into Deep Learning – A. Zhang, Z. Lipton, M. Li & A. Smola", readUrl: "https://d2l.ai/" },
    { _id: "b11", title: "Modern CSS Layouts", author: "Isha Banerjee", category: "Web Development",
      description: "Master CSS Flexbox, Grid and responsive design to build beautiful HTML pages that work on every screen.",
      isbn: "978-0-596-52068-7", image: "", totalCopies: 3, availableCopies: 3,
      readTitle: "A Complete Guide to Flexbox – CSS-Tricks", readUrl: "https://css-tricks.com/snippets/css/a-guide-to-flexbox/" },
    { _id: "b12", title: "React Step by Step", author: "Kunal Shah", category: "Web Development",
      description: "Build interactive user interfaces with React components, props, state and hooks. Assumes basic JavaScript.",
      isbn: "978-1-78-862879-0", image: "", totalCopies: 2, availableCopies: 2,
      readTitle: "Learn React – official react.dev guide", readUrl: "https://react.dev/learn" },
    { _id: "b13", title: "Linux Command Line Basics", author: "Tarun Reddy", category: "Tools",
      description: "Navigate the Linux terminal confidently: files, permissions, processes, shell scripts and package managers.",
      isbn: "978-1-59327-389-7", image: "", totalCopies: 3, availableCopies: 3,
      readTitle: "The Linux Command Line: Learning the Shell – William Shotts", readUrl: "https://linuxcommand.org/lc3_learning_the_shell.php" },
    { _id: "b14", title: "Docker & Cloud Computing Primer", author: "Fatima Sheikh", category: "DevOps",
      description: "Containerize applications with Docker and deploy them to the cloud. Covers images, containers and Cloud Computing basics.",
      isbn: "978-1-61729-476-1", image: "", totalCopies: 2, availableCopies: 2,
      readTitle: "Docker for Beginners – Prakhar Srivastav", readUrl: "https://docker-curriculum.com/" },
    { _id: "b15", title: "Java Programming Handbook", author: "George Mathew", category: "Programming",
      description: "Object-oriented programming in Java: classes, inheritance, interfaces, collections and exception handling.",
      isbn: "978-0-07-180925-2", image: "", totalCopies: 4, availableCopies: 4,
      readTitle: "Introduction to Programming Using Java – David J. Eck", readUrl: "https://math.hws.edu/javanotes/" }
  ],

  // Borrowing history (the BorrowRecord model)
  borrowRecords: [
    { _id: "br1", studentId: "u1", bookId: "b1", borrowDate: daysFromNow(-6), dueDate: daysFromNow(8), returnDate: null, status: "borrowed" },
    { _id: "br2", studentId: "u1", bookId: "b3", borrowDate: daysFromNow(-20), dueDate: daysFromNow(-6), returnDate: null, status: "borrowed" },
    { _id: "br3", studentId: "u1", bookId: "b11", borrowDate: daysFromNow(-45), dueDate: daysFromNow(-31), returnDate: daysFromNow(-33), status: "returned" },
    { _id: "br4", studentId: "u2", bookId: "b10", borrowDate: daysFromNow(-3), dueDate: daysFromNow(11), returnDate: null, status: "borrowed" },
    { _id: "br5", studentId: "u2", bookId: "b8", borrowDate: daysFromNow(-10), dueDate: daysFromNow(4), returnDate: null, status: "borrowed" },
    { _id: "br6", studentId: "u3", bookId: "b8", borrowDate: daysFromNow(-8), dueDate: daysFromNow(6), returnDate: null, status: "borrowed" },
    { _id: "br7", studentId: "u3", bookId: "b6", borrowDate: daysFromNow(-12), dueDate: daysFromNow(2), returnDate: null, status: "borrowed" },
    { _id: "br8", studentId: "u2", bookId: "b1", borrowDate: daysFromNow(-30), dueDate: daysFromNow(-16), returnDate: daysFromNow(-18), status: "returned" },
    { _id: "br9", studentId: "u3", bookId: "b1", borrowDate: daysFromNow(-4), dueDate: daysFromNow(10), returnDate: null, status: "borrowed" },
    { _id: "br10", studentId: "u3", bookId: "b8", borrowDate: daysFromNow(-50), dueDate: daysFromNow(-36), returnDate: daysFromNow(-40), status: "returned" },
    { _id: "br11", studentId: "u2", bookId: "b10", borrowDate: daysFromNow(-60), dueDate: daysFromNow(-46), returnDate: daysFromNow(-47), status: "returned" },
    { _id: "br12", studentId: "u1", bookId: "b8", borrowDate: daysFromNow(-80), dueDate: daysFromNow(-66), returnDate: daysFromNow(-70), status: "returned" }
  ],

  // Learning goals (the LearningGoal model)
  goals: [
    { _id: "g1", studentId: "u1", title: "Become a Full-Stack Developer",
      description: "Learn the MERN-style stack and build a complete web project.", targetDate: daysFromNow(150), progress: 45, status: "in-progress" },
    { _id: "g2", studentId: "u1", title: "Finish SQL course",
      description: "Complete all SQL practice exercises from the library book.", targetDate: daysFromNow(30), progress: 40, status: "in-progress" },
    { _id: "g3", studentId: "u1", title: "Build a personal portfolio website",
      description: "Using only HTML and CSS.", targetDate: daysFromNow(-20), progress: 100, status: "completed" },
    { _id: "g4", studentId: "u2", title: "Become a Data Scientist",
      description: "Python, statistics and machine learning.", targetDate: daysFromNow(200), progress: 35, status: "in-progress" }
  ],

  // Learning resources managed by the admin (used by the recommender)
  resources: [
    { _id: "r1", title: "MDN Web Docs – HTML", url: "https://developer.mozilla.org/en-US/docs/Web/HTML", skill: "HTML", type: "Documentation" },
    { _id: "r2", title: "MDN Web Docs – CSS", url: "https://developer.mozilla.org/en-US/docs/Web/CSS", skill: "CSS", type: "Documentation" },
    { _id: "r3", title: "The Modern JavaScript Tutorial", url: "https://javascript.info/", skill: "JavaScript", type: "Tutorial" },
    { _id: "r4", title: "Pro Git Book (free online)", url: "https://git-scm.com/book/en/v2", skill: "Git", type: "Book" },
    { _id: "r5", title: "Node.js – Introduction (official)", url: "https://nodejs.org/en/learn/getting-started/introduction-to-nodejs", skill: "Node.js", type: "Documentation" },
    { _id: "r6", title: "Express.js Getting Started", url: "https://expressjs.com/en/starter/installing.html", skill: "Express.js", type: "Documentation" },
    { _id: "r7", title: "MongoDB University (free courses)", url: "https://learn.mongodb.com/", skill: "MongoDB", type: "Course" },
    { _id: "r8", title: "SQLBolt – Interactive SQL lessons", url: "https://sqlbolt.com/", skill: "SQL", type: "Interactive" },
    { _id: "r9", title: "Official Python Tutorial", url: "https://docs.python.org/3/tutorial/", skill: "Python", type: "Documentation" },
    { _id: "r10", title: "freeCodeCamp – Responsive Web Design", url: "https://www.freecodecamp.org/learn/", skill: "CSS", type: "Course" },
    { _id: "r11", title: "Pandas – Getting Started", url: "https://pandas.pydata.org/docs/getting_started/index.html", skill: "Pandas", type: "Documentation" },
    { _id: "r12", title: "React – Quick Start", url: "https://react.dev/learn", skill: "React", type: "Documentation" },
    { _id: "r13", title: "Docker – Get Started", url: "https://docs.docker.com/get-started/", skill: "Docker", type: "Tutorial" }
  ],

  // Saved AI recommendations (the Recommendation model). Generated on demand.
  recommendations: [],

  // Each student's chosen roadmap track and the steps they marked completed
  roadmapProgress: {
    u1: { track: "Full-Stack Developer", completed: ["HTML", "CSS"] }
  }
};

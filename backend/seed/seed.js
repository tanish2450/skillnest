/* =========================================================
   seed/seed.js – fills the database with the demo data
   ---------------------------------------------------------
   npm run seed              delete everything, then insert the demo data
   npm run seed -- --destroy delete everything and stop

   ⚠ This DELETES all SkillNest collections first. It refuses to
     run when NODE_ENV=production.
   ========================================================= */

const mongoose = require("mongoose");
const config = require("../config/config");
const { connectDB } = require("../config/db");
const {
  User, Skill, StudentSkill, Book, BorrowRecord,
  LearningGoal, Resource, Recommendation, RoadmapProgress
} = require("../models");
const SEED_DATA = require("./seedData");

const ALL_MODELS = [User, Skill, StudentSkill, Book, BorrowRecord, LearningGoal, Resource, Recommendation, RoadmapProgress];

// The demo data links records with short ids ("u1", "b3").
// Give each one a real ObjectId and look it up when linking.
const ids = new Map();
function oid(shortId) {
  if (!ids.has(shortId)) ids.set(shortId, new mongoose.Types.ObjectId());
  return ids.get(shortId);
}

// { _id: "b3", ... } -> { _id: ObjectId(...), ... }
function withId(item) {
  return { ...item, _id: oid(item._id) };
}

async function destroy() {
  for (const Model of ALL_MODELS) await Model.deleteMany({});
  console.log("✔ Removed all existing data");
}

async function importData() {
  const d = SEED_DATA;

  // Users: create() runs the pre("save") hook, so passwords get hashed
  await User.create(d.users.map(u => ({ ...withId(u), createdAt: new Date(u.createdAt) })));

  await Skill.insertMany(d.skills.map(withId));

  await StudentSkill.insertMany(d.studentSkills.map(ss => ({
    ...withId(ss), studentId: oid(ss.studentId), skillId: oid(ss.skillId)
  })));

  // Keep the catalogue honest: available = total – copies still on loan
  const onLoan = {};
  d.borrowRecords.filter(r => r.status === "borrowed")
    .forEach(r => { onLoan[r.bookId] = (onLoan[r.bookId] || 0) + 1; });
  await Book.insertMany(d.books.map(b => ({
    ...withId(b), availableCopies: b.totalCopies - (onLoan[b._id] || 0)
  })));

  await BorrowRecord.insertMany(d.borrowRecords.map(r => ({
    ...withId(r), studentId: oid(r.studentId), bookId: oid(r.bookId)
  })));

  await LearningGoal.insertMany(d.goals.map(g => ({ ...withId(g), studentId: oid(g.studentId) })));

  await Resource.insertMany(d.resources.map(withId));

  // roadmapProgress is { u1: { track, completed } } -> one document per student
  await RoadmapProgress.insertMany(
    Object.entries(d.roadmapProgress).map(([userId, p]) => ({ studentId: oid(userId), ...p }))
  );

  // Make sure the unique indexes exist (unique email, ISBN, skill name…)
  await Promise.all(ALL_MODELS.map(Model => Model.syncIndexes()));

  console.log("✔ Demo data imported:");
  for (const Model of ALL_MODELS) {
    console.log(`    ${Model.modelName.padEnd(16)} ${await Model.countDocuments()}`);
  }
  console.log("\nDemo logins:  student@skillnest.com / student123   admin@skillnest.com / admin123");
}

async function main() {
  if (config.isProduction) {
    console.error("✖ Refusing to seed: NODE_ENV is production. Seeding deletes all data.");
    process.exit(1);
  }

  try {
    await connectDB();
  } catch (err) {
    process.exit(1); // connectDB already printed the reason and a hint
  }
  try {
    await destroy();
    if (!process.argv.includes("--destroy")) await importData();
  } catch (err) {
    console.error("✖ Seeding failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

main();

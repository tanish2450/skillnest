/* =========================================================
   controllers/adminController.js – user management + statistics
   Users: Stage 4 (with authentication). Stats: Stage 7 (needs
   borrowing data to count popular books and active loans).
   ========================================================= */

const { User, StudentSkill, BorrowRecord, LearningGoal, Recommendation, RoadmapProgress } = require("../models");
const ApiError = require("../utils/ApiError");
const notImplemented = require("../utils/notImplemented");

// @desc    List all users with skill + borrowing summary
// @route   GET /api/admin/users
// @access  Admin
async function getUsers(req, res) {
  const [users, skillSummary, loanSummary] = await Promise.all([
    User.find().sort({ role: 1, name: 1 }),
    // per student: number of skills and average progress
    StudentSkill.aggregate([
      { $group: { _id: "$studentId", skillCount: { $sum: 1 }, avgProgress: { $avg: "$progress" } } }
    ]),
    // per student: books currently borrowed
    BorrowRecord.aggregate([
      { $match: { status: "borrowed" } },
      { $group: { _id: "$studentId", activeBorrows: { $sum: 1 } } }
    ])
  ]);

  const skillsBy = new Map(skillSummary.map(s => [String(s._id), s]));
  const loansBy = new Map(loanSummary.map(l => [String(l._id), l.activeBorrows]));

  res.json(users.map(u => {
    const s = skillsBy.get(String(u._id));
    return {
      ...u.toJSON(),
      skillCount: s ? s.skillCount : 0,
      avgProgress: s ? Math.round(s.avgProgress) : 0,
      activeBorrows: loansBy.get(String(u._id)) || 0
    };
  }));
}

// @desc    Edit a user (name, department, semester, role)
// @route   PUT /api/admin/users/:id
// @access  Admin
async function updateUser(req, res) {
  const { name, department, semester, role } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, "User not found.");

  // Stops the last admin from locking everyone out
  if (user._id.equals(req.user._id) && role !== "admin") {
    throw new ApiError(400, "You can't remove your own admin role.");
  }

  user.name = name;
  if (department !== undefined) user.department = department;
  user.role = role;
  if (role !== "student") user.semester = null;        // admins have no semester
  else if (semester !== undefined && semester !== "") user.semester = Number(semester);
  await user.save();

  res.json(user);
}

// @desc    Delete a user and their skills, goals and recommendations
// @route   DELETE /api/admin/users/:id
// @access  Admin
async function deleteUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, "User not found.");
  if (user._id.equals(req.user._id)) throw new ApiError(400, "You can't delete your own account.");

  if (await BorrowRecord.exists({ studentId: user._id, status: "borrowed" })) {
    throw new ApiError(400, "This user still has borrowed books. Mark them returned first.");
  }

  // Remove everything that belongs to the user. Returned loans stay as library history.
  const filter = { studentId: user._id };
  await Promise.all([
    StudentSkill.deleteMany(filter),
    LearningGoal.deleteMany(filter),
    Recommendation.deleteMany(filter),
    RoadmapProgress.deleteMany(filter)
  ]);
  await user.deleteOne();

  res.json({ message: "User deleted" });
}

// @desc    Dashboard numbers, popular books, skill statistics
// @route   GET /api/admin/stats
// @access  Admin
const getStats = (req, res) => notImplemented(res, 7, "Admin statistics");

module.exports = { getUsers, updateUser, deleteUser, getStats };

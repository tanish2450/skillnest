/* =========================================================
   controllers/authController.js – register, login, profile
   ---------------------------------------------------------
   Passwords are hashed by the User model (bcrypt) and the user
   gets a JWT that the frontend sends with every request.
   Register and login answer:  { token, user }
   ========================================================= */

const bcrypt = require("bcryptjs");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const { generateToken } = require("../utils/token");

// Used to keep "unknown email" as slow as "wrong password", so an attacker
// can't tell from the response time which emails have accounts.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

// Turn "4" / "" / undefined into 4 / null
const toSemester = value => (value === undefined || value === null || value === "" ? null : Number(value));

// @desc    Register a new student account
// @route   POST /api/auth/register
// @access  Public
async function register(req, res) {
  const { name, email, password, department, semester } = req.body;

  if (await User.exists({ email: email.toLowerCase() })) {
    throw new ApiError(409, "An account with this email already exists.", { email: "This email is already registered." });
  }

  // role is NOT taken from the request: everyone who signs up is a student.
  // Admins are created by another admin (Admin → Users) or by the seed script.
  const user = await User.create({ name, email, password, department, semester: toSemester(semester), role: "student" });

  res.status(201).json({ token: generateToken(user), user });
}

// @desc    Log in and receive a JWT
// @route   POST /api/auth/login
// @access  Public
async function login(req, res) {
  const { email, password } = req.body;

  // password has select:false in the model, so ask for it explicitly
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password +tokenVersion");
  const ok = user ? await user.matchPassword(password) : await bcrypt.compare(password, DUMMY_HASH);

  // Same message for both cases: don't reveal whether the email exists
  if (!user || !ok) throw new ApiError(401, "Invalid email or password.");

  res.json({ token: generateToken(user), user });
}

// @desc    Get the logged-in user's profile
// @route   GET /api/auth/profile
// @access  Logged-in users
async function getProfile(req, res) {
  res.json({ user: req.user }); // set by the protect middleware
}

// @desc    Update name, department, semester or password
// @route   PUT /api/auth/profile
// @access  Logged-in users
async function updateProfile(req, res) {
  const { name, department, semester, currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select("+password +tokenVersion");

  user.name = name;
  if (department !== undefined) user.department = department;
  // Only students have a semester
  if (user.role === "student" && semester !== undefined) user.semester = toSemester(semester);

  if (newPassword) {
    if (!(await user.matchPassword(currentPassword))) {
      throw new ApiError(400, "Current password is incorrect.", { currentPassword: "Current password is incorrect." });
    }
    user.password = newPassword; // hashed by the model; old tokens stop working
  }

  await user.save();

  // A password change logs out every old token, so send a fresh one
  res.json({ token: newPassword ? generateToken(user) : undefined, user });
}

module.exports = { register, login, getProfile, updateProfile };

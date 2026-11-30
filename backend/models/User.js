/* =========================================================
   models/User.js – students and admins
   ---------------------------------------------------------
   Passwords are hashed with bcrypt before saving and are never
   returned by queries unless asked for with .select("+password")
   (login in Stage 4 does that).
   ========================================================= */

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { ROLES } = require("../utils/constants");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required."], trim: true, minlength: 2, maxlength: 60 },
    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true,               // creates a unique index – no two accounts per email
      lowercase: true,
      trim: true,
      maxlength: 100,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address."]
    },
    password: { type: String, required: [true, "Password is required."], minlength: 6, select: false },
    department: { type: String, trim: true, maxlength: 100, default: "" },
    semester: { type: Number, min: 1, max: 8, default: null }, // null for admins
    role: { type: String, enum: ROLES, default: "student" },
    // Goes up by 1 on every password change. Each login token remembers the
    // version it was made with, so tokens from before the change stop working.
    tokenVersion: { type: Number, default: 0, select: false }
  },
  { timestamps: true } // adds createdAt and updatedAt
);

// Hash the password whenever it is new or changed
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
  // Changing the password (not creating the account) logs out old sessions
  if (!this.isNew) this.tokenVersion = (this.tokenVersion || 0) + 1;
});

// user.matchPassword("typed password") -> true / false
userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// Never send the password hash to the browser, even by accident
userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.tokenVersion;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model("User", userSchema);

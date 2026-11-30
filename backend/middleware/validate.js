/* =========================================================
   middleware/validate.js – checks user input before a controller runs
   ---------------------------------------------------------
   Rule of thumb: NEVER trust data from the browser. The frontend
   validates too, but anyone can send requests directly to the API.

   Usage in a route file:
     router.post("/register",
       validate({
         name:     [required("Name"), minLength("Name", 2)],
         email:    [required("Email"), isEmail()],
         semester: [isInt("Semester", { min: 1, max: 8 })]   // optional field
       }),
       register);

   - Each field has a list of rules, checked in order.
   - Only `required` complains about empty values. Every other rule
     skips empty values, so a field without `required` is optional.
   - If anything fails, the request stops with:
       400 { "message": "Please check the highlighted fields.",
             "errors": { "email": "Enter a valid email address." } }
   ========================================================= */

const ApiError = require("../utils/ApiError");

const isEmpty = value => value === undefined || value === null || (typeof value === "string" && value.trim() === "");

/**
 * @param {object} rules   { fieldName: [rule, rule, ...] }
 * @param {string} source  "body" (default) or "query"
 */
function validate(rules, source = "body") {
  return (req, res, next) => {
    const data = req[source] || {};

    // Trim spaces around text fields (but never change passwords)
    if (source === "body") {
      for (const key of Object.keys(data)) {
        if (typeof data[key] === "string" && !/password/i.test(key)) data[key] = data[key].trim();
      }
    }

    const errors = {};
    for (const [field, fieldRules] of Object.entries(rules)) {
      for (const rule of fieldRules) {
        const message = rule(data[field], data);
        if (message) {
          errors[field] = message;
          break; // show only the first problem for each field
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      return next(new ApiError(400, "Please check the highlighted fields.", errors));
    }
    next();
  };
}

// ---------- Rules ----------
// Each rule returns an error message, or "" when the value is fine.

const required = label => value =>
  isEmpty(value) ? `${label} is required.` : "";

const isString = label => value =>
  isEmpty(value) || typeof value === "string" ? "" : `${label} must be text.`;

const minLength = (label, min) => value =>
  isEmpty(value) || String(value).length >= min ? "" : `${label} must be at least ${min} characters.`;

const maxLength = (label, max) => value =>
  isEmpty(value) || String(value).length <= max ? "" : `${label} must be at most ${max} characters.`;

const isEmail = () => value =>
  isEmpty(value) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value)) ? "" : "Enter a valid email address.";

// Whole number, optionally within a range. Accepts 5 or "5".
const isInt = (label, { min = -Infinity, max = Infinity } = {}) => value => {
  if (isEmpty(value)) return "";
  const n = Number(value);
  if (!Number.isInteger(n)) return `${label} must be a whole number.`;
  if (n < min || n > max) {
    if (max === Infinity) return `${label} must be at least ${min}.`;
    return `${label} must be between ${min} and ${max}.`;
  }
  return "";
};

const isIn = (label, allowed) => value =>
  isEmpty(value) || allowed.includes(value) ? "" : `${label} must be one of: ${allowed.join(", ")}.`;

const isDate = label => value =>
  isEmpty(value) || !isNaN(new Date(value).getTime()) ? "" : `${label} must be a valid date.`;

const isUrl = label => value =>
  isEmpty(value) || /^https?:\/\/\S+$/.test(String(value)) ? "" : `${label} must start with http:// or https://`;

const isBoolean = label => value =>
  isEmpty(value) || typeof value === "boolean" ? "" : `${label} must be true or false.`;

const matches = (regex, message) => value =>
  isEmpty(value) || regex.test(String(value)) ? "" : message;

// Write your own check: custom((value, data) => condition, "message")
// `data` is the whole request body, useful for comparing two fields.
const custom = (check, message) => (value, data) =>
  check(value, data) ? "" : message;

module.exports = {
  validate,
  required, isString, minLength, maxLength, isEmail, isInt, isIn, isDate, isUrl, isBoolean, matches, custom
};

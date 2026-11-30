/* =========================================================
   models/index.js – one place to import every model from
     const { User, Book } = require("../models");
   ========================================================= */

module.exports = {
  User: require("./User"),
  Skill: require("./Skill"),
  StudentSkill: require("./StudentSkill"),
  Book: require("./Book"),
  BorrowRecord: require("./BorrowRecord"),
  LearningGoal: require("./LearningGoal"),
  Resource: require("./Resource"),
  Recommendation: require("./Recommendation"),
  RoadmapProgress: require("./RoadmapProgress")
};

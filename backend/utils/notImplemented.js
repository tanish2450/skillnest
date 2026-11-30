/* =========================================================
   utils/notImplemented.js – placeholder response for Stage 2
   ---------------------------------------------------------
   Controllers whose logic needs the database call this for now.
   It answers "501 Not Implemented" and says which development
   stage will add the feature. It never sends made-up data.
   ========================================================= */

const STAGES = {
  4: "Stage 4 – Authentication",
  5: "Stage 5 – Skill tracker",
  6: "Stage 6 – Digital library",
  7: "Stage 7 – Borrowing / returning",
  8: "Stage 8 – Learning goals",
  9: "Stage 9 – AI recommendations"
};

function notImplemented(res, stage, feature) {
  res.status(501).json({
    message: `${feature} is not implemented yet. It will be added in ${STAGES[stage]}.`,
    stage
  });
}

module.exports = notImplemented;

/* =========================================================
   recommender.js – the "AI" recommendation engine (rule-based)
   ---------------------------------------------------------
   How it works (simple enough to explain in a viva!):
   1. Match the student's learning goal to a "career track"
      using keywords (e.g. "full stack" -> Full-Stack Developer).
   2. Each track has an ordered list of skills = the roadmap.
   3. Compare the roadmap with the student's current skills:
        - skill missing          -> recommend it
        - skill progress < 60%   -> recommend strengthening it
   4. Recommend books whose title/description mention those
      skills, skipping books the student already borrowed and
      giving a small bonus to categories they borrowed before.
   5. Recommend learning resources tagged with those skills.

   In a later stage this file moves to backend/services/ and
   can optionally call a real AI API (key stored in .env).
   The rule-based logic stays as the fallback.
   ========================================================= */

const Recommender = (function () {
  // Career tracks. The order of `steps` is the learning order.
  // `keywords` are matched against the goal title + description.
  const TRACKS = [
    { name: "Full-Stack Developer", keywords: ["full stack", "full-stack", "fullstack", "mern", "web developer", "web development"],
      steps: ["HTML", "CSS", "JavaScript", "Git", "Node.js", "Express.js", "MongoDB"], project: "Full-Stack Project" },
    { name: "Frontend Developer", keywords: ["frontend", "front-end", "front end", "ui developer", "react"],
      steps: ["HTML", "CSS", "JavaScript", "Git", "React"], project: "Frontend Portfolio Project" },
    { name: "Backend Developer", keywords: ["backend", "back-end", "back end", "api", "server"],
      steps: ["JavaScript", "Git", "Node.js", "Express.js", "SQL", "MongoDB"], project: "REST API Project" },
    { name: "Machine Learning Engineer", keywords: ["machine learning", "ml", "ai", "artificial intelligence", "deep learning"],
      steps: ["Python", "Statistics", "Pandas", "Machine Learning", "Git"], project: "ML Model Project" },
    { name: "Data Scientist", keywords: ["data scien", "data analy", "data", "analytics"],
      steps: ["Python", "Statistics", "SQL", "Pandas", "Machine Learning"], project: "Data Analysis Project" },
    { name: "DevOps / Cloud Engineer", keywords: ["devops", "cloud", "docker", "aws", "azure"],
      steps: ["Linux", "Git", "Docker", "Cloud Computing"], project: "Deployment Project" },
    { name: "Software Engineer", keywords: ["software", "programmer", "placement", "coding", "dsa"],
      steps: ["Data Structures", "Java", "Git", "SQL"], project: "Mini Project" }
  ];
  const DEFAULT_TRACK = "Software Engineer";
  const STRONG_ENOUGH = 60; // skills at or above this % are not recommended again

  // Escape characters like "." and "+" so a skill name can be used in a RegExp
  function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // true if `text` contains `word` as a whole word (so "Java" doesn't match "JavaScript")
  function mentions(text, word) {
    const pattern = new RegExp("(^|[^a-z0-9])" + escapeRegex(word.toLowerCase()) + "(?![a-z0-9])", "i");
    return pattern.test(text.toLowerCase());
  }

  function getTrack(name) {
    return TRACKS.find(t => t.name === name) || TRACKS.find(t => t.name === DEFAULT_TRACK);
  }

  // Step 1: pick a track from a goal (or the default track)
  function detectTrack(goal) {
    if (!goal) return getTrack(DEFAULT_TRACK);
    const text = (goal.title + " " + (goal.description || "")).toLowerCase();
    const match = TRACKS.find(track => track.keywords.some(k => mentions(text, k)));
    return match || getTrack(DEFAULT_TRACK);
  }

  /**
   * Main function.
   * @param {object} input
   *   goal          – the learning goal object (or null)
   *   studentSkills – [{ name, proficiency, progress }]
   *   borrowRecords – the student's borrow records [{ bookId }]
   *   books         – all books
   *   resources     – all learning resources
   *   trackName     – optional: force a specific track
   */
  function generate(input) {
    const track = input.trackName ? getTrack(input.trackName) : detectTrack(input.goal);

    // Map skill name (lowercase) -> student's progress
    const skillMap = {};
    input.studentSkills.forEach(s => { skillMap[s.name.toLowerCase()] = s; });

    // Step 3: recommended skills (kept in roadmap order = prerequisites first)
    const recommendedSkills = [];
    track.steps.forEach(stepName => {
      const have = skillMap[stepName.toLowerCase()];
      if (!have) {
        recommendedSkills.push({ name: stepName, reason: `Needed for ${track.name} – not in your skill list yet.` });
      } else if (have.progress < STRONG_ENOUGH) {
        recommendedSkills.push({ name: stepName, reason: `You're at ${have.progress}% (${have.proficiency}) – strengthen this before moving on.` });
      }
    });
    const topSkills = recommendedSkills.slice(0, 5);
    const skillNames = topSkills.map(s => s.name);

    // Step 4: recommended books
    const borrowedIds = new Set(input.borrowRecords.map(r => r.bookId));
    const borrowedCategories = new Set(
      input.books.filter(b => borrowedIds.has(b._id)).map(b => b.category)
    );
    const scored = input.books
      .filter(b => !borrowedIds.has(b._id))
      .map(book => {
        const text = book.title + " " + book.description;
        let score = 0;
        skillNames.forEach((skill, index) => {
          // Earlier skills in the roadmap get more weight
          if (mentions(text, skill)) score += skillNames.length - index;
        });
        if (score > 0 && borrowedCategories.has(book.category)) score += 0.5;
        return { book, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score);
    const recommendedBooks = scored.slice(0, 4).map(item => item.book._id);

    // Step 5: learning resources for the recommended skills
    const resources = input.resources
      .filter(r => skillNames.some(s => s.toLowerCase() === r.skill.toLowerCase()))
      .slice(0, 6);

    // A short human-readable summary
    const done = track.steps.filter(s => (skillMap[s.toLowerCase()] || {}).progress >= STRONG_ENOUGH).length;
    let summary = `Your goal matches the ${track.name} track. You already have a solid base in ${done} of ${track.steps.length} core skills.`;
    summary += skillNames.length
      ? ` Focus next on ${skillNames.slice(0, 3).join(", ")}.`
      : " You've covered all core skills – time to build the final project!";

    return {
      track: track.name,
      goalTitle: input.goal ? input.goal.title : null,
      summary,
      recommendedSkills: topSkills,
      recommendedBooks,
      resources: resources.map(r => r._id),
      roadmap: track.steps.concat(track.project),
      source: "rule-based" // later: "ai" when an AI API key is configured
    };
  }

  return { TRACKS, generate, detectTrack, getTrack };
})();

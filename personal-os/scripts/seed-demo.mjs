/**
 * Creates a separate account full of invented data, to try the app or take screenshots.
 * It only runs against a local Supabase, so demo data can never mix with your own.
 *
 *   npm run seed:demo        then sign in as demo@example.com / demo-password-1
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL ?? "";
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/.test(url)) {
  console.error("Demo data is only for a local Supabase. SUPABASE_URL points somewhere else.");
  process.exit(1);
}
const db = createClient(url, process.env.SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
const account = { email: process.argv[2] ?? "demo@example.com", password: "demo-password-1" };

const signUp = await db.auth.signUp({ ...account, options: { data: { display_name: "Demo Student" } } });
if (signUp.error) {
  console.error(signUp.error.code === "user_already_exists" ? "The demo account already exists. Run `npm run db:reset` to start over (this erases the local database)." : signUp.error.message);
  process.exit(1);
}

const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-CA"); };
async function add(table, rows) {
  const { data, error } = await db.from(table).insert(rows, { defaultToNull: false }).select("id");
  if (error) throw new Error(`${table}: ${error.message}`);
  return data.map((r) => r.id);
}

await db.from("profiles").update({ timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, headline: "Student building products at the edge of business and AI", bio: "This is a demo account. Everything in it is invented.", location: "Demo City" }).eq("owner_id", signUp.data.user.id);

const [uni, founder] = await add("goals", [
  { title: "Study at a top international university", horizon: "long", area: "education", target_date: day(620), why: "To learn next to people who build things." },
  { title: "Build a profitable business", horizon: "long", area: "business", target_date: day(1400) },
]);
const [apps, english] = await add("goals", [
  { title: "Submit four strong applications", horizon: "medium", area: "education", parent_id: uni, target_date: day(75), metric_target: 4, metric_current: 1, metric_unit: "applications" },
  { title: "Reach C1 English", horizon: "medium", area: "learning", parent_id: uni, target_date: day(120) },
]);
const [sat, launch] = await add("goals", [
  { title: "Score 1500 on the SAT", horizon: "short", area: "education", parent_id: apps, target_date: day(45), metric_start: 1280, metric_current: 1430, metric_target: 1500, metric_unit: "points" },
  { title: "Launch the first paid product", horizon: "medium", area: "business", parent_id: founder, target_date: day(150) },
]);
await add("milestones", [{ title: "TOEFL practice above 100", goal_id: english, done: true }, { title: "Read three books in English", goal_id: english, done: false, due_date: day(40) }, { title: "TOEFL 110", goal_id: english, done: false, due_date: day(58) }]);

const [startup, idea] = await add("startups", [
  { name: "Applywise", one_liner: "Keeps university applications on track for students abroad", stage: "validation", potential: 4, currency: "EUR", problem: "Students applying abroad juggle dozens of deadlines in **spreadsheets**, and miss some.", customer_segments: "- Students aged 16 to 18 applying to the US or UK\n- School counsellors with 50+ students", value_proposition: "Never miss a requirement again.", solution: "One checklist per university, built automatically.", revenue_streams: "€29 per application season" },
  { name: "Campus Swap", one_liner: "Second-hand marketplace for dorm furniture", stage: "idea", potential: 3 },
]);
void idea;
await add("experiments", [{ startup_id: startup, title: "Landing page with waiting list", status: "running", started_on: day(-6), hypothesis: "At least 8% of visiting students leave an email address.", success_criteria: "40 sign-ups from 500 visits." }, { startup_id: startup, title: "Ten student interviews", status: "validated", started_on: day(-30), ended_on: day(-14), hypothesis: "Deadlines are the most stressful part.", result: "8 of 10 named deadlines first." }]);
await add("roadmap_items", [{ startup_id: startup, title: "Interview ten students", stage: "validation", status: "done" }, { startup_id: startup, title: "Clickable prototype", stage: "mvp", status: "in_progress", target_date: day(24) }, { startup_id: startup, title: "First ten paying users", stage: "launch", target_date: day(90) }]);
await add("competitors", [{ startup_id: startup, name: "Spreadsheets", threat: "high", pricing: "Free", strengths: "Everyone knows them", weaknesses: "No reminders" }]);
await add("transactions", [{ startup_id: startup, title: "Domain name", kind: "expense", amount: 12.5, occurred_on: day(-40), category: "Hosting" }, { startup_id: startup, title: "Ad test", kind: "expense", amount: 60, occurred_on: day(-5), category: "Marketing" }, { startup_id: startup, title: "Two pre-orders", kind: "revenue", amount: 58, occurred_on: day(-3), category: "Sales" }]);
await add("business_opportunities", [{ title: "School wants a counsellor dashboard", kind: "client", status: "evaluating", startup_id: startup, potential: 4, deadline: day(12) }]);

const [u1, u2, u3] = await add("universities", [
  { name: "Northbridge University", country: "United States", city: "Northbridge", program: "Economics and Computer Science", fit: "reach", status: "applying", acceptance_rate: 7, annual_cost: 82000, admission_requirements: "- SAT or ACT\n- TOEFL 100+\n- Two teacher recommendations\n- Personal statement and two supplements" },
  { name: "Kingsford College", country: "United Kingdom", city: "Kingsford", program: "Management", fit: "match", status: "applying", acceptance_rate: 18, annual_cost: 31000, currency: "GBP" },
  { name: "Lakeside Institute", country: "United States", program: "Business and Technology", fit: "match", status: "shortlisted", acceptance_rate: 24, annual_cost: 64000 },
]);
const [a1, a2] = await add("applications", [
  { title: "Economics and CS, regular decision", university_id: u1, round: "regular", status: "in_progress", deadline: day(9) },
  { title: "Management via UCAS", university_id: u2, round: "ucas", status: "submitted", deadline: day(-4), submitted_on: day(-9) },
  { title: "Business and Technology", university_id: u3, round: "rolling", status: "not_started", deadline: day(52) },
]);
await add("application_requirements", [{ application_id: a1, title: "Transcript", done: true }, { application_id: a1, title: "SAT scores", done: false, due_date: day(7) }, { application_id: a1, title: "Application fee", done: false, due_date: day(8) }, { application_id: a2, title: "Reference", done: true }]);
await add("essays", [{ title: "Personal statement", kind: "personal_statement", status: "review", word_limit: 650, due_date: day(5), prompt: "Share a story that shaped who you are.", content: "The first thing I ever sold was a **broken radio**.\n\nI was eleven, and I had fixed it twice." }, { title: "Why Northbridge?", application_id: a1, kind: "supplemental", status: "draft", word_limit: 250, due_date: day(7) }, { title: "UCAS statement", application_id: a2, kind: "personal_statement", status: "final" }]);
await add("recommendations", [{ recommender: "Prof. Demo", relationship: "Mathematics teacher", application_id: a1, status: "agreed", due_date: day(6) }, { recommender: "Dr. Example", relationship: "English teacher", application_id: a2, status: "submitted" }]);
await add("scholarships", [{ name: "Future Founders Scholarship", provider: "Example Foundation", amount: 15000, deadline: day(26), status: "preparing" }]);
const [satExam, toefl] = await add("exams", [{ name: "SAT", kind: "sat", status: "registered", target_score: 1500, max_score: 1600, exam_date: day(33) }, { name: "TOEFL iBT", kind: "toefl", status: "preparing", target_score: 110, current_score: 101, max_score: 120, exam_date: day(58) }]);
await add("practice_sessions", [[-70, 1280], [-52, 1340], [-38, 1330], [-20, 1400], [-6, 1430]].map(([d, score], i) => ({ exam_id: satExam, focus: `Practice test ${i + 1}`, practiced_on: day(d), score, minutes: 134 })));
await add("practice_sessions", [{ exam_id: toefl, focus: "Mock test", practiced_on: day(-15), score: 101, minutes: 120 }]);
const [math, eng] = await add("subjects", [{ name: "Mathematics", term: "Year 13", teacher: "Prof. Demo", current_grade: 8, target_grade: 9, max_grade: 10 }, { name: "English Literature", term: "Year 13", teacher: "Dr. Example", current_grade: 8.5, target_grade: 9, max_grade: 10 }]);
await add("assignments", [{ title: "Integration problem set", subject_id: math, kind: "homework", status: "in_progress", due_date: day(2) }, { title: "Essay on Hamlet", subject_id: eng, kind: "essay", due_date: day(6) }]);
await add("study_sessions", [[0, 45, math], [-1, 90, math], [-2, 60, eng], [-3, 75, math], [-5, 50, eng], [-8, 120, math]].map(([d, minutes, subject_id]) => ({ topic: subject_id === math ? "Integration" : "Hamlet, act III", subject_id, studied_on: day(d), minutes })));

const [mvp, site] = await add("projects", [
  { title: "Applywise prototype", summary: "Clickable prototype of the application checklist", kind: "software", status: "active", start_date: day(-20), end_date: day(24), goal_id: launch, startup_id: startup, is_public: true, objectives: "Show ten students a prototype they would pay for." },
  { title: "SAT study plan", summary: "Eight weeks to 1500", kind: "academic", status: "active", start_date: day(-25), end_date: day(33), goal_id: sat },
  { title: "Marketing newsletter", summary: "One campaign analysed every week", kind: "content", status: "planned" },
]);
await add("milestones", [{ title: "User flow agreed", project_id: mvp, done: true }, { title: "Prototype tested with five students", project_id: mvp, done: false, due_date: day(14) }, { title: "All math topics reviewed", project_id: site, done: true }]);
await add("project_resources", [{ project_id: mvp, title: "Design file", kind: "design", url: "https://example.com/design" }]);

const [essayTask] = await add("tasks", [
  { title: "Revise the personal statement after feedback", priority: "urgent", category: "university", due_date: day(0), focus_on: day(0), application_id: a1 },
  { title: "Finish the integration problem set", priority: "high", category: "school", due_date: day(0), subject_id: math },
  { title: "Pay the application fee", priority: "normal", category: "administration", due_date: day(-1), application_id: a1 },
  { title: "Review 20 vocabulary cards", priority: "normal", category: "learning", due_date: day(0), recurrence: "daily", goal_id: english },
  { title: "Draw the onboarding screens", priority: "high", category: "projects", due_date: day(3), project_id: mvp, status: "in_progress" },
  { title: "Write to five students for prototype tests", priority: "normal", category: "business", due_date: day(5), project_id: mvp },
  { title: "Take practice test 6", priority: "high", category: "learning", due_date: day(4), project_id: site },
  { title: "Renew passport", priority: "low", category: "administration" },
]);
await add("tasks", [{ title: "Cut 40 words from the opening", parent_id: essayTask, status: "done", category: "university" }, { title: "Ask Dr. Example to read it", parent_id: essayTask, category: "university" }]);
await add("tasks", [[0, "Email the counsellor"], [0, "Book the TOEFL date"], [-1, "Outline the supplement essay"], [-1, "Set up the waiting list page"], [-2, "Take practice test 5"], [-3, "Read chapter 4 of Influence"], [-4, "Plan the week"]].map(([d, title]) => ({ title, status: "done", completed_at: new Date(Date.now() + d * 864e5).toISOString(), project_id: d === -2 ? site : d === -1 ? mvp : null })));

const habits = await add("habits", [{ title: "Read in English, 20 minutes", goal_id: english, target_per_week: 6 }, { title: "SAT practice", goal_id: sat, target_per_week: 5 }]);
await add("habit_logs", habits.flatMap((habit_id, i) => [-1, -2, -3, -5].slice(i).map((d) => ({ habit_id, logged_on: day(d) }))));
await add("notes", [
  { title: "Pricing psychology", kind: "marketing", tags: ["pricing", "psychology"], is_favorite: true, content: "People judge a price against an **anchor**, not in isolation.\n\n- Show the expensive plan first\n- See [[Loss aversion]]\n\n| Tactic | When |\n|---|---|\n| Anchoring | Pricing page |\n| Decoy | Three plans |" },
  { title: "Loss aversion", kind: "business", tags: ["psychology"], content: "Losing hurts about twice as much as winning feels good. Useful for [[Pricing psychology]] and for [[Onboarding ideas]]." },
  { title: "ubiquitous", kind: "vocabulary", tags: ["english"], content: "**Present everywhere.** Smartphones have become ubiquitous." },
  { title: "Interview notes: what students fear", kind: "research", tags: ["applywise"], startup_id: startup, content: "Deadlines first, essays second, money third." },
]);
await add("skills", [{ name: "Product design", kind: "creative", level: "intermediate", is_public: true }, { name: "English", kind: "language", level: "advanced", is_public: true }, { name: "Python", kind: "technical", level: "beginner" }]);
await add("experiences", [{ role: "Marketing intern", organization: "Example Studio", kind: "internship", start_date: day(-200), end_date: day(-140), description: "- Ran three email campaigns\n- Raised open rates from 21% to 34%", is_public: true }, { role: "High school diploma", organization: "Demo Lyceum", kind: "education", start_date: day(-1500) }]);
await add("activities", [{ title: "Debate club", role: "Captain", organization: "Demo Lyceum", start_date: day(-700), hours_per_week: 4, weeks_per_year: 34, description: "Led a team of 12 to the national final.", is_public: true }]);
await add("achievements", [{ title: "National debate final", kind: "competition", achieved_on: day(-90), is_public: true }]);
await add("contacts", [{ name: "Alex Sample", organization: "Example Ventures", role: "Analyst", kind: "mentor", last_contacted_on: day(-40), follow_up_on: day(3) }]);
await add("opportunities", [{ title: "Summer analyst program", organization: "Example Ventures", kind: "internship", status: "applying", deadline: day(18) }, { title: "Young founders competition", organization: "Example Foundation", kind: "competition", status: "saved", deadline: day(41) }]);
const [trip] = await add("trips", [{ title: "Campus visits", destination: "Kingsford", country: "United Kingdom", status: "planning", start_date: day(64), end_date: day(69), budget: 900, plan: "Visit two campuses and one old friend." }, { title: "Japan", country: "Japan", status: "wishlist", budget: 2500 }, { title: "Lisbon weekend", country: "Portugal", status: "completed", start_date: day(-160), end_date: day(-157), rating: 5, experience: "Trams, light and custard tarts." }]);
await add("itinerary_items", [{ trip_id: trip, title: "Arrive and check in", day: day(64), start_time: "15:00" }, { trip_id: trip, title: "Campus tour", day: day(65), start_time: "10:30", location: "Main gate" }]);
await add("reservations", [{ trip_id: trip, title: "Flight", kind: "flight", status: "booked", starts_on: day(64), confirmation_code: "DEMO42" }]);
await add("trip_expenses", [{ trip_id: trip, title: "Flights", kind: "transport", amount: 184, spent_on: day(-2) }]);
await add("trip_documents", [{ trip_id: trip, title: "Passport", done: false, expires_on: day(40) }]);

console.log(`Demo account ready: ${account.email} / ${account.password}`);

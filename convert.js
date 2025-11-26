const XLSX = require("xlsx");
const fs = require("fs");

// Read your local JSON file
const raw = JSON.parse(fs.readFileSync("data.json", "utf8"));

// Extract submissions array safely
const submissions = raw.submissions;

if (!Array.isArray(submissions)) {
  console.error("❌ submissions is not an array!");
  process.exit(1);
}

// Flatten members array into readable columns
const flattened = submissions.map((item) => ({
  id: item.id,
  teamname: item.teamname,
  department: item.department,
  semester: item.semester,
  section: item.section,
  college: item.college,
  problemStatement: item.problemStatement,
  location: item.location,
  pptUrl: item.pptUrl,
  createdAt: item.createdAt,

  // Flatten member list
  members: item.members
    .map((m) => `${m.name} (${m.usn})`)
    .join(", "),
}));

// Convert to worksheet
const worksheet = XLSX.utils.json_to_sheet(flattened);

// Create workbook
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, "Submissions");

// Save Excel file
XLSX.writeFile(workbook, "submissions.xlsx");

console.log("✅ Excel file created: submissions.xlsx");

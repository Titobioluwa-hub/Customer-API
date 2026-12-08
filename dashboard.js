// Dashboard: browse/search all courses, or see the ones you enrolled in.
let tab = "all"; // "all" or "mine"

function courseCard(c) {
  const bar = tab === "mine"
    ? `<div class="bar"><span style="width:${c.percent || 0}%"></span></div><small>${c.percent || 0}% complete</small>`
    : "";
  return `<article class="card">
      <span class="tag">${esc(c.category)}</span>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.description)}</p>${bar}
      <a class="button primary" href="course-details.html?id=${c.id}">Open course</a>
    </article>`;
}

async function loadCourses() {
  const search = $("search-input").value.trim();
  try {
    let courses;
    if (tab === "mine") {
      courses = await api(`/users/${user.id}/enrollments`); // each has "percent"
    } else {
      courses = await api("/courses" + (search ? "?search=" + encodeURIComponent(search) : ""));
    }
    $("course-list").innerHTML = courses.length
      ? courses.map(courseCard).join("")
      : `<p class="empty">${tab === "mine"
          ? "You have not enrolled in any course yet."
          : "No courses found. Try another search."}</p>`;
  } catch (err) { notify(err.message, true); }
}

function switchTab(name) {
  tab = name;
  $("tab-all").classList.toggle("active", name === "all");
  $("tab-mine").classList.toggle("active", name === "mine");
  $("search-form").hidden = name === "mine"; // search only applies to all courses
  loadCourses();
}

$("tab-all").addEventListener("click", () => switchTab("all"));
$("tab-mine").addEventListener("click", () => switchTab("mine"));
$("search-form").addEventListener("submit", (e) => { e.preventDefault(); loadCourses(); });

loadCourses();
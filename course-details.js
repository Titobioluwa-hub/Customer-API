// Course details page: reads the course id from the URL (course-details.html?id=3)
const courseId = new URLSearchParams(window.location.search).get("id");
let course = null;

async function loadCourse() {
  try {
    course = await api("/courses/" + courseId);
    const materials = await api(`/courses/${courseId}/materials`);
    // Expected: {enrolled: true/false, completed_material_ids: [..], percent: 0-100}
    const status = await api(`/users/${user.id}/courses/${courseId}/progress`);
    render(materials, status);
  } catch (err) { notify(err.message, true); }
}

function render(materials, status) {
  const isOwner = course.creator_id === user.id;

  $("course-detail").innerHTML = `
    <span class="tag">${esc(course.category)}</span>
    <h1>${esc(course.title)}</h1>
    <p>${esc(course.description)}</p>
    ${status.enrolled ? `<div class="bar"><span style="width:${status.percent}%"></span></div><small>${status.percent}% complete</small>` : ""}
    <div class="actions">
      ${!status.enrolled ? '<button class="primary" id="enrol-btn">Enrol in this course</button>' : ""}
      ${isOwner ? `<a class="button primary" href="course-form.html?id=${course.id}">Edit course</a>
                   <button class="danger" id="delete-btn">Delete course</button>` : ""}
    </div>`;

  $("material-list").innerHTML = materials.length
    ? materials.map((m) => {
        const done = status.completed_material_ids.includes(m.id);
        return `<li class="${done ? "done" : ""}">
          <a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.title)}</a>
          ${status.enrolled && !done ? `<button class="primary" data-complete="${m.id}">Mark complete</button>` : ""}
          ${done ? "<span>Done</span>" : ""}
        </li>`;
      }).join("")
    : '<li class="empty">No materials yet.</li>';

  $("material-form").hidden = !isOwner; // only the creator can add materials

  if ($("enrol-btn")) $("enrol-btn").onclick = enrol;
  if ($("delete-btn")) $("delete-btn").onclick = removeCourse;
}

async function enrol() {
  try {
    await api("/enrollments", "POST", { user_id: user.id, course_id: course.id });
    notify("You are enrolled!");
    loadCourse();
  } catch (err) { notify(err.message, true); }
}

async function removeCourse() {
  if (!confirm("Delete this course? This cannot be undone.")) return;
  try {
    await api("/courses/" + course.id, "DELETE");
    window.location.href = "dashboard.html";
  } catch (err) { notify(err.message, true); }
}

onSubmit("material-form", async (data, form) => {
  await api(`/courses/${course.id}/materials`, "POST", data);
  form.reset();
  notify("Material added.");
  loadCourse();
});

// "Mark complete" buttons are created dynamically, so listen on the list itself
$("material-list").addEventListener("click", async (e) => {
  const materialId = e.target.dataset.complete;
  if (!materialId) return;
  try {
    await api("/progress", "POST", {
      user_id: user.id, course_id: course.id, material_id: Number(materialId),
    });
    loadCourse();
  } catch (err) { notify(err.message, true); }
});

if (courseId) loadCourse(); else window.location.href = "dashboard.html";
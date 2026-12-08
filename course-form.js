// One form for both creating and editing.
// course-form.html            -> create
// course-form.html?id=3       -> edit course 3
const editId = new URLSearchParams(window.location.search).get("id");
const form = $("course-form");

async function prefill() {
  try {
    const course = await api("/courses/" + editId);
    $("form-title").textContent = "Edit course";
    form.id.value = course.id;
    form.title.value = course.title;
    form.category.value = course.category;
    form.description.value = course.description;
  } catch (err) { notify(err.message, true); }
}

onSubmit("course-form", async (data) => {
  if (data.id) {
    await api("/courses/" + data.id, "PUT", data);
    window.location.href = "course-details.html?id=" + data.id;
  } else {
    await api("/courses", "POST", { ...data, creator_id: user.id });
    window.location.href = "dashboard.html";
  }
});

if (editId) prefill();
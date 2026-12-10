// Spring Boot REST API URL
const API_URL = "/students";

// HTML elements
const studentForm = document.getElementById("studentForm");
const studentTableBody = document.getElementById("studentTableBody");
const studentId = document.getElementById("studentId");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const courseInput = document.getElementById("course");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const message = document.getElementById("message");


// 1. GET - Retrieve all students
async function loadStudents() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load students");
        }

        const students = await response.json();

        studentTableBody.innerHTML = "";

        students.forEach(student => {

            const row = document.createElement("tr");

            // Create student details
            const values = [
                student.id,
                student.name,
                student.email,
                student.course
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            // Create action buttons
            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "edit-btn";
            editButton.onclick = () => editStudent(student);

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.onclick = () => deleteStudent(student.id);

            actionCell.appendChild(editButton);
            actionCell.appendChild(deleteButton);

            row.appendChild(actionCell);
            studentTableBody.appendChild(row);
        });

        // Update dashboard counts
        document.getElementById("totalStudents").textContent =
            students.length;

        const courses = new Set(
            students.map(student => student.course)
        );

        document.getElementById("totalCourses").textContent =
            courses.size;

    } catch (error) {

        showMessage(error.message, "error");
    }
}


// 2. POST and PUT - Add or update student
studentForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const student = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        course: courseInput.value.trim()
    };

    const id = studentId.value;

    if (!student.name || !student.email || !student.course) {
        showMessage("Please fill all fields", "error");
        return;
    }

    const url = id ? `${API_URL}/${id}` : API_URL;

    const method = id ? "PUT" : "POST";

    try {

        const response = await fetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(student)

        });

        if (!response.ok) {
            throw new Error("Unable to save student");
        }

        showMessage(
            id ? "Student updated successfully!"
                : "Student added successfully!",
            "success"
        );

        resetForm();

        await loadStudents();

    } catch (error) {

        showMessage(error.message, "error");
    }
});


// 3. Edit student
function editStudent(student) {

    studentId.value = student.id;
    nameInput.value = student.name;
    emailInput.value = student.email;
    courseInput.value = student.course;

    formTitle.textContent = "Update Student";
    submitBtn.textContent = "Update Student";

    cancelBtn.hidden = false;

    document.querySelector(".form-section").scrollIntoView({
        behavior: "smooth"
    });
}


// 4. DELETE - Delete student
async function deleteStudent(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmed) {
        return;
    }

    try {

        const response = await fetch(`${API_URL}/${id}`, {

            method: "DELETE"

        });

        if (!response.ok) {
            throw new Error("Unable to delete student");
        }

        if (studentId.value === String(id)) {
            resetForm();
        }

        showMessage("Student deleted successfully!", "success");

        await loadStudents();

    } catch (error) {

        showMessage(error.message, "error");
    }
}


// 5. Reset form
function resetForm() {

    studentForm.reset();

    studentId.value = "";

    formTitle.textContent = "Add New Student";

    submitBtn.textContent = "Add Student";

    cancelBtn.hidden = true;
}


// 6. Cancel editing
cancelBtn.addEventListener("click", resetForm);


// 7. Display messages
function showMessage(text, type) {

    message.textContent = text;

    message.className = type;
}


// 8. Load students when website opens
loadStudents();
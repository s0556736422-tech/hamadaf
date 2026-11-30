// טופס ניהול קטגוריות

const form = document.getElementById("category-form");
const nameInput = document.getElementById("category-name");
const saveButton = document.getElementById("save-button");
const cancelButton = document.getElementById("cancel-button");
const tableBody = document.getElementById("categories-body");

// קוד הקטגוריה שבעריכה. null פירושו הוספה חדשה
let editedId = null;

// הצגת כל הקטגוריות בטבלה
function showCategories() {
    tableBody.innerHTML = "";

    for (const category of getCategories()) {
        const row = tableBody.insertRow();
        row.insertCell().textContent = category.name;
        row.insertCell().textContent = countBooksInCategory(category.categoryId);

        const actions = row.insertCell();
        actions.appendChild(createButton("שינוי שם", "secondary", () => startEdit(category)));
        actions.appendChild(createButton("מחיקה", "danger", () => removeCategory(category)));
    }
}

function createButton(text, className, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.className = className;
    button.addEventListener("click", onClick);
    return button;
}

function startEdit(category) {
    editedId = category.categoryId;
    nameInput.value = category.name;
    saveButton.textContent = "שמירת שינוי";
    cancelButton.hidden = false;
    nameInput.focus();
}

// חזרה למצב הוספה
function resetForm() {
    editedId = null;
    form.reset();
    saveButton.textContent = "הוספה";
    cancelButton.hidden = true;
}

function removeCategory(category) {
    if (!confirmAction("למחוק את הקטגוריה " + category.name + "?")) {
        return;
    }
    const result = deleteCategory(category.categoryId);
    showMessage(result.message, result.success ? "success" : "error");
    if (result.success) {
        resetForm();
        showCategories();
    }
}

form.addEventListener("submit", event => {
    event.preventDefault(); // מונע רענון של הדף

    const result = editedId === null
        ? addCategory(nameInput.value)
        : renameCategory(editedId, nameInput.value);

    showMessage(result.message, result.success ? "success" : "error");
    if (result.success) {
        resetForm();
        showCategories();
    }
});

cancelButton.addEventListener("click", resetForm);

initData();
showCategories();
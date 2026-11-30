// טופס ניהול ספרים

const MAX_IMAGE_SIZE = 1024 * 1024; // 1MB

const bookForm = document.getElementById("book-form");
const formTitle = document.getElementById("form-title");
const skuInput = document.getElementById("book-sku");
const categorySelect = document.getElementById("book-category");
const imageInput = document.getElementById("book-image");
const imagePreview = document.getElementById("image-preview");
const removeImageButton = document.getElementById("remove-image-button");
const searchInput = document.getElementById("search-input");
const filterCategory = document.getElementById("filter-category");
const filterStatus = document.getElementById("filter-status");
const filterPrice = document.getElementById("filter-price");
const sortSelect = document.getElementById("sort-by");
const tableBody = document.getElementById("books-body");
const detailsDialog = document.getElementById("details-dialog");

let editedSku = null; // null פירושו הוספת ספר חדש
let imageData = "";   // התמונה של הספר שבטופס

// ----- עזרים -----

function getInputValue(id) {
    return document.getElementById(id).value.trim();
}

function setInputValue(id, value) {
    document.getElementById(id).value = value === null ? "" : value;
}

// שדה ריק הופך ל-null
function getNumberValue(id) {
    const value = getInputValue(id);
    return value === "" ? null : Number(value);
}

function getCategoryName(categoryId) {
    const category = getCategories().find(item => item.categoryId === categoryId);
    return category ? category.name : "";
}

// הקטגוריות נטענות מהמאגר ואינן כתובות בקוד
function fillCategories(select) {
    for (const category of getCategories()) {
        select.add(new Option(category.name, category.categoryId));
    }
}

function createImage(book) {
    if (book.image) {
        const image = document.createElement("img");
        image.src = book.image;
        image.alt = book.name;
        image.className = "book-image";
        return image;
    }
    const box = document.createElement("div");
    box.className = "book-image no-image";
    box.textContent = "אין כריכה";
    return box;
}

function createButton(text, className, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.className = className;
    button.addEventListener("click", onClick);
    return button;
}

// ----- הצגת הטבלה -----

function showBooks() {
    const books = filterBooks({
        text: searchInput.value,
        categoryId: filterCategory.value === "" ? null : Number(filterCategory.value),
        status: filterStatus.value,
        maxPrice: filterPrice.value === "" ? null : Number(filterPrice.value),
        sortBy: sortSelect.value
    });

    tableBody.innerHTML = "";
    for (const book of books) {
        const row = tableBody.insertRow();
        row.insertCell().appendChild(createImage(book));
        row.insertCell().textContent = book.sku;
        row.insertCell().textContent = book.name;
        row.insertCell().textContent = getCategoryName(book.categoryId);
        row.insertCell().textContent = book.price + " ₪";
        row.insertCell().textContent = book.stock;

        const status = getStockStatus(book);
        const statusCell = row.insertCell();
        statusCell.textContent = status;
        const classes = { "תקין": "status-ok", "נמוך": "status-low", "אזל": "status-out" };
        statusCell.className = "status " + classes[status];

        const actions = row.insertCell();
        actions.appendChild(createButton("פרטים", "secondary", () => showDetails(book)));
        actions.appendChild(createButton("עריכה", "secondary", () => openForm(book)));
        actions.appendChild(createButton("מחיקה", "danger", () => removeBook(book)));
    }

    document.getElementById("no-results").hidden = books.length > 0;
    showStockAlert();
}

// התראה על ספרים שהמלאי שלהם נמוך או אזל
function showStockAlert() {
    const problems = getBooks().filter(book => getStockStatus(book) !== "תקין");
    const alertBox = document.getElementById("stock-alert");
    alertBox.hidden = problems.length === 0;
    alertBox.textContent = "התראת מלאי: " +
        problems.map(book => book.name + " (" + book.stock + ")").join(", ");
}

function showDetails(book) {
    const content = document.getElementById("details-content");
    content.innerHTML = "";

    const title = document.createElement("h3");
    title.textContent = book.name;
    content.append(title, createImage(book));

    const details = [
        ["מק״ט", book.sku],
        ["קטגוריה", getCategoryName(book.categoryId)],
        ["סופר", book.author],
        ["תיאור", book.description],
        ["מחיר עלות", book.costPrice + " ₪"],
        ["מחיר מכירה", book.price + " ₪"],
        ["כמות במלאי", book.stock],
        ["סף מלאי מינימלי", book.minStock],
        ["מספר עמודים", book.pages],
        ["הוצאה לאור", book.publisher],
        ["שנת הוצאה", book.year]
    ];
    for (const [label, value] of details) {
        const line = document.createElement("p");
        line.textContent = label + ": " + (value === null || value === "" ? "-" : value);
        content.appendChild(line);
    }

    detailsDialog.showModal();
}

// ----- טופס הוספה ועריכה -----

function showPreview() {
    imagePreview.hidden = imageData === "";
    removeImageButton.hidden = imageData === "";
    if (imageData !== "") {
        imagePreview.src = imageData;
    }
}

// בלי ספר: הוספה. עם ספר: עריכה
function openForm(book) {
    bookForm.reset();
    editedSku = book ? book.sku : null;
    imageData = book ? book.image : "";
    formTitle.textContent = book ? "עריכת ספר" : "הוספת ספר";
    skuInput.disabled = book !== null;

    if (book) {
        setInputValue("book-sku", book.sku);
        setInputValue("book-name", book.name);
        setInputValue("book-category", book.categoryId);
        setInputValue("book-author", book.author);
        setInputValue("book-cost", book.costPrice);
        setInputValue("book-price", book.price);
        setInputValue("book-stock", book.stock);
        setInputValue("book-min-stock", book.minStock);
        setInputValue("book-pages", book.pages);
        setInputValue("book-publisher", book.publisher);
        setInputValue("book-year", book.year);
        setInputValue("book-description", book.description);
    }

    showPreview();
    bookForm.hidden = false;
    bookForm.scrollIntoView();
}

function closeForm() {
    bookForm.hidden = true;
    editedSku = null;
    imageData = "";
}

function readForm() {
    return {
        sku: getInputValue("book-sku"),
        name: cleanName(getInputValue("book-name")),
        categoryId: getNumberValue("book-category"),
        description: getInputValue("book-description"),
        costPrice: getNumberValue("book-cost"),
        price: getNumberValue("book-price"),
        stock: getNumberValue("book-stock"),
        minStock: getNumberValue("book-min-stock"),
        image: imageData,
        author: getInputValue("book-author"),
        pages: getNumberValue("book-pages"),
        publisher: getInputValue("book-publisher"),
        year: getNumberValue("book-year")
    };
}

function removeBook(book) {
    if (!confirmAction("למחוק את הספר " + book.name + "?")) {
        return;
    }
    const result = deleteBook(book.sku);
    showMessage(result.message, result.success ? "success" : "error");
    if (result.success) {
        if (editedSku === book.sku) {
            closeForm();
        }
        showBooks();
    }
}

// ----- תמונה -----

// קוראת קובץ תמונה, מקטינה אותו ומחזירה Data URL
function readImageFile(file, onSuccess, onError) {
    if (!file.type.startsWith("image/")) {
        onError("הקובץ שנבחר אינו תמונה");
        return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
        onError("התמונה גדולה מדי. הגודל המרבי הוא 1MB");
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        const image = new Image();
        image.onload = () => {
            const scale = Math.min(1, 300 / image.width, 400 / image.height);
            const canvas = document.createElement("canvas");
            canvas.width = Math.round(image.width * scale);
            canvas.height = Math.round(image.height * scale);

            const context = canvas.getContext("2d");
            context.fillStyle = "white"; // רקע לבן לתמונות שקופות
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            onSuccess(canvas.toDataURL("image/jpeg", 0.8));
        };
        image.onerror = () => onError("לא ניתן לקרוא את התמונה");
        image.src = reader.result;
    };
    reader.onerror = () => onError("לא ניתן לקרוא את הקובץ");
    reader.readAsDataURL(file);
}

// ----- אירועים -----

imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    if (!file) {
        return;
    }
    readImageFile(file,
        data => {
            imageData = data;
            showPreview();
        },
        message => {
            imageInput.value = "";
            showMessage(message, "error");
        });
});

removeImageButton.addEventListener("click", () => {
    imageData = "";
    imageInput.value = "";
    showPreview();
});

bookForm.addEventListener("submit", event => {
    event.preventDefault();

    const result = editedSku === null
        ? addBook(readForm())
        : updateBook(editedSku, readForm());

    showMessage(result.message, result.success ? "success" : "error");
    if (result.success) {
        closeForm();
        showBooks();
    }
});

document.getElementById("new-book-button").addEventListener("click", () => openForm(null));
document.getElementById("cancel-button").addEventListener("click", closeForm);
document.getElementById("close-details-button").addEventListener("click", () => detailsDialog.close());

for (const control of [searchInput, filterCategory, filterStatus, filterPrice, sortSelect]) {
    control.addEventListener("input", showBooks);
}

initData();
fillCategories(categorySelect);
fillCategories(filterCategory);
showBooks();
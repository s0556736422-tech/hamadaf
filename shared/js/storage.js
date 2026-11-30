// קובץ משותף: כל פעולות השמירה והשליפה מ-sessionStorage

function getData(key) {
    const text = sessionStorage.getItem(key);
    return text === null ? null : JSON.parse(text);
}

function saveData(key, value) {
    sessionStorage.setItem(key, JSON.stringify(value));
}

// יצירת קוד חדש: הקוד הגבוה ביותר ועוד 1
function getNextId(list, field) {
    let max = 0;
    for (const item of list) {
        if (item[field] > max) {
            max = item[field];
        }
    }
    return max + 1;
}

// ----- היסטוריה -----

function addHistoryEntry(type, entityType, entityId, description) {
    const history = getData("history") || [];
    history.push({
        entryId: getNextId(history, "entryId"),
        type: type,
        date: new Date().toISOString(),
        entityType: entityType,
        entityId: String(entityId),
        description: description
    });
    saveData("history", history);
}

// ----- ספרים -----

function getBooks() {
    return getData("books") || [];
}

// ----- קטגוריות -----

function getCategories() {
    return getData("categories") || [];
}

function countBooksInCategory(categoryId) {
    return getBooks().filter(book => book.categoryId === categoryId).length;
}

// הסרת רווחים מיותרים
function cleanName(name) {
    return name.trim().replace(/\s+/g, " ");
}

// בדיקת שם קטגוריה. מחזירה הודעת שגיאה, או טקסט ריק אם השם תקין
function checkCategoryName(name, categoryId) {
    if (name === "") {
        return "יש להקליד שם קטגוריה";
    }
    const exists = getCategories().some(category =>
        category.categoryId !== categoryId &&
        category.name.toLowerCase() === name.toLowerCase());
    return exists ? "קטגוריה בשם זה כבר קיימת" : "";
}

function addCategory(name) {
    const newName = cleanName(name);
    const error = checkCategoryName(newName, null);
    if (error !== "") {
        return { success: false, message: error };
    }

    const categories = getCategories();
    const categoryId = getNextId(categories, "categoryId");
    categories.push({ categoryId: categoryId, name: newName });
    saveData("categories", categories);
    addHistoryEntry("categoryAdded", "category", categoryId, "נוספה הקטגוריה " + newName);
    return { success: true, message: "הקטגוריה נוספה" };
}

function renameCategory(categoryId, name) {
    const newName = cleanName(name);
    const error = checkCategoryName(newName, categoryId);
    if (error !== "") {
        return { success: false, message: error };
    }

    const categories = getCategories();
    const category = categories.find(item => item.categoryId === categoryId);
    if (!category) {
        return { success: false, message: "הקטגוריה לא נמצאה" };
    }

    const oldName = category.name;
    category.name = newName;
    saveData("categories", categories);
    addHistoryEntry("categoryRenamed", "category", categoryId,
        "שם הקטגוריה " + oldName + " שונה ל-" + newName);
    return { success: true, message: "השם עודכן" };
}

function deleteCategory(categoryId) {
    const categories = getCategories();
    const category = categories.find(item => item.categoryId === categoryId);
    if (!category) {
        return { success: false, message: "הקטגוריה לא נמצאה" };
    }
    if (countBooksInCategory(categoryId) > 0) {
        return { success: false, message: "לא ניתן למחוק קטגוריה שיש בה ספרים" };
    }

    saveData("categories", categories.filter(item => item.categoryId !== categoryId));
    addHistoryEntry("categoryDeleted", "category", categoryId, "נמחקה הקטגוריה " + category.name);
    return { success: true, message: "הקטגוריה נמחקה" };
}

// ----- ניהול ספרים -----

function getBookBySku(sku) {
    return getBooks().find(book => book.sku === sku) || null;
}

function getStockStatus(book) {
    if (book.stock === 0) {
        return "אזל";
    }
    return book.stock < book.minStock ? "נמוך" : "תקין";
}

// חיפוש, סינון ומיון. שדה ריק בתנאים פירושו שלא מסננים לפיו
function filterBooks(criteria) {
    const text = criteria.text.trim().toLowerCase();

    const result = getBooks().filter(book =>
        book.name.toLowerCase().includes(text) &&
        (criteria.categoryId === null || book.categoryId === criteria.categoryId) &&
        (criteria.status === "" || getStockStatus(book) === criteria.status) &&
        (criteria.maxPrice === null || book.price <= criteria.maxPrice));

    result.sort((a, b) => criteria.sortBy === "name"
        ? a.name.localeCompare(b.name, "he")
        : a[criteria.sortBy] - b[criteria.sortBy]);

    return result;
}

function isValidPrice(value) {
    return Number.isFinite(value) && value >= 0;
}

function isValidCount(value) {
    return Number.isInteger(value) && value >= 0;
}

// בדיקת פרטי ספר. מחזירה הודעת שגיאה, או טקסט ריק אם הכול תקין
function validateBook(book) {
    if (book.sku === "") {
        return "יש להקליד מק״ט";
    }
    if (book.name === "") {
        return "יש להקליד שם ספר";
    }
    if (!getCategories().some(item => item.categoryId === book.categoryId)) {
        return "יש לבחור קטגוריה";
    }
    if (book.author === "") {
        return "יש להקליד שם סופר";
    }
    if (!isValidPrice(book.costPrice) || !isValidPrice(book.price)) {
        return "מחיר עלות ומחיר מכירה חייבים להיות מספרים, 0 ומעלה";
    }
    if (!isValidCount(book.stock) || !isValidCount(book.minStock)) {
        return "כמות וסף מלאי חייבים להיות מספרים שלמים, 0 ומעלה";
    }
    if (book.pages !== null && !(isValidCount(book.pages) && book.pages > 0)) {
        return "מספר העמודים חייב להיות מספר שלם חיובי";
    }
    if (book.year !== null && !(isValidCount(book.year) && book.year > 0)) {
        return "שנת ההוצאה אינה תקינה";
    }
    return "";
}

// שמירת רשימת הספרים. מחזירה false אם אין מקום באחסון
function saveBooks(books) {
    try {
        saveData("books", books);
        return true;
    } catch (error) {
        return false;
    }
}

const STORAGE_FULL = "אין מספיק מקום באחסון. יש לבחור תמונה קטנה יותר";

// מק"ט אוטומטי: B ואחריו המספר הגבוה ביותר ועוד 1
function getNextSku() {
    const usedSkus = getBooks().map(book => book.sku);

    // גם מק"ט של ספר שנמחק לא יחזור. הוא מופיע בהיסטוריה
    for (const entry of getData("history") || []) {
        if (entry.entityType === "book") {
            usedSkus.push(entry.entityId);
        }
    }

    let max = 1000;
    for (const sku of usedSkus) {
        const number = Number(sku.slice(1)); // המספר שאחרי האות B
        if (number > max) {
            max = number;
        }
    }
    return "B" + (max + 1);
}

function addBook(book) {
    const newBook = { ...book, sku: getNextSku() };
    const error = validateBook(newBook);
    if (error !== "") {
        return { success: false, message: error };
    }

    const books = getBooks();
    books.push(newBook);
    if (!saveBooks(books)) {
        return { success: false, message: STORAGE_FULL };
    }
    addHistoryEntry("bookAdded", "book", newBook.sku, "נוסף הספר " + newBook.name);
    return { success: true, message: "הספר נוסף. מק״ט: " + newBook.sku };
}

function updateBook(sku, changes) {
    const books = getBooks();
    const index = books.findIndex(item => item.sku === sku);
    if (index === -1) {
        return { success: false, message: "הספר לא נמצא" };
    }

    const oldBook = books[index];
    const newBook = { ...oldBook, ...changes, sku: oldBook.sku }; // המק"ט לא משתנה
    const error = validateBook(newBook);
    if (error !== "") {
        return { success: false, message: error };
    }

    books[index] = newBook;
    if (!saveBooks(books)) {
        return { success: false, message: STORAGE_FULL };
    }

    addHistoryEntry("bookUpdated", "book", sku, "עודכנו פרטי הספר " + newBook.name);
    if (oldBook.price !== newBook.price) {
        addHistoryEntry("priceChanged", "book", sku,
            "המחיר שונה מ-" + oldBook.price + " ל-" + newBook.price);
    }
    if (oldBook.stock !== newBook.stock) {
        addHistoryEntry("stockChanged", "book", sku,
            "המלאי שונה מ-" + oldBook.stock + " ל-" + newBook.stock);
    }
    return { success: true, message: "הספר עודכן" };
}

function deleteBook(sku) {
    const book = getBookBySku(sku);
    if (!book) {
        return { success: false, message: "הספר לא נמצא" };
    }
    const items = getData("orderItems") || [];
    if (items.some(item => item.sku === sku)) {
        return { success: false, message: "לא ניתן למחוק ספר שמופיע בהזמנה" };
    }

    saveData("books", getBooks().filter(item => item.sku !== sku));
    addHistoryEntry("bookDeleted", "book", sku, "נמחק הספר " + book.name);
    return { success: true, message: "הספר נמחק" };
}
// נתוני דוגמה. נוצרים רק אם המאגר עדיין לא אותחל

function initData() {
    if (getData("initialized") !== null) {
        return;
    }

    saveData("categories", [
        { categoryId: 1, name: "מתח" },
        { categoryId: 2, name: "נוער" },
        { categoryId: 3, name: "מבוגרים" },
        { categoryId: 4, name: "קודש" },
        { categoryId: 5, name: "ביוגרפיה" },
        { categoryId: 6, name: "ילדים" },
        { categoryId: 7, name: "קומיקס" }
    ]);

    saveData("books", [
        {
            sku: "B1001", name: "תעלומת המגדל הישן", categoryId: 1,
            description: "ספר מתח לנוער", costPrice: 35, price: 59,
            stock: 12, minStock: 5, image: "", author: "י. ברגר",
            pages: 240, publisher: "אור", year: 2024
        },
        {
            sku: "B1002", name: "המסע אל ההר", categoryId: 2,
            description: "סיפור הרפתקאות", costPrice: 30, price: 52,
            stock: 3, minStock: 4, image: "", author: "מ. לוי",
            pages: 180, publisher: "אור", year: 2023
        },
        {
            sku: "B1003", name: "משנה ברורה", categoryId: 4,
            description: "ספר הלכה", costPrice: 40, price: 65,
            stock: 20, minStock: 5, image: "", author: "החפץ חיים",
            pages: 600, publisher: "", year: 2022
        },
        {
            sku: "B1004", name: "החברים מהשכונה", categoryId: 6,
            description: "סיפור לילדים", costPrice: 22, price: 39,
            stock: 0, minStock: 3, image: "", author: "א. כהן",
            pages: 96, publisher: "אור", year: 2025
        }
    ]);

    saveData("cities", [
        { name: "ירושלים", deliveryPrice: 30 },
        { name: "בני ברק", deliveryPrice: 30 }
    ]);

    saveData("pickupPoints", [
        { pointId: 1, name: "מרכז העיר", city: "ירושלים", address: "רחוב יפו 1" }
    ]);

    saveData("customers", [
        {
            customerId: 1, fullName: "משה כהן", email: "moshe@example.com",
            password: "1234", phone: "050-0000000",
            city: "ירושלים", address: "רחוב הדוגמה 5"
        }
    ]);

    saveData("admins", [
        { adminId: 1, name: "מנהל ראשי", email: "admin@example.com", password: "admin" }
    ]);

    saveData("orders", []);
    saveData("orderItems", []);
    saveData("history", []);
    saveData("settings", {
        freeShippingThreshold: 200,
        defaultDeliveryPrice: 35,
        nextOrderId: 1001
    });

    saveData("initialized", true);
}
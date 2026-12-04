module.exports = function seed() {
const data={}; const PRODUCT_STORAGE_KEY="imsProducts", CATEGORY_KEY="imsCategories", SUPPLIER_KEY="imsSuppliers", LOCATION_KEY="imsLocations", INVOICE_KEY="imsInvoices", COUNT_KEY="imsCycleCounts", GST_RATE=.05;
const readList=k=>data[k]||[], writeList=(k,v)=>{data[k]=v;return true;}, getProducts=()=>readList(PRODUCT_STORAGE_KEY), saveProducts=v=>writeList(PRODUCT_STORAGE_KEY,v), getCategories=()=>[...new Set([...readList(CATEGORY_KEY),...getProducts().map(p=>p.category)])], saveCategories=v=>writeList(CATEGORY_KEY,[...new Set(v)]);
function seedDemoData() {
    const demoProducts = [
        { id: "DEMO-P001", name: "Wireless Mouse", category: "Computer Accessories", quantity: 48, price: 599, batchId: "WM-DEC-01", aisle: "A-01", location: "Main Warehouse", expiryDate: "" },
        { id: "DEMO-P002", name: "USB Keyboard", category: "Computer Accessories", quantity: 32, price: 899, batchId: "KB-DEC-02", aisle: "A-02", location: "Main Warehouse", expiryDate: "" },
        { id: "DEMO-P003", name: "LED Monitor 22 inch", category: "Electronics", quantity: 14, price: 7499, batchId: "MN-DEC-03", aisle: "B-01", location: "Electronics Section", expiryDate: "" },
        { id: "DEMO-P004", name: "HDMI Cable 2m", category: "Cables", quantity: 4, price: 249, batchId: "HC-DEC-04", aisle: "C-01", location: "Main Warehouse", expiryDate: "" },
        { id: "DEMO-P005", name: "Laptop Stand", category: "Accessories", quantity: 26, price: 1199, batchId: "LS-DEC-05", aisle: "A-03", location: "Main Warehouse", expiryDate: "" },
        { id: "DEMO-P006", name: "Ethernet Cable 5m", category: "Cables", quantity: 5, price: 199, batchId: "EC-DEC-06", aisle: "C-02", location: "Cable Rack", expiryDate: "" },
        { id: "DEMO-P007", name: "Printer Ink Cartridge", category: "Printer Supplies", quantity: 18, price: 699, batchId: "IC-DEC-07", aisle: "D-01", location: "Printer Supplies", expiryDate: "" },
        { id: "DEMO-P008", name: "A4 Paper Ream", category: "Stationery", quantity: 3, price: 285, batchId: "AP-DEC-08", aisle: "S-01", location: "Stationery Store", expiryDate: "" },
        { id: "DEMO-P009", name: "AA Battery Pack", category: "Electrical", quantity: 40, price: 160, batchId: "BT-DEC-09", aisle: "E-01", location: "Electrical Section", expiryDate: "" },
        { id: "DEMO-P010", name: "Thermal Receipt Roll", category: "POS Supplies", quantity: 12, price: 85, batchId: "TR-DEC-10", aisle: "P-01", location: "POS Supplies", expiryDate: "" }
    ];
    const daysFromNow = days => { const d = new Date(); d.setDate(d.getDate() + days); return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"); };
    // Give two demo products near-future dates so the expiry monitor can be demonstrated.
    demoProducts[6].expiryDate = daysFromNow(6);
    demoProducts[9].expiryDate = daysFromNow(12);

    // Add a fuller sample inventory without replacing products already entered by the user.
    const additionalProducts = [
        { id: "DEMO-P011", name: "Wireless Headphones", category: "Electronics", quantity: 22, price: 1499, batchId: "WH-DEC-11", aisle: "B-02", location: "Electronics Section", expiryDate: "" },
        { id: "DEMO-P012", name: "Webcam HD", category: "Computer Accessories", quantity: 16, price: 1299, batchId: "WC-DEC-12", aisle: "A-04", location: "Main Warehouse", expiryDate: "" },
        { id: "DEMO-P013", name: "Type-C Charging Cable", category: "Cables", quantity: 35, price: 299, batchId: "TC-DEC-13", aisle: "C-03", location: "Cable Rack", expiryDate: "" },
        { id: "DEMO-P014", name: "Laptop Backpack", category: "Accessories", quantity: 19, price: 999, batchId: "LB-DEC-14", aisle: "A-05", location: "Main Warehouse", expiryDate: "" },
        { id: "DEMO-P015", name: "Black Printer Toner", category: "Printer Supplies", quantity: 8, price: 1899, batchId: "PT-DEC-15", aisle: "D-02", location: "Printer Supplies", expiryDate: "" },
        { id: "DEMO-P016", name: "Notebook A4", category: "Stationery", quantity: 60, price: 75, batchId: "NB-DEC-16", aisle: "S-02", location: "Stationery Store", expiryDate: "" },
        { id: "DEMO-P017", name: "Whiteboard Marker Set", category: "Stationery", quantity: 24, price: 120, batchId: "WM-DEC-17", aisle: "S-03", location: "Stationery Store", expiryDate: "" },
        { id: "DEMO-P018", name: "Surge Protector 4 Socket", category: "Electrical", quantity: 11, price: 799, batchId: "SP-DEC-18", aisle: "E-02", location: "Electronics Section", expiryDate: "" },
        { id: "DEMO-P019", name: "Bluetooth Speaker", category: "Electronics", quantity: 7, price: 1799, batchId: "BS-DEC-19", aisle: "B-03", location: "Electronics Section", expiryDate: "" },
        { id: "DEMO-P020", name: "Mouse Pad", category: "Computer Accessories", quantity: 42, price: 149, batchId: "MP-DEC-20", aisle: "A-06", location: "Main Warehouse", expiryDate: "" },
        { id: "DEMO-P021", name: "DisplayPort Cable", category: "Cables", quantity: 9, price: 449, batchId: "DP-DEC-21", aisle: "C-04", location: "Cable Rack", expiryDate: "" },
        { id: "DEMO-P022", name: "External SSD 500GB", category: "Storage Devices", quantity: 13, price: 3499, batchId: "SSD-DEC-22", aisle: "B-04", location: "Electronics Section", expiryDate: "" },
        { id: "DEMO-P023", name: "USB Flash Drive 64GB", category: "Storage Devices", quantity: 28, price: 549, batchId: "USB-DEC-23", aisle: "B-05", location: "Electronics Section", expiryDate: "" },
        { id: "DEMO-P024", name: "Desk Organizer", category: "Office Supplies", quantity: 17, price: 349, batchId: "DO-DEC-24", aisle: "S-04", location: "Stationery Store", expiryDate: "" },
        { id: "DEMO-P025", name: "Packing Tape Roll", category: "Packaging", quantity: 31, price: 55, batchId: "PT-DEC-25", aisle: "P-02", location: "Main Warehouse", expiryDate: "" },
        { id: "DEMO-P026", name: "Bubble Wrap Roll", category: "Packaging", quantity: 6, price: 220, batchId: "BW-DEC-26", aisle: "P-03", location: "Main Warehouse", expiryDate: "" },
        { id: "DEMO-P027", name: "Barcode Label Roll", category: "POS Supplies", quantity: 15, price: 180, batchId: "BL-DEC-27", aisle: "P-04", location: "POS Supplies", expiryDate: "" },
        { id: "DEMO-P028", name: "Rechargeable AAA Batteries", category: "Electrical", quantity: 20, price: 399, batchId: "RB-DEC-28", aisle: "E-03", location: "Electronics Section", expiryDate: "" },
        { id: "DEMO-P029", name: "HDMI Adapter", category: "Cables", quantity: 2, price: 399, batchId: "HA-DEC-29", aisle: "C-05", location: "Cable Rack", expiryDate: "" },
        { id: "DEMO-P030", name: "Stapler with Pins", category: "Office Supplies", quantity: 14, price: 160, batchId: "ST-DEC-30", aisle: "S-05", location: "Stationery Store", expiryDate: "" }
    ];
    let currentProducts = getProducts();
    if (currentProducts.length === 0) {
        currentProducts = demoProducts.slice();
        saveProducts(currentProducts);
    }
    const existingIds = new Set(currentProducts.map(product => product.id));
    const newDemoProducts = additionalProducts.filter(product => !existingIds.has(product.id));
    if (newDemoProducts.length) {
        currentProducts = currentProducts.concat(newDemoProducts);
        saveProducts(currentProducts);
    }
    saveCategories([...getCategories(), "Storage Devices", "Office Supplies", "Packaging"]);

    if (readList(SUPPLIER_KEY).length === 0) writeList(SUPPLIER_KEY, [
        { id: "DEMO-S001", name: "Shree Balaji Distributors", phone: "9876543210", email: "sales@shreebalaji.example" },
        { id: "DEMO-S002", name: "TechZone Wholesale", phone: "9123456780", email: "orders@techzone.example" },
        { id: "DEMO-S003", name: "City Office Supplies", phone: "9988776655", email: "contact@cityoffice.example" }
    ]);
    if (readList(LOCATION_KEY).length === 0) writeList(LOCATION_KEY, [
        { id: "DEMO-L001", name: "Main Warehouse", note: "General computer accessories and stock" },
        { id: "DEMO-L002", name: "Electronics Section", note: "Monitors and electronic goods" },
        { id: "DEMO-L003", name: "Stationery Store", note: "Paper and office supplies" },
        { id: "DEMO-L004", name: "Cable Rack", note: "Cables and connectors" }
    ]);
    if (readList(INVOICE_KEY).length === 0) {
        const products = getProducts();
        const mouse = products.find(p => p.id === "DEMO-P001");
        const keyboard = products.find(p => p.id === "DEMO-P002");
        if (mouse && keyboard) {
            const items = [
                { productId: mouse.id, name: mouse.name, category: mouse.category, price: mouse.price, quantity: 2 },
                { productId: keyboard.id, name: keyboard.name, category: keyboard.category, price: keyboard.price, quantity: 1 }
            ];
            const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
            const tax = subtotal * GST_RATE;
            writeList(INVOICE_KEY, [{ number: "DEMO-INV-001", date: new Date().toISOString(), items, subtotal, tax, total: subtotal + tax, demo: true }]);
        }
    }

    // Seed an example audit trail only when no cycle-count history exists.
    if (readList(COUNT_KEY).length === 0) {
        const countExamples = [
            ["DEMO-P001", 50, 48], ["DEMO-P002", 30, 32], ["DEMO-P003", 15, 14],
            ["DEMO-P004", 6, 4], ["DEMO-P006", 7, 5], ["DEMO-P008", 5, 3],
            ["DEMO-P011", 24, 22], ["DEMO-P015", 10, 8], ["DEMO-P019", 9, 7],
            ["DEMO-P029", 4, 2], ["DEMO-P026", 8, 6], ["DEMO-P022", 12, 13]
        ];
        const products = getProducts();
        const now = Date.now();
        const records = [];
        countExamples.forEach((entry, index) => {
            const product = products.find(item => item.id === entry[0]);
            if (!product) return;
            product.quantity = entry[2];
            records.push({
                id: "DEMO-COUNT-" + String(index + 1).padStart(3, "0"),
                productId: product.id,
                productName: product.name,
                oldQuantity: entry[1],
                newQuantity: entry[2],
                difference: entry[2] - entry[1],
                date: new Date(now - (countExamples.length - index) * 86400000).toISOString(),
                demo: true
            });
        });
        saveProducts(products);
        writeList(COUNT_KEY, records);
    }
}
seedDemoData(); data.imsProducts[14].expiryDate=new Date(Date.now()-3*86400000).toISOString().slice(0,10); data.imsSettings={lowStock:5,gst:5}; data.imsInvoices[0].actor="cashier"; for(const [i,id] of ["DEMO-P003","DEMO-P008","DEMO-P013","DEMO-P022"].entries()){const p=data.imsProducts.find(x=>x.id===id); const quantity=i+1, subtotal=p.price*quantity; data.imsInvoices.push({number:"DEMO-INV-00"+(i+2),date:new Date(Date.now()-i*86400000).toISOString(),items:[{productId:id,name:p.name,category:p.category,price:p.price,quantity}],subtotal,tax:subtotal*.05,total:subtotal*1.05,actor:"cashier",demo:true});} return data; };

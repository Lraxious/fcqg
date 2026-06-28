// Agent data - replace placeholder values with real credentials
var agents = [
    {
        name: "Angela Acosta",
        position: "Manager",
        phone: "0917-000-0001",
        email: "angela@fastcoreitsolutions.com"
    },
    {
        name: "Curt Javier",
        position: "Supervisor",
        phone: "0951-935-8791",
        email: "curt@fastcoreitsolutions.com"
    },
    {
        name: "Louise Magsayo",
        position: "Technical Field Officer",
        phone: "0910-931-3304",
        email: "louise@fastcoreitsolutions.com"
    },
    {
        name: "Jin Kalinga",
        position: "Operations Officer",
        phone: "0962-147-0535",
        email: "jin@fastcoreitsolutions.com"
    },
    {
        name: "Ipe Ambanloc",
        position: "Technical Field Officer",
        phone: "0910-912-4885",
        email: "ipe@fastcoreitsolutions.com"
    }
];

// ========================
// ORDER STATE
// ========================

var orderItems = []; // { productId, name, description, qty, price, icon }
var customNotes = []; // user-added notes

var optionalAccessoryIds = ["slim-push", "u-bracket", "touch-free", "wireless-remote", "key-switch", "rfid-card"];

// Set today's date as default
document.getElementById("quoteDate").valueAsDate = new Date();

// Populate product dropdown with packages first, then products by category
function populateProductDropdown() {
    var select = document.getElementById("productSelect");

    // Packages group at the top
    if (typeof packages !== "undefined" && packages.length > 0) {
        var pkgGroup = document.createElement("optgroup");
        pkgGroup.label = "Packages";
        packages.forEach(function (pkg) {
            var opt = document.createElement("option");
            opt.value = pkg.id;
            opt.textContent = pkg.name;
            pkgGroup.appendChild(opt);
        });
        select.appendChild(pkgGroup);
    }

    // Individual products by category
    var categories = {};
    products.forEach(function (p) {
        if (!categories[p.category]) categories[p.category] = [];
        categories[p.category].push(p);
    });

    Object.keys(categories).forEach(function (cat) {
        var group = document.createElement("optgroup");
        group.label = cat;
        categories[cat].forEach(function (p) {
            var opt = document.createElement("option");
            opt.value = p.id;
            opt.textContent = p.name + " - PHP " + formatNumber(p.basePrice);
            group.appendChild(opt);
        });
        select.appendChild(group);
    });
}

populateProductDropdown();

// ========================
// FORM VALIDATION
// ========================

function checkForm() {
    var agent = document.getElementById("agentSelect").value;
    var company = document.getElementById("clientCompany").value.trim();
    document.getElementById("downloadBtn").disabled = !(agent && company);
}

document.querySelectorAll("#agentSelect, #clientCompany").forEach(function (el) {
    el.addEventListener("input", checkForm);
    el.addEventListener("change", checkForm);
});

// ========================
// ORDER MANAGEMENT
// ========================

function addProductById(productId) {
    var product = products.find(function (p) { return p.id === productId; });
    if (!product) return;
    orderItems.push({
        productId: product.id,
        name: product.name,
        description: product.description,
        qty: 1,
        price: product.basePrice,
        icon: product.icon || ""
    });
}

function addItem() {
    var select = document.getElementById("productSelect");
    var selectedId = select.value;
    if (!selectedId) return;

    // Check if it's a package
    var pkg = (typeof packages !== "undefined") && packages.find(function (p) { return p.id === selectedId; });
    if (pkg) {
        pkg.items.forEach(function (itemId) {
            addProductById(itemId);
        });
    } else {
        addProductById(selectedId);
    }

    select.value = "";
    renderOrderTable();
    recalcTotals();
}

function removeItem(index) {
    orderItems.splice(index, 1);
    renderOrderTable();
    recalcTotals();
}

function updateItemQty(index, qty) {
    qty = parseInt(qty) || 0;
    if (qty < 1) qty = 1;
    orderItems[index].qty = qty;
    renderOrderTable();
    recalcTotals();
}

function updateItemPrice(index, price) {
    price = parseFloat(price) || 0;
    if (price < 0) price = 0;
    orderItems[index].price = price;
    renderOrderTable();
    recalcTotals();
}

function stepQty(index, delta) {
    var newQty = orderItems[index].qty + delta;
    if (newQty < 1) newQty = 1;
    orderItems[index].qty = newQty;
    renderOrderTable();
    recalcTotals();
}

function moveItem(index, direction) {
    var newIndex = index + direction;
    if (newIndex < 0 || newIndex >= orderItems.length) return;
    var temp = orderItems[index];
    orderItems[index] = orderItems[newIndex];
    orderItems[newIndex] = temp;
    renderOrderTable();
    recalcTotals();
}

function renderOrderTable() {
    var container = document.getElementById("orderItems");
    var emptyMsg = document.getElementById("emptyMsg");

    if (orderItems.length === 0) {
        container.innerHTML = '<div id="emptyMsg" class="empty-state">No items added yet</div>';
        return;
    }

    var html = '<div id="emptyMsg" class="empty-state hidden"></div>';

    html += orderItems.map(function (item, i) {
        var lineTotal = item.qty * item.price;
        return '<div class="order-item">' +
            '<div class="order-item-top">' +
                '<div class="order-item-info">' +
                    '<div class="order-item-name">' + escapeHTML(item.name) + '</div>' +
                    '<div class="order-item-desc">' + escapeHTML(item.description).replace(/\n/g, ' / ') + '</div>' +
                '</div>' +
                '<div class="order-item-actions">' +
                    '<button class="btn-move" onclick="moveItem(' + i + ', -1)"' + (i === 0 ? ' disabled' : '') + '>&uarr;</button>' +
                    '<button class="btn-move" onclick="moveItem(' + i + ', 1)"' + (i === orderItems.length - 1 ? ' disabled' : '') + '>&darr;</button>' +
                    '<button class="btn-x" onclick="removeItem(' + i + ')">X</button>' +
                '</div>' +
            '</div>' +
            '<div class="order-item-controls">' +
                '<div class="qty-stepper">' +
                    '<button class="qty-btn qty-minus" onclick="stepQty(' + i + ', -1)">&minus;</button>' +
                    '<span class="qty-value">' + item.qty + '</span>' +
                    '<button class="qty-btn qty-plus" onclick="stepQty(' + i + ', 1)">+</button>' +
                '</div>' +
                '<div class="order-item-price">' +
                    '<input type="number" value="' + item.price.toFixed(2) + '" min="0" step="0.01" onchange="updateItemPrice(' + i + ', this.value)">' +
                '</div>' +
                '<div class="order-item-line">' +
                    '<div class="line-label">Total</div>' +
                    '<div class="line-amount">' + formatNumber(lineTotal) + '</div>' +
                '</div>' +
            '</div>' +
        '</div>';
    }).join("");

    container.innerHTML = html;
}

function recalcTotals() {
    var subtotal = 0;
    orderItems.forEach(function (item) {
        subtotal += item.qty * item.price;
    });

    var discount = parseFloat(document.getElementById("discountInput").value) || 0;
    var installCost = parseFloat(document.getElementById("installCostInput").value) || 0;
    var vatType = document.getElementById("vatSelect").value;
    var baseTotal = subtotal - discount + installCost;
    if (baseTotal < 0) baseTotal = 0;
    var vatAmount = 0;
    if (vatType === "inclusive") {
        vatAmount = Math.round(baseTotal * 0.12 * 100) / 100;
    }
    var grandTotal = baseTotal + vatAmount;

    document.getElementById("runSubtotal").textContent = formatNumber(subtotal);
    document.getElementById("runDiscount").textContent = formatNumber(discount);
    document.getElementById("runVat").textContent = vatType === "inclusive" ? formatNumber(vatAmount) : "Exclusive";
    document.getElementById("runGrandTotal").value = grandTotal.toFixed(2);

    var installRow = document.getElementById("runInstallRow");
    if (installCost > 0) {
        installRow.style.display = "";
        document.getElementById("runInstallCost").textContent = formatNumber(installCost);
    } else {
        installRow.style.display = "none";
    }
}

function editGrandTotal(val) {
    var newGrand = parseFloat(val) || 0;
    if (newGrand < 0) newGrand = 0;

    var subtotal = 0;
    orderItems.forEach(function (item) {
        subtotal += item.qty * item.price;
    });
    var installCost = parseFloat(document.getElementById("installCostInput").value) || 0;
    var vatType = document.getElementById("vatSelect").value;

    // Work backwards: grandTotal → baseTotal → discount
    var baseTotal;
    if (vatType === "inclusive") {
        baseTotal = Math.round(newGrand / 1.12 * 100) / 100;
    } else {
        baseTotal = newGrand;
    }

    var discount = subtotal + installCost - baseTotal;
    if (discount < 0) discount = 0;
    discount = Math.round(discount * 100) / 100;

    document.getElementById("discountInput").value = discount.toFixed(2);

    // Recompute VAT from the actual baseTotal
    var vatAmount = 0;
    var actualBase = subtotal - discount + installCost;
    if (actualBase < 0) actualBase = 0;
    if (vatType === "inclusive") {
        vatAmount = Math.round(actualBase * 0.12 * 100) / 100;
    }

    document.getElementById("runSubtotal").textContent = formatNumber(subtotal);
    document.getElementById("runDiscount").textContent = formatNumber(discount);
    document.getElementById("runVat").textContent = vatType === "inclusive" ? formatNumber(vatAmount) : "Exclusive";
    document.getElementById("runGrandTotal").value = (actualBase + vatAmount).toFixed(2);

    var installRow = document.getElementById("runInstallRow");
    if (installCost > 0) {
        installRow.style.display = "";
        document.getElementById("runInstallCost").textContent = formatNumber(installCost);
    } else {
        installRow.style.display = "none";
    }
}

function applyDiscount30() {
    var subtotal = 0;
    orderItems.forEach(function (item) {
        subtotal += item.qty * item.price;
    });
    var discount30 = Math.round(subtotal * 0.3 * 100) / 100;
    document.getElementById("discountInput").value = discount30.toFixed(2);
    recalcTotals();
}

// ========================
// NOTES MANAGEMENT
// ========================

function addNote() {
    var input = document.getElementById("noteInput");
    var text = input.value.trim();
    if (!text) return;
    customNotes.push(text);
    input.value = "";
    renderNotes();
}

function removeNote(index) {
    customNotes.splice(index, 1);
    renderNotes();
}

function editNote(index) {
    var li = document.querySelectorAll("#notesList li")[index];
    if (!li || li.querySelector("input")) return;

    var input = document.createElement("input");
    input.type = "text";
    input.className = "note-edit-input";
    input.value = customNotes[index];

    function save() {
        var val = input.value.trim();
        if (val) {
            customNotes[index] = val;
        }
        renderNotes();
    }

    input.addEventListener("blur", save);
    input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); save(); }
    });

    var span = li.querySelector("span");
    span.textContent = "";
    span.appendChild(input);
    input.focus();
    input.select();
}

function renderNotes() {
    var list = document.getElementById("notesList");
    if (customNotes.length === 0) {
        list.innerHTML = '<li class="note-empty">No custom notes added</li>';
        return;
    }
    list.innerHTML = customNotes.map(function (note, i) {
        return '<li>' +
            '<span onclick="editNote(' + i + ')">' + escapeHTML(note) + '</span>' +
            '<button class="btn-note-x" onclick="removeNote(' + i + ')">X</button>' +
        '</li>';
    }).join("");
}

renderNotes();

// Listen for discount, install cost, and VAT changes
document.getElementById("discountInput").addEventListener("input", recalcTotals);
document.getElementById("installCostInput").addEventListener("input", recalcTotals);
document.getElementById("vatSelect").addEventListener("change", recalcTotals);
document.getElementById("addItemBtn").addEventListener("click", addItem);
document.getElementById("discount30Btn").addEventListener("click", applyDiscount30);
document.getElementById("addNoteBtn").addEventListener("click", addNote);
document.getElementById("noteInput").addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); addNote(); }
});

// ========================
// HELPERS
// ========================

function formatNumber(n) {
    return n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function escapeHTML(str) {
    var div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

function formatDate(dateStr) {
    if (!dateStr) return "";
    var d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

function getFormData() {
    var discount = parseFloat(document.getElementById("discountInput").value) || 0;
    var installCost = parseFloat(document.getElementById("installCostInput").value) || 0;
    var vatType = document.getElementById("vatSelect").value;
    var subtotal = 0;
    orderItems.forEach(function (item) {
        subtotal += item.qty * item.price;
    });
    var vatAmount = 0;
    var baseTotal = subtotal - discount + installCost;
    if (baseTotal < 0) baseTotal = 0;
    if (vatType === "inclusive") {
        vatAmount = Math.round(baseTotal * 0.12 * 100) / 100;
    }
    var grandTotal = baseTotal + vatAmount;

    return {
        agent: agents[document.getElementById("agentSelect").value] || { name: "", position: "", phone: "", email: "" },
        refNumber: document.getElementById("refNumber").value.trim(),
        clientCompany: document.getElementById("clientCompany").value.trim(),
        clientAddress: document.getElementById("clientAddress").value.trim(),
        date: document.getElementById("quoteDate").value,
        contactPerson: document.getElementById("contactPerson").value.trim(),
        contactNumber: document.getElementById("contactNumber").value.trim(),
        contactEmail: document.getElementById("contactEmail").value.trim(),
        items: orderItems,
        subtotal: subtotal,
        discount: discount,
        installCost: installCost,
        vatType: vatType,
        vatAmount: vatAmount,
        grandTotal: grandTotal,
        notes: customNotes,
        showOptional: document.getElementById("optionalToggle").checked
    };
}

// ========================
// QUOTATION HTML BUILDER
// ========================

function buildItemsTableHTML(data) {
    if (data.items.length === 0) {
        return '<div style="border:2px dashed #ddd;padding:30px;text-align:center;color:#aaa;font-style:italic;margin-bottom:6px;">No items</div>';
    }

    var rows = data.items.map(function (item) {
        var lineTotal = item.qty * item.price;
        var iconHTML = item.icon
            ? '<img src="' + item.icon + '" alt="" class="item-icon">'
            : '';
        return '<tr>' +
            '<td class="td-icon">' + iconHTML + '</td>' +
            '<td>' +
                '<div class="item-name">' + escapeHTML(item.name) + '</div>' +
                '<div class="item-desc">' + escapeHTML(item.description) + '</div>' +
            '</td>' +
            '<td class="td-center">' + item.qty + '</td>' +
            '<td class="td-right">' + formatNumber(item.price) + '</td>' +
            '<td class="td-right-total">' + formatNumber(lineTotal) + '</td>' +
        '</tr>';
    }).join("");

    return '<table class="q-items-table">' +
        '<thead><tr>' +
            '<th style="width:8%;">Item</th>' +
            '<th style="width:50%;">Description</th>' +
            '<th class="col-center" style="width:8%;">Qty</th>' +
            '<th class="col-right" style="width:17%;">Amount</th>' +
            '<th class="col-right" style="width:17%;">Total</th>' +
        '</tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
    '</table>';
}

function buildOptionalTableHTML(data) {
    if (!data.showOptional) return '';

    var rows = optionalAccessoryIds.map(function (id) {
        var product = products.find(function (p) { return p.id === id; });
        if (!product) return '';
        var iconHTML = product.icon
            ? '<img src="' + product.icon + '" alt="" class="item-icon">'
            : '';
        return '<tr>' +
            '<td class="td-icon">' + iconHTML + '</td>' +
            '<td>' +
                '<div class="item-name">' + escapeHTML(product.name) + '</div>' +
                '<div class="item-desc">' + escapeHTML(product.description) + '</div>' +
            '</td>' +
            '<td class="td-center">1</td>' +
            '<td class="td-right">' + formatNumber(product.basePrice) + '</td>' +
            '<td class="td-right-total">' + formatNumber(product.basePrice) + '</td>' +
        '</tr>';
    }).join("");

    return '<div class="q-optional-header" style="font-weight:700;font-size:10pt;margin:16px 0 6px 0;">&#10038;&nbsp; OPTIONAL ACCESSORIES</div>' +
        '<table class="q-items-table">' +
        '<thead><tr>' +
            '<th style="width:8%;">Item</th>' +
            '<th style="width:50%;">Description</th>' +
            '<th class="col-center" style="width:8%;">Qty</th>' +
            '<th class="col-right" style="width:17%;">Amount</th>' +
            '<th class="col-right" style="width:17%;">Total</th>' +
        '</tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
    '</table>';
}

function buildNotesHTML(data) {
    var vatLabel = data.vatType === "inclusive" ? "Inclusive" : "Exclusive";
    var html = '<strong>NOTES:</strong>';
    html += '<p>- All amounts are VAT ' + vatLabel + '.</p>';
    data.notes.forEach(function (note) {
        html += '<p>- ' + escapeHTML(note) + '</p>';
    });
    return html;
}

function buildQuotationHTML(data) {
    var vatLabel = data.vatType === "inclusive" ? "Inclusive" : "Exclusive";

    var installCostRow = '';
    if (data.installCost > 0) {
        installCostRow = '<tr><td class="total-label">Installation Cost</td><td class="total-value">' + formatNumber(data.installCost) + '</td></tr>';
    }

    return '' +
        '<!-- Header -->' +
        '<div class="q-header">' +
            '<div class="q-header-logo">' +
                '<img src="assets/imgs/fastcore-logo.png" alt="FastCore IT Solutions">' +
            '</div>' +
            '<div class="q-header-address">' +
                '<div class="address-line">37 MOLAVE COMPOUND</div>' +
                '<div class="address-line">PINAGBUHATAN PASIG CITY</div>' +
                '<div class="phone-line">09694497543</div>' +
            '</div>' +
        '</div>' +
        '<hr class="q-red-line">' +

        '<!-- Sales Quotation Info -->' +
        '<table class="q-info-table">' +
            '<colgroup>' +
                '<col style="width:1%;">' +
                '<col style="width:10px;">' +
                '<col style="width:auto;">' +
                '<col style="width:1%;">' +
                '<col style="width:10px;">' +
                '<col style="width:auto;">' +
            '</colgroup>' +
            '<tr>' +
                '<td class="q-title" colspan="3">SALES QUOTATION</td>' +
                '<td class="q-cl q-ref-row"><b>REF #</b></td>' +
                '<td class="q-cc q-ref-row">:</td>' +
                '<td class="q-cv q-ref-row">' + escapeHTML(data.refNumber) + '</td>' +
            '</tr>' +
            '<tr><td colspan="6"><hr class="q-dark-line" style="margin:0;"></td></tr>' +
            '<tr>' +
                '<td class="q-cl"><b>Company</b></td>' +
                '<td class="q-cc">:</td>' +
                '<td class="q-cv" rowspan="2">' + escapeHTML(data.clientCompany) + '</td>' +
                '<td class="q-cl"><b>Date</b></td>' +
                '<td class="q-cc">:</td>' +
                '<td class="q-cv">' + formatDate(data.date) + '</td>' +
            '</tr>' +
            '<tr>' +
                '<td class="q-cl"></td>' +
                '<td class="q-cc"></td>' +
                '<td class="q-cl"><b>Contact Person</b></td>' +
                '<td class="q-cc">:</td>' +
                '<td class="q-cv">' + escapeHTML(data.contactPerson) + '</td>' +
            '</tr>' +
            '<tr><td colspan="6" style="height:0px;"></td></tr>' +
            '<tr>' +
                '<td class="q-cl"><b>Address</b></td>' +
                '<td class="q-cc">:</td>' +
                '<td class="q-cv" rowspan="2">' + escapeHTML(data.clientAddress) + '</td>' +
                '<td class="q-cl"><b>Contact Number</b></td>' +
                '<td class="q-cc">:</td>' +
                '<td class="q-cv">' + escapeHTML(data.contactNumber) + '</td>' +
            '</tr>' +
            '<tr>' +
                '<td class="q-cl"></td>' +
                '<td class="q-cc"></td>' +
                '<td class="q-cl"><b>Email</b></td>' +
                '<td class="q-cc">:</td>' +
                '<td class="q-cv">' + escapeHTML(data.contactEmail) + '</td>' +
            '</tr>' +
        '</table>' +
        '<hr class="q-dark-line">' +

        '<!-- Items -->' +
        buildItemsTableHTML(data) +

        '<!-- Notes + Totals -->' +
        '<div class="q-notes-totals">' +
            '<div class="q-notes">' +
                buildNotesHTML(data) +
            '</div>' +
            '<div class="q-totals-sig">' +
                '<table class="q-totals-table">' +
                    '<tr><td class="total-label">Subtotal</td><td class="total-value">' + formatNumber(data.subtotal) + '</td></tr>' +
                    '<tr><td class="total-label">Discount</td><td class="total-value">' + formatNumber(data.discount) + '</td></tr>' +
                    installCostRow +
                    '<tr><td class="total-label"><em>Value-Added Tax</em></td><td class="total-value"><em>' + (data.vatType === "inclusive" ? formatNumber(data.vatAmount) : "Exclusive") + '</em></td></tr>' +
                    '<tr class="grand-total"><td class="total-label">Grand Total</td><td class="total-value">' + formatNumber(data.grandTotal) + '</td></tr>' +
                '</table>' +
                '<div class="q-signature">' +
                    '<div class="sig-label">AGREED TO AND ACCEPTED BY:</div>' +
                    '<div class="sig-line"></div>' +
                    '<div class="sig-caption"><em>Signature Over Printed Name/Date</em></div>' +
                '</div>' +
            '</div>' +
        '</div>' +

        buildOptionalTableHTML(data) +

        '<hr class="q-red-line">' +

        '<!-- Terms & Conditions -->' +
        '<div class="q-terms">' +
            '<h3>TERMS &amp; CONDITIONS</h3>' +
            '<p><span class="term-heading">A. Pricing</span><br>' +
            'All prices quoted are VAT Exclusive. This quotation is valid for fifteen (15) days from the date issued.</p>' +
            '<p><span class="term-heading">B. Payment Terms</span><br>' +
            'A down payment equivalent to fifty percent (50%) of the total contract amount shall be required upon signing of this agreement or issuance of the Purchase Order (P.O.). The remaining fifty percent (50%) balance shall be settled upon delivery of the items and/or completion of the installation. Payments shall be made via Cash, Cash on Delivery (COD), or Bank Transfer in favor of FastCore IT Solutions.</p>' +
            '<p><span class="term-heading">C. Delivery</span><br>' +
            'Free delivery is available for purchases amounting to 8,000php and above within Metro Manila.</p>' +
            '<p><span class="term-heading">D. Order Cancellation</span><br>' +
            'Confirmed orders that are subsequently cancelled shall be subject to a cancellation fee equivalent to fifty percent (50%) of the total amount.</p>' +
            '<p><span class="term-heading">E. Warranty Policy</span><br>' +
            'Main equipment is covered by a one (1) year limited warranty on parts and service from the date of purchase, delivery, or installation. Accessories such as power supplies, adapters, magnetic locks, and exit buttons are covered by a six (6) month warranty. Warranty coverage applies only to factory defects and does not include damages caused by misuse, unauthorized modifications, upgrades, relocation, or repairs performed by third parties. Warranty claims shall be processed on a carry-in basis. Clients are required to bring defective units to our office for assessment and repair. For installed systems, onsite inspection and troubleshooting are provided free of charge within Metro Manila. Locations outside Metro Manila shall be subject to mobilization and demobilization charges.</p>' +
            '<p><span class="term-heading">F. Service Unit</span><br>' +
            'Should the client require a temporary replacement unit while the defective device is under repair, corresponding service fees may apply, subject to availability.</p>' +
            '<p><span class="term-heading">G. After-Sales Support</span><br>' +
            'After-sales support is available from Monday to Friday, 8:30 AM to 5:30 PM.</p>' +
        '</div>' +

        '<hr class="q-red-line">' +

        '<!-- Prepared By -->' +
        '<div class="q-prepared-by">' +
            '<div class="prep-label">Prepared by:</div>' +
            '<div class="prep-name">' + escapeHTML(data.agent.name) + '</div>' +
            '<div class="prep-title">FastCore IT Solutions ' + escapeHTML(data.agent.position) + '</div>' +
        '</div>';
}

// ========================
// PREVIEW & PDF
// ========================

function scalePreview() {
    var page = document.getElementById("quotationPreview");
    var overlay = document.getElementById("previewOverlay");
    if (overlay.classList.contains("hidden")) return;
    var availableWidth = overlay.clientWidth - 24; // minus padding
    if (availableWidth < 800) {
        var scale = availableWidth / 800;
        page.style.transform = "scale(" + scale + ")";
        page.style.transformOrigin = "top left";
        page.style.width = "800px";
        page.style.minWidth = "800px";
        page.style.marginBottom = -(page.scrollHeight * (1 - scale)) + "px";
    } else {
        page.style.transform = "";
        page.style.width = "";
        page.style.minWidth = "";
        page.style.marginBottom = "";
    }
}

function showPreview() {
    var data = getFormData();
    document.getElementById("quotationPreview").innerHTML = buildQuotationHTML(data);
    document.getElementById("previewOverlay").classList.remove("hidden");
    scalePreview();
}

window.addEventListener("resize", scalePreview);

// Convert an image element's src to an inline base64 data URL
function imgToBase64(img) {
    return new Promise(function (resolve) {
        if (!img.src || img.src.startsWith("data:")) {
            resolve();
            return;
        }
        var image = new Image();
        image.crossOrigin = "anonymous";
        image.onload = function () {
            var canvas = document.createElement("canvas");
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            var ctx = canvas.getContext("2d");
            ctx.drawImage(image, 0, 0);
            try {
                img.src = canvas.toDataURL("image/png");
            } catch (e) {
                // If canvas is tainted, keep original src
            }
            resolve();
        };
        image.onerror = function () {
            resolve();
        };
        image.src = img.src;
    });
}

// Wait for all images inside an element to be converted to base64
function prepareImagesForPDF(element) {
    var imgs = element.querySelectorAll("img");
    var promises = [];
    imgs.forEach(function (img) {
        promises.push(imgToBase64(img));
    });
    return Promise.all(promises);
}

function generatePDF() {
    var agentVal = document.getElementById("agentSelect").value;
    var company = document.getElementById("clientCompany").value.trim();

    if (!agentVal || !company) {
        alert("Please select an agent and enter the company name.");
        return;
    }

    var data = getFormData();

    var data = getFormData();

    // Use a full-screen temporary wrapper so html2canvas can capture cleanly
    var pdfWrap = document.createElement("div");
    pdfWrap.id = "pdfWrap";
    pdfWrap.style.cssText = "position:fixed;top:0;left:0;width:100%;height:auto;z-index:9999;overflow:visible;background:#fff;";

    var pdfRoot = document.createElement("div");
    pdfRoot.className = "quotation-page";
    pdfRoot.style.cssText = "width:794px;margin:0;padding:0px 40px;background:#fff;box-shadow:none;";
    pdfRoot.innerHTML = buildQuotationHTML(data);
    pdfWrap.appendChild(pdfRoot);
    document.body.appendChild(pdfWrap);

    var filename = company.replace(/[^a-zA-Z0-9\s-]/g, "").trim() + ".pdf";

    var opt = {
        margin: [0.5, -0.05, 0.5, 0],
        filename: filename,
        image: { type: "jpeg", quality: 0.85 },
        html2canvas: {
            scale: 1.5,
            useCORS: true,
            allowTaint: true,
            letterRendering: true,
            logging: false,
            scrollX: 0,
            scrollY: 0
        },
        jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["css", "legacy"], avoid: [".q-signature", ".q-prepared-by"] }
    };

    // Convert all images to base64 first, then generate PDF
    prepareImagesForPDF(pdfRoot).then(function () {
        return html2pdf().set(opt).from(pdfRoot).save();
    }).then(function () {
        document.body.removeChild(pdfWrap);
    }).catch(function () {
        document.body.removeChild(pdfWrap);
    });
}

// Event listeners
document.getElementById("previewBtn").addEventListener("click", showPreview);
document.getElementById("downloadBtn").addEventListener("click", generatePDF);
document.getElementById("downloadBtn2").addEventListener("click", generatePDF);
document.getElementById("closePreview").addEventListener("click", function () {
    document.getElementById("previewOverlay").classList.add("hidden");
});

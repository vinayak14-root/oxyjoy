const WHATSAPP_NUMBER = "918983472076";

// Product prices and packaging information
const products = {
  "200 ML": {
    price: 350,
    pack: 48,
    unit: "box",
    description: "48 bottles per box"
  },
  "500 ML": {
    price: 140,
    pack: 24,
    unit: "box",
    description: "24 bottles per box"
  },
  "1 LITRE": {
    price: 100,
    pack: 12,
    unit: "box",
    description: "12 bottles per box"
  },
  "2 LITRE": {
    price: 200,
    pack: 9,
    unit: "box",
    description: "9 bottles per box"
  },
  "5 LITRE": {
    price: 55,
    pack: 1,
    unit: "jar",
    description: "1 jar per unit"
  },
  "20 LITRE": {
    price: 50,
    pack: 1,
    unit: "jar",
    description: "1 jar per unit"
  }
};

const cart = {};

const $ = id => document.getElementById(id);

const cartItems = $("cartItems");
const cartCount = $("cartCount");
const bottleCount = $("bottleCount");
const billTotal = $("billTotal");
const floatingCount = $("floatingCount");
const orderForm = $("orderForm");
const toast = $("toast");

$("year").textContent = new Date().getFullYear();

// Mobile navigation
$("menuToggle").addEventListener("click", () => {
  $("navMenu").classList.toggle("open");
});

document.querySelectorAll("#navMenu a").forEach(link => {
  link.addEventListener("click", () => {
    $("navMenu").classList.remove("open");
  });
});

// Notifications
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

// Add product
document.querySelectorAll(".add-btn").forEach(button => {
  button.addEventListener("click", () => {
    const product = button.dataset.product;

    if (!products[product]) return;

    cart[product] = (cart[product] || 0) + 1;

    renderCart();
    showToast(product + " added successfully!");
  });
});

// Calculate bill
function calculateBill() {
  let totalUnits = 0;
  let totalBottles = 0;
  let totalAmount = 0;

  Object.entries(cart).forEach(([name, quantity]) => {
    const item = products[name];

    totalUnits += quantity;
    totalAmount += item.price * quantity;

    if (item.unit === "box") {
      totalBottles += item.pack * quantity;
    }
  });

  return {
    totalUnits,
    totalBottles,
    totalAmount
  };
}

// Render cart
function renderCart() {
  const entries = Object.entries(cart);
  const bill = calculateBill();

  cartCount.textContent = bill.totalUnits;
  bottleCount.textContent = bill.totalBottles;
  billTotal.textContent = "₹" + bill.totalAmount.toLocaleString("en-IN");

  floatingCount.textContent =
    bill.totalUnits +
    (bill.totalUnits === 1 ? " item" : " items");

  if (entries.length === 0) {
    cartItems.innerHTML =
      '<p class="empty-cart">Your cart is empty. Add a product to begin.</p>';
  } else {
    cartItems.innerHTML = entries.map(([name, quantity]) => {
      const item = products[name];
      const lineTotal = item.price * quantity;

      return `
        <div class="cart-row">
          <div class="cart-product-details">
            <div class="cart-product-name">OXYJOY ${name}</div>
            <small>${item.description}</small>
            <small>Rate: ₹${item.price} per ${item.unit}</small>
            <small>Subtotal: ₹${lineTotal.toLocaleString("en-IN")}</small>
          </div>

          <div class="cart-controls">
            <button type="button"
              data-action="decrease"
              data-product="${name}"
              aria-label="Decrease quantity">−</button>

            <strong>${quantity}</strong>

            <button type="button"
              data-action="increase"
              data-product="${name}"
              aria-label="Increase quantity">+</button>

            <button type="button"
              class="remove-btn"
              data-action="remove"
              data-product="${name}"
              aria-label="Remove product">×</button>
          </div>
        </div>
      `;
    }).join("");
  }

  // Update Add to Cart buttons
  document.querySelectorAll(".add-btn").forEach(button => {
    const name = button.dataset.product;
    const quantity = cart[name] || 0;
    const unit = products[name].unit;

    button.textContent = quantity
      ? `✓ Added (${quantity})`
      : (unit === "box" ? "＋ Add Box" : "＋ Add Jar");

    button.classList.toggle("added", quantity > 0);
  });
}

// Handle cart quantity buttons
cartItems.addEventListener("click", event => {
  const button = event.target.closest("button");

  if (!button) return;

  const name = button.dataset.product;
  const action = button.dataset.action;

  if (!products[name] || !cart[name]) return;

  if (action === "increase") {
    cart[name]++;
  } else if (action === "decrease") {
    cart[name]--;

    if (cart[name] <= 0) {
      delete cart[name];
    }
  } else if (action === "remove") {
    delete cart[name];
  }

  renderCart();
});

// Submit WhatsApp order
orderForm.addEventListener("submit", event => {
  event.preventDefault();

  const entries = Object.entries(cart);

  if (entries.length === 0) {
    showToast("Please add products to your cart first.");
    $("products").scrollIntoView({ behavior: "smooth" });
    return;
  }

  const name = $("orderName").value.trim();
  const phone = $("orderPhone").value.trim();
  const shop = $("shopName").value.trim();
  const address = $("deliveryAddress").value.trim();
  const message = $("orderMessage").value.trim();

  if (!/^[0-9]{10}$/.test(phone)) {
    showToast("Please enter a valid 10-digit mobile number.");
    $("orderPhone").focus();
    return;
  }

  const bill = calculateBill();

  let productDetails = "";

  entries.forEach(([product, quantity]) => {
    const item = products[product];
    const subtotal = item.price * quantity;

    productDetails +=
      `Product: OXYJOY ${product}\n` +
      `Packaging: ${item.description}\n` +
      `Quantity: ${quantity} ${item.unit}(s)\n` +
      `Rate: ₹${item.price} per ${item.unit}\n` +
      `Subtotal: ₹${subtotal}\n\n`;
  });

  const whatsappMessage =
`NEW OXYJOY ORDER ENQUIRY

CUSTOMER DETAILS
Name: ${name}
Mobile: ${phone}
Shop / Business: ${shop || "Not provided"}
Delivery Address: ${address}

PRODUCT DETAILS

${productDetails}
BILL SUMMARY
Total boxes / jars: ${bill.totalUnits}
Total bottles in boxes: ${bill.totalBottles}
TOTAL PRODUCT AMOUNT: ₹${bill.totalAmount}

Additional Message:
${message || "None"}

Please confirm the order, availability and delivery details.

Thank you.
Yash Enterprises Customer Enquiry`;

  const whatsappURL =
    "https://wa.me/" + WHATSAPP_NUMBER +
    "?text=" + encodeURIComponent(whatsappMessage);

  window.open(whatsappURL, "_blank");
});

// Initial display
renderCart();
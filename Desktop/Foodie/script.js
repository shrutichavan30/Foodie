
// FOOD ITEMS
const foods = [
    {
        id: 1,
        name: "Cheese Pizza",
        price: 249,
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500"
    },
    {
        id: 2,
        name: "Classic Burger",
        price: 149,
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500"
    },
    {
        id: 3,
        name: "Italian Pasta",
        price: 199,
        image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=500"
    },
    {
        id: 4,
        name: "French Fries",
        price: 99,
        image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500"
    },
    {
        id: 5,
        name: "Chocolate Cake",
        price: 179,
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500"
    },
    {
        id: 6,
        name: "Cold Coffee",
        price: 119,
        image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=500"
    }
];


// CART ARRAY
let cart = [];


// DISPLAY FOOD ITEMS
function displayFoods(items) {

    const foodContainer = document.getElementById("food-container");

    foodContainer.innerHTML = "";

    if (items.length === 0) {
        foodContainer.innerHTML = "<p>No food found!</p>";
        return;
    }

    items.forEach(food => {

        foodContainer.innerHTML += `
            <div class="food-card">

                <img src="${food.image}" alt="${food.name}">

                <h3>${food.name}</h3>

                <p>Price: ₹${food.price}</p>

                <button onclick="addToCart(${food.id})">
                    Add to Cart
                </button>

            </div>
        `;

    });
}


// ADD FOOD TO CART
function addToCart(id) {

    const food = foods.find(item => item.id === id);

    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {

        existingItem.quantity++;

    } else {

        cart.push({
            ...food,
            quantity: 1
        });

    }

    updateCart();

    alert(food.name + " added to cart!");

}


// CHANGE FOOD QUANTITY
function changeQuantity(id, amount) {

    const item = cart.find(food => food.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {

        cart = cart.filter(food => food.id !== id);

    }

    updateCart();

}


// UPDATE SHOPPING CART
function updateCart() {

    const cartItems = document.getElementById("cart-items");

    const totalElement = document.getElementById("total");

    const cartCount = document.getElementById("cart-count");

    cartItems.innerHTML = "";

    let total = 0;

    let count = 0;

    if (cart.length === 0) {

        cartItems.innerHTML = "Your cart is empty.";

    }

    cart.forEach(item => {

        total += item.price * item.quantity;

        count += item.quantity;

        cartItems.innerHTML += `

            <div class="cart-row">

                <span>${item.name}</span>

                <span>₹${item.price}</span>

                <button onclick="changeQuantity(${item.id}, -1)">
                    -
                </button>

                <span>${item.quantity}</span>

                <button onclick="changeQuantity(${item.id}, 1)">
                    +
                </button>

            </div>

        `;

    });

    totalElement.textContent = total;

    cartCount.textContent = count;

}


// SEARCH FOOD
document.getElementById("search").addEventListener("input", function() {

    const searchValue = this.value.toLowerCase();

    const filteredFoods = foods.filter(food =>

        food.name.toLowerCase().includes(searchValue)

    );

    displayFoods(filteredFoods);

});


// CHECKOUT
function checkout() {

    if (cart.length === 0) {

        alert("Please add food to your cart first!");

        return;

    }

    let total = 0;

    cart.forEach(item => {

        total += item.price * item.quantity;

    });

    alert(
        "Your order has been placed successfully!\n\n" +
        "Total Amount: ₹" + total +
        "\n\nThank you for ordering with FoodieExpress!"
    );

    cart = [];

    updateCart();

}


// INITIALIZE WEBSITE
displayFoods(foods);

updateCart();

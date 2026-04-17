/* ================= SAFE INIT ================= */

let cart = [];

try {
cart = JSON.parse(localStorage.getItem("cart") || "[]");
} catch (e) {
cart = [];
}

/* ================= MENU ================= */

let menuLock = false;

function toggleMenu(){
if(menuLock) return;
menuLock = true;

let m = document.getElementById("menu");
if(m) m.classList.toggle("active");

setTimeout(()=>menuLock=false, 200);
}

/* ================= CART TOGGLE ================= */

let cartLock = false;

function toggleCart(){
if(cartLock) return;
cartLock = true;

let c = document.getElementById("cart");
if(c) c.classList.toggle("active");

setTimeout(()=>cartLock=false, 200);
}

/* ================= QTY ================= */

function changeQty(id,change){
let el = document.getElementById(id);
if(!el) return;

let value = parseInt(el.innerText);
if(isNaN(value)) value = 1;

value += change;
if(value < 1) value = 1;

el.innerText = value;
}

/* ================= ADD TO CART ================= */

function add(name,price,qty){

qty = parseInt(qty);
if(isNaN(qty)) qty = 1;

price = Number(price);

let item = cart.find(x => x.name === name);

if(item){
item.qty += qty;
}else{
cart.push({name,price,qty});
}

renderCart();
}

/* ================= CART RENDER ================= */

let renderLock = false;

function renderCart(){

if(renderLock) return;
renderLock = true;

try{

let list = document.getElementById("list");
if(!list) return;

let html = "";
let total = 0;
let count = 0;

for(let i=0;i<cart.length;i++){
let p = cart[i];
let sum = Number(p.price) * Number(p.qty);

total += sum;
count += Number(p.qty);

html += `
<div class="item">
<span>${p.name} x${p.qty}</span>
<span>${sum}$</span>
<span class="delete" onclick="removeItem(${i})">🗑️</span>
</div>`;
}

list.innerHTML = html;

let totalEl = document.getElementById("total");
let countEl = document.getElementById("cartCount");

if(totalEl) totalEl.innerText = total + "$";
if(countEl) countEl.innerText = count;

localStorage.setItem("cart", JSON.stringify(cart));

}catch(e){
console.log("Render error:", e);
}

renderLock = false;
}

/* ================= REMOVE ITEM ================= */

function removeItem(i){
cart.splice(i,1);
renderCart();
}

/* ================= PAY ================= */

function pay(){
if(cart.length === 0){
alert("Cart empty");
return;
}

alert("Payment successful ✅");
cart = [];
localStorage.setItem("cart", "[]");
renderCart();
}

/* ================= LOAD PRODUCTS ================= */

function loadProducts(){

let products = [];

try {
products = JSON.parse(localStorage.getItem("products") || "[]");
} catch(e){
products = [];
}

let box = document.querySelector(".products");
if(!box) return;

if(products.length === 0){
box.innerHTML = "<p style='padding:20px'>No products yet</p>";
return;
}

let html = "";

for(let i=0;i<products.length;i++){
let p = products[i];

html += `
<div class="card">
<img src="${p.img}">
<h3>${p.name}</h3>
<p>${p.price}$</p>

<div class="qty-box">
<button onclick="changeQty('q${i}',-1)">–</button>
<span id="q${i}">1</span>
<button onclick="changeQty('q${i}',1)">+</button>
</div>

<button onclick="add('${p.name}',${p.price},document.getElementById('q${i}').innerText)">
Add
</button>
</div>`;
}

box.innerHTML = html;
}

/* ================= INIT ================= */

window.onload = function(){
loadProducts();
renderCart();
};

/* ================= ADMIN LOGIN ================= */

function login(){

let user = document.getElementById("user");
let pass = document.getElementById("pass");

if(user && pass && user.value === "admin" && pass.value === "1234"){
document.getElementById("loginBox").style.display = "none";
document.getElementById("panel").style.display = "block";
loadAdminProducts();
}else{
alert("Wrong username or password");
}
}

/* ================= ADD PRODUCT ================= */

async function addProduct(){

let name = document.getElementById("name");
let price = document.getElementById("price");
let file = document.getElementById("imgFile");

if(!name.value || !price.value || !file.files[0]){
alert("Fill all fields + image");
return;
}

price = parseFloat(price.value);

let imgBase64 = await toBase64(file.files[0]);

let products = JSON.parse(localStorage.getItem("products") || "[]");

products.push({
name: name.value,
price: price,
img: imgBase64
});

localStorage.setItem("products", JSON.stringify(products));

name.value = "";
price.value = "";
file.value = "";

loadAdminProducts();
loadProducts();
}

/* ================= IMAGE ================= */

function toBase64(file){
return new Promise((resolve,reject)=>{
let reader = new FileReader();
reader.onload = ()=>resolve(reader.result);
reader.onerror = reject;
reader.readAsDataURL(file);
});
}

/* ================= ADMIN LOAD ================= */

function loadAdminProducts(){

let list = document.getElementById("list");
if(!list) return;

let products = JSON.parse(localStorage.getItem("products") || "[]");

let html = "";

for(let i=0;i<products.length;i++){
let p = products[i];

html += `
<div class="card">
<p>${p.name} - ${p.price}$</p>
<img src="${p.img}">
<button onclick="del(${i})">🗑️ Delete</button>
</div>`;
}

list.innerHTML = html;
}

/* ================= DELETE PRODUCT ================= */

function del(i){

let products = JSON.parse(localStorage.getItem("products") || "[]");

products.splice(i,1);

localStorage.setItem("products", JSON.stringify(products));

loadAdminProducts();
loadProducts();
}

/* ================= SEND ORDER ================= */

function sendOrder(){

try{

let orderId = Math.floor(1000 + Math.random() * 9000);
localStorage.setItem("lastOrderId", orderId);

let tg = document.getElementById("tg")?.value || "";
tg = tg.replace("@","").trim();
if(tg) tg = "@"+tg;

let email = document.getElementById("email")?.value || "";

// validation email
let emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if(!emailPattern.test(email)){
alert("Invalid email");
return;
}

let cartData = JSON.parse(localStorage.getItem("cart") || "[]");

if(!tg || cartData.length === 0){
alert("Fill all fields + cart empty");
return;
}

let token = "8715803026:AAH_YPXimd8PZB-WE6FdC21XsDcq0ZayZbc";
let chat_id = "6181852739";

let productsText = "";
let total = 0;

for(let i=0;i<cartData.length;i++){
let p = cartData[i];
let sum = Number(p.price) * Number(p.qty);
total += sum;
productsText += `\n- ${p.name} x${p.qty} = ${sum}$`;
}

let text = `🛒 New Order

🆔 Order ID: ${orderId}
👤 ${tg}
📧 ${email}

📦 Products:${productsText}

💰 Total: ${total}$`;

fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
method: "POST",
headers: {"Content-Type": "application/json"},
body: JSON.stringify({
chat_id: chat_id,
text: text
})
})
.catch(err => console.log("Telegram error:", err));

// CLEAR CART
cart = [];
localStorage.setItem("cart", "[]");
renderCart();

setTimeout(()=>{
window.location.href = "success.html";
}, 800);

}catch(e){
alert("Error sending order");
}

}
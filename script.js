const PRODUCTS = [
  {id:1,title:'Classic Sneakers',price:1999,desc:'Comfortable everyday sneakers',img:'https://tse1.mm.bing.net/th/id/OIP.dZbxsJMfTJNsGjUvcWHF7gHaEK?rs=1&pid=ImgDetMain&o=7&rm=3'},
  {id:2,title:'Leather Wallet',price:799,desc:'Slim leather wallet',img:'https://www.bing.com/th?id=OPAC.etRs%2bF0FiFfdLw474C474&o=5&pid=21.1&w=128&h=128&rs=1&qlt=100&dpr=1.1&o=2&bw=6&bc=FFFFFF'},
  {id:3,title:'Wireless Earbuds',price:2499,desc:'True wireless earbuds with mic',img:'https://m.media-amazon.com/images/I/71hMKnMTEVL.jpg'},
  {id:4,title:'Backpack 20L',price:1799,desc:'Durable urban backpack',img:'https://picsum.photos/seed/backpack/400/300' },
  {id:5,title:'Sunglasses',price:599,desc:'Polarized sunglasses',img:'https://picsum.photos/seed/sunglass/400/300'},
  {id:6,title:'Coffee Mug',price:299,desc:'Ceramic mug 350ml',img:'https://picsum.photos/seed/mug/400/300'}
];
// DOM refs
const productsEl = document.getElementById('products');
const cartBtn = document.getElementById('cart-btn');
const cartPanel = document.getElementById('cart-panel');
const closeCart = document.getElementById('close-cart');
const cartItemsEl = document.getElementById('cart-items');
const cartCountEl = document.getElementById('cart-count');
const cartTotalEl = document.getElementById('cart-total');
const toast = document.getElementById('toast');
const searchInput = document.getElementById('search');
const sortSelect = document.getElementById('sort');
const checkoutBtn = document.getElementById('checkout');

let cart = loadCart();

function saveCart(){localStorage.setItem('simple_cart',JSON.stringify(cart));}
function loadCart(){try{const raw=localStorage.getItem('simple_cart');return raw?JSON.parse(raw):{} }catch(e){return {}}}

function showToast(text){toast.textContent=text;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1600)}

function renderProducts(list){
  productsEl.innerHTML='';
  list.forEach(p=>{
    const card=document.createElement('article');card.className='card';
    card.innerHTML=`<img src="${p.img}" alt="${p.title}"><h4>${p.title}</h4><p>${p.desc}</p><div class="meta"><div>₹${(p.price).toLocaleString()}</div><div><button class="btn btn-outline" data-id="${p.id}">View</button> <button class="btn btn-primary" data-add="${p.id}">Add</button></div></div>`;
    productsEl.appendChild(card);
  });
}

function updateCartUI(){
  const items=Object.values(cart);
  cartCountEl.textContent=items.reduce((s,i)=>s+i.qty,0);
  cartItemsEl.innerHTML='';
  if(items.length===0){cartItemsEl.innerHTML='<p style="color:var(--muted)">Cart is empty.</p>'}
  items.forEach(i=>{
    const el=document.createElement('div');el.className='cart-item';
    el.innerHTML=`<img src="${i.img}" alt="${i.title}"><div style="flex:1"><div>${i.title}</div><div class="qty-controls"><button class="btn btn-outline" data-dec="${i.id}">-</button><span style="min-width:22px;text-align:center">${i.qty}</span><button class="btn btn-outline" data-inc="${i.id}">+</button></div></div><div style="text-align:right">₹${(i.price*i.qty).toFixed(2)}</div>`;
    cartItemsEl.appendChild(el);
  });
  const total=items.reduce((s,i)=>s+i.price*i.qty,0);
  cartTotalEl.textContent=total.toFixed(2);
  saveCart();
}

// add to cart
function addToCart(id){
  const p=PRODUCTS.find(x=>x.id===+id);
  if(!p) return;
  if(cart[id]){cart[id].qty++}
  else{cart[id]={id:p.id,title:p.title,price:p.price,img:p.img,qty:1}};
  updateCartUI();showToast('Added to cart')
}
function changeQty(id,delta){
  if(!cart[id]) return;
  cart[id].qty+=delta;
  if(cart[id].qty<=0) delete cart[id];
  updateCartUI();
}

// events
document.body.addEventListener('click',e=>{
  const add = e.target.closest('[data-add]');
  if(add){addToCart(add.dataset.add);return}
  const view = e.target.closest('[data-id]');
  if(view){ const p=PRODUCTS.find(x=>x.id==view.dataset.id); showToast(p.title + ' — ₹' + p.price); return}
  const inc = e.target.closest('[data-inc]'); if(inc){ changeQty(inc.dataset.inc, +1); return}
  const dec = e.target.closest('[data-dec]'); if(dec){ changeQty(dec.dataset.dec, -1); return}
});

cartBtn.addEventListener('click',()=>{cartPanel.classList.add('open');cartPanel.setAttribute('aria-hidden','false')});
closeCart.addEventListener('click',()=>{cartPanel.classList.remove('open');cartPanel.setAttribute('aria-hidden','true')});

searchInput.addEventListener('input',()=>{applyFilters()});
sortSelect.addEventListener('change',()=>{applyFilters()});

function applyFilters(){
  const q=searchInput.value.trim().toLowerCase();
  let list=PRODUCTS.filter(p=>p.title.toLowerCase().includes(q)||p.desc.toLowerCase().includes(q));
  const sortVal=sortSelect.value;
  if(sortVal==='price-asc') list.sort((a,b)=>a.price-b.price);
  if(sortVal==='price-desc') list.sort((a,b)=>b.price-a.price);
  renderProducts(list);
}

checkoutBtn.addEventListener('click',()=>{
  if(Object.keys(cart).length===0){showToast('Cart is empty');return}
  // Simulate checkout
  localStorage.removeItem('simple_cart'); cart={}; updateCartUI(); showToast('Order placed — thank you!')
});

// init
applyFilters(); updateCartUI();

// keyboard: Esc closes cart
window.addEventListener('keydown',e=>{ if(e.key==='Escape') cartPanel.classList.remove('open') });

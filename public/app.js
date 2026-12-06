const rupiah = n => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(n || 0));
const state = { products: [], category: "Semua", search: "", sort: "featured", cart: JSON.parse(localStorage.getItem("maisonCart") || "[]"), lastOrder: null };
const $ = s => document.querySelector(s);
const grid = $("#productGrid");
const toast = message => { const el=$("#toast"); el.textContent=message; el.classList.add("show"); clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("show"),2400); };
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function saveCart(){ localStorage.setItem("maisonCart",JSON.stringify(state.cart)); renderCart(); }
function getProduct(id){ return state.products.find(p=>Number(p.id)===Number(id)); }
async function loadProducts(){
  try { const response=await fetch("/api/products"); const data=await response.json(); if(!response.ok) throw new Error(data.error); state.products=data.products; renderProducts(); }
  catch(e){ grid.innerHTML=`<div class="empty-state">Katalog belum dapat dimuat.<br><small>${escapeHtml(e.message)} Pastikan database Neon sudah disiapkan.</small></div>`; }
}
function renderProducts(){
  let list=state.products.filter(p=>(state.category==="Semua"||p.category===state.category)&&(`${p.name} ${p.description} ${p.category}`).toLowerCase().includes(state.search.toLowerCase()));
  if(state.sort==="low") list.sort((a,b)=>a.price-b.price);
  if(state.sort==="high") list.sort((a,b)=>b.price-a.price);
  if(!list.length){grid.innerHTML='<div class="empty-state">Belum ada bunga yang cocok dengan pencarianmu ✿</div>';return;}
  grid.innerHTML=list.map(p=>`<article class="product-card"><div class="product-image" data-detail="${p.id}"><img loading="lazy" src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}">${p.badge?`<span class="product-badge">${escapeHtml(p.badge)}</span>`:""}<button class="quick-add" data-add="${p.id}">+ Tambahkan ke tas</button></div><div class="product-info"><span class="category">${escapeHtml(p.category)}</span><h3>${escapeHtml(p.name)}</h3><p>${Number(p.stock)>0?`Tersedia · ${p.stock} stok`:"Stok habis"}</p><div class="product-price-row"><span class="product-price">${rupiah(p.price)}</span><button class="small-add" data-add="${p.id}" aria-label="Tambah ${escapeHtml(p.name)}" ${Number(p.stock)<1?"disabled":""}>+</button></div></div></article>`).join("");
}
function addToCart(id){const p=getProduct(id);if(!p||p.stock<1)return toast("Maaf, stok produk sedang habis.");const line=state.cart.find(x=>x.productId===Number(id));if(line){if(line.quantity>=Math.min(20,p.stock))return toast("Jumlah melebihi stok yang tersedia.");line.quantity++;}else state.cart.push({productId:Number(id),quantity:1});saveCart();toast("Ditambahkan ke shopping bag ✿");}
function cartTotal(){return state.cart.reduce((s,x)=>s+(Number(getProduct(x.productId)?.price||0)*x.quantity),0);}
function renderCart(){
  $("#cartCount").textContent=state.cart.reduce((s,x)=>s+x.quantity,0);$("#cartSubtotal").textContent=rupiah(cartTotal());
  const valid=state.cart.filter(x=>getProduct(x.productId)); if(!valid.length){$("#cartItems").innerHTML='<div class="empty-state">Tas bungamu masih kosong.<br>Yuk, temukan rangkaian favoritmu ✿</div>';return;}
  $("#cartItems").innerHTML=valid.map(x=>{const p=getProduct(x.productId);return `<div class="cart-line"><img src="${escapeHtml(p.image_url)}" alt=""><div><h4>${escapeHtml(p.name)}</h4><p>${rupiah(p.price)}</p><div class="qty-control"><button data-qty="${p.id}" data-delta="-1">−</button><span>${x.quantity}</span><button data-qty="${p.id}" data-delta="1">+</button></div></div><button class="remove-item" data-remove="${p.id}">Hapus</button></div>`}).join("");
}
function openCart(){ $("#cartOverlay").classList.add("show");$("#cartDrawer").classList.add("open"); }
function closeCart(){ $("#cartOverlay").classList.remove("show");$("#cartDrawer").classList.remove("open"); }
function openModal(id){$("#"+id).classList.add("show");}
function closeModal(id){$("#"+id).classList.remove("show");}
function showProduct(id){const p=getProduct(id);if(!p)return;$("#productDetail").innerHTML=`<div class="product-detail"><img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}"><div><p class="eyebrow">${escapeHtml(p.category)}</p><h2>${escapeHtml(p.name)}</h2><p>${escapeHtml(p.description)}</p><div class="detail-price">${rupiah(p.price)}</div><p>${p.stock>0?`Stok tersedia: ${p.stock}`:"Stok habis"}</p><button class="primary-btn full" data-add="${p.id}" ${p.stock<1?"disabled":""}>Tambahkan ke tas ↗</button></div></div>`;openModal("productModal");}
$("#categories").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;state.category=b.dataset.category;document.querySelectorAll(".chip").forEach(x=>x.classList.toggle("active",x===b));renderProducts();});
$("#searchInput").addEventListener("input",e=>{state.search=e.target.value;renderProducts();});
$("#sortSelect").addEventListener("change",e=>{state.sort=e.target.value;renderProducts();});
grid.addEventListener("click",e=>{const add=e.target.closest("[data-add]");if(add){e.stopPropagation();addToCart(add.dataset.add);return;}const detail=e.target.closest("[data-detail]");if(detail)showProduct(detail.dataset.detail);});
document.body.addEventListener("click",e=>{const add=e.target.closest("[data-add]");if(add&&!grid.contains(add)&&!$("#productDetail").contains(add)){addToCart(add.dataset.add);closeModal("productModal");}const qty=e.target.closest("[data-qty]");if(qty){const line=state.cart.find(x=>x.productId===Number(qty.dataset.qty));const p=getProduct(qty.dataset.qty);if(!line)return;line.quantity+=Number(qty.dataset.delta);if(line.quantity<1)state.cart=state.cart.filter(x=>x!==line);else if(p&&line.quantity>p.stock){line.quantity=p.stock;toast("Jumlah disesuaikan dengan stok.");}saveCart();}const remove=e.target.closest("[data-remove]");if(remove){state.cart=state.cart.filter(x=>x.productId!==Number(remove.dataset.remove));saveCart();}const close=e.target.closest("[data-close]");if(close)closeModal(close.dataset.close);});
$("#openCart").onclick=openCart;$("#closeCart").onclick=closeCart;$("#cartOverlay").onclick=closeCart;
$("#checkoutBtn").onclick=()=>{if(!state.cart.length)return toast("Keranjang masih kosong.");closeCart();$("#checkoutTotal").textContent=rupiah(cartTotal());openModal("checkoutModal");};
$("#checkoutForm").addEventListener("submit",async e=>{e.preventDefault();const btn=$("#submitOrder");btn.disabled=true;btn.textContent="Memproses...";const form=new FormData(e.currentTarget);const payload=Object.fromEntries(form.entries());payload.items=state.cart.map(x=>({productId:x.productId,quantity:x.quantity}));try{const r=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const data=await r.json();if(!r.ok)throw new Error(data.error||"Pesanan gagal dibuat.");state.lastOrder=data.order;state.cart=[];saveCart();closeModal("checkoutModal");$("#orderCode").textContent=data.order.order_code;$("#orderTotal").textContent=rupiah(data.order.total);openModal("successModal");e.currentTarget.reset();await loadProducts();}catch(err){toast(err.message);}finally{btn.disabled=false;btn.textContent="Buat pesanan ↗";}});
$("#copyOrder").onclick=async()=>{if(!state.lastOrder)return;try{await navigator.clipboard.writeText(state.lastOrder.order_code);toast("Kode pesanan berhasil disalin.");}catch{toast("Kode: "+state.lastOrder.order_code);}};
$("#openTrack").onclick=()=>{ $("#trackResult").innerHTML="";openModal("trackModal");};
$("#trackForm").addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const params=new URLSearchParams({code:f.get("code"),phone:f.get("phone")});$("#trackResult").textContent="Memeriksa pesanan...";try{const r=await fetch("/api/track?"+params);const d=await r.json();if(!r.ok)throw new Error(d.error);$("#trackResult").innerHTML=`<b>${escapeHtml(d.order.order_code)}</b><br>Nama: ${escapeHtml(d.order.customer_name)}<br>Total: ${rupiah(d.order.total)}<br>Status: <b>${escapeHtml(d.order.status)}</b><br><small>Dibuat: ${new Date(d.order.created_at).toLocaleString("id-ID")}</small>`;}catch(err){$("#trackResult").textContent=err.message;}});
$("#menuToggle").onclick=()=>$(".main-nav").classList.toggle("open");
$("#searchToggle").onclick=()=>{document.querySelector("#koleksi").scrollIntoView({behavior:"smooth"});$("#searchInput").focus();};
$("#newsletterForm").addEventListener("submit",e=>{e.preventDefault();toast("Terima kasih! Fitur newsletter akan segera hadir.");e.currentTarget.reset();});
renderCart();loadProducts();
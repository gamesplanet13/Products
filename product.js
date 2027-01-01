const CART_KEY="gp_store_cart_v1",REVIEW_KEY="gp_product_reviews_v1";
const money=n=>`₹${Number(n).toLocaleString("en-IN")}`;
const readCart=()=>{try{return JSON.parse(localStorage.getItem(CART_KEY)||"{}")}catch{return {}}};
const writeCart=c=>{localStorage.setItem(CART_KEY,JSON.stringify(c));updateCartCount()};
const updateCartCount=()=>document.querySelectorAll("[data-cart-count]").forEach(e=>e.textContent=Object.values(readCart()).reduce((a,b)=>a+b,0));
const escapeHtml=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function saveOrderSummary(c){
  const items=Object.entries(c).map(([id,quantity])=>{
    const item=GP_PRODUCTS.find(x=>x.id===id);if(!window.GP_PRODUCT_VISIBLE(item))return null;
    return{name:item.name,product:item.name,quantity,unitPrice:item.price,lineTotal:item.price*quantity,unitWeight:item.weight||100,lineWeight:(item.weight||100)*quantity};
  }).filter(Boolean);
  localStorage.setItem("gp_order_summary",JSON.stringify({items}));
  return items;
}
function addToCart(id,buy=false){if(!window.GP_PRODUCT_VISIBLE(GP_PRODUCTS.find(x=>x.id===id)))return;const c=readCart();c[id]=(c[id]||0)+1;writeCart(c);if(buy){const items=saveOrderSummary(c);location.href="order-prefill.html?"+new URLSearchParams({source:"cart",cart:JSON.stringify(items),cartAt:String(Date.now())})}else toast("Added to cart")}
function toast(message){const t=document.getElementById("toast");t.textContent=message;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1700)}
function approvedReviews(id){try{return JSON.parse(localStorage.getItem(REVIEW_KEY)||"[]").filter(r=>r.productId===id&&r.status==="approved")}catch{return []}}
function stars(n){return `<span class="stars" aria-label="${n} out of 5 stars">${"★".repeat(n)}${"☆".repeat(5-n)}</span>`}
function mediaEmbed(url){const s=String(url||"");let m=s.match(/youtu\.be\/([^?&/]+)/)||s.match(/youtube\.com\/shorts\/([^?&/]+)/)||s.match(/[?&]v=([^?&/]+)/);if(m)return{src:`https://www.youtube-nocookie.com/embed/${m[1]}`,label:"YouTube"};m=s.match(/instagram\.com\/reel\/([^?&/]+)/);if(m)return{src:`https://www.instagram.com/reel/${m[1]}/embed`,label:"Instagram"};return null}
function renderReviews(p){const reviews=approvedReviews(p.id),box=document.getElementById("reviewList");box.innerHTML=reviews.length?reviews.map(r=>`<article class="review"><div>${stars(Number(r.rating))} <b>${escapeHtml(r.name)}</b> <span class="verified">✓ Verified Purchase</span></div><p>${escapeHtml(r.text)}</p><small>Approved customer feedback</small></article>`).join(""):`<div class="review-empty"><h3>No verified reviews yet</h3><p>Only feedback from confirmed customers is published. Be the first to share your experience.</p></div>`;document.getElementById("reviewCount").textContent=`${reviews.length} approved review${reviews.length===1?"":"s"}`}
function relatedCard(p){return `<article class="card compact-card"><a class="photo product-link" href="product.html?id=${encodeURIComponent(p.id)}"><img src="images/${p.image}" alt="${escapeHtml(p.name)}" loading="lazy" decoding="async"></a><div class="info"><span class="category">${escapeHtml(p.category)}</span><a class="title product-link" href="product.html?id=${encodeURIComponent(p.id)}">${escapeHtml(p.name)}</a><div class="price"><small>₹</small>${p.price.toLocaleString("en-IN")}</div></div></article>`}
function renderProduct(){document.getElementById('imageLightbox')?.remove();const id=new URLSearchParams(location.search).get("id"),p=GP_PRODUCTS.find(x=>x.id===id);
if(!window.GP_PRODUCT_VISIBLE(p)){document.getElementById("productPage").innerHTML=`<div class="panel empty"><h1>Product not found</h1><p>The product link may be outdated.</p><a class="checkout-btn" href="index.html">Return to store</a></div>`}
else{
  document.title=`${p.name} — Games Planet`;
  const battery=p.battery?`<div class="product-alert">Due battery Item selected no Air or Prime delivery available.</div>`:"";
  document.getElementById("productPage").innerHTML=`<nav class="breadcrumbs"><a href="index.html">Home</a> › <a href="index.html">${escapeHtml(p.category)}</a> › <span>${escapeHtml(p.name)}</span></nav>
  <section class="product-main">
    <div class="gallery"><div class="thumbs">${p.gallery.map((img,i)=>`<button class="${i?"":"active"}" data-thumb="${img}" aria-label="View image ${i+1}"><img src="images/${img}" alt=""></button>`).join("")}</div><div class="main-photo"><img id="mainProductImage" src="images/${p.gallery[0]}" alt="${escapeHtml(p.name)}"></div></div>
    <div class="product-copy"><span class="category">${escapeHtml(p.category)}</span><h1>${escapeHtml(p.name)}</h1>${p.subtitle?`<p class="product-subtitle">${escapeHtml(p.subtitle)}</p>`:""}<div class="rating-note">Quality checked listing · <a href="#reviews">See verified feedback</a></div><hr><div class="detail-price"><small>₹</small>${p.price.toLocaleString("en-IN")}</div>${p.mrp?`<p class="mrp">Main price: <s>${money(p.mrp)}</s> · Discounted: <b>${money(p.price)}</b></p>`:""}<p class="tax-note">Delivery calculated at checkout.</p><p class="lead">${escapeHtml(p.fullDescription||p.description)}</p>
      <h3>Key Features</h3><ul class="feature-list">${(p.keyFeatures||p.features).map(x=>`<li>✓ ${escapeHtml(x)}</li>`).join("")}</ul>${battery}
    </div>
    <aside class="buy-box"><div class="detail-price"><small>₹</small>${p.price.toLocaleString("en-IN")}</div><p class="stock">In stock</p><p>Delivery charges and available courier are shown during order pre-fill.</p><button class="detail-action add" id="detailAdd">Add to Cart</button><button class="detail-action buy" id="detailBuy">Buy Now</button><a class="detail-cart-link" href="cart.html">Open Cart</a><div class="policy-box"><b>3 Days Replacement Only</b><span>No Return · No Refund · conditions apply</span></div></aside>
  </section>
  <section class="trust-badges"><div><i>✓</i><b>Quality Checked</b><span>Inspected before dispatch</span></div><div><i>100%</i><b>Function Test</b><span>Where product type permits</span></div><div><i>◆</i><b>Compatibility Help</b><span>Confirm before ordering</span></div><div><i>▣</i><b>Secure Packing</b><span>Carefully packed</span></div></section>
  <section class="detail-sections"><article class="panel"><h2>Product Description</h2><p>${escapeHtml(p.fullDescription||p.description)}</p><h2>Key Features</h2><ul class="rich-list">${(p.keyFeatures||p.features||[]).map(x=>`<li>✓ ${escapeHtml(x)}</li>`).join("")}</ul><h2>Supported Emulators</h2><div class="emulator-chips">${(p.emulators||[]).map(x=>`<span>${escapeHtml(x)}</span>`).join("")}</div><h3>Buying Links</h3><div class="external-links">${(p.shops||[]).map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${escapeHtml(n)}</a>`).join("")}<a href="${p.whatsapp}" target="_blank" rel="noopener">WhatsApp Order</a></div></article>
  <article class="panel"><h2>Product information</h2><table class="spec-table"><tr><th>Product name</th><td>${escapeHtml(p.name)}</td></tr><tr><th>SKU</th><td>${escapeHtml(p.id.toUpperCase())}</td></tr><tr><th>Category</th><td>${escapeHtml(p.category)}</td></tr><tr><th>Condition</th><td>${escapeHtml(p.condition)}</td></tr><tr><th>Approx. size / pack size</th><td>${escapeHtml(p.dimensions)}</td></tr><tr><th>Approx. weight</th><td>${p.weight} g</td></tr><tr><th>Compatibility</th><td>${escapeHtml(p.compatibility)}</td></tr><tr><th>Price</th><td>${money(p.price)}</td></tr><tr><th>Policy</th><td><b>${escapeHtml(p.policy)}</b></td></tr></table></article>
  <article class="panel"><h2>Hardware details</h2><ul class="rich-list">${(p.hardware||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join("")}</ul><h2>Software details</h2><ul class="rich-list">${(p.software||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join("")}</ul></article>
  <article class="panel"><h2>Box contains</h2><ul class="rich-list">${(p.boxContents||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join("")}</ul><h2>Specifications</h2><ul class="rich-list">${(p.specifications||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join("")}</ul></article>
  <article class="panel technical-panel"><h2>Technical Specifications</h2><table class="spec-table">${(p.technicalTable||[]).length?(p.technicalTable||[]).map(([k,v])=>`<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`).join(""):(p.technicalDetails||[]).map((x,i)=>{const parts=String(x).split(":");return `<tr><th>${escapeHtml(parts.length>1?parts.shift():`Detail ${i+1}`)}</th><td>${escapeHtml(parts.length?parts.join(":").trim():x)}</td></tr>`}).join("")}</table></article>
  <article class="panel"><h2>Warranty & Policy</h2><ul class="rich-list policy-list">${(p.policyItems||[p.policy]).map(x=>`<li>${escapeHtml(x)}</li>`).join("")}</ul>${(p.notes||[]).length?`<h2>Important Notes</h2><ul class="rich-list">${p.notes.map(x=>`<li>⚠ ${escapeHtml(x)}</li>`).join("")}</ul>`:""}</article></section>
  ${(p.videos||[]).length?`<section class="panel video-section"><h2>Product Videos</h2><p>हर video नीचे अपनी छोटी player window में सीधे play हो सकती है।</p><div class="video-grid">${p.videos.map((u,i)=>{const e=mediaEmbed(u);return e?`<div class="video-card"><iframe src="${e.src}" title="${escapeHtml(p.name)} video ${i+1}" loading="lazy" allowfullscreen></iframe><a href="${u}" target="_blank" rel="noopener">Open on ${e.label}</a></div>`:""}).join("")}</div></section>`:""}
  <section class="reviews-section panel" id="reviews"><div class="reviews-head"><div><h2>Verified Customer Reviews</h2><span id="reviewCount"></span></div><a class="feedback-button" href="feedback.html?product=${encodeURIComponent(p.id)}">Write a review</a></div><div id="reviewList"></div><p class="review-rule">Reviews are published only after order verification and approval. Demo/sample feedback is never labelled as a verified purchase.</p></section>`;
  document.querySelectorAll("[data-thumb]").forEach(b=>b.onclick=()=>{document.getElementById("mainProductImage").src=`images/${b.dataset.thumb}`;document.querySelectorAll("[data-thumb]").forEach(x=>x.classList.toggle("active",x===b))});
  document.getElementById("detailAdd").onclick=()=>addToCart(p.id);
  document.getElementById("detailBuy").onclick=()=>addToCart(p.id,true);
  document.body.insertAdjacentHTML("beforeend",`<div class="image-lightbox" id="imageLightbox" aria-hidden="true"><button type="button" id="imageClose" aria-label="Close image">×</button><img id="lightboxProductImage" alt="${escapeHtml(p.name)}"></div>`);
  document.getElementById("mainProductImage").onclick=()=>{const lb=document.getElementById("imageLightbox");document.getElementById("lightboxProductImage").src=document.getElementById("mainProductImage").src;lb.classList.add("open");lb.setAttribute("aria-hidden","false")};
  const closeLightbox=()=>{const lb=document.getElementById("imageLightbox");lb.classList.remove("open");lb.setAttribute("aria-hidden","true")};
  document.getElementById("imageClose").onclick=closeLightbox;
  document.getElementById("imageLightbox").onclick=e=>{if(e.target.id==="imageLightbox")closeLightbox()};
  renderReviews(p);
  document.getElementById("relatedGrid").innerHTML=GP_PRODUCTS.filter(x=>window.GP_PRODUCT_VISIBLE(x)&&x.id!==p.id&&x.category===p.category).slice(0,5).map(relatedCard).join("");
}
}
renderProduct();
document.getElementById("detailSearch").onsubmit=e=>{e.preventDefault();const q=document.getElementById("detailSearchInput").value.trim();location.href=`index.html?search=${encodeURIComponent(q)}`};
updateCartCount();

window.GP_APPLY_SHARED_INVENTORY=data=>{window.GP_SYNC_LEGACY_PRICES(data);renderProduct();};

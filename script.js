/* کافه‌بار — نمونهٔ فرانت‌اند.
   هشدار: داده‌ها (کاربران، سفارش‌ها) فقط در localStorage مرورگر ذخیره می‌شوند.
   این برای نمایش جریان کار است؛ برای فروشگاه واقعی، شیء `api` را با فراخوانی سرور عوض کنید.
   حساب مدیر نمونه: admin@cafebar.ir  |  گذرواژه: Admin@123 */
var P=[
{id:1,i:"images/products/ethiopia-yirgacheffe.svg",n:"اتیوپی یرگاچف",c:"beans",r:1,p:420000,m:"۲۵۰ گرم · گل و مرکبات"},
{id:2,i:"images/products/colombia-huila.svg",n:"کلمبیا هویلا",c:"beans",r:2,p:380000,m:"۲۵۰ گرم · کارامل و سیب"},
{id:3,i:"images/products/brazil-santos.svg",n:"برزیل سانتوس",c:"beans",r:3,p:340000,m:"۲۵۰ گرم · فندق و شکلات"},
{id:4,i:"images/products/italian-espresso-blend.svg",n:"بلند اسپرسو ایتالیا",c:"beans",r:4,p:360000,m:"۲۵۰ گرم · کاکائو و ادویه"},
{id:5,i:"images/products/india-robusta.svg",n:"روبوستا هند",c:"beans",r:5,p:290000,m:"۲۵۰ گرم · تلخ و پرکرما"},
{id:6,i:"images/products/v60-ceramic-dripper.svg",n:"دریپر V60 سرامیکی",c:"brew",p:650000,m:"سایز ۰۲ · سفید"},
{id:7,i:"images/products/chemex-6-cup.svg",n:"کمکس ۶ کاپ",c:"brew",p:2400000,m:"شیشه و چوب"},
{id:8,i:"images/products/aeropress.svg",n:"اروپرس",c:"brew",p:2100000,m:"همراه ۳۰۰ فیلتر"},
{id:9,i:"images/products/moka-pot-3-cup.svg",n:"موکاپات ۳ کاپ",c:"brew",p:950000,m:"آلومینیوم"},
{id:10,i:"images/products/hand-grinder.svg",n:"آسیاب دستی",c:"grind",p:2800000,m:"تیغهٔ استیل · ۴۰ تنظیم"},
{id:11,i:"images/products/flat-burr-electric-grinder.svg",n:"آسیاب برقی تیغه تخت",c:"grind",p:9500000,m:"۶۴ میلی‌متر · کم‌صدا"},
{id:12,i:"images/products/digital-scale-timer.svg",n:"ترازوی دیجیتال با تایمر",c:"acc",p:1350000,m:"دقت ۰٫۱ گرم"},
{id:13,i:"images/products/gooseneck-kettle.svg",n:"کتری گردن‌غازی",c:"acc",p:3200000,m:"۸۰۰ میلی‌لیتر · استیل"},
{id:14,i:"images/products/v60-paper-filters-100.svg",n:"فیلتر V60 (۱۰۰ عدد)",c:"acc",p:280000,m:"کاغذی سفید"}];
var CATS=[["all","همه"],["beans","دانهٔ قهوه"],["brew","دم‌آوری"],["grind","آسیاب"],["acc","لوازم جانبی"]];
var RN=[["لایت","میوه‌ای"],["مدیوم‌لایت","شیرین"],["مدیوم","متعادل"],["مدیوم‌دارک","شکلاتی"],["دارک","تلخ"]];
var RC=["#d8b46e","#b98a4a","#8a5a2b","#5a3419","#2a1810"];
var STAT={new:"جدید",sent:"ارسال شد",done:"تحویل گرفته شد"};
var FREE=3000000,SHIP=90000;
var $=function(i){return document.getElementById(i)};
var fa=function(n){return Number(n).toLocaleString("fa-IR")};
var money=function(n){return fa(n)+" تومان"};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var en=function(s){return String(s).replace(/[۰-۹]/g,function(d){return"۰۱۲۳۴۵۶۷۸۹".indexOf(d)})};

/* ---------- لایهٔ داده (نمونه: localStorage) ---------- */
var mem={};
var ls={
 get:function(k,d){try{var v=localStorage.getItem(k);if(v)return JSON.parse(v)}catch(e){}return k in mem?mem[k]:d},
 set:function(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
var api={
 users:function(){return ls.get("cafebar-users",[])},
 orders:function(){return ls.get("cafebar-orders",[])},
 saveUsers:function(u){ls.set("cafebar-users",u)},
 saveOrders:function(o){ls.set("cafebar-orders",o)}
};
function hash(pw,salt){
 var s=salt+":"+pw;
 if(window.crypto&&crypto.subtle){
  return crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)).then(function(b){
   return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,"0")}).join("")});
 }
 var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;
 return Promise.resolve("w"+h);
}
async function seedAdmin(){
 var U=api.users();
 var ad=U.filter(function(u){return u.role==="admin"})[0];
 if(ad){if(!ad.username){ad.username="admin";api.saveUsers(U)}return}
 U.push({id:"admin",name:"مدیر فروشگاه",username:"admin",email:"admin@cafebar.ir",phone:"",address:"",salt:"cb",hash:await hash("Admin@123","cb"),role:"admin",ts:Date.now()});
 api.saveUsers(U);
}

/* ---------- وضعیت ---------- */
var st={cat:"all",roast:0,sort:"def",cart:ls.get("cafebar-cart",{}),me:null,view:"shop",next:null,atab:"new"};
(function(){var id=ls.get("cafebar-session",null);st.me=api.users().filter(function(u){return u.id===id})[0]||null})();
var isAdmin=function(){return !!st.me&&st.me.role==="admin"};

/* ---------- فروشگاه ---------- */
function renderScale(){
 $("roast").hidden=st.cat!=="beans";
 $("scale").innerHTML=RN.map(function(r,i){return '<button data-r="'+(i+1)+'" aria-pressed="'+(st.roast===i+1)+'">'+r[0]+'<small>'+r[1]+'</small></button>'}).join("");
}
function renderTabs(){
 $("tabs").innerHTML=CATS.map(function(c){return '<button data-c="'+c[0]+'" aria-pressed="'+(st.cat===c[0])+'">'+c[1]+'</button>'}).join("");
}
function renderGrid(){
 var L=P.filter(function(p){return (st.cat==="all"||p.c===st.cat)&&(!st.roast||p.r===st.roast)});
 if(st.sort==="asc")L.sort(function(a,b){return a.p-b.p});
 if(st.sort==="desc")L.sort(function(a,b){return b.p-a.p});
 $("grid").innerHTML=L.length?L.map(function(p){
  return '<article class="card"><div class="pic"><img src="'+p.i+'" alt="'+p.n+'" width="400" height="300" loading="lazy"></div><div class="info"><h3>'+p.n+'</h3><div class="meta">'+p.m+'</div><div class="price">'+money(p.p)+'</div><button class="add" data-a="'+p.id+'">افزودن به سبد</button></div></article>';
 }).join(""):'<div class="empty">محصولی با این فیلتر پیدا نشد. درجهٔ رست یا دسته را تغییر دهید.</div>';
}
function cartTotals(){
 var sum=0,cnt=0,items=[];
 Object.keys(st.cart).forEach(function(id){var p=P.filter(function(x){return x.id==id})[0],q=st.cart[id];if(!p)return;sum+=p.p*q;cnt+=q;items.push({n:p.n,q:q,p:p.p})});
 var ship=sum&&sum<FREE?SHIP:0;
 return{sum:sum,cnt:cnt,items:items,ship:ship,total:sum+ship};
}
function renderCart(){
 var t=cartTotals();
 $("lines").innerHTML=t.items.length?Object.keys(st.cart).map(function(id){
  var p=P.filter(function(x){return x.id==id})[0];if(!p)return"";
  return '<div class="line"><div class="n">'+p.n+'<span>'+money(p.p)+'</span></div><div class="qty"><button data-q="'+id+'" data-d="-1" aria-label="کم کردن">−</button><b>'+fa(st.cart[id])+'</b><button data-q="'+id+'" data-d="1" aria-label="زیاد کردن">+</button></div></div>'}).join(""):'<p class="empty">سبد خرید خالی است. از فهرست محصولات یک مورد اضافه کنید.</p>';
 $("count").textContent=fa(t.cnt);$("sum").textContent=money(t.sum);
 var left=FREE-t.sum;
 $("ship").innerHTML=(t.cnt?(left>0?money(left)+' دیگر تا ارسال رایگان':'ارسال شما رایگان است.'):'ارسال برای خرید بالای '+money(FREE)+' رایگان است.')+'<div class="prog"><i style="width:'+Math.min(100,t.sum/FREE*100)+'%"></i></div>';
 ls.set("cafebar-cart",st.cart);
}
function openCart(o){$("drawer").classList.toggle("open",o);$("scrim").classList.toggle("open",o)}

/* ---------- سربرگ و نمایش‌ها ---------- */
function renderHead(){
 var h="";
 if(st.me){
  h+='<span class="hi">'+esc(st.me.name)+'</span>';
  if(isAdmin())h+='<button class="ghost" data-h="'+(st.view==="admin"?"shop":"admin")+'">'+(st.view==="admin"?"بازگشت به فروشگاه":"پنل مدیریت")+'</button>';
  h+='<button class="ghost" data-h="out">خروج</button>';
 }else h='<button class="ghost" data-h="in">ورود / ثبت‌نام</button>';
 $("who").innerHTML=h;
}
function renderView(){
 var a=st.view==="admin"&&isAdmin();
 if(!a)st.view="shop";
 $("shopView").hidden=a;$("adminView").hidden=!a;
 if(a)renderAdmin();
 renderHead();
}
function setView(v){st.view=v;renderView();window.scrollTo(0,0)}

/* ---------- پنل مدیریت ---------- */
function renderAdmin(){
 if(!isAdmin()){$("adminView").innerHTML="";return}
 var all=api.orders().slice().reverse(),U=api.users().filter(function(u){return u.role!=="admin"});
 var rev=all.reduce(function(a,o){return a+o.total},0);
 var cnt=function(k){return all.filter(function(o){return o.status===k}).length};
 var T=[["new","سفارش‌های جدید",cnt("new")],["sent","ارسال‌شده",cnt("sent")],["done","تحویل گرفته‌شده",cnt("done")],["users","کاربران",U.length]];
 var h='<h2>پنل مدیریت</h2><div class="stats"><div class="stat"><b>'+fa(all.length)+'</b>کل سفارش‌ها</div><div class="stat"><b>'+fa(U.length)+'</b>کاربر</div><div class="stat"><b>'+money(rev)+'</b>جمع فروش</div></div>';
 h+='<div class="tabs" id="atabs">'+T.map(function(t){return '<button data-t="'+t[0]+'" aria-pressed="'+(st.atab===t[0])+'">'+t[1]+' ('+fa(t[2])+')</button>'}).join("")+'</div>';
 if(st.atab!=="users"){
  var O=all.filter(function(o){return o.status===st.atab});
  h+=O.length?'<div class="tw"><table><thead><tr><th>کد</th><th>تاریخ</th><th>مشتری</th><th>تلفن</th><th>آدرس</th><th>اقلام</th><th>مبلغ</th><th>وضعیت</th></tr></thead><tbody>'+O.map(function(o){
   return '<tr><td>'+esc(o.id)+'</td><td>'+new Date(o.ts).toLocaleDateString("fa-IR")+'</td><td>'+esc(o.name)+'</td><td dir="ltr">'+esc(o.phone)+'</td><td>'+esc(o.address)+'</td><td>'+o.items.map(function(i){return esc(i.n)+' ×'+fa(i.q)}).join("، ")+'</td><td>'+money(o.total)+'</td><td><select data-st="'+esc(o.id)+'" aria-label="وضعیت سفارش">'+Object.keys(STAT).map(function(k){return '<option value="'+k+'"'+(o.status===k?' selected':'')+'>'+STAT[k]+'</option>'}).join("")+'</select></td></tr>'}).join("")+'</tbody></table></div>':'<div class="tw"><p class="empty">در این بخش سفارشی نیست.</p></div>';
 }else{
  h+=U.length?'<div class="tw"><table><thead><tr><th>نام</th><th>نام کاربری</th><th>ایمیل</th><th>تلفن</th><th>آدرس</th><th>عضویت</th></tr></thead><tbody>'+U.map(function(u){
   return '<tr><td>'+esc(u.name)+'</td><td dir="ltr">'+esc(u.username||"-")+'</td><td dir="ltr">'+esc(u.email)+'</td><td dir="ltr">'+esc(u.phone)+'</td><td>'+esc(u.address)+'</td><td>'+new Date(u.ts).toLocaleDateString("fa-IR")+'</td></tr>'}).join("")+'</tbody></table></div>':'<div class="tw"><p class="empty">هنوز کاربری ثبت‌نام نکرده است.</p></div>';
 }
 $("adminView").innerHTML=h;
}

/* ---------- ورود، ثبت‌نام، سفارش ---------- */
var close=function(){var d=$("dlg");if(d.open)d.close()};
function dlg(v,x){
 var d=$("dlg"),h='<button class="x" data-go="close" aria-label="بستن">×</button>';
 if(v==="login")h+='<h2>ورود به حساب</h2><p class="sub">'+esc(x||"با ایمیل و گذرواژهٔ خود وارد شوید.")+'</p><form data-f="login" novalidate><label for="le">ایمیل / نام کاربری</label><input id="le" name="login" dir="ltr" autocomplete="username" autocapitalize="none" spellcheck="false"><label for="lp">گذرواژه</label><input id="lp" name="password" type="password" dir="ltr" autocomplete="current-password"><p class="err" role="alert"></p><button class="pay">ورود</button></form><button class="sw" data-go="signup">حساب ندارید؟ ثبت‌نام کنید</button>';
 if(v==="signup")h+='<h2>ساخت حساب</h2><p class="sub">'+esc(x||"با یک حساب می‌توانید سفارش خود را ثبت و پیگیری کنید.")+'</p><form data-f="signup" novalidate><label for="sn">نام و نام خانوادگی</label><input id="sn" name="name" autocomplete="name"><label for="su">نام کاربری (حروف انگلیسی، عدد، _ و .)</label><input id="su" name="username" dir="ltr" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="ali_rezaei"><label for="se">ایمیل</label><input id="se" name="email" type="email" dir="ltr" autocomplete="email"><label for="sph">شمارهٔ موبایل</label><input id="sph" name="phone" type="tel" dir="ltr" autocomplete="tel" placeholder="09123456789"><label for="sa">آدرس</label><textarea id="sa" name="address" autocomplete="street-address"></textarea><label for="sp">گذرواژه (حداقل ۶ نویسه)</label><input id="sp" name="password" type="password" dir="ltr" autocomplete="new-password"><p class="err" role="alert"></p><button class="pay">ساخت حساب</button></form><button class="sw" data-go="login">قبلاً ثبت‌نام کرده‌اید؟ وارد شوید</button>';
 if(v==="checkout"){
  var t=cartTotals();
  h+='<h2>تکمیل سفارش</h2><p class="sub">آدرس ارسال را بررسی کنید.</p><div class="cs">'+t.items.map(function(i){return '<div><span>'+esc(i.n)+' ×'+fa(i.q)+'</span><span>'+money(i.p*i.q)+'</span></div>'}).join("")+'<div><span>هزینهٔ ارسال</span><span>'+(t.ship?money(t.ship):'رایگان')+'</span></div><div><b>جمع کل</b><b>'+money(t.total)+'</b></div></div><form data-f="order" novalidate><label for="op">شمارهٔ موبایل</label><input id="op" name="phone" type="tel" dir="ltr" value="'+esc(st.me.phone)+'"><label for="oa">آدرس ارسال</label><textarea id="oa" name="address">'+esc(st.me.address)+'</textarea><p class="err" role="alert"></p><button class="pay">ثبت سفارش</button></form><p class="note">پرداخت آنلاین در این نمونه وصل نیست؛ سفارش ثبت و برای مدیر نمایش داده می‌شود.</p>';
 }
 if(v==="done")h+='<h2>سفارش ثبت شد</h2><p class="sub">کد پیگیری شما:</p><div class="code" dir="ltr">'+esc(x)+'</div><button class="pay" data-go="close">بستن</button>';
 d.innerHTML=h;if(!d.open)d.showModal();
}
function afterAuth(){
 var nx=st.next;st.next=null;renderHead();
 if(isAdmin()){close();setView("admin");return}
 if(nx==="checkout"&&Object.keys(st.cart).length)dlg("checkout");else close();
}
async function signup(f){
 var name=f.elements.name.value.trim(),username=f.elements.username.value.trim().toLowerCase(),email=f.elements.email.value.trim().toLowerCase(),phone=en(f.elements.phone.value).replace(/\s|-/g,""),addr=f.elements.address.value.trim(),pw=f.elements.password.value;
 if(name.length<2)return"نام را وارد کنید.";
 if(!/^[a-z0-9_.]{3,20}$/.test(username))return"نام کاربری باید ۳ تا ۲۰ نویسه و فقط حروف انگلیسی، عدد، _ یا . باشد.";
 if(!/^\S+@\S+\.\S+$/.test(email))return"ایمیل معتبر نیست.";
 if(!/^0?9\d{9}$/.test(phone))return"شمارهٔ موبایل را مثل 09123456789 وارد کنید.";
 if(addr.length<8)return"آدرس کامل را بنویسید.";
 if(pw.length<6)return"گذرواژه باید حداقل ۶ نویسه باشد.";
 var U=api.users();
 if(U.some(function(u){return u.username===username}))return"این نام کاربری قبلاً گرفته شده است.";
 if(U.some(function(u){return u.email===email}))return"با این ایمیل قبلاً حساب ساخته شده است.";
 var salt=Math.random().toString(36).slice(2),u={id:"u"+Date.now(),name:name,username:username,email:email,phone:phone,address:addr,salt:salt,hash:await hash(pw,salt),role:"user",ts:Date.now()};
 U.push(u);api.saveUsers(U);st.me=u;ls.set("cafebar-session",u.id);afterAuth();
}
async function login(f){
 var id=f.elements.login.value.trim().toLowerCase(),pw=f.elements.password.value;
 var u=api.users().filter(function(x){return x.email===id||x.username===id})[0];
 if(!u||u.hash!==await hash(pw,u.salt))return"نام کاربری/ایمیل یا گذرواژه درست نیست.";
 st.me=u;ls.set("cafebar-session",u.id);afterAuth();
}
function order(f){
 var phone=en(f.elements.phone.value).replace(/\s|-/g,""),addr=f.elements.address.value.trim(),t=cartTotals();
 if(!t.items.length)return"سبد خرید خالی است.";
 if(!/^0?9\d{9}$/.test(phone))return"شمارهٔ موبایل را مثل 09123456789 وارد کنید.";
 if(addr.length<8)return"آدرس کامل را بنویسید.";
 var o={id:"CB-"+(10000+Math.floor(Math.random()*89999)),uid:st.me.id,name:st.me.name,phone:phone,address:addr,items:t.items,total:t.total,ts:Date.now(),status:"new"};
 var O=api.orders();O.push(o);api.saveOrders(O);
 st.cart={};renderCart();dlg("done",o.id);
}
$("dlg").addEventListener("submit",function(e){
 e.preventDefault();
 var f=e.target,k=f.dataset.f,run={signup:signup,login:login,order:order}[k];
 if(!run)return;
 Promise.resolve(run(f)).then(function(err){if(err)f.querySelector(".err").textContent=err});
});
$("dlg").addEventListener("click",function(e){
 if(e.target===this){close();return}
 var b=e.target.closest("[data-go]");if(!b)return;
 var g=b.dataset.go;g==="close"?close():dlg(g);
});

/* ---------- رویدادها ---------- */
$("scale").onclick=function(e){var b=e.target.closest("button");if(!b)return;var r=+b.dataset.r;st.roast=st.roast===r?0:r;renderScale();renderGrid()};
$("tabs").onclick=function(e){var b=e.target.closest("button");if(!b)return;st.cat=b.dataset.c;if(st.cat!=="beans")st.roast=0;renderTabs();renderScale();renderGrid()};
$("sort").onchange=function(e){st.sort=e.target.value;renderGrid()};
$("goBeans").onclick=function(){st.cat="beans";renderTabs();renderScale();renderGrid();$("tools").scrollIntoView({behavior:"smooth"})};
$("grid").onclick=function(e){var b=e.target.closest("[data-a]");if(!b)return;var id=b.dataset.a;st.cart[id]=(st.cart[id]||0)+1;renderCart();b.textContent="اضافه شد";setTimeout(function(){b.textContent="افزودن به سبد"},900)};
$("lines").onclick=function(e){var b=e.target.closest("[data-q]");if(!b)return;var id=b.dataset.q;st.cart[id]+=+b.dataset.d;if(st.cart[id]<=0)delete st.cart[id];renderCart()};
$("openCart").onclick=function(){openCart(true)};
$("closeCart").onclick=$("scrim").onclick=function(){openCart(false)};
$("pay").onclick=function(){
 if(!cartTotals().cnt){$("note").textContent="ابتدا یک محصول به سبد اضافه کنید.";return}
 $("note").textContent="";openCart(false);
 if(st.me)dlg("checkout");else{st.next="checkout";dlg("login","برای ادامهٔ خرید وارد شوید یا حساب بسازید.")}
};
$("who").onclick=function(e){
 var b=e.target.closest("[data-h]");if(!b)return;var a=b.dataset.h;
 if(a==="in")dlg("login");
 if(a==="out"){st.me=null;ls.set("cafebar-session",null);setView("shop")}
 if(a==="admin"||a==="shop")setView(a);
};
$("adminView").onclick=function(e){var b=e.target.closest("[data-t]");if(!b)return;st.atab=b.dataset.t;renderAdmin()};
$("adminView").onchange=function(e){
 var s=e.target.closest("[data-st]");if(!s||!isAdmin())return;
 var O=api.orders();O.forEach(function(o){if(o.id===s.dataset.st)o.status=s.value});api.saveOrders(O);renderAdmin();
};
document.addEventListener("keydown",function(e){if(e.key==="Escape")openCart(false)});

/* ---------- انیمیشن ورودی: پر شدن فنجان ---------- */
(function(){
 var i=$("intro"),seen=false,done=false,DUR=2600;
 try{seen=sessionStorage.getItem("cb-intro")}catch(e){}
 if(seen){i.remove();return}
 var t0=Date.now(),timer=setInterval(function(){
  var p=Math.min(100,Math.round((Date.now()-t0)/DUR*100));
  $("introPct").textContent=fa(p)+"٪";
  if(p>=100){clearInterval(timer);$("introMsg").textContent="قهوه‌ات آماده است";$("introPct").textContent="";i.classList.add("ready");setTimeout(out,1500)}
 },40);
 function out(){if(done)return;done=true;clearInterval(timer);try{sessionStorage.setItem("cb-intro","1")}catch(e){}i.classList.add("out");setTimeout(function(){i.remove()},1000)}
 i.addEventListener("click",out);
})();

renderTabs();renderScale();renderGrid();renderCart();renderView();
seedAdmin();

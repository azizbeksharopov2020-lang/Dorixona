'use strict';
const MEDICINES_KEY='dorixona_medicines_v1';
const SALES_KEY='dorixona_sales_v1';
const $=id=>document.getElementById(id);
const money=value=>Number(value).toLocaleString('uz-UZ')+' so‘m';
const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
let medicines=load(MEDICINES_KEY,[{id:1,name:'Paratsetamol',category:'Og‘riq qoldiruvchi',quantity:120,price:5000,expiry:'2027-08-30'},{id:2,name:'Vitamin C',category:'Vitamin',quantity:8,price:12000,expiry:'2027-02-10'},{id:3,name:'Ibuprofen',category:'Yallig‘lanishga qarshi',quantity:35,price:9000,expiry:'2028-01-15'}]);
let sales=load(SALES_KEY,[]);
let editingId=null;
function load(key,fallback){try{const value=JSON.parse(localStorage.getItem(key));return Array.isArray(value)?value:fallback}catch{return fallback}}
function persist(){localStorage.setItem(MEDICINES_KEY,JSON.stringify(medicines));localStorage.setItem(SALES_KEY,JSON.stringify(sales));render()}
function soonDate(){const date=new Date();date.setDate(date.getDate()+90);return date.toISOString().slice(0,10)}
function getStatus(medicine){if(medicine.quantity<10)return '<span class="status low">Kam qolgan</span>';if(medicine.expiry<=soonDate())return '<span class="status expiry">Muddati yaqin</span>';return '<span class="status">Mavjud</span>'}
function render(){
 const low=medicines.filter(m=>m.quantity<10).length;
 const expiry=medicines.filter(m=>m.expiry<=soonDate()).length;
 $('statTypes').textContent=medicines.length;
 $('statQuantity').textContent=medicines.reduce((sum,m)=>sum+Number(m.quantity),0);
 $('statLow').textContent=low;$('statExpiry').textContent=expiry;
 const dashboardRows=medicines.map(m=>'<tr><td><img class="medicine-thumb" src="assets/medicine-product.svg" alt=""> <b>'+escapeHtml(m.name)+'</b></td><td>'+escapeHtml(m.category)+'</td><td>'+m.quantity+'</td><td>'+money(m.price)+'</td><td>'+m.expiry+'</td><td>'+getStatus(m)+'</td></tr>').join('');
 $('dashboardRows').innerHTML=dashboardRows||'<tr><td colspan="6" class="empty">Hozircha dori mavjud emas</td></tr>';
 renderMedicineTable();renderSelects();renderSales();
 $('reportCount').textContent=sales.length;
 $('reportTotal').textContent=money(sales.reduce((sum,sale)=>sum+sale.total,0));
}
function renderMedicineTable(){
 const query=$('medicineSearch').value.trim().toLocaleLowerCase('uz');
 const filter=$('medicineFilter').value;
 const filtered=medicines.filter(m=>(m.name+' '+m.category).toLocaleLowerCase('uz').includes(query)).filter(m=>filter==='low'?m.quantity<10:filter==='expiry'?m.expiry<=soonDate():true);
 $('medicineRows').innerHTML=filtered.map(m=>'<tr><td><img class="medicine-thumb" src="assets/medicine-product.svg" alt=""> <b>'+escapeHtml(m.name)+'</b></td><td>'+escapeHtml(m.category)+'</td><td>'+m.quantity+'</td><td>'+money(m.price)+'</td><td>'+m.expiry+'</td><td class="action-cell"><button class="light-btn edit-btn" data-edit="'+m.id+'">Tahrirlash</button> <button class="danger-btn" data-delete="'+m.id+'">O‘chirish</button></td></tr>').join('')||'<tr><td colspan="6" class="empty">Dori topilmadi</td></tr>';
}
function renderSelects(){
 const options=medicines.map(m=>'<option value="'+m.id+'">'+escapeHtml(m.name)+' — '+m.quantity+' dona</option>').join('');
 $('saleMedicine').innerHTML=options;$('stockMedicine').innerHTML=options;
}
function renderSales(){
 $('salesRows').innerHTML=sales.slice().reverse().map(s=>'<tr><td>'+escapeHtml(s.date)+'</td><td>'+escapeHtml(s.name)+'</td><td>'+s.quantity+'</td><td>'+money(s.total)+'</td><td>'+escapeHtml(s.payment)+'</td></tr>').join('')||'<tr><td colspan="5" class="empty">Sotuvlar hali mavjud emas</td></tr>';
}
function go(viewId){
 document.querySelectorAll('.view').forEach(view=>view.classList.toggle('active',view.id===viewId));
 document.querySelectorAll('.nav-link').forEach(button=>button.classList.toggle('active',button.dataset.view===viewId));
 $('pageTitle').textContent=({dashboard:'Bosh sahifa',medicines:'Dorilar katalogi',sales:'Savdo',stock:'Kirim / Ombor',reports:'Hisobotlar'})[viewId]||'Dorixona';
 window.scrollTo({top:0,behavior:'smooth'});
}
function openModal(medicine=null){
 editingId=medicine?medicine.id:null;
 $('modalTitle').textContent=medicine?'Dorini tahrirlash':'Yangi dori qo‘shish';
 $('formName').value=medicine?.name||'';
 $('formCategory').value=medicine?.category||'';
 $('formQuantity').value=medicine?.quantity??1;
 $('formPrice').value=medicine?.price??0;
 $('formExpiry').value=medicine?.expiry||'2027-12-31';
 $('medicineModal').classList.add('show');$('medicineModal').setAttribute('aria-hidden','false');
}
function closeModal(){$('medicineModal').classList.remove('show');$('medicineModal').setAttribute('aria-hidden','true');editingId=null}
function saveMedicine(event){
 event.preventDefault();
 const name=$('formName').value.trim(),category=$('formCategory').value.trim()||'Boshqa';
 const quantity=Number($('formQuantity').value),price=Number($('formPrice').value),expiry=$('formExpiry').value;
 if(!name||!expiry||!Number.isInteger(quantity)||quantity<0||!Number.isFinite(price)||price<0){alert('Maydonlarni to‘g‘ri to‘ldiring.');return}
 const data={name,category,quantity,price,expiry};
 if(editingId!==null){Object.assign(medicines.find(m=>m.id===editingId),data)}else{medicines.push({id:Date.now(),...data})}
 closeModal();persist();
}
function deleteMedicine(id){if(!confirm('Ushbu dorini o‘chirmoqchimisiz?'))return;medicines=medicines.filter(m=>m.id!==id);persist()}
function completeSale(){
 const medicine=medicines.find(m=>m.id===Number($('saleMedicine').value));
 const quantity=Number($('saleQuantity').value);
 if(!medicine||!Number.isInteger(quantity)||quantity<1){alert('Sotuv miqdorini to‘g‘ri kiriting.');return}
 if(quantity>medicine.quantity){alert('Omborda yetarli dori yo‘q.');return}
 medicine.quantity-=quantity;
 sales.push({date:new Date().toLocaleString('uz-UZ'),name:medicine.name,quantity,total:quantity*medicine.price,payment:$('salePayment').value});
 $('saleQuantity').value=1;persist();alert('Sotuv demo rejimida saqlandi.');
}
function addStock(){
 const medicine=medicines.find(m=>m.id===Number($('stockMedicine').value));
 const quantity=Number($('stockQuantity').value);
 if(!medicine||!Number.isInteger(quantity)||quantity<1){alert('Kirim miqdorini to‘g‘ri kiriting.');return}
 medicine.quantity+=quantity;$('stockQuantity').value=1;persist();alert('Ombor kirimi saqlandi.');
}
function exportCsv(){
 const rows=[['Dori','Kategoriya','Miqdor','Narx','Yaroqlilik'],...medicines.map(m=>[m.name,m.category,m.quantity,m.price,m.expiry])];
 const csv='\uFEFF'+rows.map(row=>row.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(';')).join('\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
 const link=document.createElement('a');link.href=url;link.download='dorixona-hisobot.csv';link.click();URL.revokeObjectURL(url);
}
document.querySelectorAll('.nav-link').forEach(button=>button.addEventListener('click',()=>go(button.dataset.view)));
document.querySelectorAll('[data-go]').forEach(button=>button.addEventListener('click',()=>go(button.dataset.go)));
$('addMedicineTop').addEventListener('click',()=>openModal());
$('bannerAddMedicine').addEventListener('click',()=>openModal());
$('addMedicine').addEventListener('click',()=>openModal());
$('cancelModal').addEventListener('click',closeModal);
$('medicineForm').addEventListener('submit',saveMedicine);
$('medicineModal').addEventListener('click',event=>{if(event.target===$('medicineModal'))closeModal()});
$('medicineSearch').addEventListener('input',renderMedicineTable);
$('medicineFilter').addEventListener('change',renderMedicineTable);
$('medicineRows').addEventListener('click',event=>{
 const edit=event.target.closest('[data-edit]'),remove=event.target.closest('[data-delete]');
 if(edit){const medicine=medicines.find(m=>m.id===Number(edit.dataset.edit));if(medicine)openModal(medicine)}
 if(remove)deleteMedicine(Number(remove.dataset.delete));
});
$('completeSale').addEventListener('click',completeSale);
$('addStock').addEventListener('click',addStock);
$('exportCsv').addEventListener('click',exportCsv);
render();
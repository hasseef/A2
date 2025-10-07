
(function(w){
  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const L=(k,v)=>v===undefined?JSON.parse(localStorage.getItem(k)||"null"):localStorage.setItem(k,JSON.stringify(v));
  async function loadJSON(p){try{const r=await fetch(p+'?v=2580');return await r.json()}catch(e){return {} }}
  function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
  function loadCSS(href){const l=document.createElement('link');l.rel='stylesheet';l.href=href;document.head.appendChild(l);}
  const LABELS={individual:'الأفراد',university:'الجامعات',private:'القطاع الخاص',nonprofit:'القطاع غير الربحي',gov:'الجهات الحكومية',donor:'الجهات المانحة',emirate:'الإمارة'};

  function header(){
    return `<header class="header"><div class="container wrap">
      <div class="brand"><img src="./assets/hasseef.png" style="width:70px;height:70px"><div><div style="font-weight:800">منصة حصيف</div><div class="text-sm" style="color:#64748b">البوابة الوطنية للتكامل التنموي</div></div></div>
      <div class="meta-logos"><img src="./assets/talbiya_initiative.png" title="مبادرة تلبية"><img src="./assets/vision.png" title="رؤية 2030"></div>
    </div><div class="container" style="padding-bottom:10px"><nav class="nav">
      <a class="btn" href="./index.html">الرئيسية</a>
      <a class="btn" href="./subscription.html">الاشتراكات</a>
      <a class="btn" href="./account.html">الحسابات</a>
      <a class="btn" href="./experts.html">الاستشارات</a>
      <a class="btn" href="./facilities.html">المرافق (إدارة)</a>
      <a class="btn" href="./facility-market.html">سوق المرافق</a>
      <a class="btn" href="./reports.html">التقارير</a>
      <a class="btn" href="./csr.html">CSR</a>
      <a class="btn" href="./tickets.html">الدعم الفني</a>
    </nav></div></header>`;
  }
  function footer(){return `<footer class="footer">© Hasseef — جميع الحقوق محفوظة</footer>`}

  // CSV Exporter
  function exportCSV(filename, rows){
    const process = v=>(''+v).replace(/"/g,'""');
    const csv = rows.map(r => r.map(process).map(x=>`"${x}"`).join(',')).join('\n');
    const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  }
  function tableToolsCSV(onCSV){return `<div class="table-tools">
    <input type="search" id="tblSearch" placeholder="بحث...">
    <button class="btn" id="sortBtn">فرز</button>
    <button class="btn" id="csvBtn">تصدير CSV</button>
  </div>`}
  function bindSearchSortCSV(getRows){
    const q=$('#tblSearch'); const t=$('tbody'); const btn=$('#sortBtn'); const csv=$('#csvBtn');
    if(!q||!t) return;
    q.oninput=()=>{$$('tr',t).forEach(tr=>{tr.style.display= tr.textContent.includes(q.value)?'':'none'});};
    btn.onclick=()=>{const trs=$$('tr',t); trs.sort((a,b)=>b.textContent.localeCompare(a.textContent)); t.innerHTML=''; trs.forEach(x=>t.appendChild(x));};
    if(csv && getRows){ csv.onclick=()=>exportCSV('table.csv', getRows()); }
  }

  // Pages (only those changed for v25.8)
  async function account(){
    const d = await loadJSON('./assets/demo.json');
    const type=(new URLSearchParams(location.search)).get('type')||'gov';
    const m=$('main'); m.innerHTML='';
    m.insertAdjacentHTML('beforeend', `<section class="card"><div class="section-title">${LABELS[type]}</div>
      <div id="accContent"></div></section>`);
    m.insertAdjacentHTML('beforeend', footer());

    // Gov alignment tab with real 27/96 datasets + map
    if(type==='gov'){
      const subs = await loadJSON('./assets/data/vision_sub.json');
      const details = await loadJSON('./assets/data/vision_detail.json');
      $('#accContent').innerHTML = `<form id="alForm" class="card">
        <div class="form-grid">
          <div><label>اسم المشروع/المبادرة</label><input name="اسم" type="text"></div>
          <div><label>الهدف الاستراتيجي (6)</label>
            <select name="استراتيجي">
              <option>تعزيز قيم العيش والعمل وتحسين جودة الحياة</option>
              <option>تمكين القدرات البشرية</option>
              <option>تنويع الاقتصاد وتعظيم الأثر</option>
              <option>تعزيز الاستدامة</option>
              <option>تمكين القطاع غير الربحي</option>
              <option>حوكمة فعّالة وشفافة</option>
            </select>
          </div>
          <div><label>الهدف الفرعي (27)</label>
            <select name="فرعية">${subs.map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}</select>
          </div>
          <div><label>الهدف التفصيلي (96)</label>
            <select name="تفصيلية">${details.map(d=>`<option value="${d.id}">${d.name}</option>`).join('')}</select>
          </div>
          <div><label>المؤشر</label><input name="المؤشر" type="text"></div>
          <div><label>الأساس</label><input name="الأساس" type="number"></div>
          <div><label>المستهدف</label><input name="المستهدف" type="number"></div>
          <div><label>الأفق الزمني</label><input name="الأفق" type="text" placeholder="ربع/سنة"></div>
          <div style="grid-column:1/-1"><label>الموقع على الخريطة</label><div id="map" style="height:320px;border:1px solid var(--line);border-radius:12px"></div></div>
        </div>
        <div class="form-actions"><button class="btn btn-primary" type="submit">حفظ</button></div>
      </form>
      <section class="card" style="margin-top:10px"><div class="section-title">سجل المواءمة</div><div id="alList"></div></section>`;

      // Leaflet
      loadCSS('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css');
      await loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js');
      const map = L.map('map',{center:[24.7136,46.6753],zoom:6}); // الرياض
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OSM'}).addTo(map);
      let marker=null;
      map.on('click', (e)=>{
        if(marker) marker.remove();
        marker=L.marker(e.latlng).addTo(map);
        L('hs_last_coords',{lat:e.latlng.lat, lng:e.latlng.lng});
      });

      const key='hs_gov_alignment_v258';
      $('#alForm').addEventListener('submit',e=>{
        e.preventDefault();
        const d={id:Date.now()}; new FormData(e.target).forEach((v,k)=>d[k]=v);
        const c=L('hs_last_coords')||{}; d['lat']=c.lat; d['lng']=c.lng;
        const all=L(key)||[]; all.push(d); L(key,all); alert('تم الحفظ'); render();
      });

      function render(){
        const rows=(L(key)||[]).reverse();
        const htmlRows = rows.map(x=>`<tr><td>${x['اسم']||'-'}</td><td>${x['استراتيجي']||'-'}</td><td>${x['فرعية']} → ${x['تفصيلية']}</td><td>${x['المؤشر']||'-'}</td><td>${x.lat?x.lat.toFixed(3):'-'}, ${x.lng?x.lng.toFixed(3):'-'}</td></tr>`).join('');
        const getRows = ()=> rows.map(x=>[x['اسم']||'', x['استراتيجي']||'', x['فرعية']||'', x['تفصيلية']||'', x['المؤشر']||'', x.lat||'', x.lng||'']);
        $('#alList').innerHTML = `<div class="table-tools"><input type="search" id="tblSearch" placeholder="بحث..."><button class="btn" id="sortBtn">فرز</button><button class="btn" id="csvBtn">تصدير CSV</button></div>
          <table class="table"><thead><tr><th>الاسم</th><th>استراتيجي</th><th>فرعي/تفصيلي</th><th>المؤشر</th><th>الإحداثيات</th></tr></thead><tbody>${htmlRows}</tbody></table>`;
        // bind search/sort/csv
        const q=$('#tblSearch'); const t=$('tbody'); const btn=$('#sortBtn'); const csv=$('#csvBtn');
        q.oninput=()=>{$$('tr',t).forEach(tr=>{tr.style.display= tr.textContent.includes(q.value)?'':'none'});};
        btn.onclick=()=>{const trs=$$('tr',t); trs.sort((a,b)=>b.textContent.localeCompare(a.textContent)); t.innerHTML=''; trs.forEach(x=>t.appendChild(x));};
        csv.onclick=()=>{
          const rowsCSV = getRows();
          const process = v=>(''+v).replace(/"/g,'""');
          const csvText = rowsCSV.map(r => r.map(process).map(x=>`"${x}"`).join(',')).join('\\n');
          const blob = new Blob([csvText], {type:'text/csv;charset=utf-8;'});
          const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'alignment.csv'; a.click();
        };
      }
      render();
    } else {
      $('#accContent').innerHTML = `<div class="card">اختر نوع الحساب "الحكومي" لعرض المواءمة المتقدمة.</div>`;
    }
  }

  // Facilities management (unchanged minimal) + Public Marketplace
  function facilities(){
    const m=$('main'); m.innerHTML='';
    m.insertAdjacentHTML('beforeend', `<section class="card">
      <div class="section-title">إدارة المرافق (نشر)</div>
      <form id="facForm" class="card">
        <div class="form-grid">
          <div><label>اسم المرفق</label><input name="الاسم" type="text"></div>
          <div><label>المنطقة</label><input name="المنطقة" type="text"></div>
          <div><label>السعة</label><input name="السعة" type="number"></div>
          <div><label>السعر (اختياري)</label><input name="السعر" type="number"></div>
          <div><label>صور (روابط)</label><input name="صور" type="text" placeholder="ضع روابط صور مفصولة بفواصل أو اتركه فارغًا"></div>
          <div style="grid-column:1/-1"><label>وصف</label><textarea name="الوصف" rows="3"></textarea></div>
        </div>
        <div class="form-actions"><button class="btn btn-primary" type="submit">نشر</button></div>
      </form>
      <section class="card" style="margin-top:10px"><div class="section-title">سجل المرافق</div><div id="facList"></div></section>
    </section>`);
    m.insertAdjacentHTML('beforeend', footer());
    const key='hs_facilities_pub';
    $('#facForm').addEventListener('submit',e=>{
      e.preventDefault();
      const d={id:Date.now()}; new FormData(e.target).forEach((v,k)=>d[k]=v);
      const imgs=(d['صور']||'').split(',').map(s=>s.trim()).filter(Boolean);
      if(imgs.length===0){imgs.push('./assets/img/facility_1.svg')}
      d['صور']=imgs;
      const all=L(key)||[]; all.push(d); L(key,all); alert('تم النشر للسوق'); render();
    });
    function render(){
      const rows=(L(key)||[]).reverse().map(x=>`<tr><td>${x['الاسم']}</td><td>${x['المنطقة']}</td><td>${x['السعة']}</td><td>${x['السعر']||'-'}</td></tr>`).join('');
      const getRows=()=> (L(key)||[]).map(x=>[x['الاسم'],x['المنطقة'],x['السعة'],x['السعر']||'']);
      $('#facList').innerHTML = `<div class="table-tools"><input type="search" id="tblSearch" placeholder="بحث..."><button class="btn" id="sortBtn">فرز</button><button class="btn" id="csvBtn">تصدير CSV</button></div>
      <table class="table"><thead><tr><th>الاسم</th><th>المنطقة</th><th>السعة</th><th>السعر</th></tr></thead><tbody>${rows}</tbody></table>`;
      // bind
      const q=$('#tblSearch'); const t=$('tbody'); const btn=$('#sortBtn'); const csv=$('#csvBtn');
      q.oninput=()=>{$$('tr',t).forEach(tr=>{tr.style.display= tr.textContent.includes(q.value)?'':'none'});};
      btn.onclick=()=>{const trs=$$('tr',t); trs.sort((a,b)=>b.textContent.localeCompare(a.textContent)); t.innerHTML=''; trs.forEach(x=>t.appendChild(x));};
      csv.onclick=()=>{
        const rowsCSV = getRows();
        const process = v=>(''+v).replace(/"/g,'""');
        const csvText = rowsCSV.map(r => r.map(process).map(x=>`"${x}"`).join(',')).join('\\n');
        const blob = new Blob([csvText], {type:'text/csv;charset=utf-8;'});
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'facilities.csv'; a.click();
      };
    }
    render();
  }

  function facilityMarket(){
    const m=$('main'); m.innerHTML='';
    const all=L('hs_facilities_pub')||[];
    m.insertAdjacentHTML('beforeend', `<section class="card">
      <div class="section-title">سوق المرافق (عام)</div>
      <div class="table-tools"><input type="search" id="q" placeholder="ابحث باسم/منطقة/سعة"><button class="btn" id="csvBtn">تصدير CSV</button></div>
      <div id="grid" class="market"></div>
    </section>`);
    m.insertAdjacentHTML('beforeend', footer());
    function card(x, idx){
      const pic = (x['صور'] && x['صور'][0]) || './assets/img/facility_1.svg';
      return `<div class="card"><img src="${pic}"><div class="text-lg" style="font-weight:800">${x['الاسم']}</div>
        <div class="text-sm" style="color:#64748b">${x['المنطقة']} — سعة ${x['السعة']}${x['السعر']? ' — '+x['السعر']+' ر.س':''}</div>
        <div class="form-actions"><button class="btn btn-primary" onclick="location.href='./facility.html?id=${idx}'">تفاصيل / طلب حجز</button></div>
      </div>`;
    }
    function render(){
      const q=$('#q').value||'';
      const items = all.filter(x => JSON.stringify(x).includes(q));
      $('#grid').innerHTML = items.map((x,i)=>card(x,i)).join('') || '<div class="card">لا توجد مرافق منشورة بعد.</div>';
    }
    $('#q').oninput=render;
    $('#csvBtn').onclick=()=>{
      const rowsCSV = all.map(x=>[x['الاسم'],x['المنطقة'],x['السعة'],x['السعر']||'']);
      const process = v=>(''+v).replace(/"/g,'""');
      const csvText = rowsCSV.map(r => r.map(process).map(x=>`"${x}"`).join(',')).join('\\n');
      const blob = new Blob([csvText], {type:'text/csv;charset=utf-8;'});
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'market.csv'; a.click();
    };
    render();
  }

  function facilityDetails(){
    const m=$('main'); m.innerHTML='';
    const all=L('hs_facilities_pub')||[];
    const id = parseInt((new URLSearchParams(location.search)).get('id')||'-1');
    const x = all[id];
    if(!x){ m.innerHTML='<section class="card">المرفق غير موجود.</section>'; m.insertAdjacentHTML('beforeend', footer()); return;}
    m.insertAdjacentHTML('beforeend', `<section class="card">
      <div class="section-title">${x['الاسم']}</div>
      <div class="grid2">
        <div><img src="${(x['صور']&&x['صور'][0])||'./assets/img/facility_1.svg'}" style="width:100%;border-radius:12px;border:1px solid var(--line)"><p style="color:#64748b">المنطقة: ${x['المنطقة']} — السعة: ${x['السعة']} — السعر: ${x['السعر']||'—'}</p></div>
        <form id="req" class="card">
          <div class="form-grid">
            <div><label>الجهة الطالبة</label><input name="الجهة" type="text"></div>
            <div><label>التاريخ</label><input name="التاريخ" type="date"></div>
            <div><label>عدد الحضور</label><input name="الحضور" type="number"></div>
            <div style="grid-column:1/-1"><label>وصف الفعالية</label><textarea name="الوصف" rows="3"></textarea></div>
          </div>
          <div class="form-actions"><button class="btn btn-primary" type="submit">إرسال طلب</button></div>
        </form>
      </div>
    </section>`);
    m.insertAdjacentHTML('beforeend', footer());
    $('#req').addEventListener('submit', e=>{
      e.preventDefault();
      const d={id:Date.now(), facility:id}; new FormData(e.target).forEach((v,k)=>d[k]=v);
      const key='hs_facility_requests'; const allReq=L(key)||[]; allReq.push(d); L(key,allReq);
      alert('تم إرسال الطلب. سيصل لصاحب المرفق داخل لوحة الإدارة.');
      location.href='./facility-market.html';
    });
  }

  function simpleHome(){
    const m=$('main'); m.innerHTML = `<section class="card"><div class="section-title">مرحبًا بك</div><p>اختر من الشريط العلوي.</p></section>`; m.insertAdjacentHTML('beforeend', footer());
  }

  async function router(){
    document.body.innerHTML = header() + '<main class="container" style="padding:16px 0"></main>';
    const p = location.pathname.toLowerCase();
    if (p.endsWith('/index.html') || p.endsWith('/')) return simpleHome();
    if (p.endsWith('/account.html')) return account();
    if (p.endsWith('/facilities.html')) return facilities();
    if (p.endsWith('/facility-market.html')) return facilityMarket();
    if (p.endsWith('/facility.html')) return facilityDetails();
    // other pages left minimal; can be added similarly
    return simpleHome();
  }
  document.addEventListener('DOMContentLoaded', router);
})(window);

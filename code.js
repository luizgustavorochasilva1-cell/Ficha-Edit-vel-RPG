(function(){
  const ATTRS = [
    ['forca','Força'], ['inteligencia','Inteligência'], ['intuicao','Intuição'],
    ['velocidade','Velocidade'], ['reflexo','Reflexo'], ['inspiracao','Inspiração'],
    ['constituicao','Constituição']
  ];
  const PERICIAS_PADRAO = [
    'Agilidade','Armas de fogo','Argúcia','Atualidade','Ciência','Equilíbrio',
    'Escutar','Furto','Furtividade','História','Investigação','Intimidação',
    'Lábia','Luta','Medicina','Percepção','Pilotagem','Pontaria',
    'Sexto sentido','Tecnologia'
  ];

  let index = [];      // [{id, nome}]
  let currentId = null;
  let current = null;  // full char object
  let saveTimer = null;

  const $ = id => document.getElementById(id);
  const statusBar = $('statusBar');

  function blankChar(nome){
    const o = { id: 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2,7),
      nome: nome || 'Novo investigador', classe:'', subclasse:'', profissao:'', foto:'',
      vida:'', sanidade:'', pm:'', armadura:'', elo:'',
      atributos:{}, pericias:[],
      descricao:'', historia:'', habilidades:'', maldicoes:'', ataques:'',
      inventario:[]
    };
    ATTRS.forEach(([k]) => o.atributos[k] = '');
    PERICIAS_PADRAO.forEach(nome2 => o.pericias.push({nome: nome2, valor: ''}));
    return o;
  }

  async function loadIndex(){
    try{
      const v = localStorage.getItem('chars-index');
      index = v ? JSON.parse(v) : [];
    }catch(e){ index = []; }
  }
  async function saveIndex(){
    try{ localStorage.setItem('chars-index', JSON.stringify(index)); }
    catch(e){ console.error('index save failed', e); }
  }
  async function loadChar(id){
    try{
      const v = localStorage.getItem('char:' + id);
      return v ? JSON.parse(v) : null;
    }catch(e){ return null; }
  }
  async function saveChar(){
    if(!current) return;
    statusBar.textContent = 'salvando…';
    statusBar.classList.remove('saved');
    try{
      localStorage.setItem('char:' + current.id, JSON.stringify(current));
      const idxEntry = index.find(c => c.id === current.id);
      if(idxEntry) idxEntry.nome = current.nome || 'Sem nome';
      await saveIndex();
      statusBar.textContent = 'salvo ✓';
      statusBar.classList.add('saved');
      renderTabs();
    }catch(e){
      statusBar.textContent = 'erro ao salvar (armazenamento cheio?)';
      console.error(e);
    }
  }
  function queueSave(){
    statusBar.textContent = 'editando…';
    statusBar.classList.remove('saved');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveChar, 550);
  }

  function buildAttrGrid(){
    const grid = $('attrGrid');
    grid.innerHTML = '';
    ATTRS.forEach(([key,label]) => {
      const name = document.createElement('div');
      name.className = 'aname';
      name.textContent = label;
      const input = document.createElement('input');
      input.type = 'text'; input.inputMode = 'numeric';
      input.id = 'attr_' + key;
      input.addEventListener('input', () => { current.atributos[key] = input.value; queueSave(); });
      grid.appendChild(name);
      grid.appendChild(input);
    });
  }
  

  function renderPericias(){
    const list = $('periciasList');
    list.innerHTML = '';
    current.pericias.forEach((p, i) => {
      const row = document.createElement('div');
      row.className = 'inv-row';
      const nameInp = document.createElement('input');
      nameInp.type = 'text'; nameInp.placeholder = 'perícia'; nameInp.value = p.nome || '';
      nameInp.addEventListener('input', () => { current.pericias[i].nome = nameInp.value; queueSave(); });
      const valInp = document.createElement('input');
      valInp.type = 'text'; valInp.inputMode = 'numeric'; valInp.placeholder = '0'; valInp.value = p.valor || '';
      valInp.style.textAlign = 'center';
      valInp.addEventListener('input', () => { current.pericias[i].valor = valInp.value; queueSave(); });
      const rem = document.createElement('button');
      rem.className = 'inv-remove'; rem.textContent = '✕';
      rem.addEventListener('click', () => { current.pericias.splice(i,1); renderPericias(); queueSave(); });
      row.appendChild(nameInp); row.appendChild(valInp); row.appendChild(rem);
      list.appendChild(row);
    });
  }

  function renderInventory(){
    const list = $('invList');
    list.innerHTML = '';
    current.inventario.forEach((item, i) => {
      const row = document.createElement('div');
      row.className = 'inv-row';
      const nameInp = document.createElement('input');
      nameInp.type = 'text'; nameInp.placeholder = 'item'; nameInp.value = item.nome || '';
      nameInp.addEventListener('input', () => { current.inventario[i].nome = nameInp.value; queueSave(); });
      const pesoInp = document.createElement('input');
      pesoInp.type = 'text'; pesoInp.placeholder = 'peso'; pesoInp.value = item.peso || '';
      pesoInp.addEventListener('input', () => { current.inventario[i].peso = pesoInp.value; queueSave(); });
      const rem = document.createElement('button');
      rem.className = 'inv-remove'; rem.textContent = '✕';
      rem.addEventListener('click', () => { current.inventario.splice(i,1); renderInventory(); queueSave(); });
      row.appendChild(nameInp); row.appendChild(pesoInp); row.appendChild(rem);
      list.appendChild(row);
    });
  }

  function fillForm(){
    $('f_nome').value = current.nome || '';
    $('f_classe').value = current.classe || '';
    $('f_subclasse').value = current.subclasse || '';
    $('f_profissao').value = current.profissao || '';
    $('f_vida').value = current.vida || '';
    $('f_sanidade').value = current.sanidade || '';
    $('f_pm').value = current.pm || '';
    $('f_armadura').value = current.armadura || '';
    $('f_elo').value = current.elo || '';
    $('f_descricao').value = current.descricao || '';
    $('f_historia').value = current.historia || '';
    $('f_habilidades').value = current.habilidades || '';
    $('f_maldicoes').value = current.maldicoes || '';
    $('f_ataques').value = current.ataques || '';
    ATTRS.forEach(([k]) => { $('attr_' + k).value = current.atributos[k] || ''; });
    renderPericias();
    const photoBox = $('photoBox');
    if(current.foto){
      photoBox.innerHTML = '<img src="' + current.foto + '">';
    } else {
      photoBox.innerHTML = '<div class="pin"></div><div class="hint">toque para<br>adicionar foto</div>';
    }
    renderInventory();
  }

  function bindSimpleFields(){
    const map = {
      f_nome:'nome', f_classe:'classe', f_subclasse:'subclasse', f_profissao:'profissao',
      f_vida:'vida', f_sanidade:'sanidade', f_pm:'pm', f_armadura:'armadura', f_elo:'elo',
      f_descricao:'descricao', f_historia:'historia', f_habilidades:'habilidades',
      f_maldicoes:'maldicoes', f_ataques:'ataques'
    };
    Object.entries(map).forEach(([elId, key]) => {
      $(elId).addEventListener('input', () => { current[key] = $(elId).value; queueSave(); });
    });
  }

  $('addItemBtn').addEventListener('click', () => {
    current.inventario.push({nome:'', peso:''});
    renderInventory();
    queueSave();
  });

  $('addPericiaBtn').addEventListener('click', () => {
    current.pericias.push({nome:'', valor:''});
    renderPericias();
    queueSave();
  });

  $('saveNowBtn').addEventListener('click', async () => {
    clearTimeout(saveTimer);
    await saveChar();
    const btn = $('saveNowBtn');
    btn.classList.add('flash');
    btn.textContent = '✓ Salvo';
    setTimeout(() => { btn.classList.remove('flash'); btn.textContent = '💾 Salvar'; }, 1200);
  });

  $('photoBox').addEventListener('click', () => $('photoInput').click());
  $('photoInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 360;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        current.foto = canvas.toDataURL('image/jpeg', 0.82);
        fillForm();
        queueSave();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  $('deleteCharBtn').addEventListener('click', async () => {
    if(index.length <= 1){
      alert('Você precisa manter ao menos um dossiê.');
      return;
    }
    if(!confirm('Excluir "' + (current.nome || 'este dossiê') + '" permanentemente?')) return;
    try{ localStorage.removeItem('char:' + current.id); }catch(e){}
    index = index.filter(c => c.id !== current.id);
    await saveIndex();
    await openChar(index[0].id);
    renderTabs();
  });

  function renderTabs(){
    const bar = $('tabbar');
    bar.innerHTML = '';
    index.forEach(c => {
      const tab = document.createElement('div');
      tab.className = 'tab' + (c.id === currentId ? ' active' : '');
      tab.innerHTML = (c.nome || 'Sem nome');
      tab.addEventListener('click', () => openChar(c.id));
      bar.appendChild(tab);
    });
    const addTab = document.createElement('div');
    addTab.className = 'tab add';
    addTab.textContent = '+';
    addTab.title = 'novo dossiê';
    addTab.addEventListener('click', createChar);
    bar.appendChild(addTab);
  }

  async function openChar(id){
    currentId = id;
    let c = await loadChar(id);
    if(!c) c = blankChar('Personagem ' + (index.findIndex(x=>x.id===id)+1));
    current = c;
    fillForm();
    renderTabs();
    statusBar.textContent = 'aberto';
    statusBar.classList.remove('saved');
  }

  async function createChar(){
    const n = index.length + 1;
    const c = blankChar('Personagem ' + n);
    index.push({id: c.id, nome: c.nome});
    current = c;
    currentId = c.id;
    await saveIndex();
    await saveChar();
    fillForm();
    renderTabs();
  }

  async function init(){
    buildAttrGrid();
    bindSimpleFields();
    await loadIndex();
    if(index.length === 0){
      await createChar();
    } else {
      await openChar(index[0].id);
    }
  }

  init();
})();
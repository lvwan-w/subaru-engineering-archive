(() => {
  'use strict';
  const DATA_FILES = {
    vehicles: 'data/vehicles.json', engines: 'data/engines.json',
    transmissions: 'data/transmissions.json', awd: 'data/awd-systems.json',
    sti: 'data/sti-models.json', motorsport: 'data/motorsport.json',
    technology: 'data/technologies.json', sources: 'data/sources.json', applications: 'data/applications.json', transmissionSpecs: 'data/transmission-specs.json', engineVariants: 'data/engine-variants.json', appliedModels: 'data/applied-models.json', gearboxCodes: 'data/gearbox-codes.json', gearboxInternals: 'data/gearbox-internals.json', engineHardwareMatrix: 'data/engine-hardware-matrix.json'
  };
  const TITLES = {
    tools:{zh:['工程工具','配置解码与动力传动分析','按市场和年款查询已登记配置，追踪发动机、变速箱与 AWD，并进行参数和原理比较。'],en:['Engineering Tools','Configuration Decoder & Drivetrain Analysis','Look up scoped applications by market and year, trace powertrain relationships, and compare specifications and AWD concepts.']},
    zh: {
      vehicles:['车型数据库','车型与车身代码','按车型世代整理的常见车身系列代码。代码并非全球统一 VIN 解码规则，具体应用型号需按市场和年款确认。'],
      engines:['发动机数据库','BOXER 发动机家族','记录发动机家族、子型号、结构和有来源支持的具体规格。未确认的子型号数据不会被推测填充。'],
      transmissions:['变速箱数据库','变速箱与传动系统','区分变速箱家族、具体型号、适配车型和 AWD 架构。齿比与扭矩容量需要完整型号和年款支持。'],
      awd:['AWD 数据库','Symmetrical AWD 系统','比较 Subaru 不同 AWD 架构。标称前后分配仅在明确注明的车型/系统范围内成立。'],
      sti:['STI 数据库','STI 特别车型','记录 STI 完整车、特别版本与性能衍生车型；每一代配置必须独立核实。'],
      motorsport:['赛事数据库','Subaru Motorsport / WRC','按年份记录 Subaru 拉力赛事的重要节点，后续可扩充到车架、发动机、变速箱和赛事成绩。'],
      technology:['工程技术数据库','Subaru 核心工程技术','从机械结构、控制逻辑和整车集成角度解释 Subaru 技术。'],
      sources:['来源登记','原厂资料与技术来源','每条资料通过 source ID 关联到来源登记。点击链接可查看原厂资料或技术入口。']
    },
    en: {
      vehicles:['Vehicle Database','Vehicles & Body Codes','Common body-series codes organized by generation. These are not universal VIN decoding rules; exact applied model codes depend on market and model year.'],
      engines:['Engine Database','BOXER Engine Families','Engine families, variants, architecture and source-backed specifications. Unverified variant details are not guessed.'],
      transmissions:['Transmission Database','Transmissions & Drivetrain','Distinguishes transmission families, exact identifiers, applications and AWD architecture. Gear ratios and torque capacities require full code and model-year evidence.'],
      awd:['AWD Database','Symmetrical AWD Systems','Compare Subaru AWD architectures. Nominal torque splits apply only to the specific system/application described.'],
      sti:['STI Database','STI Special Models','Complete STI cars, special editions and performance derivatives. Each generation and specification requires independent verification.'],
      motorsport:['Motorsport Database','Subaru Motorsport / WRC','Key Subaru rally milestones by year, with room to expand into chassis, engine, transmission and event results.'],
      technology:['Engineering Database','Core Subaru Technologies','Explains Subaru technologies from mechanical architecture, control logic and vehicle integration perspectives.'],
      sources:['Source Register','Factory References & Technical Sources','Each record links source IDs to this register. Open the links to consult factory publications and technical portals.']
    }
  };
  const CATEGORY_LABELS = {
    vehicles:{zh:'车型',en:'Vehicle'},engines:{zh:'发动机',en:'Engine'},transmissions:{zh:'变速箱',en:'Transmission'},
    awd:{zh:'四驱系统',en:'AWD system'},sti:{zh:'STI 车型',en:'STI model'},motorsport:{zh:'赛事',en:'Motorsport'},technology:{zh:'工程技术',en:'Technology'}
  };
  const state = { lang:'zh', data:{}, current:'vehicles', query:'', status:'all' };
  const $ = (s,root=document) => root.querySelector(s);
  const $$ = (s,root=document) => [...root.querySelectorAll(s)];
  const text = (value) => value == null || value === '' ? '—' : String(value);
  const localized = (obj, base, zhField) => state.lang === 'zh' ? (obj[zhField] || obj[base] || '') : (obj[base] || obj[zhField] || '');
  const statusIsOfficial = (s='') => /officially|official_|official-|officially_documented|official_timeline/.test(s);
  const statusLabel = (s) => {
    if (state.lang === 'en') return statusIsOfficial(s) ? 'Official source' : 'Review / limited';
    return statusIsOfficial(s) ? '有官方资料支持' : '待核实 / 有范围限制';
  };
  const safeArray = v => Array.isArray(v) ? v : [];
  function sourceMap(){ return new Map((state.data.sources||[]).map(s=>[s.id,s])); }
  function getSources(ids){ const m=sourceMap(); return safeArray(ids).map(id=>m.get(id)).filter(Boolean); }
  function recordName(type,o){
    if(type==='vehicles') return `${localized(o,'model','model_zh')} · ${o.generation}`;
    if(type==='engines') return `${o.variant} (${o.family})`;
    if(type==='transmissions') return localized(o,'name','name_zh');
    if(type==='awd') return localized(o,'name','name_zh');
    if(type==='sti') return localized(o,'name','name_zh');
    if(type==='motorsport') return localized(o,'title','title_zh');
    return localized(o,'name','name_zh');
  }
  function recordCode(type,o){
    if(type==='vehicles') return safeArray(o.body_codes).join(' / ');
    if(type==='engines') return o.id;
    if(type==='transmissions') return o.code;
    if(type==='awd') return o.id.toUpperCase();
    if(type==='sti') return o.id.toUpperCase();
    if(type==='motorsport') return o.year;
    return o.id.toUpperCase();
  }
  function summary(type,o){
    if(type==='vehicles') return o.summary;
    if(type==='engines') return o.summary;
    if(type==='transmissions') return o.notes;
    if(type==='awd') return o.engineering_note;
    if(type==='sti') return o.notes;
    if(type==='motorsport') return o.description;
    return localized(o,'principle','principle_zh');
  }
  function meta(type,o){
    if(type==='vehicles') return [o.years_display,...safeArray(o.body_types),...safeArray(o.markets).slice(0,2)];
    if(type==='engines') return [o.displacement_cc ? `${(o.displacement_cc/1000).toFixed(2)} L` : '',o.cylinder_layout,o.aspiration,o.fuel_system].filter(Boolean);
    if(type==='transmissions') return [o.type,o.drive_system];
    if(type==='awd') return [o.nominal_split,o.control];
    if(type==='sti') return [o.year,o.market,o.base];
    if(type==='motorsport') return [o.year,o.series];
    return [o.introduced];
  }
  function fields(type,o){
    const common = [];
    if(type==='vehicles') common.push(['Generation / 世代',o.generation],['Years / 年份',o.years_display],['Body codes / 车身代码',safeArray(o.body_codes).join(', ')],['Body types / 车身形式',safeArray(o.body_types).join(', ')],['Markets / 市场',safeArray(o.markets).join(', ')],['Notes / 说明',o.summary],['Evidence scope / 证据范围',o.evidence_scope]);
    if(type==='engines'){
      common.push(['Family / 家族',o.family],['Variant / 子型号',o.variant],['Displacement / 排量',o.displacement_cc ? `${o.displacement_cc} cc` : 'Not confirmed'],['Cylinder layout / 气缸布局',o.cylinder_layout],['Aspiration / 进气形式',o.aspiration],['Fuel system / 喷射方式',o.fuel_system],['Production / 应用时期',o.production_period],['Applications / 搭载车型',o.applications],['Markets / 市场',safeArray(o.markets).join(', ')]);
      const optional=[['Bore / 缸径',o.bore_mm ? `${o.bore_mm} mm`:null],['Stroke / 行程',o.stroke_mm ? `${o.stroke_mm} mm`:null],['Compression / 压缩比',o.compression_ratio],['Power / 最大功率',o.power_hp ? `${o.power_hp} hp @ ${o.power_rpm} rpm`:null],['Torque / 最大扭矩',o.torque_lb_ft ? `${o.torque_lb_ft} lb-ft ${o.torque_rpm_range ? '@ '+o.torque_rpm_range+' rpm':''}`:null],['Specification scope / 规格范围',o.spec_market && o.spec_model_year ? `${o.spec_market}, MY ${o.spec_model_year}`:null],['Specification note / 规格备注',o.spec_note]];
      optional.forEach(x=>{if(x[1])common.push(x)});
    }
    if(type==='transmissions') common.push(['Family / 家族',o.family],['Identifier / 型号',o.code],['Type / 类型',o.type],['AWD pairing / 四驱配套',o.drive_system],['Applications / 应用',o.applications],['Notes / 说明',o.notes]);
    if(type==='awd') common.push(['Nominal split / 标称分配',o.nominal_split],['Mechanism / 机械结构',o.mechanism],['Control / 控制方式',o.control],['Applications / 应用',o.applications],['Engineering note / 工程说明',o.engineering_note]);
    if(type==='sti') common.push(['Year / 年份',o.year],['Base model / 基础车型',o.base],['Market / 市场',o.market],['Engine / 发动机',o.engine],['Notes / 说明',o.notes]);
    if(type==='motorsport') common.push(['Year / 年份',o.year],['Series / 赛事',o.series],['Description / 说明',o.description]);
    if(type==='technology') common.push(['Introduction / 引入时间',o.introduced],['Principle / 原理',localized(o,'principle','principle_zh')]);
    common.push(['Verification / 核实状态',statusLabel(o.verification_status)]);
    return common;
  }
  function make(tag,cls,content){const n=document.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=content;return n;}
  function renderCard(type,o){
    const card=make('article','record-card');
    const top=make('div','record-top');top.append(make('span','record-id',recordCode(type,o)));
    top.append(make('span',`status ${statusIsOfficial(o.verification_status)?'':'review'}`,statusLabel(o.verification_status)));card.append(top);
    card.append(make('h3','',recordName(type,o)));
    const sub=type==='engines' ? `${o.displacement_cc? (o.displacement_cc/1000).toFixed(2)+' L · ':''}${o.cylinder_layout||''}` : (type==='vehicles'?o.model_zh+' / '+o.model:(type==='motorsport'?o.series:(type==='technology'?o.introduced:(o.market||o.type||''))));
    card.append(make('div','record-subtitle',text(sub)));
    card.append(make('p','record-summary',text(summary(type,o))));
    const chips=make('div','record-meta');meta(type,o).filter(Boolean).slice(0,4).forEach(x=>chips.append(make('span','meta-chip',x)));card.append(chips);
    const actions=make('div','record-actions');actions.append(make('span','source-count',`${safeArray(o.source_ids).length} ${state.lang==='zh'?'个来源':'source(s)'}`));
    const btn=make('button','text-btn',state.lang==='zh'?'查看档案 →':'Open record →');btn.type='button';btn.addEventListener('click',()=>openDetail(type,o));actions.append(btn);card.append(actions);return card;
  }
  function renderCategory(type){
    state.current=type;const cfg=TITLES[state.lang][type];$('#viewEyebrow').textContent=cfg[0];$('#viewTitle').textContent=cfg[1];$('#viewDescription').textContent=cfg[2];
    $('#viewSearch').value='';$('#statusFilter').value='all';state.status='all';renderRecords();
  }
  function renderRecords(){
    const type=state.current, q=$('#viewSearch').value.trim().toLowerCase(), status=$('#statusFilter').value;
    const data=state.data[type]||[];const filtered=data.filter(o=>{
      const blob=JSON.stringify(o).toLowerCase();const queryMatch=!q||blob.includes(q);
      const statusMatch=status==='all'||(status==='official'?statusIsOfficial(o.verification_status):!statusIsOfficial(o.verification_status));return queryMatch&&statusMatch;
    });
    const grid=$('#recordGrid');grid.replaceChildren();filtered.forEach(o=>grid.append(renderCard(type,o)));
    $('#viewCount').textContent=`${filtered.length} / ${data.length}`;$('#emptyState').hidden=filtered.length>0;
  }
  function openDetail(type,o){
    $('#dialogCategory').textContent=CATEGORY_LABELS[type]?.[state.lang]||'Record';$('#dialogContent').replaceChildren();
    const title=make('h2','',recordName(type,o));const code=make('div','record-id',recordCode(type,o));const intro=make('p','detail-summary',text(summary(type,o)));
    $('#dialogContent').append(title,code,intro);
    const table=make('table','detail-table');const tbody=make('tbody');fields(type,o).forEach(([k,v])=>{const tr=make('tr');tr.append(make('th','',k),make('td','',text(v)));tbody.append(tr)});table.append(tbody);$('#dialogContent').append(table);
    const sourceTitle=make('h3','',state.lang==='zh'?'关联资料来源':'Linked references');sourceTitle.style.fontSize='13px';$('#dialogContent').append(sourceTitle);
    const links=make('div','detail-sources');const refs=getSources(o.source_ids);
    refs.forEach(s=>{const a=make('a','',state.lang==='zh'?s.title_zh:s.title);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';links.append(a)});
    if(!refs.length)links.append(make('span','record-subtitle','No source linked.'));
    $('#dialogContent').append(links);const dlg=$('#detailDialog');if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
  }
  function renderSources(){
    const list=$('#sourceList');list.replaceChildren();(state.data.sources||[]).forEach(s=>{
      const card=make('article','source-card');card.append(make('h3','',s.title));card.append(make('div','source-zh',s.title_zh));
      card.append(make('p','',`${s.publisher} · ${s.type}\n${safeArray(s.supports).join(' · ')}`));const a=make('a','',s.url);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';card.append(a);card.append(make('div','source-type',`ACCESS CHECKED: ${s.accessed}`));list.append(card);
    });
  }
  function allRecords(){return Object.entries(state.data).filter(([k])=>k!=='sources'&&k!=='applications').flatMap(([type,arr])=>arr.map(o=>({type,o})));}
  function globalSearch(q){
    const box=$('#searchResults');box.replaceChildren();if(!q){box.hidden=true;return}
    const query=q.toLowerCase();const results=allRecords().filter(({type,o})=>`${recordName(type,o)} ${recordCode(type,o)} ${JSON.stringify(o)}`.toLowerCase().includes(query)).slice(0,18);
    if(!results.length){box.append(make('div','record-subtitle',state.lang==='zh'?'没有匹配记录。未知代码不会自动推断，请核对完整型号、市场和年款。':'No matching record. Unknown codes are not auto-decoded; check the full applied model, market and year.'));}
    results.forEach(({type,o})=>{const b=make('button','search-result');b.type='button';const left=make('span','',`${recordCode(type,o)} · ${recordName(type,o)}`);const right=make('small','',CATEGORY_LABELS[type][state.lang]);b.append(left,right);b.addEventListener('click',()=>openDetail(type,o));box.append(b)});box.hidden=false;
  }
  function setLanguage(lang){state.lang=lang;document.documentElement.lang=lang==='zh'?'zh-CN':'en';$('#languageToggle').textContent=lang==='zh'?'EN':'中文';$$('[data-zh][data-en]').forEach(el=>el.textContent=el.dataset[lang]);
    $$('.nav-btn').forEach(b=>b.textContent=b.dataset[lang]);$('#globalSearch').placeholder=lang==='zh'?'例如：GC8、EJ207、FA24F、DCCD、TY856':'e.g. GC8, EJ207, FA24F, DCCD, TY856';$('#viewSearch').placeholder=lang==='zh'?'在当前分类中搜索…':'Search this category…';
    if(state.current==='sources')renderSources();else if(state.current!=='tools')renderCategory(state.current);
    if(state.data.applications){const selected=$('#applicationSelect').value;fillSelect($('#applicationSelect'),state.data.applications,localizedApp);$('#applicationSelect').value=selected||state.data.applications[0]?.id;const app=findById('applications',$('#applicationSelect').value);if(app)renderApplication(app);fillSelect($('#awdSelect'),state.data.awd,x=>state.lang==='zh'?x.name_zh:x.name);renderAwdConcept();if(state.data.transmissionSpecs){const ratio=$('#ratioSpecSelect').value;fillSelect($('#ratioSpecSelect'),state.data.transmissionSpecs,x=>`${x.model} ${x.model_year} ${x.market} · ${x.trim}`);$('#ratioSpecSelect').value=ratio||state.data.transmissionSpecs[0]?.id;renderTransmissionRatios();}}
    if($('#globalSearch').value)globalSearch($('#globalSearch').value);
  }
  function showView(name){
    $$('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.view===name));
    $$('.view').forEach(v=>v.classList.remove('active'));
    if(name==='overview')$('#overviewView').classList.add('active');
    else if(name==='tools'){$('#toolsView').classList.add('active');state.current='tools';}
    else if(name==='sources'){$('#sourcesView').classList.add('active');state.current='sources';renderSources();}
    else{$('#dataView').classList.add('active');renderCategory(name);}
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function findById(type,id){return (state.data[type]||[]).find(x=>x.id===id)}
  function localizedApp(a){return `${a.model} · ${a.model_year} ${a.market} · ${a.trim}`}
  function fillSelect(el,items,labelFn){el.replaceChildren();items.forEach((item,i)=>{const op=document.createElement('option');op.value=item.id;op.textContent=labelFn(item);el.append(op)});}
  function renderApplication(app){
    const engine=findById('engines',app.engine_id), trans=findById('transmissions',app.transmission_id), awd=findById('awd',app.awd_id);
    const box=$('#applicationTrace');box.replaceChildren();
    const chain=make('div','trace-chain');
    [[state.lang==='zh'?'车型':'Vehicle',`${app.model} / ${app.generation}`,`${app.market} · MY ${app.model_year} · ${app.trim}`],
     [state.lang==='zh'?'发动机':'Engine',engine?.variant||app.engine_id,app.engine_evidence],
     [state.lang==='zh'?'变速箱':'Transmission',trans?(state.lang==='zh'?trans.name_zh:trans.name):app.transmission_id,trans?.code||''],
     [state.lang==='zh'?'四驱系统':'AWD',awd?(state.lang==='zh'?awd.name_zh:awd.name):app.awd_id,awd?.nominal_split||'']].forEach((item,i)=>{
       const node=make('div','trace-node');node.append(make('small','',item[0]),make('strong','',item[1]),make('span','',item[2]||''));chain.append(node);if(i<3)chain.append(make('div','trace-arrow','→'));
     });
    box.append(chain);
    const note=make('p','tool-note',app.notes);box.append(note);
    const evidence=make('p','tool-note',`${state.lang==='zh'?'证据状态':'Evidence'}: ${app.verification_status} · ${app.drivetrain_evidence}`);box.append(evidence);
    const links=make('div','detail-sources');getSources(app.source_ids).forEach(s=>{const a=make('a','',s.title);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';links.append(a)});box.append(links);
  }
  function runDecoder(){
    const code=$('#decoderCode').value.trim().toUpperCase(), market=$('#decoderMarket').value, year=Number($('#decoderYear').value)||null, out=$('#decoderResults');out.replaceChildren();
    if(!code){out.append(make('span','muted',state.lang==='zh'?'请先输入车身系列代码。':'Enter a body-series code first.'));return;}
    const vehicleHits=(state.data.vehicles||[]).filter(v=>safeArray(v.body_codes).some(c=>c.toUpperCase()===code)||v.generation.toUpperCase()===code||v.model.toUpperCase()===code).filter(v=>market==='all'||(Array.isArray(v.markets)?v.markets:[v.markets]).filter(Boolean).some(m=>String(m).toUpperCase()===market.toUpperCase()));
    const appHits=(state.data.applications||[]).filter(a=>a.body_code.toUpperCase().includes(code)||a.generation.toUpperCase()===code||a.model.toUpperCase()===code).filter(a=>(market==='all'||a.market.toUpperCase()===market.toUpperCase())&&(!year||a.model_year===year));
    if(!vehicleHits.length&&!appHits.length){out.append(make('span','muted',state.lang==='zh'?'没有匹配记录。未知代码不会被推断；请检查完整 Applied Model、市场与年款。':'No match. Unknown codes are not inferred; verify the full applied model, market and year.'));return;}
    vehicleHits.forEach(v=>{const card=make('div','decoder-hit');card.append(make('strong','',`${v.model} · ${v.generation}`),make('span','',`${v.years_display} · ${safeArray(v.body_codes).join(', ')} · ${safeArray(v.markets).join(', ')}`),make('small','',v.evidence_scope||v.summary));out.append(card)});
    appHits.forEach(a=>{const card=make('div','decoder-hit scoped');card.append(make('strong','',localizedApp(a)),make('span','',`${a.engine_id} → ${a.transmission_id} → ${a.awd_id}`),make('small','',a.notes));out.append(card)});
    if(!appHits.length)out.append(make('p','tool-note',state.lang==='zh'?'找到车型世代，但没有匹配到该市场/年款的完整动力链配置。':'Generation found, but no complete powertrain application matches this market/year.'));
  }
  function renderEngineComparison(){
    const a=findById('engines',$('#engineA').value),b=findById('engines',$('#engineB').value),box=$('#engineComparison');if(!a||!b)return;box.replaceChildren();
    const rows=[['排量 / Displacement',x=>x.displacement_cc?`${x.displacement_cc} cc`:'—'],['缸径 / Bore',x=>x.bore_mm?`${x.bore_mm} mm`:'—'],['行程 / Stroke',x=>x.stroke_mm?`${x.stroke_mm} mm`:'—'],['压缩比 / Compression',x=>x.compression_ratio||'—'],['功率 / Power',x=>x.power_hp?`${x.power_hp} hp @ ${x.power_rpm} rpm`:'—'],['扭矩 / Torque',x=>x.torque_lb_ft?`${x.torque_lb_ft} lb-ft @ ${x.torque_rpm_range||x.torque_rpm||'—'} rpm`:'—'],['市场 / Market',x=>Array.isArray(x.markets)?x.markets.join(', '):(x.markets||'—')],['规格范围 / Spec scope',x=>x.spec_market&&x.spec_model_year?`${x.spec_market} · MY ${x.spec_model_year}`:'Family / variant-level only']];
    const table=make('table','compare-table');const thead=make('thead');const tr=make('tr');['Parameter',a.variant,b.variant].forEach(t=>tr.append(make('th','',t)));thead.append(tr);table.append(thead);const tbody=make('tbody');rows.forEach(([label,get])=>{const row=make('tr');row.append(make('th','',label),make('td','',get(a)),make('td','',get(b)));tbody.append(row)});table.append(tbody);box.append(table);
    box.append(make('p','tool-note',`${state.lang==='zh'?'数据状态':'Data status'}: ${a.verification_status} / ${b.verification_status}. ${state.lang==='zh'?'不同市场和年款的数据不可直接视为同一标定条件。':'Market- and year-specific figures are not necessarily like-for-like calibration conditions.'}`));
  }
  function renderTransmissionRatios(){
    const spec=(state.data.transmissionSpecs||[]).find(x=>x.id===$('#ratioSpecSelect').value);
    const box=$('#ratioResults');box.replaceChildren();if(!spec)return;
    const title=make('strong','',`${spec.model} · ${spec.model_year} · ${spec.market} · ${spec.trim}`);box.append(title);
    const trans=findById('transmissions',spec.transmission_id);
    const isSimulated=spec.ratio_type==='simulated_manual_mode_ratios';
    const note=make('p','tool-note',isSimulated
      ? (state.lang==='zh'?'注意：以下为 CVT 的手动模式模拟速比，不代表 8 组固定齿轮副。':'Note: these are CVT manual-mode ratio steps, not eight physical fixed gear pairs.')
      : (state.lang==='zh'?'以下为原厂规格列出的固定挡位齿比。':'These are fixed gear ratios listed in the factory specification.'));
    box.append(note);
    const table=make('table','compare-table');const thead=make('thead');const head=make('tr');
    [state.lang==='zh'?'挡位':'Gear',state.lang==='zh'?'变速箱齿比':'Gear ratio',state.lang==='zh'?'总传动比（×终传）':'Overall ratio (× final drive)'].forEach(v=>head.append(make('th','',v)));
    thead.append(head);table.append(thead);const tbody=make('tbody');
    spec.ratios.forEach(r=>{const row=make('tr');row.append(make('th','',r.gear),make('td','',r.ratio.toFixed(3)),make('td','',(r.ratio*spec.final_drive).toFixed(3)));tbody.append(row)});
    table.append(tbody);box.append(table);
    const summary=make('p','tool-note',`${state.lang==='zh'?'终传比':'Final drive'}: ${spec.final_drive.toFixed(3)} · ${state.lang==='zh'?'AWD 标称':'Nominal AWD'}: ${spec.nominal_awd_split||'—'} · ${state.lang==='zh'?'变速箱':'Transmission'}: ${trans?.code||spec.transmission_id}`);box.append(summary);
    const foot=make('p','tool-note',`${state.lang==='zh'?'数据状态':'Evidence'}: ${spec.verification_status}. ${spec.notes}`);box.append(foot);
    const links=make('div','detail-sources');getSources(spec.source_ids).forEach(src=>{const a=make('a','',src.title);a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';links.append(a)});box.append(links);
  }
  function renderAwdConcept(){
    const awd=findById('awd',$('#awdSelect').value);if(!awd)return;const box=$('#awdExplanation');box.replaceChildren();
    const split=awd.nominal_split||'No fixed split';box.append(make('strong','',`${state.lang==='zh'?'系统标称说明':'System reference'}: ${split}`));box.append(make('p','tool-note',awd.engineering_note));box.append(make('p','tool-note',`${state.lang==='zh'?'机械结构':'Mechanism'}: ${awd.mechanism}. ${state.lang==='zh'?'控制方式':'Control'}: ${awd.control}.`));box.append(make('p','tool-note',state.lang==='zh'?'滑块仅用于假设情景示意，不代表系统可由驾驶员任意设定该比例；实际扭矩传递取决于差速器/离合器结构、控制策略与车辆工况。':'The slider is a hypothetical illustration, not a driver-selectable setting. Actual torque transfer depends on differential/clutch design, control strategy and vehicle operating conditions.'));
    const match=String(awd.nominal_split||'').match(/(\d{1,3})\s*:\s*(\d{1,3})/);
    if(match){$('#awdSlider').disabled=false;$('#awdSlider').value=String(Math.round(Number(match[1])*100/(Number(match[1])+Number(match[2]))));$('#frontShare').textContent=$('#awdSlider').value+'%';$('#rearShare').textContent=(100-Number($('#awdSlider').value))+'%';$('.split-bar').hidden=false;}
    else{$('#awdSlider').disabled=true;$('#frontShare').textContent='—';$('#rearShare').textContent='—';$('.split-bar').hidden=true;}
    updateAwdSlider();
  }
  function updateAwdSlider(){const front=Number($('#awdSlider').value),rear=100-front;const awd=findById('awd',$('#awdSelect').value);if(awd&&!String(awd.nominal_split||'').match(/(\d{1,3})\s*:\s*(\d{1,3})/)){ $('#frontShare').textContent='—';$('#rearShare').textContent='—';return;}$('#frontShare').textContent=front+'%';$('#rearShare').textContent=rear+'%';$('#frontBar').style.width=front+'%';$('#rearBar').style.width=rear+'%';}

  function renderAppliedModelExplorer(){
    const q=$('#appliedSearch').value.trim().toUpperCase(), box=$('#appliedResults');box.replaceChildren();
    const rows=(state.data.appliedModels||[]).filter(x=>!q||[x.applied_model,x.series,x.model,x.engine_code,x.transmission_code,x.model_year,x.market].filter(Boolean).join(' ').toUpperCase().includes(q));
    if(!rows.length){box.append(make('p','tool-note',state.lang==='zh'?'没有匹配记录。':'No matching records.'));return;}
    const table=make('table','compare-table'),thead=make('thead'),hr=make('tr');
    (state.lang==='zh'?['Applied Model','车型 / 年款','发动机代码','变速箱代码','证据等级']:['Applied Model','Model / MY','Engine code','Transmission code','Evidence']).forEach(x=>hr.append(make('th','',x)));thead.append(hr);table.append(thead);
    const body=make('tbody');rows.forEach(x=>{const tr=make('tr');[x.applied_model,`${x.model} · ${x.market} · ${x.model_year}`,x.engine_code||'—',x.transmission_code||'—',x.evidence_level].forEach(v=>tr.append(make('td','',v)));body.append(tr)});table.append(body);box.append(table);
    box.append(make('p','tool-note',state.lang==='zh'?'注意：官方目录有时只证明 Applied Model 代码存在；发动机/变速箱为空表示来源未确认，不代表车辆没有该部件。二手资料记录必须用铭牌和原厂 EPC 复核。':'Important: an official catalogue may establish only that an applied-model code exists. Blank engine/gearbox fields mean not established by the cited source, not that the vehicle lacks those components. Secondary entries must be checked against the plate and factory EPC.'));
    rows.forEach(x=>{const links=make('div','detail-sources');getSources(x.source_ids).forEach(s=>{const a=make('a','',s.title);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';links.append(a)});box.append(links)});
  }
  function renderEngineVariantExplorer(){
    const q=$('#variantSearch').value.trim().toUpperCase(), box=$('#variantResults');box.replaceChildren();
    const rows=(state.data.engineVariants||[]).filter(x=>!q||[x.engine_family,x.variant_name,x.market,x.model_year_scope,x.architecture].join(' ').toUpperCase().includes(q));
    if(!rows.length){box.append(make('p','tool-note','No matching engine variants.'));return;}
    rows.forEach(x=>{const card=make('div','decoder-hit');card.append(make('strong','',`${x.variant_name} · ${x.market} · ${x.model_year_scope}`));card.append(make('span','',`${x.displacement_cc||'—'} cc · ${x.bore_mm??'—'} × ${x.stroke_mm??'—'} mm · CR ${x.compression_ratio??'—'}`));card.append(make('span','',`${x.power_ps?x.power_ps+' PS @ '+(x.power_rpm||'—')+' rpm':'Power —'} · ${x.torque_nm?x.torque_nm+' Nm @ '+(x.torque_rpm_range||x.torque_rpm||'—')+' rpm':'Torque —'}`));card.append(make('small','',x.hardware_notes));card.append(make('small','',`Evidence: ${x.verification_status} · Interchange: ${x.interchange_status}`));const links=make('div','detail-sources');getSources(x.source_ids).forEach(s=>{const a=make('a','',s.title);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';links.append(a)});card.append(links);box.append(card)});
  }

  const MATRIX_FIELDS = [
    ['geometry','缸径 / Bore','bore_mm','mm'],['geometry','行程 / Stroke','stroke_mm','mm'],['geometry','压缩比 / Compression','compression_ratio',''],
    ['block','缸体材料 / Block material','material',''],['block','缸体加工后质量 / Machined block mass','machined_mass_kg','kg'],['block','Deck 结构 / Deck design','deck_design',''],['block','主轴承数量 / Main bearing count','main_bearing_count',''],
    ['cylinder_head','缸盖材料 / Head material','material',''],['cylinder_head','右缸盖质量 / RH head mass','right_mass_kg','kg'],['cylinder_head','左缸盖质量 / LH head mass','left_mass_kg','kg'],['cylinder_head','燃烧室容积 / Chamber volume','chamber_volume_cc','cc'],
    ['cylinder_liner','缸套材料 / Liner material','material',''],['pistons','活塞信息 / Piston details','crown_design',''],
    ['connecting_rods','连杆材料 / Rod material','material',''],['connecting_rods','单根连杆质量 / Rod mass','mass_kg_each','kg'],['connecting_rods','连杆长度 / Rod length','length_mm','mm'],['connecting_rods','连杆强化 / Rod reinforcement','reinforcement',''],
    ['crankshaft','曲轴材料 / Crankshaft material','material',''],['crankshaft','曲轴质量 / Crankshaft mass','mass_kg','kg'],
    ['valvetrain','气门机构 / Valvetrain','architecture',''],['valvetrain','AVCS','avcs',''],['valvetrain','气门数 / Valves per cylinder','valves_per_cylinder',''],['intake','进气歧管材料 / Intake manifold','manifold_material',''],['intake','进气歧管质量 / Intake manifold mass','manifold_mass_kg','kg'],
    ['exhaust','排气歧管材料 / Exhaust manifold','manifold_material',''],['exhaust','排气歧管质量 / Exhaust manifold mass','manifold_mass_kg','kg'],['turbo','涡轮类型 / Turbo type','type',''],['turbo','涡轮轴承 / Turbo bearing','bearing_type',''],['turbo','涡轮制造商 / Turbo manufacturer','manufacturer',''],['turbo','最大增压 / Max boost','max_boost_psi','psi'],['fuel','燃油供给 / Fuel delivery','delivery',''],['fuel','最低辛烷值 / Min. octane (AKI)','minimum_octane_aki','AKI'],['output','最大功率 / Power','power_ps','PS'],['output','最大扭矩 / Torque','torque_nm','Nm']
  ];
  function matrixValue(record, group, key, unit){
    const value=record.hardware?.[group]?.[key];
    if(value===undefined||value===null||value==='') return '—';
    return `${value}${unit?' '+unit:''}`;
  }
  function renderEngineHardwareMatrix(){
    const rows=state.data.engineHardwareMatrix||[], a=$('#engineMatrixA')?.value, b=$('#engineMatrixB')?.value, box=$('#engineMatrixResults');
    if(!box||!rows.length)return; box.replaceChildren();
    const left=rows.find(x=>x.id===a)||rows[0], right=rows.find(x=>x.id===b)||rows[1]||rows[0];
    const table=make('table','compare-table matrix-table'),thead=make('thead'),hr=make('tr');
    ['硬件项目 / Component',`${left.engine_code} · ${left.market} MY${left.model_year_scope}`,`${right.engine_code} · ${right.market} MY${right.model_year_scope}`].forEach(v=>hr.append(make('th','',v)));thead.append(hr);table.append(thead);
    const tbody=make('tbody'); MATRIX_FIELDS.forEach(([group,label,key,unit])=>{
      let lv=matrixValue(left,group,key,unit),rv=matrixValue(right,group,key,unit);
      if(lv==='—'&&rv==='—')return;
      if(group==='output'&&key==='power_ps'&&left.hardware?.output?.power_hp)lv=`${left.hardware.output.power_hp} hp`;
      if(group==='output'&&key==='power_ps'&&right.hardware?.output?.power_hp)rv=`${right.hardware.output.power_hp} hp`;
      if(group==='output'&&key==='torque_nm'&&left.hardware?.output?.torque_lb_ft)lv=`${left.hardware.output.torque_lb_ft} lb-ft`;
      if(group==='output'&&key==='torque_nm'&&right.hardware?.output?.torque_lb_ft)rv=`${right.hardware.output.torque_lb_ft} lb-ft`;
      const tr=make('tr');[label,lv,rv].forEach(v=>tr.append(make('td','',String(v))));tbody.append(tr);
    }); table.append(tbody);box.append(table);
    const note=make('p','tool-note',`${left.application} · ${left.evidence_level} | ${right.application} · ${right.evidence_level}`);box.append(note);
    const boundary=make('p','tool-note',`互换性 / Interchangeability: ${left.interchange_status} · ${right.interchange_status}. ${left.notes_zh||left.notes||''} ${right.notes_zh||right.notes||''}`);box.append(boundary);
    const links=make('div','detail-sources');[...new Set([...(left.source_ids||[]),...(right.source_ids||[])])].forEach(id=>{const src=getSources([id])[0];if(src){const a=make('a','',src.title);a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';links.append(a)}});box.append(links);
  }

  function renderGearboxInternalsExplorer(){
    const q=$('#gearboxInternalsSearch').value.trim().toUpperCase(), box=$('#gearboxInternalsResults');box.replaceChildren();
    const rows=(state.data.gearboxInternals||[]).filter(x=>!q||[x.transmission_code,x.family,x.model,x.market,x.model_year_scope,x.id].filter(Boolean).join(' ').toUpperCase().includes(q));
    if(!rows.length){box.append(make('p','tool-note',state.lang==='zh'?'没有匹配的结构档案。':'No matching internal-architecture records.'));return;}
    rows.forEach(x=>{
      const card=make('div','decoder-hit');
      card.append(make('strong','',`${x.model} · ${x.family}${x.transmission_code?' · '+x.transmission_code:''}`));
      card.append(make('span','',`${x.market} · ${x.model_year_scope||'Year not specified'} · ${x.evidence_level}`));
      const gear=x.gearset||{}, ratios=safeArray(gear.ratios);
      if(ratios.length){
        const table=make('table','compare-table'),thead=make('thead'),hr=make('tr');['Gear','Ratio','Tooth count','Synchro'].forEach(t=>hr.append(make('th','',t)));thead.append(hr);table.append(thead);
        const tbody=make('tbody');ratios.forEach(r=>{const tr=make('tr');[r.gear,r.ratio,r.tooth_count||'—',r.synchro===true?'Yes':r.synchro===false?'No':'Not stated'].forEach(v=>tr.append(make('td','',String(v))));tbody.append(tr)});table.append(tbody);card.append(table);
      }
      if(gear.synchro_scope_note)card.append(make('small','',gear.synchro_scope_note));
      const transfer=x.transfer||{}, final=x.final_drive||{}, diffs=x.differentials||{};
      const detail=[`Transfer ratio: ${transfer.ratio??'—'}`,`Center differential: ${transfer.center_differential_type||diffs.center_differential_type||'Not established'}`,`Front final drive: ${final.front?.ratio??'—'} (${final.front?.type||'type not stated'})`,`Rear final drive: ${final.rear?.ratio??'—'} (${final.rear?.type||'type not stated'})`,`Front differential: ${diffs.front_differential_type||'Not established'}`,`Rear differential: ${diffs.rear_differential_type||'Not established'}`];
      card.append(make('span','',detail.join(' · ')));
      safeArray(x.known_unknowns).forEach(n=>card.append(make('small','',`Boundary: ${n}`)));
      card.append(make('small','',`Interchangeability: ${x.interchange_status}. ${x.notes||''}`));
      const links=make('div','detail-sources');getSources(x.source_ids).forEach(src=>{const a=make('a','',src.title);a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';links.append(a)});card.append(links);box.append(card);
    });
  }
  function renderGearboxCodeExplorer(){
    const q=$('#gearboxSearch').value.trim().toUpperCase(), box=$('#gearboxResults');box.replaceChildren();
    const rows=(state.data.gearboxCodes||[]).filter(x=>!q||[x.code,x.family,x.application_example,x.engine_code,x.market].join(' ').toUpperCase().includes(q));
    if(!rows.length){box.append(make('p','tool-note','No matching gearbox identifiers.'));return;}
    rows.forEach(x=>{const card=make('div','decoder-hit');card.append(make('strong','',`${x.code} · ${x.type}`));card.append(make('span','',`${x.market} · ${x.application_example}`));card.append(make('span','',`Engine: ${x.engine_code||'—'} · Evidence: ${x.evidence_level}`));card.append(make('small','',x.notes));card.append(make('small','',`Interchangeability: ${x.interchange_status}`));const links=make('div','detail-sources');getSources(x.source_ids).forEach(s=>{const a=make('a','',s.title);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';links.append(a)});card.append(links);box.append(card)});
  }
  async function init(){
    try{
      const entries=await Promise.all(Object.entries(DATA_FILES).map(async([key,url])=>{const res=await fetch(url);if(!res.ok)throw new Error(`${url}: ${res.status}`);return[key,await res.json()]}));
      entries.forEach(([k,v])=>state.data[k]=v);
      const counts={vehicles:'countVehicles',engines:'countEngines',transmissions:'countTransmissions',awd:'countAwd',sti:'countSti',motorsport:'countMotorsport',technology:'countTech',sources:'countSources'};
      Object.entries(counts).forEach(([k,id])=>$('#'+id).textContent=state.data[k].length.toString().padStart(2,'0'));
      const total=Object.entries(state.data).filter(([k])=>k!=='sources'&&k!=='applications').reduce((n,[,arr])=>n+arr.length,0);$('#totalRecords').textContent=total.toString();$('#sourceCount').textContent=state.data.sources.length.toString();
      $('#languageToggle').addEventListener('click',()=>setLanguage(state.lang==='zh'?'en':'zh'));
      $$('.nav-btn').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
      $$('.domain-card').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.go)));
      $('#globalSearch').addEventListener('input',e=>globalSearch(e.target.value.trim()));
      $('#clearSearch').addEventListener('click',()=>{$('#globalSearch').value='';globalSearch('')});
      $('#viewSearch').addEventListener('input',renderRecords);$('#statusFilter').addEventListener('change',renderRecords);
      fillSelect($('#applicationSelect'),state.data.applications,localizedApp);if(state.data.applications.length)renderApplication(state.data.applications[0]);
      const engines=state.data.engines;fillSelect($('#engineA'),engines,x=>`${x.id} · ${x.variant}`);fillSelect($('#engineB'),engines,x=>`${x.id} · ${x.variant}`);if(engines.length>1)$('#engineB').selectedIndex=Math.min(1,engines.length-1);renderEngineComparison();
      fillSelect($('#awdSelect'),state.data.awd,x=>state.lang==='zh'?x.name_zh:x.name);renderAwdConcept();updateAwdSlider();
      fillSelect($('#ratioSpecSelect'),state.data.transmissionSpecs,x=>`${x.model} ${x.model_year} ${x.market} · ${x.trim}`);if(state.data.transmissionSpecs.length)renderTransmissionRatios();
      fillSelect($('#engineMatrixA'),state.data.engineHardwareMatrix,x=>`${x.engine_code} · ${x.market} · ${x.model_year_scope}`);fillSelect($('#engineMatrixB'),state.data.engineHardwareMatrix,x=>`${x.engine_code} · ${x.market} · ${x.model_year_scope}`);if(state.data.engineHardwareMatrix.length>1){$('#engineMatrixA').selectedIndex=1;$('#engineMatrixB').selectedIndex=2;}renderEngineHardwareMatrix();
      $('#runDecoder').addEventListener('click',runDecoder);$('#decoderCode').addEventListener('keydown',e=>{if(e.key==='Enter')runDecoder()});$('#applicationSelect').addEventListener('change',e=>renderApplication(findById('applications',e.target.value)));$('#engineA').addEventListener('change',renderEngineComparison);$('#engineB').addEventListener('change',renderEngineComparison);$('#awdSelect').addEventListener('change',renderAwdConcept);$('#awdSlider').addEventListener('input',updateAwdSlider);$('#ratioSpecSelect').addEventListener('change',renderTransmissionRatios);$('#appliedSearch').addEventListener('input',renderAppliedModelExplorer);$('#variantSearch').addEventListener('input',renderEngineVariantExplorer);$('#gearboxSearch').addEventListener('input',renderGearboxCodeExplorer);$('#gearboxInternalsSearch').addEventListener('input',renderGearboxInternalsExplorer);$('#engineMatrixA').addEventListener('change',renderEngineHardwareMatrix);$('#engineMatrixB').addEventListener('change',renderEngineHardwareMatrix);renderEngineHardwareMatrix();renderGearboxInternalsExplorer();renderAppliedModelExplorer();renderEngineVariantExplorer();renderGearboxCodeExplorer();
      $('#closeDialog').addEventListener('click',()=>$('#detailDialog').close());$('#detailDialog').addEventListener('click',e=>{if(e.target===$('#detailDialog'))$('#detailDialog').close()});
    }catch(err){console.error('Archive data load error:',err);$('#loadError').hidden=false;}
  }
  document.addEventListener('DOMContentLoaded',init);
})();

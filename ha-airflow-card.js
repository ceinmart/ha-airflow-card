// v0.3.2 | 2026-12-29 21:38 -03:00 | Codex (ChatGPT)
// ha-airflow-card | Controles Lovelace de fluxo e climatização
const HVAC_MODE_ICONS = {
  cool:'mdi:snowflake', dry:'mdi:water-percent', heat:'mdi:fire',
  fan_only:'mdi:fan', heat_cool:'mdi:sun-snowflake-variant', auto:'mdi:autorenew',
};
const CSS = `
:host{display:block}
ha-card{overflow:hidden;color:var(--primary-text-color);--accent:var(--ha-ac-accent,#5265df);--soft:color-mix(in srgb,currentColor 7%,transparent)}
.header{display:flex;align-items:center;gap:10px;padding:14px 16px;margin:0;font-size:18px;font-weight:650;background:color-mix(in srgb,var(--accent) 6%,transparent)}
summary.header{cursor:pointer;list-style:none}summary::-webkit-details-marker{display:none}
.icon{color:var(--accent);font-size:23px;line-height:1}
.head-status{margin-left:auto;text-align:right;font-size:14px;font-weight:550}
.chevron{font-size:18px}details[open] .chevron{transform:rotate(180deg)}
.unavailable{color:var(--warning-color,#d88100)}
.content{container-type:inline-size}
.main{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;padding:12px 16px}
.main.full.with-flow{grid-template-columns:minmax(0,1.5fr) minmax(0,2fr)}
.main.full.with-flow .axes:has(section+section){grid-template-columns:repeat(2,minmax(0,1fr))}
.axes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px}
section{background:var(--soft);border-radius:16px;padding:12px;min-width:0}
h3{font-size:13px;font-weight:500;color:var(--secondary-text-color);margin:10px 0 5px}
.axis-title{display:flex;justify-content:space-between;gap:8px;margin:0}
.axis-title strong{color:var(--primary-text-color);text-align:right}
.row{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:6px 0}
.stretch button{flex:1 0 auto}
.air{justify-content:center;flex-wrap:nowrap;min-height:100px}
.arrows{display:flex;gap:8px}.vertical{flex-direction:column}
svg{width:50%;max-width:160px;height:112px;color:var(--secondary-text-color)}
.beam{opacity:.3}.active{color:#7888ff}
button{color:inherit;background:var(--soft);border:0;border-radius:11px;padding:5px 10px;min-height:38px;font-weight:500;font-family:inherit;font-size:14px;cursor:pointer}
.mode-button{display:inline-flex;align-items:center;justify-content:center;gap:6px}
.mode-button ha-icon{--mdc-icon-size:18px;flex:none}
button[aria-pressed=true]{background:var(--accent);color:#fff}
button:disabled{opacity:.48;cursor:default}
button:focus-visible,summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.round{border-radius:50%;width:42px;height:42px;padding:0;font-size:21px}
.target{margin-top:0;gap:10px}.target strong{font-size:27px}.power{margin-left:auto}
.switch{display:inline-flex;align-items:center;justify-content:center;gap:6px}.switch-track{display:inline-flex;width:32px;padding:3px;border-radius:16px;background:#858995}.switch-track::before{content:"";width:15px;height:15px;border-radius:50%;background:white}.switch[aria-pressed=true] .switch-track::before{margin-left:auto}
.extras{border-top:1px solid var(--divider-color);margin:0 16px;padding:8px 0;display:grid;gap:8px}
.extras .row{margin:0}
.energy-limit{border:1px solid var(--divider-color,#8886);border-radius:12px;padding:6px}
.energy-limit h3{color:var(--primary-text-color);margin:0 0 6px}
@media(min-width:768px){
 .extras{display:flex;align-items:center;overflow-x:auto}
 .extras .row{flex-wrap:nowrap;white-space:nowrap}
 .energy-limit{display:flex;align-items:center;gap:8px;flex:none}
 .energy-limit h3{margin:0;white-space:nowrap}
 .extras>.accessories{flex:1 0 auto}
}
.status{color:var(--secondary-text-color);font-size:13px;margin:0;padding:0 16px 10px}.status:empty{display:none}
dialog{border:1px solid var(--divider-color);border-radius:14px;color:var(--primary-text-color);background:var(--card-background-color,#fff);max-width:min(360px,80vw)}
dialog::backdrop{background:rgba(0,0,0,.42)}
dialog .row{margin-top:16px}
ha-card{container-type:inline-size}
.header{flex-wrap:wrap}
.last-sync{display:block;color:var(--secondary-text-color);font-size:12px;font-weight:400;margin-top:3px}
.sync{display:inline-flex;align-items:center;justify-content:center;gap:6px;color:var(--primary-text-color);background:color-mix(in srgb,var(--accent) 14%,transparent);font-weight:600}
.refresh{color:var(--primary-text-color);font-size:22px;line-height:1}
.dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-inline-start:7px;vertical-align:middle;flex:none;box-shadow:0 0 0 1px color-mix(in srgb,currentColor 15%,transparent)}
.official{background:#3486ef}.confirmed{background:#17ad72}.estimated{background:#f28a24}.unknown{background:#9298a5}
.target strong .dot{vertical-align:5px}
.legend{display:flex;align-items:center;flex-wrap:wrap;gap:6px 14px;padding:0 16px 12px;color:var(--secondary-text-color);font-size:12px}
.legend>span{display:flex;align-items:center;gap:6px}.legend .dot{margin:0}
.sync-error{padding:10px 16px;overflow-wrap:anywhere;font-size:14px;color:var(--error-color)}
@container(max-width: 540px){
 .header{padding:12px;gap:7px;font-size:16px}
 .header:has(.sync){display:grid;grid-template-columns:auto 1fr auto auto}
 .header:has(.sync) .head-status{grid-row:2;grid-column:1/3;text-align:left;margin:0;font-size:13px}
 .header .sync{grid-column:3;grid-row:1/3;min-height:44px;padding:6px 9px}
 .header:has(.sync) .chevron{grid-row:1/3;grid-column:4}
 .legend{padding-inline:10px}
}
@container(max-width: 800px){.main.full.with-flow{grid-template-columns:minmax(0,1fr)}}
@container(max-width: 560px){.main{padding:10px}.axes,.main.full.with-flow .axes:has(section+section){grid-template-columns:minmax(0,1fr)}.extras{margin:0 10px}button{min-height:42px}}
`;
const PT = {
  'Use LG ThinQ':'Usar LG ThinQ',Cancel:'Cancelar',
  'Use saved data from':'Usar dados já disponíveis de',
  'Choose a whole temperature before sending':'Escolha uma temperatura inteira antes de enviar',
  'LG ThinQ (saved)':'LG ThinQ (dados salvos)',
  Sync:'Sincronizar', 'Syncing…':'Sincronizando…', 'Last sync':'Última sincronização',
  Partial:'Sincronização parcial', 'Sync failed':'Falha na sincronização',
  'Estimated IR':'Estimado por IR',Unknown:'Desconhecido',Unconfirmed:'Sem confirmação',
  'Matches last SmartThinQ import':'Igual à última leitura SmartThinQ',
  Airflow:'Fluxo de ar', Vertical:'Cima / baixo', Horizontal:'Esquerda / direita', Swing:'Circular',
  Stopped:'Parado', 'Turn on':'Ligar', 'Turn off':'Desligar', 'Energy limit':'Limite de energia',
  'No limit':'Sem limite', Light:'Alternar luz', Beep:'Alternar bipe', Ionizer:'Íons',
  'Auto clean':'Limpeza automática', Yes:'Sim', No:'Não', Preset:'Predefinição',
  Stop:'Parar', 'Left half':'Metade esquerda', 'Right half':'Metade direita',
  Previous:'Anterior', Next:'Próxima', Mode:'Modo', Fan:'Ventilação',
  'Increase temperature':'Aumentar temperatura','Decrease temperature':'Diminuir temperatura',
  'Target temperature':'Temperatura desejada', Unavailable:'Indisponível',
  'Assumed state':'Estado estimado', 'No airflow controls exposed':'Sem controles de fluxo disponíveis',
  off:'Desligado', cool:'Resfriar', dry:'Secar', fan_only:'Ventilar', heat:'Aquecer',
  heat_cool:'Aquecer/resfriar', auto:'Auto', quiet:'Silencioso', low:'Baixo',
  medium_low:'Médio −', medium:'Médio', medium_high:'Médio +', high:'Alto',
};
const ORDERS = {
  vertical:['highest','high','middle_high','middle_low','low','lowest'],
  horizontal:['left','middle_left','middle','middle_right','right'],
};
const LEGACY = {
  Top:'highest',MiddleTop1:'high',MiddleTop2:'middle_high',MiddleBottom2:'middle_low',
  MiddleBottom1:'low',Bottom:'lowest',Left:'left',MiddleLeft:'middle_left',
  Center:'middle',MiddleRight:'middle_right',Right:'right',LeftHalf:'left_half',
  RightHalf:'right_half',Swing:'swing',On:'on',Off:'off',
};
const optional = [
  ['jet','Jet','button','press'],['eco','Eco','button','press'],['ai','IA','button','press'],
  ['light','Light','button','press'],['beep','Beep','button','press'],
  ['ionizer','Ionizer','switch','toggle'],['auto_clean','Auto clean','switch','toggle'],
];
function element(tag, parent, text, cls) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (cls) el.className = cls;
  parent?.append(el);
  return el;
}
function normalize(value) {
  return LEGACY[value] ?? value;
}
function orderedPositions(values, axis, configured) {
  const normalOrder = ORDERS[axis];
  if (configured) return configured.filter(value => values.includes(value));
  return normalOrder.map(key => values.find(value => normalize(value) === key)).filter(Boolean);
}
class AirflowCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:'open'});
    element('style', this.shadowRoot, CSS);
    this.card = element('ha-card', this.shadowRoot);
  }
  setConfig(config) {
    if (typeof config.entity !== 'string' || !/^climate\.[a-z0-9_]+$/.test(config.entity)) {
      throw new Error('A climate entity is required.');
    }
    for (const key of ['vertical_positions','horizontal_positions']) {
      if (config[key] !== undefined && (!Array.isArray(config[key]) ||
        config[key].some(value => typeof value !== 'string') ||
        new Set(config[key]).size !== config[key].length)) throw new Error(key + ' requires unique mode strings.');
    }
    this.offer = false;
    this.config = config;
    this.syncError = '';
    this.signature = undefined;
    this.update();
  }
  set hass(hass) {
    this.model = hass;
    this.update();
  }
  getCardSize() { return this.full ? 7 : 4; }
  label(key) {
    return (this.model.language?.startsWith('pt') && PT[key]) || key.replaceAll('_',' ');
  }
  get entity() { return this.model.states[this.config.entity]; }
  // The configured pair is explicit: never infer a room from a display name.
  get syncConfigured() {
    const id = this.config.sync_source;
    return this.full && typeof id === 'string' && /^climate\.[a-z0-9_]+$/.test(id)
      && id !== this.config.entity;
  }
  canSync() {
    if (!this.syncConfigured || !this.model.services?.lg_infrared?.sync_state) return false;
    const {entity, sync_source:source} = this.config;
    const live = id => {
      const value = this.model.states[id]?.state;
      return value && !['unknown','unavailable'].includes(value);
    };
    if (!live(entity) || !live(source)) return false;
    const registry = this.model.entities;
    const target = registry?.[entity], origin = registry?.[source];
    if ((target?.platform && target.platform !== 'lg_infrared') ||
        (origin?.platform && origin.platform !== 'smartthinq_sensors')) return false;
    const area = row => row?.area_id || this.model.devices?.[row?.device_id]?.area_id;
    const room = area(target);
    if (room && area(origin) && room !== area(origin)) return false;
    return true;
  }
  get imported() {
    const data = this.entity?.attributes.last_smartthinq_import;
    if (!this.syncConfigured || !data) return null;
    return data.source === this.config.sync_source ||
      (data.official && data.source === this.config.official_source) ? data : null;
  }
  marker(parent,key,value) {
    if (!this.syncConfigured || this.offline) return;
    const info = this.imported;
    const matched = info?.imported?.[key] === value;
    let kind = 'estimated', description = this.label('Estimated IR');
    if (value == null || ['unknown','unavailable'].includes(value)) {
      kind = 'unknown';
      description = this.label('Unknown');
    } else if (info?.preserved?.includes(key)) {
      kind = 'unknown';
      description = this.label('Unconfirmed');
    } else if (matched) {
      kind = info.official ? 'official' : 'confirmed';
      description = this.label(info.official ? 'LG ThinQ (saved)' : 'Matches last SmartThinQ import');
    }
    const dot = element('span',parent,null,'dot '+kind);
    dot.title = description;
    dot.dataset.field = key;
    dot.setAttribute('role','img');
    dot.setAttribute('aria-label',description);
  }
  syncHeader(header,status) {
    if (!this.syncConfigured) return;
    const info = this.imported;
    const date = new Date(info?.timestamp);
    if (info && Number.isFinite(date.getTime())) {
      const time = date.toLocaleString(this.model.language || undefined, {
        day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',
      });
      element('small',status,(info.official || info.preserved?.length ? this.label('Partial') :
        this.label('Last sync'))+' · '+time,'last-sync');
    }
    if (!this.canSync()) return;
    const label = this.label(this.syncing ? 'Syncing…' : 'Sync');
    const button = this.button(header,null,label,event=>{
      event.preventDefault();
      event.stopPropagation();
      this.synchronize();
    },{id:'sync',className:'sync',disabled:this.syncing});
    element('span',button,'↻','refresh').setAttribute('aria-hidden','true');
    element('span',button,label);
  }
  redraw() {
    this.signature = null;
    this.update();
  }
  get fallback() {
    const id = this.config.official_source;
    if (!this.syncConfigured || !id || !(this.officialSupported || this.model.services?.lg_infrared?.sync_state?.fields?.official_entity)) return null;
    const source = this.model.states[id];
    const platform = this.model.entities?.[id]?.platform;
    if (!source || (platform && platform !== 'lg_thinq') ||
        !this.entity?.attributes.hvac_modes?.includes(source.state)) return null;
    return source;
  }
  showError() {
    const box = element('div',this.card,this.syncError,'sync-error');
    box.setAttribute('role','alert');
    const source = this.fallback;
    if (!this.offer || !source || this.offline) return;
    const name = source.attributes.friendly_name || this.config.official_source;
    const date = new Date(source.last_reported || source.last_updated);
    const time = Number.isFinite(date.getTime()) ? ' · '+date.toLocaleString(this.model.language) : '';
    element('div',box,this.label('Use saved data from')+' '+name+time+'?');
    const row = element('div',box,null,'row');
    this.button(row,this.label('Use LG ThinQ'),this.label('Use LG ThinQ'),()=>this.synchronize(true));
    this.button(row,this.label('Cancel'),this.label('Cancel'),()=>{
      this.offer = false;
      this.syncError = '';
      this.redraw();
    });
  }
  async synchronize(official=false) {
    if (this.busy || this.syncing || this.offline ||
        (official ? !this.offer || !this.fallback : !this.canSync())) return;
    this.offer = false;
    const config = this.config;
    this.syncing = true;
    this.syncError = '';
    this.redraw();
    try {
      await this.model.callService('lg_infrared','sync_state',{
        entity_id:config.entity,source_entity:config.sync_source,
        ...(official ? {official_entity:config.official_source} : {}),
      });
    } catch (error) {
      if (this.config !== config) return;
      this.officialSupported = false;
      if (!official && config.official_source && !this.fallback && this.model.callWS) {
        try {
          const services = await this.model.callWS({type:'get_services'});
          this.officialSupported = !!services.lg_infrared?.sync_state?.fields?.official_entity;
        } catch { /* Keep the original failure visible. */ }
        if (this.config !== config) return;
      }
      this.offer = !official && !!this.fallback;
      this.syncError = this.label('Sync failed')+' · '+
        (error?.message || String(error));
    } finally {
      this.syncing = false;
      this.redraw();
    }
  }
  legend(parent) {
    if (!this.syncConfigured || this.offline) return;
    const labels = {confirmed:'SmartThinQ',official:'LG ThinQ (saved)',estimated:'Estimated IR',unknown:'Unconfirmed'};
    const legend = element('div',parent,null,'legend');
    for (const [kind,name] of Object.entries(labels)) {
      if (!parent.querySelector('.dot.'+kind)) continue;
      const item = element('span',legend);
      element('span',item,null,'dot '+kind).setAttribute('aria-hidden','true');
      element('span',item,this.label(name));
    }
  }
  update() {
    if (!this.config || !this.model) return;
    const extras = optional.map(([key]) => this.model.states[this.config[key]]);
    extras.push(this.model.states[this.config.energy_limit]);
    const signature = JSON.stringify([this.canSync(),this.offer && this.fallback?.last_updated,this.model.language,this.entity?.state,this.entity?.attributes,
      extras.map(e => [e?.state,e?.attributes.options])]);
    if (this.signature === signature) return;
    this.signature = signature;
    const focus = this.shadowRoot.activeElement?.dataset.control;
    const open = this.card.querySelector('details')?.open;
    this.card.replaceChildren();
    const name = this.config.name ?? this.entity?.attributes.friendly_name ?? this.config.entity;
    const a = this.entity?.attributes ?? {};
    const state = this.entity?.state;
    const unit = a.temperature_unit ?? this.model.config?.unit_system?.temperature ?? '';
    const target = Number.isFinite(a.temperature) ? a.temperature + ' ' + unit : '';
    this.offline = !state || ['unknown','unavailable'].includes(state);
    const collapsible = this.full && this.config.collapsible !== false;
    const root = collapsible ? element('details',this.card) : this.card;
    if (collapsible) root.open = open ?? matchMedia('(min-width: 768px)').matches;
    const header = element(collapsible?'summary':'h2',root,null,'header');
    element('span',header,'❄','icon').setAttribute('aria-hidden','true');
    element('span',header,this.full ? name : this.config.name ?? this.label('Airflow'));
    const status = this.offline ? this.label('Unavailable') : [this.label(state),target].filter(Boolean).join(' · ');
    const statusLine = element('span',header,status,'head-status'+(this.offline?' unavailable':''));
    this.syncHeader(header,statusLine);
    if (collapsible) element('span',header,'⌄','chevron').setAttribute('aria-hidden','true');

    if (this.syncError) this.showError();
    const body = element('div',root,null,'content');
    const main = element('div',body,null,this.full?'main full':'main');
    if (this.full) this.climate(element('div',main),a,state,target);
    const axes = element('div',main,null,'axes');
    this.axis(axes,a,'vertical');
    this.axis(axes,a,'horizontal');
    if (axes.childElementCount) main.classList.add('with-flow');
    else element('span',axes,this.label('No airflow controls exposed'));
    if (this.full) this.extras(body);
    this.legend(body);
    if (!this.syncConfigured && a.assumed_state && !this.offline) element('p',body,this.label('Assumed state'),'status');
    this.feedback = element('div',body,null,'status');
    this.feedback.setAttribute('role','status');
    if (focus) Array.from(root.querySelectorAll('button')).find(b=>b.dataset.control===focus)?.focus();
  }
  button(parent, text, title, run, {pressed,disabled=false,id=title,className}={}) {
    const button = element('button',parent,text,className);
    button.type = 'button';
    button.title = title;
    button.dataset.control = id;
    button.setAttribute('aria-label',title);
    if (pressed !== undefined) button.setAttribute('aria-pressed',String(pressed));
    button.disabled = disabled || this.offline || !!this.syncing;
    button.addEventListener('click',run);
    return button;
  }
  chooseTemperature(value) {
    return new Promise(resolve=>{
      const dialog = element('dialog',this.shadowRoot);
      const text = this.label('Choose a whole temperature before sending');
      dialog.setAttribute('aria-label',text);
      element('strong',dialog,text+' ('+value+' °C)');
      const row = element('div',dialog,null,'row stretch');
      for (const n of [Math.floor(value),Math.ceil(value)]) {
        this.button(row,n+' °C',n+' °C',()=>dialog.close(String(n)));
      }
      this.button(row,this.label('Cancel'),this.label('Cancel'),()=>dialog.close());
      dialog.onclose = ()=>{
        dialog.remove();
        resolve(dialog.returnValue ? Number(dialog.returnValue) : null);
      };
      dialog.showModal();
    });
  }
  async send(domain, service, entity, data={}) {
    if (this.busy || this.syncing || this.offline) return;
    this.busy = true;
    try {
      const state = this.entity;
      const temp = state?.attributes.temperature;
      const mode = data.hvac_mode || state?.state;
      const needsTemp = service === 'turn_on' || (['cool','heat'].includes(mode)
        && ['set_hvac_mode','set_fan_mode'].includes(service));
      if (domain === 'climate' && this.syncConfigured && needsTemp &&
          Number.isFinite(temp) && !Number.isInteger(temp)) {
        const choice = await this.chooseTemperature(temp);
        if (choice == null || this.entity !== state || this.config.entity !== entity) return;
        if (service === 'set_hvac_mode') {
          service = 'set_temperature';
          data = {...data,temperature:choice};
        } else if (choice !== Math.ceil(temp)) {
          await this.model.callService('climate','set_temperature',{entity_id:entity,temperature:choice});
        }
      }
      await this.model.callService(domain,service,{entity_id:entity,...data});
    } catch (error) {
      this.feedback.textContent = error.message || String(error);
    } finally {
      this.busy = false;
    }
  }
  set(key,value) {
    return this.send('climate','set_'+key,this.config.entity,{[key]:value});
  }
  axis(parent,a,axis) {
    const horizontal = axis === 'horizontal';
    const key = horizontal ? 'swing_horizontal_mode' : 'swing_mode';
    const modes = a[key+'s'];
    if (!Array.isArray(modes) || !modes.length) return;
    const scope = this.label(horizontal ? 'Horizontal' : 'Vertical');
    const section = element('section',parent);
    const current = a[key];
    const heading = element('h3',section,null,'axis-title');
    this.marker(element('span',heading,scope),key,current);
    const value = normalize(current);
    const currentLabel = {off:'Stopped',on:'Swing',swing:'Swing',left_half:'Left half',right_half:'Right half'}[value] ?? current;
    if (currentLabel) element('strong',heading,this.label(currentLabel));
    const positions = orderedPositions(modes,axis,this.config[axis+'_positions']);
    const supported = value => modes.find(mode => normalize(mode) === value);
    const circular = supported('swing') ?? supported('on') ?? supported(axis);
    const off = supported('off');
    const active = positions.indexOf(current);
    if (positions.length) {
      const diagram = element('div',section,null,'row air');
      this.diagram(diagram,horizontal,positions.length,active,normalize(current));
      const arrows = element('div',diagram,null,horizontal?'arrows':'arrows vertical');
      const step = direction => {
        const index = active < 0 ? (direction < 0 ? 0 : positions.length-1) : active+direction;
        const title = scope + ' · ' + this.label(direction < 0 ? 'Previous' : 'Next');
        const arrow = horizontal ? (direction < 0 ? '←' : '→') : (direction < 0 ? '↑' : '↓');
        this.button(arrows,arrow,title,()=>this.set(key,positions[index]),{disabled:!positions[index],className:'round'});
      };
      step(-1);
      step(1);
    }
    if (positions.length) {
      const positionsRow = element('div',section,null,'row stretch');
      positions.forEach((value,index)=>this.button(positionsRow,String(index+1),scope+' · '+this.label(value),
        ()=>this.set(key,value),{pressed:current===value}));
    }
    const row = element('div',section,null,'row stretch');
    if (circular) {
      const moving = [circular,supported('left_half'),supported('right_half')].filter(Boolean).includes(current);
      const control = this.button(row,this.label('Swing'),scope+' · '+this.label('Swing'),
        ()=>this.set(key,moving && off ? off : circular),{pressed:moving,className:'switch'});
      element('span',control,null,'switch-track').setAttribute('aria-hidden','true');
    }
    if (off && !circular) this.button(row,this.label('Stop'),scope+' · '+this.label('Stop'),
      ()=>this.set(key,off),{pressed:current===off});
    for (const value of modes.filter(v=>!positions.includes(v) && v!==circular && v!==off)) {
      const title = {left_half:'Left half',right_half:'Right half'}[normalize(value)] || value;
      const short = {left_half:'½ '+(this.model.language?.startsWith('pt')?'E':'L'),
        right_half:'½ '+(this.model.language?.startsWith('pt')?'D':'R')}[normalize(value)] ?? this.label(title);
      this.button(row,short,scope+' · '+this.label(title),()=>this.set(key,value),{pressed:current===value});
    }
  }
  diagram(parent,horizontal,count,active,current) {
    const draw = (tag,attrs,root) => {
      const node = document.createElementNS('http://www.w3.org/2000/svg',tag);
      for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,String(value));
      root.append(node);
      return node;
    };
    const svg = draw('svg',{viewBox:'0 0 160 120','aria-hidden':true,fill:'none',
      stroke:'currentColor','stroke-linecap':'round','stroke-width':6},parent);
    draw('path',{d:horizontal ? 'M12 70 L68 15 Q80 26 92 15 L148 70' :
      'M24 12 H112 Q112 30 131 30 V108'},svg);
    const center = (count-1)/2;
    const all = ['on','swing','both',horizontal?'horizontal':'vertical'].includes(current);
    for (let i=0;i<count;i++) {
      const ratio = count===1 ? .5 : i/(count-1);
      const degrees = horizontal ? 126-72*ratio : 167-65*ratio;
      const angle = degrees*Math.PI/180;
      const coord = radius => [(horizontal?80:128)+radius*Math.cos(angle),18+radius*Math.sin(angle)];
      const [x1,y1] = coord(27);
      const [x2,y2] = coord(83);
      const selected = all || active===i || (current==='left_half' && i<=center) ||
        (current==='right_half' && i>=center);
      draw('line',{x1,y1,x2,y2,class:selected?'active':'beam'},svg);
    }
  }
  climate(parent,a,state,targetLabel) {
    const target = a.temperature;
    const row = element('div',parent,null,'row target');
    if (Number.isFinite(target)) {
      const step = a.target_temp_step || 1;
      const adjust = (delta, symbol, title, bound) => this.button(row,symbol,this.label(title),
        ()=>this.set('temperature',Math.max(a.min_temp ?? -Infinity,Math.min(a.max_temp ?? Infinity,
          this.syncConfigured && !Number.isInteger(target)
            ? (delta < 0 ? Math.floor(target) : Math.ceil(target))
            : Number((target+delta).toFixed(4))))),{disabled:bound,className:'round'});
      adjust(-step,'−','Decrease temperature',target<=a.min_temp);
      this.marker(element('strong',row,targetLabel),'temperature',target);
      adjust(step,'+','Increase temperature',target>=a.max_temp);
    }
    if (a.hvac_modes?.includes('off')) {
      const on = state !== 'off' && !this.offline;
      const title = this.label(on?'Turn off':'Turn on');
      this.button(row,'⏻ '+title,title,()=>this.send('climate',on?'turn_off':'turn_on',this.config.entity),
        {className:'power'});
    }
    for (const [title,options,key,current] of [
      ['Mode',a.hvac_modes,'hvac_mode',state],['Fan',a.fan_modes,'fan_mode',a.fan_mode],
      ['Preset',a.preset_modes,'preset_mode',a.preset_mode],
    ]) {
      if (!Array.isArray(options) || !options.length) continue;
      const heading = element('h3',parent,this.label(title));
      if (key !== 'preset_mode') this.marker(heading,key,current);
      const row = element('div',parent,null,'row stretch');
      const choices = key==='hvac_mode' ? options.filter(value=>value!=='off') : options;
      const display = this.config.mode_display ?? 'icon-text';
      for (const value of choices) {
        const label = this.label(value);
        const icon = key === 'hvac_mode' && ['icon','icon-text'].includes(display)
          && Object.hasOwn(HVAC_MODE_ICONS,value) ? HVAC_MODE_ICONS[value] : null;
        const button = this.button(row,icon ? null : label,this.label(title)+' · '+label,
          ()=>this.set(key,value),{pressed:current===value,className:icon ? 'mode-button' : undefined});
        if (icon) {
          const glyph = element('ha-icon',button);
          glyph.setAttribute('icon',icon);
          glyph.setAttribute('aria-hidden','true');
          if (display === 'icon-text') element('span',button,label);
        }
      }
    }
  }
  extras(parent) {
    const footer = element('div',null,null,'extras');
    const accessories = element('div',null,null,'row stretch accessories');
    for (const [key,title,domain,service] of optional) {
      const target = this.config[key];
      if (typeof target !== 'string' || !target.startsWith(domain+'.')) continue;
      const state = this.model.states[target]?.state;
      const label = this.label(title);
      const text = domain==='switch' && ['on','off'].includes(state)
        ? label+' · '+this.label(state==='on'?'Yes':'No') : label;
      this.button(accessories,text,label,()=>this.send(domain,service,target),
        {disabled:!state || state==='unavailable' || (domain==='switch' && state==='unknown'),
          pressed:domain==='switch'?state==='on':undefined});
    }
    const id = this.config.energy_limit;
    const limit = this.model.states[id];
    if (typeof id === 'string' && id.startsWith('select.') && Array.isArray(limit?.attributes.options)) {
      const group = element('section',footer,null,'energy-limit');
      group.setAttribute('aria-labelledby','energy-limit-title');
      element('h3',group,this.label('Energy limit')).id = 'energy-limit-title';
      const energy = element('div',group,null,'row stretch');
      for (const option of limit.attributes.options) {
        this.button(energy,option==='off'?this.label('No limit'):/^\d+$/.test(option)?option+'%':option,
          this.label('Energy limit')+' · '+option,()=>this.send('select','select_option',id,{option}),
          {pressed:limit.state===option,disabled:['unknown','unavailable'].includes(limit.state)});
      }
    }
    if (accessories.childElementCount) footer.append(accessories);
    if (footer.childElementCount) parent.append(footer);
  }
}
class AdvancedAcCard extends AirflowCard {
  get full() { return true; }
}
for (const [type,ctor,name,description] of [
  ['ha-airflow-card',AirflowCard,'Airflow Card','Vertical and horizontal airflow controls'],
  ['ha-advanced-ac-card',AdvancedAcCard,'Advanced AC Card','Temperature, operating modes and airflow controls'],
]) {
  if (customElements.get(type)) continue;
  customElements.define(type,ctor);
  (window.customCards ??= []).push({type,name,description});
}

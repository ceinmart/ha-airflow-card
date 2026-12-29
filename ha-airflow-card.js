// v0.1.0 | 2026-12-29 10:51 -03:00 | Codex (ChatGPT)
// ha-airflow-card | Controles Lovelace de fluxo e climatização
const CSS = `
:host{display:block}
ha-card{overflow:hidden;color:var(--primary-text-color)}
summary,h2{padding:16px;margin:0;font-size:18px;font-weight:600}
summary{cursor:pointer}
.content{padding:0 16px 16px}
.axes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px}
section{border:1px solid var(--divider-color);border-radius:14px;padding:12px}
h3{font-size:15px;margin:0 0 8px}
.row{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:6px 0}
.air{justify-content:center}
svg{width:136px;height:112px;color:var(--secondary-text-color)}
.beam{opacity:.25}
.active{color:var(--primary-color,#5265df);opacity:1}
button{color:inherit;background:var(--secondary-background-color,#e6e6e6);border:1px solid var(--divider-color);border-radius:10px;padding:6px 10px;min-height:40px;font:inherit;cursor:pointer}
button[aria-pressed=true]{background:var(--primary-color,#5265df);color:var(--text-primary-color,#fff)}
button:disabled{opacity:.48;cursor:default}
button:focus-visible,summary:focus-visible{outline:2px solid var(--primary-color,#5265df);outline-offset:2px}
.status{color:var(--secondary-text-color);font-size:13px}
`;
const PT = {
  Airflow:'Fluxo de ar', Vertical:'Vertical', Horizontal:'Horizontal', Swing:'Oscilar',
  Stop:'Parar', 'Left half':'Metade esquerda', 'Right half':'Metade direita',
  Previous:'Anterior', Next:'Próxima', Mode:'Modo', Fan:'Ventilação',
  'Increase temperature':'Aumentar temperatura','Decrease temperature':'Diminuir temperatura',
  'Target temperature':'Temperatura desejada', Unavailable:'Indisponível',
  'Assumed state':'Estado estimado', 'No airflow controls exposed':'Sem controles de fluxo disponíveis',
  off:'Desligado', cool:'Resfriar', dry:'Desumidificar', fan_only:'Ventilar', heat:'Aquecer',
  heat_cool:'Aquecer/resfriar', auto:'Automático', quiet:'Silencioso', low:'Baixo',
  medium_low:'Médio baixo', medium:'Médio', medium_high:'Médio alto', high:'Alto',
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
    this.config = config;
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
  update() {
    if (!this.config || !this.model) return;
    const extras = optional.map(([key]) => this.model.states[this.config[key]]);
    extras.push(this.model.states[this.config.energy_limit]);
    const signature = JSON.stringify([this.model.language,this.entity?.state,this.entity?.attributes,
      extras.map(e => [e?.state,e?.attributes.options])]);
    if (this.signature === signature) return;
    this.signature = signature;
    const focus = this.shadowRoot.activeElement?.dataset.control;
    const open = this.card.querySelector('details')?.open;
    this.card.replaceChildren();
    const name = this.config.name ?? this.entity?.attributes.friendly_name ?? this.config.entity;
    let root = this.card;
    if (this.full && this.config.collapsible !== false) {
      root = element('details', this.card);
      root.open = open ?? matchMedia('(min-width: 768px)').matches;
      element('summary', root, name);
    } else element('h2', root, this.full ? name : this.config.name ?? this.label('Airflow'));
    const body = element('div',root,null,'content');
    const a = this.entity?.attributes ?? {};
    const state = this.entity?.state;
    this.offline = !state || ['unknown','unavailable'].includes(state);
    const status = this.offline ? this.label('Unavailable') : [
      this.full ? this.label(state) : null,
      a.assumed_state ? this.label('Assumed state') : null,
    ].filter(Boolean).join(' · ');
    if (status) element('p',body,status,'status');
    this.feedback = element('div',body,null,'status');
    this.feedback.setAttribute('role','status');
    if (this.full) this.climate(body,a,state);
    const axes = element('div',body,null,'axes');
    this.axis(axes,a,'vertical');
    this.axis(axes,a,'horizontal');
    if (!axes.childElementCount) element('p',body,this.label('No airflow controls exposed'),'status');
    if (this.full) this.extras(body);
    if (focus) Array.from(root.querySelectorAll('button')).find(b=>b.dataset.control===focus)?.focus();
  }
  button(parent, text, title, run, {pressed,disabled=false,id=title}={}) {
    const button = element('button',parent,text);
    button.type = 'button';
    button.title = title;
    button.dataset.control = id;
    button.setAttribute('aria-label',title);
    if (pressed !== undefined) button.setAttribute('aria-pressed',String(pressed));
    button.disabled = disabled || this.offline;
    button.addEventListener('click',run);
  }
  async send(domain, service, entity, data={}) {
    if (this.busy || this.offline) return;
    this.busy = true;
    try {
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
    element('h3',section,scope + (current ? ' · '+this.label(current) : ''));
    const positions = orderedPositions(modes,axis,this.config[axis+'_positions']);
    const supported = value => modes.find(mode => normalize(mode) === value);
    const circular = supported('swing') ?? supported('on') ?? supported(axis);
    const off = supported('off');
    const active = positions.indexOf(current);
    if (positions.length) {
      const diagram = element('div',section,null,'row air');
      this.diagram(diagram,horizontal,positions.length,active,normalize(current));
      const step = direction => {
        const index = active < 0 ? (direction < 0 ? 0 : positions.length-1) : active+direction;
        const title = scope + ' · ' + this.label(direction < 0 ? 'Previous' : 'Next');
        const arrow = horizontal ? (direction < 0 ? '←' : '→') : (direction < 0 ? '↑' : '↓');
        this.button(diagram,arrow,title,()=>this.set(key,positions[index]),{disabled:!positions[index]});
      };
      step(-1);
      step(1);
    }
    const row = element('div',section,null,'row');
    positions.forEach((value,index)=>this.button(row,String(index+1),scope+' · '+this.label(value),
      ()=>this.set(key,value),{pressed:current===value}));
    if (circular) this.button(row,this.label('Swing'),scope+' · '+this.label('Swing'),
      ()=>this.set(key,current===circular && off ? off : circular),{pressed:current===circular});
    if (off && !circular) this.button(row,this.label('Stop'),scope+' · '+this.label('Stop'),
      ()=>this.set(key,off),{pressed:current===off});
    for (const value of modes.filter(v=>!positions.includes(v) && v!==circular && v!==off)) {
      const title = {left_half:'Left half',right_half:'Right half'}[normalize(value)] || value;
      this.button(row,this.label(title),scope+' · '+this.label(title),()=>this.set(key,value),{pressed:current===value});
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
  climate(parent,a,state) {
    const target = a.temperature;
    if (Number.isFinite(target)) {
      const row = element('div',parent,null,'row');
      const step = a.target_temp_step || 1;
      const adjust = (delta, symbol, title, bound) => this.button(row,symbol,this.label(title),
        ()=>this.set('temperature',Math.max(a.min_temp ?? -Infinity,Math.min(a.max_temp ?? Infinity,
          Number((target+delta).toFixed(4))))),{disabled:bound});
      adjust(-step,'−','Decrease temperature',target<=a.min_temp);
      element('strong',row,target+' '+(a.temperature_unit ?? this.model.config?.unit_system?.temperature ?? ''));
      adjust(step,'+','Increase temperature',target>=a.max_temp);
    }
    for (const [title,options,key,current] of [
      ['Mode',a.hvac_modes,'hvac_mode',state],['Fan',a.fan_modes,'fan_mode',a.fan_mode],
      ['Preset',a.preset_modes,'preset_mode',a.preset_mode],
    ]) {
      if (!Array.isArray(options) || !options.length) continue;
      element('h3',parent,this.label(title));
      const row = element('div',parent,null,'row');
      options.forEach(value=>this.button(row,this.label(value),this.label(title)+' · '+this.label(value),
        ()=>this.set(key,value),{pressed:current===value}));
    }
  }
  extras(parent) {
    const row = element('div',parent,null,'row');
    for (const [key,title,domain,service] of optional) {
      const target = this.config[key];
      if (typeof target !== 'string' || !target.startsWith(domain+'.')) continue;
      const state = this.model.states[target]?.state;
      this.button(row,this.label(title),this.label(title),()=>this.send(domain,service,target),
        {disabled:!state || state==='unavailable' || (domain==='switch' && state==='unknown'),
          pressed:domain==='switch'?state==='on':undefined});
    }
    const id = this.config.energy_limit;
    const limit = this.model.states[id];
    if (typeof id === 'string' && id.startsWith('select.') && Array.isArray(limit?.attributes.options)) {
      for (const option of limit.attributes.options) {
        this.button(row,option,'Energy limit · '+option,()=>this.send('select','select_option',id,{option}),
          {pressed:limit.state===option,disabled:['unknown','unavailable'].includes(limit.state)});
      }
    }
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

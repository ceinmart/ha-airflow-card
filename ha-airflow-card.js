// v0.2.0 | 2026-12-29 11:49 -03:00 | Codex (ChatGPT)
// ha-airflow-card | Controles Lovelace de fluxo e climatização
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
button[aria-pressed=true]{background:var(--accent);color:#fff}
button:disabled{opacity:.48;cursor:default}
button:focus-visible,summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.round{border-radius:50%;width:42px;height:42px;padding:0;font-size:21px}
.target{margin-top:0;gap:10px}.target strong{font-size:27px}.power{margin-left:auto}
.switch{display:inline-flex;align-items:center;justify-content:center;gap:6px}.switch-track{display:inline-flex;width:32px;padding:3px;border-radius:16px;background:#858995}.switch-track::before{content:"";width:15px;height:15px;border-radius:50%;background:white}.switch[aria-pressed=true] .switch-track::before{margin-left:auto}
.extras{border-top:1px solid var(--divider-color);margin:0 16px;padding:8px 0;display:flex;gap:8px;flex-wrap:wrap;align-items:center}.extras .row{flex:1 1 auto;margin:0}
.status{color:var(--secondary-text-color);font-size:13px;margin:0;padding:0 16px 10px}.status:empty{display:none}
@container(max-width: 800px){.main.full.with-flow{grid-template-columns:minmax(0,1fr)}}
@container(max-width: 560px){.main{padding:10px}.axes,.main.full.with-flow .axes:has(section+section){grid-template-columns:minmax(0,1fr)}.extras{margin:0 10px}button{min-height:42px}}
`;
const PT = {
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
    element('span',header,status,'head-status'+(this.offline?' unavailable':''));
    if (collapsible) element('span',header,'⌄','chevron').setAttribute('aria-hidden','true');

    const body = element('div',root,null,'content');
    const main = element('div',body,null,this.full?'main full':'main');
    if (this.full) this.climate(element('div',main),a,state,target);
    const axes = element('div',main,null,'axes');
    this.axis(axes,a,'vertical');
    this.axis(axes,a,'horizontal');
    if (axes.childElementCount) main.classList.add('with-flow');
    else element('span',axes,this.label('No airflow controls exposed'));
    if (this.full) this.extras(body);
    if (a.assumed_state && !this.offline) element('p',body,this.label('Assumed state'),'status');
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
    button.disabled = disabled || this.offline;
    button.addEventListener('click',run);
    return button;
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
    const heading = element('h3',section,null,'axis-title');
    element('span',heading,scope);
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
          Number((target+delta).toFixed(4))))),{disabled:bound,className:'round'});
      adjust(-step,'−','Decrease temperature',target<=a.min_temp);
      element('strong',row,targetLabel);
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
      element('h3',parent,this.label(title));
      const row = element('div',parent,null,'row stretch');
      const choices = key==='hvac_mode' ? options.filter(value=>value!=='off') : options;
      choices.forEach(value=>this.button(row,this.label(value),this.label(title)+' · '+this.label(value),
        ()=>this.set(key,value),{pressed:current===value}));
    }
  }
  extras(parent) {
    const footer = element('div',null,null,'extras');
    const accessories = element('div',null,null,'row stretch');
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
      const energy = element('div',footer,null,'row stretch');
      element('span',energy,this.label('Energy limit'));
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

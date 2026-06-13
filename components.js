// 1. Campo Numérico
class CampoNumerico extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                :host { 
                    display: inline-flex; align-items: center; gap: 5px; 
                    font-family: system-ui, sans-serif;
                    color: var(--text-primary);
                }
                input { 
                    width: 60px; text-align: center; padding: 4px; 
                    border: 1px solid var(--border-color); 
                    border-radius: 4px; 
                    /* Aquí estaba el error del fondo blanco, ahora usa la variable correcta */
                    background-color: var(--card-bg); 
                    color: var(--text-primary);
                }
                button { 
                    cursor: pointer; padding: 4px 8px; 
                    border: 1px solid var(--border-color); 
                    background-color: var(--control-bg); 
                    color: var(--text-primary);
                    border-radius: 4px; 
                }
                button:hover { background-color: var(--control-hover-bg); }
            </style>
            <slot></slot>
            <button id="dec">-</button>
            <input type="number" id="num" />
            <button id="inc">+</button>
        `;
    }

    connectedCallback() {
        this.input = this.shadowRoot.getElementById('num');
        this.input.value = this.getAttribute('value') || 0;
        this.shadowRoot.getElementById('dec').addEventListener('click', () => this.updateValue(-1));
        this.shadowRoot.getElementById('inc').addEventListener('click', () => this.updateValue(1));
        this.input.addEventListener('change', (e) => this.setAttribute('value', e.target.value));
    }

    updateValue(delta) {
        let val = parseInt(this.input.value) || 0;
        val += delta;
        this.input.value = val;
        this.setAttribute('value', val);
    }

    // Restaurada la funcionalidad reactiva (para que setAttribute funcione)
    static get observedAttributes() { return ['value']; }

    attributeChangedCallback(name, oldVal, newVal) {
        if (name === 'value' && this.input && this.input.value !== newVal) {
            this.input.value = newVal;
        }
    }
}
customElements.define('campo-numerico', CampoNumerico);

// 2. Slider y Slider Label
class MiSlider extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                :host { 
                    display: block; position: relative; padding-bottom: 25px; 
                    font-family: system-ui, sans-serif; 
                }
                input[type="range"] { 
                    width: 100%; cursor: pointer; 
                    -webkit-appearance: none;
                    appearance: none;
                    background: transparent;
                }
                input[type="range"]::-webkit-slider-runnable-track {
                    height: 8px;
                    background: var(--border-color);
                    border-radius: 4px;
                }
                input[type="range"]::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    appearance: none;
                    width: 16px;
                    height: 16px;
                    background: var(--accent-color);
                    border-radius: 50%;
                    cursor: pointer;
                    margin-top: -4px; 
                    transition: background 0.3s;
                }
                input[type="range"]::-moz-range-track {
                    height: 8px;
                    background: var(--border-color);
                    border-radius: 4px;
                }
                input[type="range"]::-moz-range-thumb {
                    width: 16px;
                    height: 16px;
                    background: var(--accent-color);
                    border-radius: 50%;
                    border: none;
                    cursor: pointer;
                    transition: background 0.3s;
                }
                .labels { position: relative; width: 100%; height: 20px; }
            </style>
            <input type="range" id="range" />
            <div class="labels">
                <slot></slot>
            </div>
        `;
    }

    connectedCallback() {
        const range = this.shadowRoot.getElementById('range');
        ['min', 'max', 'value', 'step'].forEach(attr => {
            if (this.hasAttribute(attr)) range.setAttribute(attr, this.getAttribute(attr));
        });
        range.addEventListener('input', (e) => this.setAttribute('value', e.target.value));
    }
}
customElements.define('mi-slider', MiSlider);

class MiSliderLabel extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                :host { 
                    position: absolute; transform: translateX(-50%); 
                    font-size: 12px; 
                    color: var(--text-primary); 
                    white-space: nowrap;
                }
            </style>
            <slot></slot>
        `;
    }

    connectedCallback() {
        const pos = this.getAttribute('position') || '0';
        this.style.left = `${pos}%`;
    }
}
customElements.define('mi-slider-label', MiSliderLabel);

// 3. Switch
class MiSwitch extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                :host { 
                    display: inline-flex; align-items: center; gap: 10px; 
                    font-family: system-ui, sans-serif;
                    color: var(--text-primary); 
                }
                .switch { position: relative; display: inline-block; width: 44px; height: 24px; }
                .switch input { opacity: 0; width: 0; height: 0; }
                .slider { 
                    position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; 
                    background-color: var(--control-bg); 
                    transition: .3s; border-radius: 24px; 
                    border: 1px solid var(--border-color);
                }
                .slider:before { 
                    position: absolute; content: ""; height: 16px; width: 16px; left: 3px; bottom: 3px; 
                    background-color: var(--text-primary); 
                    transition: .3s; border-radius: 50%; 
                }
                input:checked + .slider { background-color: var(--accent-color); border-color: var(--accent-color); }
                input:checked + .slider:before { transform: translateX(20px); background-color: #fff; }
                
                .msgs slot { display: none; }
                :host([checked]) .msgs slot[name="checked-message"] { display: inline; color: var(--accent-color); font-weight: bold; }
                :host(:not([checked])) .msgs slot[name="unchecked-message"] { display: inline; color: var(--text-secondary); }
            </style>
            <slot></slot>
            <label class="switch">
                <input type="checkbox" id="toggle">
                <span class="slider"></span>
            </label>
            <span class="msgs">
                <slot name="checked-message"></slot>
                <slot name="unchecked-message"></slot>
            </span>
        `;
    }

    connectedCallback() {
        const toggle = this.shadowRoot.getElementById('toggle');
        if (this.hasAttribute('checked')) toggle.checked = true;
        
        toggle.addEventListener('change', (e) => {
            if(e.target.checked) this.setAttribute('checked', '');
            else this.removeAttribute('checked');
        });
    }
}
customElements.define('mi-switch', MiSwitch);

// 4. Breadcrumb
class MiBreadcrumbItem extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                :host { display: inline-flex; align-items: center; }
                :host(:not(:last-child))::after { content: "/"; margin: 0 8px; color: var(--text-secondary); }
                a { text-decoration: none; color: var(--accent-color); font-weight: 500; }
                a:hover { text-decoration: underline; }
                span { color: var(--text-secondary); }
            </style>
            <div id="container"></div>
        `;
    }

    connectedCallback() {
        this.render();
    }

    // Hacemos que el componente observe si alguien cambia el atributo href
    static get observedAttributes() { return ['href']; }

    attributeChangedCallback(name, oldVal, newVal) {
        if (oldVal !== newVal) {
            this.render();
        }
    }

    // Función que decide si dibujar un <a> o un <span> dependiendo del href
    render() {
        const href = this.getAttribute('href');
        const container = this.shadowRoot.getElementById('container');
        
        if (href) {
            container.innerHTML = `<a href="${href}"><slot></slot></a>`;
        } else {
            container.innerHTML = `<span><slot></slot></span>`;
        }
    }
}
customElements.define('mi-breadcrumb-item', MiBreadcrumbItem);

// 5. Accordion
class MiAccordion extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                :host { 
                    display: block; border: 1px solid var(--border-color); 
                    border-radius: 6px; overflow: hidden; font-family: system-ui, sans-serif; 
                }
            </style>
            <slot></slot>
        `;
    }

    connectedCallback() {
        // Escuchamos el evento personalizado que emiten los hijos al abrirse
        this.addEventListener('item-abierto', (e) => {
            // Seleccionamos todos los ítems dentro de este acordeón
            const items = this.querySelectorAll('mi-accordion-item');
            items.forEach(item => {
                // Si el ítem no es el que disparó el evento, lo cerramos
                if (item !== e.target) {
                    item.cerrar();
                }
            });
        });
    }
}
customElements.define('mi-accordion', MiAccordion);

class MiAccordionItem extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                :host { display: block; border-bottom: 1px solid var(--border-color); }
                :host(:last-child) { border-bottom: none; }
                details { padding: 0; margin: 0; }
                summary { 
                    padding: 15px; cursor: pointer; font-weight: bold; 
                    background: var(--control-bg); 
                    color: var(--text-primary);
                    transition: background 0.2s, color 0.3s; 
                }
                summary:hover { background: var(--control-hover-bg); }
                .panel { 
                    padding: 15px; border-top: 1px solid var(--border-color); 
                    background: var(--card-bg); 
                    color: var(--text-primary);
                }
            </style>
            <details id="details-element">
                <summary><slot name="heading"></slot></summary>
                <div class="panel"><slot></slot></div>
            </details>
        `;
    }

    connectedCallback() {
        this.details = this.shadowRoot.getElementById('details-element');
        
        // Cuando el elemento <details> nativo cambia de estado (se abre o cierra)
        this.details.addEventListener('toggle', () => {
            if (this.details.open) {
                // Si se abrió, despachamos un evento personalizado para que el padre lo escuche
                this.dispatchEvent(new CustomEvent('item-abierto', { 
                    bubbles: true // Permite que el evento suba por el DOM hasta el padre
                }));
            }
        });
    }

    // Método público que el padre puede llamar para forzar el cierre
    cerrar() {
        if (this.details && this.details.open) {
            this.details.removeAttribute('open');
        }
    }
}
customElements.define('mi-accordion-item', MiAccordionItem);
// 6. Tarjeta (Card)
class MiCard extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    border: 1px solid var(--border-color);
                    border-radius: 8px;
                    box-shadow: var(--card-shadow);
                    background: var(--card-bg);
                    color: var(--text-primary);
                    box-sizing: border-box;
                    width: var(--card-width, auto);
                    height: var(--card-height, auto);
                    padding: var(--card-padding, 16px);
                    font-family: system-ui, sans-serif;
                    transition: background-color 0.3s, color 0.3s, border-color 0.3s, box-shadow 0.3s;
                }
            </style>
            <slot></slot>
        `;
    }
}
customElements.define('mi-card', MiCard);

// 7. Horizontal Scroll
class MiHorizontalScroll extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                :host { display: block; width: 100%; overflow-x: auto; padding: 10px 0; }
                .scroll-container { display: flex; gap: 16px; width: max-content; padding: 0 5px; }
                
                :host::-webkit-scrollbar { height: 8px; }
                :host::-webkit-scrollbar-track { background: var(--control-bg); border-radius: 4px; }
                :host::-webkit-scrollbar-thumb { background: var(--border-color); border-radius: 4px; }
                :host::-webkit-scrollbar-thumb:hover { background: var(--text-secondary); }
            </style>
            <div class="scroll-container">
                <slot></slot>
            </div>
        `;
    }
}
customElements.define('mi-horizontal-scroll', MiHorizontalScroll);
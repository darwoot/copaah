// Syntaxe des shortcodes Hugo pour Sveltia CMS - COPAAH (v2)
// Fichier : static/admin/sveltia-syntaxe-hugo.js
// Charge par static/admin/index.html apres sveltia-cms.js.
//
// v2 : ajout de la lecture/ecriture des balises (tags) et de composants
//      d'edition pour les shortcodes Blowfish : button, lead, alert.

const PAIRED = ['lead', 'alert', 'button', 'pageparam', 'figure'];

const TAG = /\{\{<\s*(\/)?([\w-]+)((?:"(?:\\.|[^"\\\n])*"|(?!}})[^"])*?)\s*>\}\}/y;
const ARGUMENT = /\s*(?:(\w+)=)?("(?:\\.|[^"\\\n])*"|-?\d+\b)/y;

const tags = {
  read: (source) => {
    TAG.lastIndex = 0;

    const [open, isClose, name, args] = TAG.exec(source) ?? [];

    if (!open || isClose) {
      return undefined;
    }

    const attributes = {};
    let index = 0;
    let position = 0;

    while (args.slice(index).trim()) {
      ARGUMENT.lastIndex = index;

      const [match, key, value] = ARGUMENT.exec(args) ?? [];

      if (!match) {
        return undefined;
      }

      attributes[key ?? position] = JSON.parse(value);
      position += key ? 0 : 1;
      index += match.length;
    }

    if (open === source) {
      return { name, kind: 'self-closing', attributes };
    }

    const close = `{{< /${name} >}}`;

    return source.endsWith(close)
      ? { name, kind: 'open', attributes, content: source.slice(open.length, -close.length) }
      : undefined;
  },

  write: ({ name, attributes, children, inline }) => {
    const args = Object.entries(attributes)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => (/^\d+$/.test(key) ? '' : `${key}=`) + JSON.stringify(value));

    const open = `{{< ${[name, ...args].join(' ')} >}}`;
    const close = `{{< /${name} >}}`;

    if (!children) {
      return PAIRED.includes(name) ? `${open}${close}` : open;
    }

    return inline ? `${open}${children}${close}` : `${open}\n${children}\n${close}`;
  },
};

CMS.registerEditorSyntax('shortcodes', {
  label: 'Shortcode',
  startCharacters: '{',
  escapeCharacters: '{',
  allowSplitTags: true,
  tags,

  readToken: (text, index) => {
    if (!text.startsWith('{{', index)) {
      return null;
    }

    TAG.lastIndex = index;

    const [source, isClose, name] = TAG.exec(text) ?? [];

    if (!source) {
      return undefined;
    }

    return {
      type: 'tag',
      start: index,
      end: index + source.length,
      name,
      kind: isClose ? 'close' : PAIRED.includes(name) ? 'open' : 'self-closing',
    };
  },

  formatTag: (name, kind) => `{{< ${kind === 'close' ? '/' : ''}${name} >}}`,
});

// ---- Composants d'edition : insertion depuis la barre d'outils + formulaire ----

// Bouton ({{< button href="..." >}}texte{{< /button >}})
CMS.registerEditorComponent({
  id: 'button',
  label: 'Bouton',
  tag: { syntax: 'shortcodes', name: 'button' },
  fields: [
    { name: 'href', label: 'Lien du bouton', widget: 'string', required: true },
    { name: 'children', label: 'Texte du bouton', widget: 'string', required: true },
  ],
});

// Paragraphe de presentation ({{< lead >}}texte{{< /lead >}})
CMS.registerEditorComponent({
  id: 'lead',
  label: 'Paragraphe de presentation (lead)',
  tag: { syntax: 'shortcodes', name: 'lead' },
  fields: [
    { name: 'children', label: 'Texte', widget: 'markdown' },
  ],
});

// Encadre d'alerte ({{< alert ... >}}texte{{< /alert >}})
CMS.registerEditorComponent({
  id: 'alert',
  label: 'Encadre (alert)',
  tag: { syntax: 'shortcodes', name: 'alert' },
  fields: [
    { name: 'icon', label: 'Icone', widget: 'string', default: 'circle-info' },
    { name: 'cardColor', label: 'Couleur de fond', widget: 'string', default: '#ffcc66' },
    { name: 'iconColor', label: 'Couleur de l\'icone', widget: 'string', default: '#ffffff' },
    { name: 'textColor', label: 'Couleur du texte', widget: 'string', default: '#000000' },
    { name: 'children', label: 'Texte', widget: 'markdown' },
  ],
});

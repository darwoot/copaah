// Syntaxe des shortcodes Hugo pour l'editeur enrichi de Sveltia CMS.
// Fichier : static/admin/sveltia-syntaxe-hugo.js
// Charge par static/admin/index.html apres sveltia-cms.js.
//
// Effet : les balises {{< ... >}} et {{< /... >}} sont affichees telles quelles
// dans l'editeur enrichi, conservees sans modification a l'enregistrement,
// et une balise non fermee declenche un avertissement.

// Shortcodes par paires utilises par le theme Blowfish sur ce site
const PAIRED = ['lead', 'alert', 'pageparam', 'figure', 'contactcard', 'timeline'];

const TAG = /\{\{<\s*(\/)?([\w-]+)((?:"(?:\\.|[^"\\\n])*"|(?!}})[^"])*?)\s*>\}\}/y;

CMS.registerEditorSyntax('shortcodes', {
  label: 'Shortcode',
  startCharacters: '{',
  escapeCharacters: '{',
  allowSplitTags: true,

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

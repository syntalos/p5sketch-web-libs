/*
 * The code editor of the Studio window, built from CodeMirror 6.
 *
 * CodeMirror 6 only exists as a set of packages, so this is bundled into one file
 * that defines a global `SketchEditor`. The Studio only uses what is exported here,
 * and knows nothing about CodeMirror itself.
 */
import { basicSetup } from 'codemirror';
import { indentWithTab } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { Annotation, Transaction } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorView, keymap } from '@codemirror/view';

// marks changes that were not made by the user
const fromOutside = Annotation.define();

/**
 * Create an editor for JavaScript in the given element.
 *
 * @param parent  Element the editor is added to.
 * @param onEdit  Called whenever the user has changed the text.
 */
export function create(parent, onEdit) {
  const view = new EditorView({
    parent,
    extensions: [
      basicSetup,
      keymap.of([indentWithTab]),
      javascript(),
      oneDark,
      EditorView.updateListener.of((update) => {
        if (update.docChanged && !update.transactions.every((tr) => tr.annotation(fromOutside))) onEdit?.();
      }),
    ],
  });

  return {
    get text() {
      return view.state.doc.toString();
    },

    /** Replace the whole text, without this counting as an edit or as something to undo. */
    set text(text) {
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: text },
        annotations: [fromOutside.of(true), Transaction.addToHistory.of(false)],
      });
    },

    /** Put the cursor into a line (counted from 1) and scroll to it. */
    showLine(line) {
      const pos = view.state.doc.line(Math.min(Math.max(line, 1), view.state.doc.lines)).from;
      view.dispatch({ selection: { anchor: pos }, effects: EditorView.scrollIntoView(pos, { y: 'center' }) });
      view.focus();
    },
  };
}

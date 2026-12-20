import { forwardRef, useImperativeHandle, useRef } from 'react';
import RayEditor  from '@rohanyeole/ray-editor-react';
import '@rohanyeole/ray-editor/css';

const RayEditorUi = forwardRef(({ placeholder = "Start writing..." }, ref) => {
  const editorRef = useRef(null);

  // Expose getContent method, called when parent submits
  useImperativeHandle(ref, () => ({
    getContent: () => {
      if (!editorRef.current) return '';
      // Try common getter methods (depending on the wrapper version, one of these should exist)
      if (typeof editorRef.current.getContent === 'function') {
        return editorRef.current.getContent();
      }
      if (typeof editorRef.current.getHTML === 'function') {
        return editorRef.current.getHTML();
      }
      if (editorRef.current.editor && typeof editorRef.current.editor.getContent === 'function') {
        return editorRef.current.editor.getContent();
      }
      // If none exist, return an empty string or attempt to read from DOM
      const el = document.querySelector('.ray-editor-content');
      return el ? el.innerHTML : '';
    },
    // If you need to set content when editing (optional)
    setContent: (html) => {
      if (!editorRef.current) return;
      if (typeof editorRef.current.setContent === 'function') {
        editorRef.current.setContent(html);
      } else if (editorRef.current.editor && typeof editorRef.current.editor.setContent === 'function') {
        editorRef.current.editor.setContent(html);
      }
    }
  }));

  return (
    <div className="rounded-lg border border-gray-300 ...">
      <RayEditor
        ref={editorRef}
        options={{ theme: 'light', placeholder }}
        // No longer pass value / onChange
      />
    </div>
  );
});

export default RayEditorUi;
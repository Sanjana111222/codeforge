import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
import type { Language } from "../api/client";

type Props = {
  value: string;
  language: Language;
  onChange: (value: string) => void;
};

export function CodeEditor({ value, language, onChange }: Props) {
  const extensions = [language === "python" ? python() : javascript()];

  return (
    <div className="editor-wrap">
      <CodeMirror
        value={value}
        height="100%"
        theme={oneDark}
        extensions={extensions}
        onChange={onChange}
        basicSetup={{
          lineNumbers: true,
          foldGutter: false,
          highlightActiveLine: true,
        }}
      />
    </div>
  );
}

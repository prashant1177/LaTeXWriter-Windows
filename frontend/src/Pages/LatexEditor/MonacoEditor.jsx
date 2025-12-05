import LaTeXToolbar from "./LatexToolbar";
import CodeMirror from "@uiw/react-codemirror";
import { EditorView } from "@codemirror/view";
import { useEffect, useState, useRef } from "react";
import useStore from "../../store";

// Enhanced Monaco Editor Component with Toolbar
export default function MonacoEditor({ editorRef, imageUrl }) {
  const [fontSize, setFontSize] = useState(14);
  const isHydrated = useStore((s) => s.isHydrated);
  const currFile = useStore((s) => s.currFile);
  const fetch = useStore((s) => s.fetch);
  const getExtensions = useStore((s) => s.getExtensions);
  
  // ✅ Track when extensions change to force remount
  const [editorKey, setEditorKey] = useState(0);
  const prevFileRef = useRef(null);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.ctrlKey && e.key === "+") {
        setFontSize((s) => s + 1);
        e.preventDefault();
      } else if (e.ctrlKey && e.key === "-") {
        setFontSize((s) => Math.max(8, s - 1));
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  // ✅ Force remount when currFile changes
  useEffect(() => {
    if (currFile !== prevFileRef.current) {
      prevFileRef.current = currFile;
      setEditorKey(k => k + 1);
      console.log("🔄 currFile changed, remounting editor");
    }
  }, [currFile]);

  const fontTheme = EditorView.theme({
    "&": {
      fontSize: `${fontSize}px`,
    },
    ".cm-content": {
      fontSize: `${fontSize}px`,
    },
  });

  // ✅ Get initial value from ytext
  const ytext = useStore((s) => s.ytext);
  const initialValue = ytext?.toString() || "";
  
  // ✅ Get extensions dynamically
  const extensions = getExtensions?.() || [];

  // ✅ SHOW LOADING WHILE FETCHING OR WAITING FOR HYDRATION
  // CRITICAL: Don't show editor until AFTER isHydrated is true
  const showLoading = fetch || !isHydrated || !currFile;
  
  console.log("🎨 Render state:", { fetch, isHydrated, currFile, showLoading, extensionCount: extensions.length, initialValueLength: initialValue.length });

  return (
    <div className="flex flex-col h-full">
      <LaTeXToolbar editorRef={editorRef} />
      {showLoading ? (
        <div role="status" className="space-y-2.5 animate-pulse flex-1 p-8">
          <div className="flex items-center w-full">
            <div className="h-2.5 bg-gray-100 rounded-full w-32"></div>
            <div className="h-2.5 ms-2 bg-gray-200 rounded-full w-24"></div>
            <div className="h-2.5 ms-2 bg-gray-200 rounded-full w-full"></div>
          </div>
          <div className="flex items-center w-full max-w-[480px]">
            <div className="h-2.5 bg-gray-100 rounded-full w-full"></div>
            <div className="h-2.5 ms-2 bg-gray-200 rounded-full w-full"></div>
            <div className="h-2.5 ms-2 bg-gray-200 rounded-full w-24"></div>
          </div>
          <div className="flex items-center w-full max-w-[400px]">
            <div className="h-2.5 bg-gray-200 rounded-full w-full"></div>
            <div className="h-2.5 ms-2 bg-gray-100 rounded-full w-80"></div>
            <div className="h-2.5 ms-2 bg-gray-200 rounded-full w-full"></div>
          </div>
          <div className="flex items-center w-full max-w-[480px]">
            <div className="h-2.5 ms-2 bg-gray-100 rounded-full w-full"></div>
            <div className="h-2.5 ms-2 bg-gray-200 rounded-full w-full"></div>
            <div className="h-2.5 ms-2 bg-gray-200 rounded-full w-24"></div>
          </div>
          <div className="flex items-center w-full max-w-[440px]">
            <div className="h-2.5 ms-2 bg-gray-200 rounded-full w-32"></div>
            <div className="h-2.5 ms-2 bg-gray-200 rounded-full w-24"></div>
            <div className="h-2.5 ms-2 bg-gray-100 rounded-full w-full"></div>
          </div>
          <div className="flex items-center w-full max-w-[360px]">
            <div className="h-2.5 ms-2 bg-gray-200 rounded-full w-full"></div>
            <div className="h-2.5 ms-2 bg-gray-100 rounded-full w-80"></div>
            <div className="h-2.5 ms-2 bg-gray-200 rounded-full w-full"></div>
          </div>
          <span className="sr-only">Loading editor...</span>
        </div>
      ) : (
        <div className="flex-1 overflow-auto style-4">
          {imageUrl ? (
            <img src={imageUrl} alt="Image" />
          ) : (
            <CodeMirror
              key={editorKey}
              value={initialValue}
              basicSetup={true}
              extensions={[fontTheme, ...extensions]}
              theme="light"
              onCreateEditor={(view) => {
                editorRef.current = view;
                console.log("✅ CodeMirror editor created, doc length:", view.state.doc.length);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
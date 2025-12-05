import { useEffect, useMemo, useRef, useState } from "react";
import EditorTool from "./EditorTool";
import PdfViewer from "./PdfViewer";
import FolderView from "./FolderView";
import { useParams } from "react-router-dom";
import MonacoEditor from "./MonacoEditor";

import Commit from "./Commit";
import Versions from "./Versions";
import PremiumIndex from "../Premium/PremiumIndex";
import MathSymbolsEditor from "./MathSymbolsEditor";
import AIChat from "./AIChat";
import ProjectSettings from "./ProjectSettings";
import useStore from "../../store";

export default function EditorIndex() {
  const { projectid } = useParams();

  // projectSlice
  const fetchProject = useStore((s) => s.fetchProject);

  const currFile = useStore((s) => s.currFile);

  // compileSlice
  const compileLatexWithImage = useStore((s) => s.compileLatexWithImage);

  // collab slice
  const joinFile = useStore((s) => s.joinFile);
  const leaveFile = useStore((s) => s.leaveFile);


  const [leftView, setLeftView] = useState("PDF");
  const [imageUrl, setImageUrl] = useState(null);

  const editorRef = useRef(null);

  const ytext = useStore((s) => s.ytext);
  // ✅ FETCH PROJECT ONLY ONCE ON MOUNT
  useEffect(() => {
    console.log("🚀 EditorIndex mounted, fetching project:", projectid);
    fetchProject(projectid);
    compileLatexWithImage();
  }, [projectid]);

  const handleViewLeft = async (s) => {
    setLeftView(s);
  };

  // ✅ JOIN/LEAVE FILE WHEN currFile CHANGES
  useEffect(() => {
    if (!currFile) {
      console.log("⚠️ No currFile set");
      return;
    }

    console.log("🔄 currFile changed to:", currFile);
    joinFile();

    return () => {
      console.log("🔄 currFile changing, leaving current file");
      leaveFile();
    };
  }, [currFile, joinFile, leaveFile]);

  return (
    <div className="flex flex-col h-screen">
      <div className="flex flex-col lg:flex-row lg:overflow-hidden">
        <div className="flex-1 lg:min-w-1/2 lg:max-w-1/2 border-l-1 border-gray-200">
          <MonacoEditor
            editorRef={editorRef}
            imageUrl={imageUrl}
          />
        </div>
        <div className="flex-1 lg:min-w-1/2 lg:max-w-1/2">
          <EditorTool handleViewLeft={handleViewLeft} leftView={leftView} />

          <div className={leftView == "PDF" ? "block h-full" : "hidden"}>
            <PdfViewer />
          </div>
          {leftView == "versions" ? (
            <Versions />
          ) : leftView == "math" ? (
            <MathSymbolsEditor editorRef={editorRef} />
          ) : leftView == "Gemini" ? (
            <AIChat />
          ) : leftView == "premium" ? (
            <PremiumIndex />
          ) : leftView == "files" ? (
            <FolderView setImageUrl={setImageUrl} />
          ) : leftView == "commit" ? (
            <Commit />
          ) : leftView == "settings" ? (
            <ProjectSettings />
          ) : null}
        </div>
      </div>
    </div>
  );
}
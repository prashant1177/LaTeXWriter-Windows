import { useEffect, useMemo, useRef, useState } from "react";
import EditorTool from "./EditorTool";
import PdfViewer from "./PdfViewer";
import FolderView from "./FolderView";
import { useParams } from "react-router-dom";
import MonacoEditor from "./MonacoEditor";

import { debounce } from "lodash";
import Commit from "./Commit";
import Versions from "./Versions";
import PremiumIndex from "../Premium/PremiumIndex";
import MathSymbolsEditor from "./MathSymbolsEditor";
import AIChat from "./AIChat";
import ProjectSettings from "./ProjectSettings";
import useStore from "../../store";

export default function EditorIndex() {
  const { projectid } = useParams(); // 👈 here you get "id" from the URL

  // projectSlice
const fetchProject = useStore((s) => s.fetchProject);
const fetch = useStore((s) => s.fetch);

const currFile = useStore((s) => s.currFile);
const currFolder = useStore((s) => s.currFolder);

const folders = useStore((s) => s.folders);
const files = useStore((s) => s.files);

const setCurrFolder = useStore((s) => s.setCurrFolder);
const setCurrFile = useStore((s) => s.setCurrFile);
const setFolders = useStore((s) => s.setFolders);
const setFiles = useStore((s) => s.setFiles);

  // compileSlice
const compileLatexWithImage = useStore((s) => s.compileLatexWithImage);

const loading = useStore((s) => s.loading);
const pdfUrl = useStore((s) => s.pdfUrl);
const errLight = useStore((s) => s.errLight);
const isError = useStore((s) => s.isError);

const setErrorFix = useStore((s) => s.setErrorFix);
const ErrorFix = useStore((s) => s.errorFix);

const setDebug = useStore((s) => s.setDebug);
const debug = useStore((s) => s.debug);

// collab slice 
const joinFile = useStore((s) => s.joinFile);
const leaveFile = useStore((s) => s.leaveFile);
const saveFile = useStore((s) => s.saveFile);
  const [autoCompilation, setAutoCompilation] = useState(false);

  const [latex, setLatex] = useState("");
  const [leftView, setLeftView] = useState("PDF");
  const [imageUrl, setImageUrl] = useState(null);

  const editorRef = useRef(null);

  useEffect(() => {
    fetchProject(projectid);
    compileLatexWithImage();
  }, [projectid]);

  const handleViewLeft = async (s) => {
    setLeftView(s);
  };


  const debouncedCompile = debounce(saveFile, 1000);
  useEffect(() => {
    debouncedCompile();
    return () => {
      debouncedCompile.cancel(); // cleanup
    };
  }, [latex]);
useEffect(() => {
  if (!currFile) return;

  joinFile(currFile);

  return () => leaveFile();
}, [currFile]);


  return (
    <div className="flex flex-col h-screen">
      <div className="flex flex-col lg:flex-row lg:overflow-hidden">
        <div className="flex-1  lg:min-w-1/2 lg:max-w-1/2 border-l-1 border-gray-200">
          <MonacoEditor
            setLatex={setLatex}
            editorRef={editorRef}
            imageUrl={imageUrl}
          />
        </div>
        <div className="flex-1 lg:min-w-1/2 lg:max-w-1/2">
          <EditorTool
            handleViewLeft={handleViewLeft}
            leftView={leftView}
          />

          <div className={leftView == "PDF" ? "block h-full" : "hidden"}>
            <PdfViewer
              pdfUrl={pdfUrl}
              loading={loading}
              isError={isError}
              setErrorFix={setErrorFix}
              ErrorFix={ErrorFix}
              setDebug={setDebug}
              debug={debug}
              compileLatexWithImage={compileLatexWithImage}
              setAutoCompilation={setAutoCompilation}
              autoCompilation={autoCompilation}
            />
          </div>
          {leftView == "versions" ? (
            <Versions projectid={projectid} />
          ) : leftView == "math" ? (
            <MathSymbolsEditor editorRef={editorRef} />
          ) : leftView == "Gemini" ? (
            <AIChat />
          ) : leftView == "premium" ? (
            <PremiumIndex />
          ) : leftView == "files" ? (
            <FolderView
              saveFile={saveFile}
              projectid={projectid}
              setLatex={setLatex}
              currFolder={currFolder}
              setCurrFolder={setCurrFolder}
              currFile={currFile}
              setCurrFile={setCurrFile}
              folders={folders}
              setFolders={setFolders}
              files={files}
              setFiles={setFiles}
              setImageUrl={setImageUrl}
            />
          ) : leftView == "commit" ? (
            <>
              <Commit projectid={projectid} />
            </>
          ) : leftView == "settings" ? (
            <>
              <ProjectSettings projectid={projectid} />
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

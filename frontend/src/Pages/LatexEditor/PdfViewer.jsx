// Import the main component
import { Viewer, Worker } from "@react-pdf-viewer/core";

// Import the styles
import "@react-pdf-viewer/core/lib/styles/index.css";
import PdfTools from "./PdfTools";
import { useState } from "react";
import Button from "../../ui/Button/Button";
import ErrorByAI from "./ErrorByAI";
import useStore from "../../store";

export default function PdfViewer() {
  const pdfUrl = useStore((s) => s.pdfUrl);

  const loading = useStore((s) => s.loading);
  const isError = useStore((s) => s.isError);

  const [isChecked, setIsChecked] = useState(true);
  const compileLatexWithImage = useStore((s) => s.compileLatexWithImage);

  return (
    <div className="flex flex-col flex-1 relative h-full">
      <div className="shrink-0">
        <PdfTools
          isChecked={isChecked}
          setIsChecked={setIsChecked}
        />
      </div>

      {/* PDF content fills remaining space */}
      <div className="flex-1 overflow-hidden">
        {loading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center ">
            <div className="animate-spin rounded-full h-24 w-24 border-b-4"></div>
          </div>
        )}
        {pdfUrl ? (
          isChecked ? (
            <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
              <Viewer className="h-full w-full style-4" fileUrl={pdfUrl} />
            </Worker>
          ) : (
            <iframe
              src={pdfUrl}
              className="h-full w-full border-0"
              title="PDF Viewer"
            />
          )
        ) : isError ? (
          <ErrorByAI />
        ) : (
          <div className="flex w-full h-full items-center justify-center">
            <Button
              onClick={() => compileLatexWithImage()}
              className="text-xs sm:text-sm px-3 sm:px-4 py-2 flex-shrink-0 flex items-center gap-2 h-fit"
              disabled={loading}
            >
              <span className="hidden sm:inline">Compile PDF</span>
              <span className="sm:hidden">Compile</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

/* 
;
        <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
          <Viewer className="h-full w-full" fileUrl={pdfUrl} />
        </Worker>
*/

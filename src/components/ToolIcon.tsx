import {
  AlignLeft,
  CaseSensitive,
  Crop,
  FileOutput,
  FileText,
  Hash,
  ImagePlus,
  Languages,
  Layers,
  Maximize2,
  Minimize2,
  PenLine,
  RefreshCw,
  ScanText,
  Scissors,
  SlidersHorizontal,
  Wand2,
} from "lucide-react";
import type { ToolDefinition } from "../types";

export function ToolIcon({
  name,
  className = "w-5 h-5",
}: {
  name: ToolDefinition["iconName"];
  className?: string;
}) {
  switch (name) {
    case "Layers":
      return <Layers className={className} />;
    case "Scissors":
      return <Scissors className={className} />;
    case "Minimize2":
      return <Minimize2 className={className} />;
    case "ImagePlus":
      return <ImagePlus className={className} />;
    case "FileOutput":
      return <FileOutput className={className} />;
    case "SlidersHorizontal":
      return <SlidersHorizontal className={className} />;
    case "Maximize2":
      return <Maximize2 className={className} />;
    case "RefreshCw":
      return <RefreshCw className={className} />;
    case "Crop":
      return <Crop className={className} />;
    case "AlignLeft":
      return <AlignLeft className={className} />;
    case "Languages":
      return <Languages className={className} />;
    case "PenLine":
      return <PenLine className={className} />;
    case "ScanText":
      return <ScanText className={className} />;
    case "FileText":
      return <FileText className={className} />;
    case "Hash":
      return <Hash className={className} />;
    case "CaseSensitive":
      return <CaseSensitive className={className} />;
    case "Wand2":
      return <Wand2 className={className} />;
  }
}

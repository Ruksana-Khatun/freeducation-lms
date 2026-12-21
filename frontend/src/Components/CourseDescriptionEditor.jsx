import { useRef, useState } from "react";
import { FiImage, FiPlus, FiTrash2, FiArrowUp, FiArrowDown } from "react-icons/fi";
import { toast } from "react-hot-toast";
import axiosInstance from "../Helper/axiosInstance";
import { FORMAT_KEY, parseCourseDescription, serializeCourseDescription } from "./courseDescriptionUtils";

export function CourseDescriptionContent({ description = "" }) {
  const blocks = parseCourseDescription(description);
  const isRichDescription = description.startsWith(FORMAT_KEY);

  if (!isRichDescription) {
    return (
      <div className="space-y-3 break-words text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
        {description.split(/\r?\n/).map((line, index) => {
          const text = line.trim();
          if (!text) return null;
          const isBullet = /^[-*•]\s+/.test(text);
          return isBullet
            ? <p key={`${index}-${text}`} className="flex gap-2"><span className="text-blue-400">•</span><span>{text.replace(/^[-*•]\s+/, "")}</span></p>
            : <p key={`${index}-${text}`}>{text}</p>;
        })}
      </div>
    );
  }

  return (
    <div className="space-y-5 break-words text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
      {blocks.map((block, index) => block.type === "image" && block.url ? (
        <figure key={`${block.url}-${index}`} className="overflow-hidden rounded-xl border border-slate-700 bg-[#111720]">
          <img src={block.url} alt={block.alt || "Course description image"} loading="lazy" className="h-auto max-h-[42rem] w-full object-contain" />
        </figure>
      ) : block.type === "text" && block.text?.trim() ? (
        <div key={`text-${index}`} className="whitespace-pre-wrap">{block.text.split(/\r?\n/).map((line, lineIndex) => {
          const text = line.trim();
          if (!text) return <div key={`blank-${lineIndex}`} className="h-3" />;
          const isBullet = /^[-*•]\s+/.test(text);
          return isBullet
            ? <p key={`${lineIndex}-${text}`} className="flex gap-2"><span className="text-blue-400">•</span><span>{text.replace(/^[-*•]\s+/, "")}</span></p>
            : <p key={`${lineIndex}-${text}`}>{text}</p>;
        })}</div>
      ) : null)}
    </div>
  );
}

export default function CourseDescriptionEditor({ value, onChange }) {
  const blocks = parseCourseDescription(value);
  const fileInput = useRef(null);
  const [uploading, setUploading] = useState(false);

  const updateBlock = (index, changes) => {
    const next = blocks.map((block, blockIndex) => blockIndex === index ? { ...block, ...changes } : block);
    onChange(serializeCourseDescription(next));
  };

  const addText = () => onChange(serializeCourseDescription([...blocks, { type: "text", text: "" }]));

  const moveBlock = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(serializeCourseDescription(next));
  };

  const removeBlock = (index) => {
    const next = blocks.filter((_, blockIndex) => blockIndex !== index);
    onChange(serializeCourseDescription(next.length ? next : [{ type: "text", text: "" }]));
  };

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Choose an image file");
    if (file.size > 5 * 1024 * 1024) return toast.error("Description images must be 5 MB or smaller");

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const response = await axiosInstance.post("/course/description-image", formData);
      onChange(serializeCourseDescription([...blocks, {
        type: "image",
        url: response.data.image.secure_url,
        publicId: response.data.image.public_id,
        alt: file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "),
      }]));
      toast.success("Image added to description");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not upload image");
    } finally {
      setUploading(false);
    }
  };

  return (
    <section aria-label="Course description editor" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-lg font-semibold" htmlFor="description-block-0">Course Description</label>
        <div className="flex gap-2">
          <button type="button" onClick={addText} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-slate-700 px-3 text-sm font-medium text-slate-200 hover:bg-slate-800"><FiPlus aria-hidden="true" /> Add text</button>
          <button type="button" onClick={() => fileInput.current?.click()} disabled={uploading} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-blue-500/60 px-3 text-sm font-medium text-blue-300 hover:bg-blue-950/40 disabled:cursor-wait disabled:opacity-60"><FiImage aria-hidden="true" /> {uploading ? "Uploading…" : "Insert image"}</button>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={uploadImage} className="hidden" aria-label="Upload description image" />
        </div>
      </div>
      <p className="text-xs leading-5 text-slate-400">Write as much or as little text as you need. Images are optional, uploaded to Cloudinary, and can be moved between text blocks. Maximum image size: 5 MB.</p>
      <div className="space-y-3">
        {blocks.map((block, index) => (
          <div key={`description-${index}`} className="rounded-lg border border-slate-700 bg-[#080b12] p-3">
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">{block.type === "image" ? "Image" : "Text"}</span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => moveBlock(index, -1)} disabled={index === 0} aria-label="Move block up" className="rounded p-2 text-slate-400 hover:bg-slate-800 disabled:opacity-30"><FiArrowUp /></button>
                <button type="button" onClick={() => moveBlock(index, 1)} disabled={index === blocks.length - 1} aria-label="Move block down" className="rounded p-2 text-slate-400 hover:bg-slate-800 disabled:opacity-30"><FiArrowDown /></button>
                <button type="button" onClick={() => removeBlock(index)} aria-label="Remove block" className="rounded p-2 text-red-300 hover:bg-red-950/40"><FiTrash2 /></button>
              </div>
            </div>
            {block.type === "image" ? (
              <div className="space-y-2">
                <img src={block.url} alt={block.alt || "Description preview"} className="max-h-56 w-full rounded-md object-contain" />
                <input value={block.alt || ""} onChange={(event) => updateBlock(index, { alt: event.target.value })} placeholder="Image description (optional)" aria-label="Image description" className="min-h-10 w-full rounded-md border border-slate-700 bg-[#111720] px-3 text-sm text-white outline-none focus:border-blue-500" />
              </div>
            ) : (
              <textarea id={index === 0 ? "description-block-0" : undefined} value={block.text || ""} onChange={(event) => updateBlock(index, { text: event.target.value })} rows={4} placeholder="Write a paragraph. Use a new line for each paragraph; start topic lines with - or • for bullets." className="w-full resize-y rounded-md border border-slate-700 bg-[#111720] px-3 py-2 text-sm leading-6 text-white outline-none placeholder:text-slate-500 focus:border-blue-500" />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

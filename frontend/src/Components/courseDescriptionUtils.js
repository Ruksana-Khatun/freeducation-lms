const FORMAT_KEY = "freeeducation-rich-description-v1:";

export const parseCourseDescription = (value = "") => {
  if (typeof value !== "string") return [];
  if (value.startsWith(FORMAT_KEY)) {
    try {
      const parsed = JSON.parse(value.slice(FORMAT_KEY.length));
      if (Array.isArray(parsed)) return parsed.filter((block) => block && ["text", "image"].includes(block.type));
    } catch {
      // Keep older or malformed descriptions readable as plain text.
    }
  }
  return value.trim() ? [{ type: "text", text: value }] : [{ type: "text", text: "" }];
};

export const serializeCourseDescription = (blocks) =>
  FORMAT_KEY + JSON.stringify(blocks.map((block) =>
    block.type === "image"
      ? { type: "image", url: block.url, alt: block.alt || "Course description image", publicId: block.publicId || "" }
      : { type: "text", text: block.text || "" }
  ));

export const getCourseDescriptionText = (value = "") => {
  if (typeof value !== "string" || !value.startsWith(FORMAT_KEY)) return value;
  return parseCourseDescription(value).filter((block) => block.type === "text").map((block) => block.text).join(" ");
};

export const hasCourseDescriptionContent = (value = "") =>
  getCourseDescriptionText(value).trim().length > 0;

export { FORMAT_KEY };

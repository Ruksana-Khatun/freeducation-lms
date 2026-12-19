const readImageAsDataUrl = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not load certificate artwork");
  const image = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read certificate artwork"));
    reader.readAsDataURL(image);
  });
};

export const downloadCertificateImage = async (artwork, certificate) => {
  const imageArtwork = artwork.cloneNode(true);
  const images = imageArtwork.querySelectorAll("image");
  for (const image of images) {
    const imageUrl = image.getAttribute("href");
    image.setAttribute("href", await readImageAsDataUrl(imageUrl));
  }
  imageArtwork.setAttribute("width", "2400");
  imageArtwork.setAttribute("height", "1696");

  const svg = new XMLSerializer().serializeToString(imageArtwork);
  const svgUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error("Could not render certificate image"));
      image.src = svgUrl;
    });
    const canvas = document.createElement("canvas");
    canvas.width = 2400;
    canvas.height = 1696;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not create certificate image");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const png = await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Could not create PNG"));
      }, "image/png");
    });
    const pngUrl = URL.createObjectURL(png);
    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = `certificate-${certificate._id}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
};

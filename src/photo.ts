// Ouvre le sélecteur de fichiers et renvoie l'image compressée.
export function pickPhoto(): Promise<string> {
	return new Promise((resolve, reject) => {
		const input = document.createElement("input");
		input.type = "file";
		input.accept = "image/*";
		input.onchange = () => {
			const file = input.files?.[0];
			if (file) fileToCompressedDataURL(file).then(resolve).catch(reject);
			else reject(new Error("cancelled"));
		};
		input.click();
	});
}

// Compresse une image (max 700 px, JPEG 85 %) pour tenir dans localStorage.
export function fileToCompressedDataURL(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		if (!file.type.startsWith("image/")) {
			reject(new Error("not-an-image"));
			return;
		}
		const img = new Image();
		const reader = new FileReader();
		reader.onerror = () => reject(new Error("read-failed"));
		reader.onload = () => {
			img.onload = () => {
				const max = 700;
				const scale = Math.min(1, max / Math.max(img.width, img.height));
				const canvas = document.createElement("canvas");
				canvas.width = Math.round(img.width * scale);
				canvas.height = Math.round(img.height * scale);
				canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
				resolve(canvas.toDataURL("image/jpeg", 0.85));
			};
			img.onerror = () => reject(new Error("decode-failed"));
			img.src = String(reader.result);
		};
		reader.readAsDataURL(file);
	});
}

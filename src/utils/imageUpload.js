function readImageAsDataUrl(fileOrDataUrl) {
  if (typeof fileOrDataUrl === 'string') {
    if (!fileOrDataUrl.startsWith('data:image/')) {
      return Promise.reject(new Error('Please select a valid image.'));
    }
    return Promise.resolve(fileOrDataUrl);
  }

  if (typeof Blob === 'undefined' || !(fileOrDataUrl instanceof Blob)) {
    return Promise.reject(new Error('Please select a valid image.'));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Could not read the selected image.'));
        return;
      }
      resolve(reader.result);
    };
    reader.readAsDataURL(fileOrDataUrl);
  });
}

async function compressImage(fileOrDataUrl) {
  const source = await readImageAsDataUrl(fileOrDataUrl);

  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onerror = () => reject(new Error('Could not decode the selected image.'));
    image.onload = () => {
      const scale = Math.min(1, 800 / image.width, 800 / image.height);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));

      const context = canvas.getContext('2d');
      if (!context) {
        reject(new Error('Image compression is unavailable in this browser.'));
        return;
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      try {
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      } catch {
        reject(new Error('Could not compress the selected image.'));
      }
    };
    image.src = source;
  });
}

export async function uploadImageToCloud(fileOrDataUrl) {
  const compressedDataUrl = await compressImage(fileOrDataUrl);
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return compressedDataUrl;
  }

  let response;
  try {
    response = await fetch('/api/upload-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: compressedDataUrl }),
    });
  } catch (error) {
    if (
      typeof navigator !== 'undefined' &&
      (!navigator.onLine || error instanceof TypeError)
    ) {
      return compressedDataUrl;
    }
    throw new Error('Could not reach the image upload service.');
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error('The image upload service returned an invalid response.');
  }

  if (!response.ok) {
    throw new Error(result?.error || 'Could not upload the selected image.');
  }
  if (typeof result?.url !== 'string' || !result.url.startsWith('https://i.ibb.co/')) {
    throw new Error('The image upload service returned an invalid image URL.');
  }

  return result.url;
}

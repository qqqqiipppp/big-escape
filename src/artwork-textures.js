// Artwork texture requests must not leave a permanently empty black material.
// Each attempt is bounded; a failed/stalled request gets a fresh alternate URL.
function attempt(url, load, timeoutMs) {
  return new Promise((resolve, reject) => {
    let expired = false;
    const timeout = setTimeout(() => {
      expired = true;
      reject(new Error('artwork image timed out'));
    }, timeoutMs);
    Promise.resolve().then(() => load(url)).then(image => {
      clearTimeout(timeout);
      if (expired) image?.dispose?.();
      else resolve(image);
    }, error => {
      clearTimeout(timeout);
      if (!expired) reject(error);
    });
  });
}

export async function loadArtworkTexture(urls, load, timeoutMs = 4500) {
  for (const url of urls) {
    try {
      const texture = await attempt(url, load, timeoutMs);
      if (texture) return texture;
    } catch { // retry the same image using the alternate URL/format
    }
  }
  return null;
}

// Most textures will have arrived before the player enters the maze. A slow
// connection must still be able to start the game; the remaining loads continue.
export async function waitForArtworkTextures(promises, maxWaitMs = 2500) {
  let timer;
  try {
    await Promise.race([
      Promise.allSettled(promises),
      new Promise(resolve => { timer = setTimeout(resolve, maxWaitMs); }),
    ]);
  } finally { clearTimeout(timer); }
}

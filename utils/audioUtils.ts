/**
 * Decodes a base64 string into an ArrayBuffer
 */
export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Converts PCM 16-bit LE data to a WAV Blob URL
 */
export function pcmToWavBlobUrl(pcmData: ArrayBuffer, sampleRate: number = 24000): string {
  const pcm16 = new Int16Array(pcmData);
  const buffer = new ArrayBuffer(44 + pcm16.buffer.byteLength);
  const view = new DataView(buffer);
  let offset = 0;

  const writeString = (str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
    offset += str.length;
  };

  const writeUint32 = (data: number) => {
    view.setUint32(offset, data, true);
    offset += 4;
  };

  const writeUint16 = (data: number) => {
    view.setUint16(offset, data, true);
    offset += 2;
  };

  // RIFF chunk
  writeString('RIFF');
  writeUint32(36 + pcm16.buffer.byteLength);
  writeString('WAVE');

  // fmt chunk
  writeString('fmt ');
  writeUint32(16); // Sub-chunk size (16 for PCM)
  writeUint16(1); // Audio format (1 for PCM)
  writeUint16(1); // NumChannels (Mono)
  writeUint32(sampleRate);
  writeUint32(sampleRate * 2); // ByteRate
  writeUint16(2); // BlockAlign
  writeUint16(16); // BitsPerSample

  // data chunk
  writeString('data');
  writeUint32(pcm16.buffer.byteLength);

  // Write PCM data
  const pcmBytes = new Uint8Array(pcm16.buffer);
  for (let i = 0; i < pcmBytes.length; i++) {
    view.setUint8(offset + i, pcmBytes[i]);
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}
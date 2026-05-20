/** First bytes must match declared image type (MIME can lie). */
export function matchesDeclaredImageType(
  buffer: Buffer,
  mime: string,
): boolean {
  if (buffer.length < 12) return false;
  if (mime === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mime === "image/gif") {
    return (
      buffer[0] === 0x47 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x38
    );
  }
  if (mime === "image/webp") {
    const riff = buffer.toString("ascii", 0, 4) === "RIFF";
    const webp = buffer.toString("ascii", 8, 12) === "WEBP";
    return riff && webp;
  }
  return false;
}

export function limitBytes(stream: ReadableStream<Uint8Array>, maxBytes: number) {
  let received = 0
  const guard = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      received += chunk.byteLength
      if (received > maxBytes) {
        controller.error(new Error(`archive larger than ${maxBytes} bytes`))
        return
      }
      controller.enqueue(chunk)
    },
  })
  return stream.pipeThrough(guard)
}

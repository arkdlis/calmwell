/* Audio thread: passes the input on to the page in blocks of `size` samples (one render quantum by default; mono,
   as the node down-mixes it), each with the sample clock index just after its last sample. Analysis runs on the page. */

class Capture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.size = 128; this.buf = new Float32Array(this.size); this.n = 0;
    this.port.onmessage = e => { if (e.data.size) { this.size = e.data.size; this.buf = new Float32Array(this.size); this.n = 0; } };
  }

  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (let i = 0; i < ch.length; i++) {
      this.buf[this.n++] = ch[i];
      if (this.n === this.size) {
        this.port.postMessage({ samples: this.buf, end: currentFrame + i + 1 }, [this.buf.buffer]);
        this.buf = new Float32Array(this.size); this.n = 0;
      }
    }
    return true;
  }
}

registerProcessor('hum-capture', Capture);

/**
 * Runs a Maia network. Maia is a small convolutional network trained on human games, so it answers with the
 * move a person of a given rating is likely to play instead of the best one. The weight files are the original
 * ones from github.com/CSSLab/maia-chess, in the format of Leela Chess Zero.
 */

const SQUARES = 64;
/** The board with a border of one square, so the filters need no edge cases. */
const PADDED = 10;

interface Conv {
  weights: Float32Array;
  bias: Float32Array;
  inputs: number;
  outputs: number;
}
interface Block {
  first: Conv;
  second: Conv;
  squeeze: { w1: Float32Array; b1: Float32Array; w2: Float32Array; b2: Float32Array };
}
export interface MaiaNet {
  input: Conv;
  blocks: Block[];
  policy1: Conv;
  policy: Conv;
}

type Fields = Map<number, Uint8Array[]>;

/** Reads one protobuf message into its length-delimited and fixed fields. */
function readMessage(bytes: Uint8Array): Fields {
  const fields: Fields = new Map();
  let at = 0;
  const varint = () => {
    let value = 0;
    let scale = 1;
    for (;;) {
      if (at >= bytes.length) throw new Error('The network file is cut short');
      const byte = bytes[at++];
      value += (byte & 127) * scale;
      if (byte < 128) return value;
      scale *= 128;
    }
  };
  while (at < bytes.length) {
    const tag = varint();
    const kind = tag & 7;
    let length: number;
    if (kind === 0) {
      const start = at;
      varint();
      length = at - start;
      at = start;
    } else if (kind === 1) length = 8;
    else if (kind === 5) length = 4;
    else if (kind === 2) length = varint();
    else throw new Error('Not a network file');
    if (at + length > bytes.length) throw new Error('The network file is cut short');
    const field = Math.floor(tag / 8);
    const list = fields.get(field) ?? [];
    list.push(bytes.subarray(at, at + length));
    fields.set(field, list);
    at += length;
  }
  return fields;
}

const child = (fields: Fields, id: number): Fields => {
  const found = fields.get(id)?.[0];
  if (!found) throw new Error(`The network file has no part ${id}`);
  return readMessage(found);
};

/** Weights are stored as 16-bit steps between a lowest and a highest value. */
function readLayer(fields: Fields, id: number): Float32Array | null {
  const found = fields.get(id)?.[0];
  if (!found) return null;
  const layer = readMessage(found);
  const float = (key: number) => {
    const raw = layer.get(key)?.[0];
    return raw ? new DataView(raw.buffer, raw.byteOffset, 4).getFloat32(0, true) : 0;
  };
  const low = float(1);
  const range = float(2) - low;
  const params = layer.get(3)?.[0] ?? new Uint8Array(0);
  const view = new DataView(params.buffer, params.byteOffset, params.byteLength);
  const out = new Float32Array(params.byteLength >> 1);
  for (let i = 0; i < out.length; i++) out[i] = low + (view.getUint16(i * 2, true) / 65535) * range;
  return out;
}

/** Folds the batch normalisation into the filters, which leaves only one multiplication per weight. */
function readConv(fields: Fields, outputs?: number): Conv {
  const weights = readLayer(fields, 1);
  if (!weights) throw new Error('A layer of the network is empty');
  const biases = readLayer(fields, 2);
  const means = readLayer(fields, 3);
  const variances = readLayer(fields, 4);
  const gammas = readLayer(fields, 5);
  const betas = readLayer(fields, 6);
  const count = outputs ?? means?.length ?? biases?.length ?? 0;
  const inputs = weights.length / 9 / count;
  if (!Number.isInteger(inputs)) throw new Error('A layer of the network has an unexpected size');
  const bias = new Float32Array(count);
  const perOutput = inputs * 9;
  for (let o = 0; o < count; o++) {
    const own = biases?.[o] ?? 0;
    if (!means || !variances) {
      bias[o] = own;
      continue;
    }
    const scale = (gammas?.[o] ?? 1) / Math.sqrt(variances[o] + 1e-5);
    bias[o] = (own - means[o]) * scale + (betas?.[o] ?? 0);
    for (let i = o * perOutput; i < (o + 1) * perOutput; i++) weights[i] *= scale;
  }
  return { weights, bias, inputs, outputs: count };
}

export function readMaiaNet(file: Uint8Array): MaiaNet {
  const weights = child(readMessage(file), 10);
  const layer = (fields: Fields, id: number) => {
    const values = readLayer(fields, id);
    if (!values) throw new Error('A layer of the network is empty');
    return values;
  };
  return {
    input: readConv(child(weights, 1)),
    blocks: (weights.get(2) ?? []).map((bytes) => {
      const block = readMessage(bytes);
      const squeeze = child(block, 3);
      return {
        first: readConv(child(block, 1)),
        second: readConv(child(block, 2)),
        squeeze: { w1: layer(squeeze, 1), b1: layer(squeeze, 2), w2: layer(squeeze, 3), b2: layer(squeeze, 4) },
      };
    }),
    policy1: readConv(child(weights, 11)),
    policy: readConv(child(weights, 3)),
  };
}

const paddedInput = new Float32Array(128 * PADDED * PADDED);

function convolve(conv: Conv, input: Float32Array): Float32Array {
  const { weights, bias, inputs, outputs } = conv;
  for (let c = 0; c < inputs; c++) {
    for (let y = 0; y < 8; y++) {
      const from = c * SQUARES + y * 8;
      const to = c * PADDED * PADDED + (y + 1) * PADDED + 1;
      for (let x = 0; x < 8; x++) paddedInput[to + x] = input[from + x];
    }
  }
  const out = new Float32Array(outputs * SQUARES);
  let w = 0;
  for (let o = 0; o < outputs; o++) {
    const base = o * SQUARES;
    out.fill(bias[o], base, base + SQUARES);
    for (let c = 0; c < inputs; c++, w += 9) {
      const [a, b, d, e, f, g, h, i, j] = [
        weights[w], weights[w + 1], weights[w + 2], weights[w + 3], weights[w + 4],
        weights[w + 5], weights[w + 6], weights[w + 7], weights[w + 8],
      ];
      let p = c * PADDED * PADDED;
      for (let y = 0; y < 8; y++, p += PADDED) {
        for (let x = 0; x < 8; x++) {
          const q = p + x;
          out[base + y * 8 + x] +=
            a * paddedInput[q] + b * paddedInput[q + 1] + d * paddedInput[q + 2] +
            e * paddedInput[q + 10] + f * paddedInput[q + 11] + g * paddedInput[q + 12] +
            h * paddedInput[q + 20] + i * paddedInput[q + 21] + j * paddedInput[q + 22];
        }
      }
    }
  }
  return out;
}

const relu = (values: Float32Array) => {
  for (let i = 0; i < values.length; i++) if (values[i] < 0) values[i] = 0;
  return values;
};

/** Lets the block turn whole feature maps up or down after a look at the full board. */
function squeezeExcite({ w1, b1, w2, b2 }: Block['squeeze'], values: Float32Array): void {
  const channels = values.length / SQUARES;
  const hidden = b1.length;
  const inner = Float32Array.from(b1);
  for (let c = 0; c < channels; c++) {
    let mean = 0;
    for (let s = 0; s < SQUARES; s++) mean += values[c * SQUARES + s];
    mean /= SQUARES;
    for (let h = 0; h < hidden; h++) inner[h] += mean * w1[h * channels + c];
  }
  relu(inner);
  const outer = Float32Array.from(b2);
  for (let h = 0; h < hidden; h++) {
    for (let o = 0; o < outer.length; o++) outer[o] += inner[h] * w2[o * hidden + h];
  }
  for (let c = 0; c < channels; c++) {
    const gate = 1 / (1 + Math.exp(-outer[c]));
    for (let s = c * SQUARES; s < (c + 1) * SQUARES; s++) values[s] = values[s] * gate + outer[channels + c];
  }
}

/** Raw scores for every move plane and square. */
export function runMaia(net: MaiaNet, planes: Float32Array): Float32Array {
  let flow = relu(convolve(net.input, planes));
  for (const block of net.blocks) {
    const next = convolve(block.second, relu(convolve(block.first, flow)));
    squeezeExcite(block.squeeze, next);
    for (let i = 0; i < next.length; i++) next[i] += flow[i];
    flow = relu(next);
  }
  return convolve(net.policy, relu(convolve(net.policy1, flow)));
}

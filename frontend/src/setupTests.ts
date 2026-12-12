import { TextDecoder, TextEncoder } from "node:util";
import "@testing-library/jest-dom";

Object.defineProperty(globalThis, "TextEncoder", {
    writable: true,
    value: TextEncoder,
});

Object.defineProperty(globalThis, "TextDecoder", {
    writable: true,
    value: TextDecoder,
});
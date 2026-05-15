import { describe, expect, it } from "vitest";

import { expectWidgetConfigShape } from "test-utils/widget-config";

import widget from "./widget";

describe("ntfy widget config", () => {
  it("exports a valid widget config", () => {
    expectWidgetConfigShape(widget);
  });

  it("maps an empty latest message response to the no messages state", () => {
    expect(widget.mappings.messages.map(Buffer.from(""))).toEqual({
      title: null,
      message: null,
      priority: 3,
      time: null,
      tags: [],
    });
  });

  it("parses latest message responses", () => {
    expect(widget.mappings.messages.map(Buffer.from('{"message":"hello"}'))).toEqual({ message: "hello" });
  });

  it("returns the newest message from a multi-line NDJSON response", () => {
    const ndjson = '{"message":"older"}\n{"message":"newer"}\n';
    expect(widget.mappings.messages.map(Buffer.from(ndjson))).toEqual({ message: "newer" });
  });

  it("treats a whitespace-only response as no messages", () => {
    expect(widget.mappings.messages.map(Buffer.from("\n\n"))).toEqual({
      title: null,
      message: null,
      priority: 3,
      time: null,
      tags: [],
    });
  });
});

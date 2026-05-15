import credentialedProxyHandler from "utils/proxy/handlers/credentialed";

const noMessages = {
  title: null,
  message: null,
  priority: 3,
  time: null,
  tags: [],
};

// ntfy's /topic/json?poll=1 endpoint returns newline-delimited JSON
// (one message object per line), not a JSON array. JSON.parse therefore
// throws on the first newline whenever there is more than one cached
// message. We split on \n, keep the non-empty lines, and return only
// the newest (last) one — which is what the component renders.
function parseLastNdjsonMessage(data) {
  if (!Buffer.isBuffer(data) || data.length === 0) return noMessages;
  const lines = data.toString().split("\n").filter((line) => line.length > 0);
  if (lines.length === 0) return noMessages;
  return JSON.parse(lines[lines.length - 1]);
}

const widget = {
  api: "{url}/{endpoint}",
  proxyHandler: credentialedProxyHandler,

  mappings: {
    messages: {
      endpoint: "{topic}/json?poll=1&since=all",
      allowEmpty: true,
      map: (data) => parseLastNdjsonMessage(data),
    },
  },
};

export default widget;

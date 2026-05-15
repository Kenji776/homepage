import Block from "components/services/widget/block";
import Container from "components/services/widget/container";
import { useTranslation } from "next-i18next";

import useWidgetAPI from "utils/proxy/use-widget-api";

const priorityLabels = {
  1: "min",
  2: "low",
  3: "default",
  4: "high",
  5: "urgent",
};

function Truncated({ text }) {
  return (
    <span className="grid w-full" title={text}>
      <span className="truncate">{text}</span>
    </span>
  );
}

// Full-width pill that sits under the standard block row. Wraps text
// freely and is not truncated. Class name is deliberately distinct
// from .service-block so test selectors that count standard blocks
// remain unaffected.
function FullMessage({ text }) {
  return (
    <div className="bg-theme-200/50 dark:bg-theme-900/20 rounded-sm m-1 p-1 w-full text-center ntfy-full-message">
      <div className="font-thin text-sm whitespace-normal break-words">{text}</div>
    </div>
  );
}

function userWantsMessageField(widget) {
  if (!widget.fields || widget.fields.length === 0) return true;
  return widget.fields.includes("message");
}

export default function Component({ service }) {
  const { t } = useTranslation();
  const { widget } = service;

  const { data: messagesData, error: messagesError } = useWidgetAPI(widget, "messages");

  if (messagesError) {
    return <Container service={service} error={messagesError} />;
  }

  if (!widget.fields || widget.fields.length === 0) {
    widget.fields = ["title", "message", "priority", "lastReceived"];
  } else if (widget.fields?.length > 4) {
    widget.fields = widget.fields.slice(0, 4);
  }

  if (!messagesData) {
    return (
      <Container service={service}>
        <Block label="ntfy.title" />
        <Block label="ntfy.message" />
        <Block label="ntfy.priority" />
        <Block label="ntfy.lastReceived" />
        <Block label="ntfy.tags" />
      </Container>
    );
  }

  const showFullMessage =
    userWantsMessageField(widget) &&
    typeof messagesData.message === "string" &&
    messagesData.message.length > 0;

  return (
    <div className="flex flex-col w-full">
      <Container service={service}>
        <Block label="ntfy.title" value={<Truncated text={messagesData.title ?? t("ntfy.none")} />} />
        <Block label="ntfy.message" value={<Truncated text={messagesData.message ?? t("ntfy.none")} />} />
        <Block label="ntfy.priority" value={t(`ntfy.${priorityLabels[messagesData.priority] ?? "default"}`)} />
        <Block
          label="ntfy.lastReceived"
          value={messagesData.time ? t("common.relativeDate", { value: messagesData.time * 1000 }) : t("ntfy.none")}
        />
        <Block label="ntfy.tags" value={messagesData.tags?.length > 0 ? messagesData.tags.join(", ") : t("ntfy.none")} />
      </Container>
      {showFullMessage && <FullMessage text={messagesData.message} />}
    </div>
  );
}

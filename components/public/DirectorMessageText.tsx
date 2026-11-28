import { directorMessageParagraphs } from "@/features/public-content/site";

export function DirectorMessageText() {
  return directorMessageParagraphs.map((paragraph, index) => (
    <p key={index}>
      {paragraph.map((part, partIndex) =>
        "strong" in part && part.strong ? (
          <strong key={partIndex}>{part.text}</strong>
        ) : (
          part.text
        )
      )}
    </p>
  ));
}

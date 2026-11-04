import type { FeedbackFieldName } from "./schema";

export type FeedbackActionState = {
  fieldErrors?: Partial<Record<FeedbackFieldName, string[]>>;
  message: string;
  status: "idle" | "success" | "error";
};

export const initialFeedbackActionState: FeedbackActionState = {
  message: "",
  status: "idle"
};

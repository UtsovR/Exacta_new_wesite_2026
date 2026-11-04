import type { EnquiryFieldName } from "./schema";

export type EnquiryActionState = {
  enquiryNumber?: string;
  fieldErrors?: Partial<Record<EnquiryFieldName, string[]>>;
  message: string;
  status: "idle" | "success" | "error";
};

export const initialEnquiryActionState: EnquiryActionState = {
  message: "",
  status: "idle"
};

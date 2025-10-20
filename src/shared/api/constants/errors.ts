import { MessageI } from "../interfaces/messages.interface";

export const commonError: MessageI = {
  type: "error",
  text: "Произошла ошибка, попробуйте позже",
};

export const commonInfo: MessageI = {
  type: "info",
  text: "",
};

export const commonSuccess: MessageI = {
  type: "success",
  text: "",
};

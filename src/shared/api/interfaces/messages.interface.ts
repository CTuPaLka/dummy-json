type InfoT = "info" | "error" | "success" | "warning" | "";

export interface MessageElementI {
  uuid: string;
  type: InfoT;
  text: string;
  time: number;
  header: string;
}

export interface MessageI {
  type: InfoT;
  text: string;
}

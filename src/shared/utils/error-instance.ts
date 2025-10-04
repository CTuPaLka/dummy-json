export class ErrorInstance {
  response: Response | undefined;
  code: number;
  text: string;

  constructor(response: Response | undefined, status: number, statusText: string) {
    this.response = response;
    this.code = status;
    this.text = statusText;
  }
}

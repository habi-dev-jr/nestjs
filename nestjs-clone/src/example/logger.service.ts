import { Injectable } from "../core/decorators";

@Injectable()
export class LoggerService {
  log(msg: string) {
    console.log(`[LOG ${new Date().toISOString()}] ${msg}`);
  }
}

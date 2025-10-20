import { TokenI } from "../model/interfaces/token.interface";
import { jwtDecode } from "jwt-decode";

class JwtUtils {
  /**
   * Декодирует JWT токен
   * @param {string | undefined} token - JWT токен
   * @returns {Object} Декодированные данные токена
   */
  decodedJWT(token: string | undefined) {
    let objectFromToken: { isExpired: boolean } = {
      isExpired: true,
    };

    if (!token) {
      return objectFromToken;
    }

    try {
      const decoded = jwtDecode<TokenI>(token);
      objectFromToken = {
        isExpired: Date.now() > decoded.exp * 1000 - 2000 * 60,
      };
    } catch (error) {
      console.error("[JwtUtils][decodedJWT] Error:", error);
    }

    return objectFromToken;
  }

  /**
   * Получает время истечения токенов
   * @returns {Object} Объект с датами истечения refresh и access токенов
   */
  getExpiredTime() {
    const refreshExp = new Date();
    refreshExp.setDate(refreshExp.getDate() + 30);
    const accessExp = new Date();
    accessExp.setDate(accessExp.getDate() + 1);

    return { refreshExp, accessExp };
  }
}

const jwtDecoderHelper = new JwtUtils();
export default jwtDecoderHelper;

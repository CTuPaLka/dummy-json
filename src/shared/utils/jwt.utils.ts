import { jwtDecode } from "jwt-decode";

class JwtUtils {
  /**
   * Декодирует JWT токен
   * @param {string | undefined} token - JWT токен
   * @returns {Object} Декодированные данные токена
   */
  decodedJWT(token: string | undefined) {
    let objectFromToken = {};

    if (!token) {
      return objectFromToken;
    }

    try {
      const decoded = jwtDecode(token);
      objectFromToken = { ...decoded };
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

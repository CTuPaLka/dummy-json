/**
 * Утилиты для работы с URL
 */
class UrlUtils {
  /**
   * Создает строку query-параметров из объекта
   * @param {Record<string, string>} params - Объект с параметрами
   * @returns {string} Строка query-параметров
   */
  public createQueryParams(params: Record<string, string>): string {
    return Object.entries(params)
      .map(([key, value]) => `${key}=${value}`)
      .join("&");
  }
}

const urlUtils = new UrlUtils();

export default urlUtils;

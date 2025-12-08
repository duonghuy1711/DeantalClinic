/**
 * Loại bỏ tất cả HTML tags và entities khỏi chuỗi
 * @param html - Chuỗi có thể chứa HTML tags
 * @returns Chuỗi text thuần không có HTML tags
 */
export const stripHtmlTags = (html: string): string => {
  if (!html) return '';
  // Loại bỏ tất cả HTML tags
  return html
    .replace(/<[^>]*>/g, '') // Xóa tất cả tags
    .replace(/&nbsp;/g, ' ') // Thay &nbsp; bằng space
    .replace(/&amp;/g, '&') // Thay &amp; bằng &
    .replace(/&lt;/g, '<') // Thay &lt; bằng <
    .replace(/&gt;/g, '>') // Thay &gt; bằng >
    .replace(/&quot;/g, '"') // Thay &quot; bằng "
    .replace(/&#39;/g, "'") // Thay &#39; bằng '
    .replace(/\s+/g, ' ') // Thay nhiều khoảng trắng bằng một khoảng trắng
    .trim(); // Loại bỏ khoảng trắng đầu cuối
};


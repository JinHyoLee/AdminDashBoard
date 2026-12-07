/** 업로드를 허용하는 이미지 형식 */
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * 이미지를 최대 maxSize(px)로 줄이고 JPEG로 압축해서 data URL로 돌려줌.
 * localStorage 용량(약 5MB)이 작아서 원본 그대로 저장하지 않음.
 * (상품 이미지, 프로필 사진, 회사 로고에서 함께 사용)
 */
export function resizeImage(file: File, maxSize = 400): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#fff'; // 투명 PNG도 JPEG로 바꿀 때 배경이 검게 나오지 않게
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('이미지를 읽을 수 없음'));
    };
    img.src = url;
  });
}

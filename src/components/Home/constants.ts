// Constants cho HomePage - đặt bên ngoài component để tránh tạo lại mỗi lần render
export const GUEST_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const SKELETON_CARDS_COUNT = 6;

// Tính toán today một lần duy nhất
export const getTodayDate = () => new Date().toISOString().split('T')[0];

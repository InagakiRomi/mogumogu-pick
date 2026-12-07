/** 頭像配色：統一使用 main.css 的全域色彩 */
const avatarPalette = [
  { backgroundColor: 'var(--light-beige-hover-color)', color: 'var(--deep-brown-color)' },
  { backgroundColor: 'var(--deep-beige-color)', color: 'var(--deep-brown-color)' },
] as const

/** 群組管理員專用深粉色，不參與隨機配色 */
export const adminAvatarColor = {
  backgroundColor: 'var(--deep-pink-color)',
  color: 'var(--light-beige-color)',
} as const

/** 隨機取得一組頭像配色 */
export function getRandomAvatarColor() {
  const index = Math.floor(Math.random() * avatarPalette.length)
  return avatarPalette[index] ?? avatarPalette[0]
}

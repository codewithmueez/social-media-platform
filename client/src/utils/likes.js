// Returns a NEW likes array with the user added, or removed if already there
export function toggleLikeLocally(likes, userId) {
  return likes.includes(userId)
    ? likes.filter((id) => id !== userId)
    : [...likes, userId];
}

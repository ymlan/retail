/** Recursively strip undefined values for Firestore compatibility */
export default function sanitizeFirestoreData<T>(data: T): T {
  if (Array.isArray(data)) {
    return data.map(sanitizeFirestoreData) as unknown as T
  }
  if (data && typeof data === 'object') {
    const cleaned: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      if (value !== undefined) {
        cleaned[key] = sanitizeFirestoreData(value)
      }
    }
    return cleaned as T
  }
  return data
}

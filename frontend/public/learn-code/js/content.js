const cache = new Map()

export class ContentError extends Error {
  constructor(message, kind) {
    super(message)
    this.kind = kind
  }
}

function assertSlug(value) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(value)) {
    throw new ContentError(`"${value}" is not a valid content id`, 'missing')
  }
}

async function fetchRaw(path) {
  if (cache.has(path)) return cache.get(path)
  let response
  try {
    response = await fetch(path)
  } catch {
    throw new ContentError(`Could not load ${path}`, 'offline')
  }
  if (!response.ok) {
    throw new ContentError(`Could not load ${path} (${response.status})`, 'missing')
  }
  const text = await response.text()
  cache.set(path, text)
  return text
}

export async function loadCatalog() {
  return JSON.parse(await fetchRaw('content/index.json'))
}

export async function loadCourse(id) {
  assertSlug(id)
  return JSON.parse(await fetchRaw(`content/${id}/course.json`))
}

export async function loadLesson(courseId, moduleId, lessonId) {
  assertSlug(courseId)
  assertSlug(moduleId)
  assertSlug(lessonId)
  return fetchRaw(`content/${courseId}/lessons/${moduleId}/${lessonId}.md`)
}

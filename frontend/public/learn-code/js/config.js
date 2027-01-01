export const site = {
  name: 'NexusLearn',
  repoUrl: 'https://github.com/TheLearnCodeFoundation/learn-code-foundation',
  defaultCourse: 'python'
}

export function repoLink(path) {
  return path ? `${site.repoUrl}/blob/main/${path}` : site.repoUrl
}

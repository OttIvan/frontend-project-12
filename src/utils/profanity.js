import leoProfanity from 'leo-profanity'

leoProfanity.loadDictionary('ru')
leoProfanity.add(leoProfanity.getDictionary('en'))

const filterProfanity = (text) => {
  const filtered = leoProfanity.clean(text)

  return filtered.replace(/\*{1,}/g, '*****')
}

export default filterProfanity
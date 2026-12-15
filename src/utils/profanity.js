import leoProfanity from 'leo-profanity'

leoProfanity.loadDictionary('ru')

const filterProfanity = (text) => leoProfanity.clean(text)

export default filterProfanity
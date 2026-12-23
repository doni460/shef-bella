// בני המשפחה, קטגוריות, והמנות שנטענות בפעם הראשונה.
export const USERS = [
  { id: 'bella',    name: { he: 'בלה',  ru: 'Белла' },  color: '#8E1B3A', cook: true },
  { id: 'roman',    name: { he: 'רומן', ru: 'Роман' },  color: '#1E4A3B' },
  { id: 'tomer',    name: { he: 'תומר', ru: 'Томер' },  color: '#23407A' },
  { id: 'michelle', name: { he: 'מישל', ru: 'Мишель' }, color: '#B5446E' },
  { id: 'doni',     name: { he: 'דוני', ru: 'Дони' },   color: '#8A5F0F', admin: true }
];

// הסדר כאן הוא הסדר בתפריט המלא.
export const CATEGORIES = ['salad', 'starter', 'main', 'side', 'dessert'];

const d = (id, he, category, likes = []) => ({ id, name: { he }, category, likes, notes: '', art: id, photoAt: null });
export const SEED_DISHES = [
  d('kurze', 'קורזה', 'main', ['tomer']),
  d('chudu', "צ'ודו", 'main', ['doni']),
  d('hoyagusht', 'חויגושט', 'main', ['doni']),
  d('wings', 'כנפיים בטריאקי', 'main', ['tomer']),
  d('seafood', 'פירות ים בשמנת', 'main', ['doni']),
  d('clams', 'צדפות בשום', 'main', ['doni', 'tomer']),
  d('chicken', 'פילה עוף', 'main', ['doni']),
  d('pelmeni', 'פילמני', 'main'),
  d('dushpara', 'דושפרה', 'main'),
  d('tomatonuts', 'סלט עגבניות וצנוברים', 'salad'),
  d('mangoleaf', 'סלט עלי בייבי ומנגו', 'salad'),
  d('chopped', 'סלט ירקות קצוץ', 'salad'),
  d('shuba', 'שובה', 'salad'),
  d('plov', 'פלוב', 'side'),
  d('beans', 'שעועית ירוקה ובצל', 'side', ['doni']),
  d('crunch', "קראנץ' שוקולד", 'dessert', ['doni']),
  d('creamcake', 'עוגת קרם', 'dessert', ['michelle'])
];
export const ART = new Set(SEED_DISHES.map(x => x.id));
